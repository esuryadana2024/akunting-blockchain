import {
  findRecord,
  n,
  postJournal,
  recordOptions,
  records,
  requireOpenPeriod,
  roundQuantity,
  s,
  today,
  type Cell,
  type Column,
  type DemoState,
  type Field,
  type JournalEntry,
  type Row,
  type Values
} from './model'

export const money = Math.round
export const units = roundQuantity

export function roundedShare(amount: number, numerator: number, denominator: number) {
  if (!denominator) return 0
  const base = BigInt(denominator)
  return Number((BigInt(amount) * BigInt(numerator) + base / 2n) / base)
}

export function allocatedShare(amount: number, before: number, through: number, total: number) {
  return roundedShare(amount, through, total) - roundedShare(amount, before, total)
}

export function numberAtLeast(value: Cell | undefined, label: string, minimum: number) {
  const parsed = Number(value)
  if (value === '' || value === undefined || !Number.isFinite(parsed) || parsed < minimum) {
    throw new Error(
      `${label} ${minimum === 0 ? 'harus bernilai nol atau lebih' : 'harus lebih besar dari nol'}.`
    )
  }
  return parsed
}

export function select(key: string, label: string, table: string, required = true): Field {
  return {
    key,
    label,
    type: 'select',
    required,
    options: (state) => recordOptions(state, table)
  }
}

export function numeric(key: string, label: string, currency = false, required = true): Field {
  return {
    key,
    label,
    required,
    type: 'number',
    min: 0,
    step: currency ? 1 : 0.000001,
    format: currency ? 'money' : undefined
  }
}

export const customerField = select('customerId', 'Pelanggan', 'pelanggan')
export const optionalCustomerField: Field = {
  ...customerField,
  required: false,
  placeholder: 'Tanpa pelanggan (umum)'
}
export const supplierField = select('supplierId', 'Pemasok', 'pemasok')
export const warehouseField = select('warehouseId', 'Gudang', 'gudang')
export const itemField = select('itemId', 'Item persediaan', 'inventory-item')
export const productField = select('productId', 'Produk', 'produk')
export const unitField = select('unitId', 'Satuan', 'satuan-barang')
export const accountField = select('accountId', 'Rekening kas atau bank', 'rekening')
export const quantityField = numeric('quantity', 'Kuantitas')
export const unitPriceField = numeric('unitPrice', 'Harga satuan', true)
export const amountField = numeric('amount', 'Jumlah', true)
export const dueDateField: Field = {
  key: 'dueDate',
  label: 'Jatuh tempo',
  type: 'date'
}
export const notesField: Field = {
  key: 'notes',
  label: 'Catatan',
  type: 'textarea'
}
export const headerFields: Field[] = [
  { key: 'code', label: 'Nomor dokumen', required: true },
  { key: 'date', label: 'Tanggal', type: 'date', required: true }
]

export const dateFilters: Field[] = [
  { key: 'dateFrom', label: 'Dari tanggal', type: 'date' },
  { key: 'dateTo', label: 'Sampai tanggal', type: 'date' }
]
export const stockFilters = [
  ...dateFilters,
  { ...itemField, required: false },
  { ...warehouseField, required: false }
]

export const headerColumns: Column[] = [
  { key: 'date', label: 'Tanggal', format: 'date' },
  { key: 'code', label: 'Nomor' }
]
export const customerColumn: Column = {
  key: 'customerId',
  label: 'Pelanggan',
  lookup: 'pelanggan'
}
export const supplierColumn: Column = {
  key: 'supplierId',
  label: 'Pemasok',
  lookup: 'pemasok'
}
export const itemColumn: Column = {
  key: 'itemId',
  label: 'Item',
  lookup: 'inventory-item'
}
export const productColumn: Column = {
  key: 'productId',
  label: 'Produk',
  lookup: 'produk'
}
export const warehouseColumn: Column = {
  key: 'warehouseId',
  label: 'Gudang',
  lookup: 'gudang'
}
export const accountColumn: Column = {
  key: 'accountId',
  label: 'Rekening',
  lookup: 'rekening'
}
export const amountColumn: Column = {
  key: 'amount',
  label: 'Jumlah',
  format: 'money'
}
export const statusColumn: Column = {
  key: 'status',
  label: 'Status',
  format: 'status'
}
export const quantityColumn: Column = {
  key: 'quantity',
  label: 'Kuantitas',
  format: 'quantity'
}

export function nextHeader(state: DemoState, table: string, prefix: string): Values {
  const pending = table === 'quotation' || table === 'sales-invoice' ? records(state, table + '-draft') : []
  const used = new Set([...records(state, table), ...pending].map(row => s(row.values.code).trim().toLowerCase()).filter(Boolean))
  let counter = used.size + 1
  let code = `${prefix}-${String(counter).padStart(3, '0')}`
  while (used.has(code.toLowerCase())) {
    counter += 1
    code = `${prefix}-${String(counter).padStart(3, '0')}`
  }
  return { date: today(), code }
}

export function documentValues(
  state: DemoState,
  table: string,
  prefix: string,
  values: Values,
  posting = true
): Values {
  const defaults = nextHeader(state, table, prefix)
  const date = s(values.date || defaults.date)
  const code = s(values.code || defaults.code).trim()
  const parsed = new Date(`${date}T00:00:00Z`)
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error('Tanggal dokumen tidak valid.')
  }
  if (
    !code ||
    records(state, table).some((row) => s(row.values.code).toLowerCase() === code.toLowerCase())
  ) {
    throw new Error('Gunakan nomor dokumen yang unik.')
  }
  if (posting) requireOpenPeriod(state, date)
  return { ...values, date, code }
}

export function requireRecord(
  state: DemoState,
  table: string,
  id: Cell | undefined,
  label: string
): Row {
  const record = findRecord(state, table, s(id))
  if (!record) throw new Error(`${label} harus dipilih.`)
  return record
}

export function requireWarehouse(state: DemoState, id: Cell | undefined) {
  return requireRecord(state, 'gudang', id, 'Gudang').id
}

export function requireChronologicalDate(date: string, source: Row, related: Row[]) {
  if (date < s(source.values.date) || related.some((row) => date < s(row.values.date))) {
    throw new Error(
      'Tanggal harus sama dengan atau setelah tanggal dokumen sumber dan transaksi terkait terakhir.'
    )
  }
}

export function cashLedgerAccount(state: DemoState, id: Cell | undefined) {
  const account = requireRecord(state, 'rekening', id, 'Rekening kas atau bank')
  return s(account.values.accountId)
}

export function docOptions(rows: Row[]) {
  return rows.map((row) => ({
    value: row.id,
    label: s(row.values.code || row.values.name || row.id)
  }))
}

export function postTrade(
  state: DemoState,
  source: string,
  values: Values,
  label: string,
  lines: JournalEntry['lines']
) {
  const postedLines = lines.filter((line) => line.debit > 0 || line.credit > 0)
  if (!postedLines.length) return
  postJournal(state, {
    source,
    date: s(values.date),
    description: `${label} ${s(values.code)}`,
    lines: postedLines
  })
}

export const debit = (accountId: string, amount: number) => ({
  accountId,
  debit: amount,
  credit: 0
})
export const credit = (accountId: string, amount: number) => ({
  accountId,
  debit: 0,
  credit: amount
})
export const lineTotal = (lines: Values[], key: 'lineAmount' | 'costAmount' | 'allocatedTax' = 'lineAmount') =>
  money(lines.reduce((sum, line) => sum + n(line[key]), 0))

export function defaultLineIds(lines: Values[]): Values[] {
  if (!lines.length) throw new Error('Masukkan sedikitnya satu baris barang.')
  return lines.map((line, index) => ({
    ...line,
    lineId: `baris-${index + 1}`
  }))
}

export function remainingLines(source: Row, documents: Row[], linkKey: string): Values[] {
  const used = new Map<string, number>()
  for (const document of documents.filter((row) => row.values[linkKey] === source.id)) {
    for (const line of document.lines ?? []) {
      const key = s(line.sourceLineId)
      used.set(key, units((used.get(key) ?? 0) + n(line.quantity)))
    }
  }
  return (source.lines ?? []).map((line, index) => {
    const sourceLineId = s(line.lineId || `baris-${index + 1}`)
    const usedQuantity = used.get(sourceLineId) ?? 0
    const remaining = units(n(line.quantity) - usedQuantity)
    return { ...line, sourceLineId, remaining, usedQuantity }
  })
}

export function sourceLineChoice(sourceId: string, line: Values) {
  return JSON.stringify([sourceId, s(line.sourceLineId)])
}

export function linkedLines(requests: Values[], remaining: Values[], sourceId: string): Values[] {
  const available = new Map<string, Values>()
  for (const line of remaining) {
    available.set(s(line.sourceLineId), line)
    available.set(sourceLineChoice(sourceId, line), line)
  }
  const selected = new Set<string>()
  const lines: Values[] = []
  for (const request of requests) {
    const quantity = units(numberAtLeast(request.quantity, 'Kuantitas', 0))
    if (!quantity) continue
    const source = available.get(s(request.sourceLineId))
    if (!source) throw new Error('Pilih baris yang sesuai dengan dokumen sumber.')
    const sourceLineId = s(source.sourceLineId)
    if (selected.has(sourceLineId) || quantity > n(source.remaining)) {
      throw new Error('Kuantitas melebihi sisa atau baris dokumen dipilih lebih dari sekali.')
    }
    selected.add(sourceLineId)
    const sourceQuantity = n(source.quantity)
    const sourceStock = n(source.stockQuantity ?? source.quantity)
    const stockRatio = sourceStock / sourceQuantity
    const previous = n(source.usedQuantity)
    const through = units(previous + quantity)
    const tracksStock = !!s(source.itemId)
    const stockQuantity = tracksStock ? units(units(through * stockRatio) - units(previous * stockRatio)) : 0
    if (tracksStock && stockQuantity <= 0)
      throw new Error('Tambah kuantitas agar menghasilkan mutasi pada satuan dasar.')
    const sourceAmount = n(source.lineAmount ?? money(sourceQuantity * n(source.unitPrice)))
    const amountPerQuantity = sourceAmount / sourceQuantity
    const amountBefore = money(previous * amountPerQuantity)
    const amountThrough = quantity === n(source.remaining) ? sourceAmount : money(through * amountPerQuantity)
    const sourceCost = n(source.costAmount ?? money(sourceStock * n(source.unitCost)))
    const costPerQuantity = sourceCost / sourceQuantity
    const { remaining: _remaining, usedQuantity: _used, ...original } = source
    // Differences between rounded cumulative shares add up to the posted source totals.
    lines.push({
      ...original,
      quantity,
      stockQuantity,
      lineAmount: amountThrough - amountBefore,
      ...(source.allocatedTax === undefined ? {} : {
        allocatedTax: allocatedShare(n(source.allocatedTax), amountBefore, amountThrough, sourceAmount)
      }),
      costAmount: money(through * costPerQuantity) - money(previous * costPerQuantity)
    })
  }
  return defaultLineIds(lines)
}

export function fulfillmentStatus(
  lines: Values[],
  open: string,
  partial: string,
  complete: string
) {
  if (lines.every((line) => n(line.remaining) <= 0)) return complete
  return lines.some((line) => n(line.usedQuantity) > 0) ? partial : open
}

export function dateInRange(date: Cell | undefined, filters: Values) {
  return (
    (!filters.dateFrom || s(date) >= s(filters.dateFrom)) &&
    (!filters.dateTo || s(date) <= s(filters.dateTo))
  )
}
