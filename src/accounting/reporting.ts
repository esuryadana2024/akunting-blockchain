import {
  accountBalance, inventoryValue, n, recordLabel, recordOptions, records, s, stockOnHand,
  type Cell, type Column, type DemoState, type Field, type PageDefinition, type Row, type Values
} from './model'
import { stockCardRows } from './trading-inventory'

const col = (key: string, label: string, format?: Column['format'], lookup?: string): Column => ({ key, label, format, lookup })
const date = col('date', 'Tanggal', 'date')
const code = col('code', 'Nomor')
const amount = col('amount', 'Nilai', 'money')
const status = col('status', 'Status', 'status')
const from: Field = { key: 'dateFrom', label: 'Dari tanggal', type: 'date' }
const to: Field = { key: 'dateTo', label: 'Sampai tanggal', type: 'date' }
const field = (key: string, label: string, collection: string): Field => ({
  key, label, type: 'select', options: state => recordOptions(state, collection)
})
const item = field('itemId', 'Item', 'inventory-item')
const warehouse = field('warehouseId', 'Gudang', 'gudang')
const customer = field('customerId', 'Pelanggan', 'pelanggan')
const supplier = field('supplierId', 'Pemasok', 'pemasok')
const itemColumn = col('itemId', 'Item', undefined, 'inventory-item')
const warehouseColumn = col('warehouseId', 'Gudang', undefined, 'gudang')
const customerColumn = col('customerId', 'Pelanggan', undefined, 'pelanggan')
const supplierColumn = col('supplierId', 'Pemasok', undefined, 'pemasok')
const netColumn = col('balance', 'Sisa tagihan', 'money')
const paidColumn = col('paid', 'Dibayar', 'money')
const accountColumns = [code, col('name', 'Akun'), col('kind', 'Kelompok'), col('amount', 'Saldo', 'money')]

const report = (description: string, columns: Column[], rows: (state: DemoState) => Row[], filters = [from, to]): PageDefinition =>
  ({ description, columns, rows, filters, report: true })

export function inPeriod(date: string, filters: Values): boolean {
  return (!filters.dateFrom || date >= s(filters.dateFrom)) && (!filters.dateTo || date <= s(filters.dateTo))
}

function statementRows(state: DemoState, filters: Values, incomeOnly: boolean): Row[] {
  const earningKinds = ['Pendapatan', 'Beban']
  const accounts = records(state, 'daftar-akun')
  const accountRows: Row[] = accounts
    .filter(row => earningKinds.includes(s(row.values.kind)) === incomeOnly)
    .map(row => {
      const kind = s(row.values.kind)
      const naturalSign = ['Liabilitas', 'Ekuitas', 'Pendapatan'].includes(kind) ? -1 : 1
      const balance = accountBalance(state, row.id, s(filters.dateTo), incomeOnly ? s(filters.dateFrom) : undefined)
      return { id: row.id, values: { ...row.values, amount: balance * naturalSign } }
    })
  const earnings = accounts.filter(row => earningKinds.includes(s(row.values.kind))).reduce((sum, row) =>
    sum - accountBalance(state, row.id, s(filters.dateTo), incomeOnly ? s(filters.dateFrom) : undefined), 0)
  if (incomeOnly) return [...accountRows, { id: 'earnings', values: { name: 'Laba (rugi) bersih', amount: earnings } }]
  const balances = [...accountRows, { id: 'retained', values: { name: 'Akumulasi laba (rugi)', kind: 'Ekuitas', amount: earnings } }]
  const totalFor = (...kinds: string[]) => balances.filter(row => kinds.includes(s(row.values.kind)))
    .reduce((sum, row) => sum + n(row.values.amount), 0)
  return [...balances,
    { id: 'assets', values: { name: 'Total aset', amount: totalFor('Aset') } },
    { id: 'liabilities-equity', values: { name: 'Total liabilitas dan ekuitas', amount: totalFor('Liabilitas', 'Ekuitas') } }]
}

const purchases = (state: DemoState): Row[] => [
  ...records(state, 'pembelian-tunai').map(row => ({ ...row, values: { ...row.values, type: 'Tunai' } })),
  ...records(state, 'pembelian-kredit').map(row => ({ ...row, values: { ...row.values, type: 'Kredit' } }))
]

function inventoryRows(state: DemoState, filters: Values): Row[] {
  return records(state, 'inventory-item').filter(row => !filters.itemId || row.id === filters.itemId).map(row => {
    const balance = stockOnHand(state, row.id, s(filters.warehouseId), s(filters.dateTo))
    return { ...row, values: {
      ...row.values, quantity: balance, amount: inventoryValue(state, row.id, s(filters.warehouseId), s(filters.dateTo)),
      status: balance <= n(row.values.minimum) ? 'Stok minimum' : 'Tersedia'
    } }
  })
}

export const reportPages: Record<string, PageDefinition> = {
  'posisi-keuangan': {
    description: 'Lihat saldo aset, liabilitas, dan ekuitas sampai tanggal yang dipilih.',
    columns: accountColumns, filters: [to], report: true, selectRows: (state, filters) => statementRows(state, filters, false)
  },
  'laba-rugi': {
    description: 'Bandingkan pendapatan dan beban untuk mengetahui laba atau rugi selama periode.',
    columns: accountColumns, filters: [from, to], report: true, selectRows: (state, filters) => statementRows(state, filters, true)
  },
  'catatan-laporan': report('Lihat identitas usaha dan kebijakan yang digunakan dalam laporan demo.', [
    col('section', 'Bagian'), col('description', 'Keterangan')
  ], state => [
    { id: 'profil', values: { section: 'Identitas usaha', description: s(records(state, 'profil-usaha')[0]?.values.name) } },
    { id: 'uang', values: { section: 'Mata uang', description: 'Rupiah (IDR)' } },
    { id: 'dasar', values: { section: 'Dasar pencatatan', description: 'Jurnal debit dan kredit dari transaksi demo yang dibukukan.' } },
    { id: 'stok', values: { section: 'Persediaan', description: 'Nilai persediaan memakai kuantitas dan biaya dari mutasi yang sudah dicatat.' } },
    { id: 'aset', values: { section: 'Aset tetap', description: 'Penyusutan garis lurus menurut umur manfaat demo.' } },
    { id: 'lingkup', values: { section: 'Sumber', description: 'Data simulasi yang disimpan di browser.' } }
  ], []),
  'laporan-penjualan': report('Pantau invoice penjualan, nilai retur, dan sisa tagihan saat ini.',
    [date, code, customerColumn, amount, col('returned', 'Retur', 'money'), paidColumn, netColumn, status],
    state => records(state, 'sales-invoice'), [from, to, customer]),
  'laporan-pembelian': report('Lihat pembelian tunai dan kredit dari seluruh pemasok.',
    [date, code, supplierColumn, col('type', 'Jenis'), amount, paidColumn, netColumn], purchases, [from, to, supplier]),
  'laporan-piutang': report('Lihat invoice pelanggan dengan sisa tagihan pada saat ini.',
    [date, code, customerColumn, col('dueDate', 'Jatuh tempo', 'date'), amount, paidColumn, netColumn],
    state => records(state, 'sales-invoice').filter(row => n(row.values.balance) > 0), [from, to, customer]),
  'laporan-utang': report('Lihat pembelian kredit dengan saldo utang pemasok pada saat ini.',
    [date, code, supplierColumn, col('dueDate', 'Jatuh tempo', 'date'), amount, paidColumn, netColumn],
    state => records(state, 'pembelian-kredit').filter(row => n(row.values.balance) > 0), [from, to, supplier]),
  'laporan-persediaan': {
    description: 'Lihat kuantitas dan nilai persediaan per item sampai tanggal yang dipilih.',
    columns: [code, col('name', 'Item'), col('unitId', 'Satuan', undefined, 'satuan-barang'),
      col('quantity', 'Saldo', 'quantity'), amount, status],
    filters: [to, item, warehouse], selectRows: inventoryRows, report: true
  },
  'laporan-kartu-stok': {
    description: 'Periksa barang masuk, barang keluar, dan saldo berjalan per item dan gudang.',
    columns: [date, col('reference', 'Referensi'), itemColumn, warehouseColumn,
      col('incoming', 'Masuk', 'quantity'), col('outgoing', 'Keluar', 'quantity'), col('balance', 'Saldo', 'quantity')],
    filters: [from, to, item, warehouse], selectRows: stockCardRows, report: true
  },
  'laporan-stock-opname': report('Lihat selisih antara kuantitas fisik dan stok sistem yang sudah diproses.',
    [date, code, itemColumn, warehouseColumn, col('bookQuantity', 'Stok sistem', 'quantity'),
      col('physicalQuantity', 'Stok fisik', 'quantity'), col('quantity', 'Selisih', 'quantity'), amount],
    state => records(state, 'stock-opname'), [from, to, item, warehouse]),
  'laporan-produksi': report('Pantau jumlah barang jadi dan nilai produksi per gudang.',
    [date, code, col('productId', 'Produk', undefined, 'produk'), warehouseColumn, col('quantity', 'Hasil', 'quantity'), amount, status],
    state => records(state, 'production'), [from, to, warehouse]),
  'laporan-kas-bank': {
    description: 'Lihat mutasi debit dan kredit rekening dari jurnal yang sudah dibukukan.',
    columns: [date, col('bankId', 'Rekening', undefined, 'rekening'), col('description', 'Keterangan'),
      col('debit', 'Masuk', 'money'), col('credit', 'Keluar', 'money')],
    filters: [from, to, field('bankId', 'Rekening', 'rekening')], report: true,
    selectRows: (state, filters) => state.journal.filter(entry => inPeriod(entry.date, filters)).flatMap(entry => {
      return entry.lines.flatMap((line, index) => {
        const bank = records(state, 'rekening').find(row => row.values.accountId === line.accountId)
        if (!bank || (filters.bankId && filters.bankId !== bank.id)) return []
        return [{ id: `${entry.id}-${index}`, values: { date: entry.date, bankId: bank.id, description: entry.description,
          debit: line.debit, credit: line.credit } }]
      })
    })
  }
}

export function cellText(state: DemoState, column: Column, value: Cell | undefined): string {
  return column.lookup && value !== undefined ? recordLabel(state, column.lookup, s(value)) : s(value)
}

export function reportCell(state: DemoState, row: Row, column: Column): Cell {
  const value = row.values[column.key]
  return column.lookup ? cellText(state, column, value) : value ?? ''
}

export function encodeCsv(rows: Cell[][]): string {
  return '\uFEFF' + rows.map(row => row.map(cell => {
    if (typeof cell === 'number') return String(cell)
    const protectedText = /^[\s\uFEFF]*[=+@-]/.test(cell) || /^[\t\r\n]/.test(cell) ? "'" + cell : cell
    return '"' + protectedText.replace(/"/g, '""') + '"'
  }).join(',')).join('\r\n')
}

export function downloadFile(filename: string, contents: string, mime: string): void {
  const href = URL.createObjectURL(new Blob([contents], { type: mime }))
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(href), 1000)
}
