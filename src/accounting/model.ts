export type Cell = string | number
export type Values = Record<string, Cell>
export type Row = { id: string; values: Values; lines?: Values[] }
export type JournalLine = { accountId: string; debit: number; credit: number }
export type JournalEntry = {
  id: string; date: string; description: string; source: string; lines: JournalLine[]
}
export type StockMovement = {
  id: string; date: string; itemId: string; warehouseId: string; quantity: number
  reference: string; description: string; unitCost: number
}
export type Activity = { id: string; date: string; description: string }
export type DemoState = {
  version: 1; records: Record<string, Row[]>; journal: JournalEntry[]
  movements: StockMovement[]; activity: Activity[]
}
export type FormData = { values: Values; lines: Values[] }
export type Option = { value: string; label: string }
export type Field = {
  key: string; label: string; type?: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'file'
  required?: boolean; min?: number; step?: number; default?: Cell; readOnly?: boolean
  format?: 'money'
  accept?: string
  placeholder?: string
  visible?: (values: Values) => boolean
  options?: Option[] | ((state: DemoState, values: Values, line?: Values) => Option[])
  onChange?: (state: DemoState, value: Cell, values: Values, line?: Values) => void
}
export type Column = {
  key: string; label: string; format?: 'money' | 'quantity' | 'date' | 'status' | 'image'; lookup?: string
}
export type FormDefinition = {
  permissionPage?: string
  label?: string
  saleDraft?: 'quotation' | 'sales-invoice'
  fields: Field[]
  initial?: (state: DemoState, row?: Row) => Values
  lines?: {
    label: string; fields: Field[]; fixed?: boolean
    visible?: (values: Values) => boolean
    initial?: (state: DemoState, values: Values, row?: Row) => Values[]
  }
  preview?: (state: DemoState, form: FormData, row?: Row) => { title: string; columns: Column[]; rows: Row[]; note?: string }
  submit: (state: DemoState, form: FormData, row?: Row) => void
}
export type PageDefinition = {
  description: string; columns: Column[]
  rows?: (state: DemoState) => Row[]
  selectRows?: (state: DemoState, filters: Values) => Row[]
  create?: FormDefinition; edit?: FormDefinition
  actions?: { label: string; available?: (state: DemoState, row: Row) => boolean; form: FormDefinition }[]
  filters?: Field[]; report?: boolean; note?: string
}

export const n = (value: Cell | undefined): number => {
  const number = Number(value ?? 0)
  return Number.isFinite(number) ? number : 0
}
export const s = (value: Cell | undefined): string => String(value ?? '')
export const rupiah = (value: number): string => idr.format(value)
export const quantity = (value: number): string => decimal.format(value)
const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 6 })
export const roundQuantity = (value: number): number => Math.round(value * 1_000_000) / 1_000_000
export const localDate = (date: Date): string => {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(value => String(value).padStart(2, '0')).join('-')
}
export const today = (): string => localDate(new Date())
export const newId = (): string => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

export function records(state: DemoState, key: string): Row[] {
  return Object.prototype.hasOwnProperty.call(state.records, key) ? state.records[key] : []
}

export function findRecord(state: DemoState, key: string, id: string): Row | undefined {
  return records(state, key).find(row => row.id === id)
}

export function recordLabel(state: DemoState, key: string, id: string): string {
  const row = findRecord(state, key, id)
  return s(row?.values.name || row?.values.code || id)
}

export function recordOptions(state: DemoState, key: string): Option[] {
  return records(state, key).map(row => ({ value: row.id, label: recordLabel(state, key, row.id) }))
}

export function saveRecord(state: DemoState, key: string, values: Values, lines?: Values[], id?: string): Row {
  const rows = records(state, key)
  const row = { id: id || newId(), values: { ...values }, ...(lines && { lines: lines.map(line => ({ ...line })) }) }
  const index = rows.findIndex(item => item.id === row.id)
  if (index === -1) rows.push(row)
  else rows[index] = row
  state.records[key] = rows
  return row
}

export function migratePaymentMethods(state: DemoState): DemoState {
  if (records(state, 'metode-pembayaran').length) return state
  const defaults = [
    ['payment-cash', 'CASH', 'Tunai', 'cash-1'],
    ['payment-bank', 'BANK', 'Transfer Bank', 'bank-1']
  ] as const
  for (const [id, code, name, accountId] of defaults) {
    if (findRecord(state, 'rekening', accountId)) saveRecord(state, 'metode-pembayaran', { code, name, accountId }, undefined, id)
  }
  return state
}

export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function requireOpenPeriod(state: DemoState, date: string): void {
  if (!isDate(date)) throw new Error('Tanggal transaksi tidak valid.')
  const periods = records(state, 'periode-akuntansi').filter(row =>
    date >= s(row.values.startDate) && date <= s(row.values.endDate))
  if (periods.some(row => row.values.status === 'Ditutup')) throw new Error('Periode akuntansi sudah ditutup.')
  if (!periods.some(row => row.values.status === 'Terbuka')) throw new Error('Tanggal berada di luar periode akuntansi terbuka.')
}

function checkJournal(state: DemoState, lines: JournalLine[]): void {
  let debit = 0
  let credit = 0
  for (const line of lines) {
    if (!findRecord(state, 'daftar-akun', line.accountId)) throw new Error('Akun jurnal tidak ditemukan.')
    if (![line.debit, line.credit].every(value => Number.isSafeInteger(value) && value >= 0)
      || (line.debit > 0) === (line.credit > 0)) {
      throw new Error('Setiap baris harus berisi debit atau kredit dalam rupiah utuh.')
    }
    debit += line.debit
    credit += line.credit
  }
  if (debit <= 0 || debit !== credit || !Number.isSafeInteger(debit)) {
    throw new Error('Jumlah debit dan kredit harus seimbang dan lebih dari nol.')
  }
}

export function postJournal(state: DemoState, entry: Omit<JournalEntry, 'id'>): JournalEntry {
  requireOpenPeriod(state, entry.date)
  checkJournal(state, entry.lines)
  const saved = { ...entry, id: newId(), lines: entry.lines.map(line => ({ ...line })) }
  state.journal.push(saved)
  return saved
}

export function accountBalance(state: DemoState, accountId: string, until?: string, since?: string): number {
  return state.journal.reduce((balance, entry) => {
    if ((until && entry.date > until) || (since && entry.date < since)) return balance
    return entry.lines.reduce((sum, line) => line.accountId === accountId ? sum + line.debit - line.credit : sum, balance)
  }, 0)
}

export function stockOnHand(state: DemoState, itemId: string, warehouseId?: string, until?: string): number {
  return roundQuantity(state.movements.reduce((balance, move) =>
    move.itemId === itemId && (!warehouseId || move.warehouseId === warehouseId)
    && (!until || move.date <= until) ? balance + move.quantity : balance, 0))
}

export function inventoryValue(state: DemoState, itemId?: string, warehouseId?: string, until?: string): number {
  return Math.round(state.movements.reduce((total, move) => {
    if ((itemId && itemId !== move.itemId) || (warehouseId && warehouseId !== move.warehouseId)
      || (until && move.date > until)) return total
    return total + move.quantity * move.unitCost
  }, 0))
}

function checkStockFields(state: DemoState, movement: Omit<StockMovement, 'id'>): void {
  if (!findRecord(state, 'inventory-item', movement.itemId) || !findRecord(state, 'gudang', movement.warehouseId)) {
    throw new Error('Item stok dan gudang harus tersedia.')
  }
  if (!Number.isFinite(movement.quantity) || movement.quantity === 0 || !Number.isFinite(movement.unitCost) || movement.unitCost < 0) {
    throw new Error('Kuantitas atau nilai stok tidak valid.')
  }
}

function checkStockSequence(movements: StockMovement[]): void {
  const balances = new Map<string, number>()
  for (const move of [...movements].sort((a, b) => a.date.localeCompare(b.date))) {
    const key = JSON.stringify([move.itemId, move.warehouseId])
    const balance = roundQuantity((balances.get(key) || 0) + move.quantity)
    if (balance < 0) throw new Error('Stok di gudang tidak mencukupi untuk tanggal transaksi tersebut.')
    balances.set(key, balance)
  }
}

export function moveStock(state: DemoState, movement: Omit<StockMovement, 'id'>): StockMovement {
  requireOpenPeriod(state, movement.date)
  const saved = { ...movement, id: newId(), quantity: roundQuantity(movement.quantity) }
  checkStockFields(state, saved)
  checkStockSequence([...state.movements.filter(move => move.itemId === saved.itemId && move.warehouseId === saved.warehouseId), saved])
  state.movements.push(saved)
  return saved
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function isValues(value: unknown): value is Values {
  return isObject(value) && Object.values(value).every(cell => typeof cell === 'string' || Number.isFinite(cell))
}
function isRow(value: unknown): value is Row {
  return isObject(value) && typeof value.id === 'string' && !!value.id && isValues(value.values)
    && (value.lines === undefined || (Array.isArray(value.lines) && value.lines.every(isValues)))
}
function uniqueIds(items: { id: string }[]): boolean {
  return new Set(items.map(item => item.id)).size === items.length
}

const systemAccounts = [
  ['kas', '1101', 'Kas', 'Aset'], ['bank', '1102', 'Bank', 'Aset'], ['piutang', '1103', 'Piutang Usaha', 'Aset'],
  ['persediaan', '1104', 'Persediaan', 'Aset'], ['aset-tetap', '1201', 'Aset Tetap', 'Aset'],
  ['akumulasi-penyusutan', '1202', 'Akumulasi Penyusutan', 'Aset'], ['utang', '2101', 'Utang Usaha', 'Liabilitas'],
  ['penerimaan-belum-ditagih', '2102', 'Penerimaan Belum Ditagih', 'Liabilitas'],
  ['kredit-pelanggan', '2103', 'Kredit Pelanggan', 'Liabilitas'], ['modal', '3101', 'Modal Pemilik', 'Ekuitas'],
  ['penjualan', '4101', 'Penjualan', 'Pendapatan'], ['retur-penjualan', '4102', 'Retur Penjualan', 'Pendapatan'],
  ['hpp', '5101', 'Harga Pokok Penjualan', 'Beban'], ['beban', '6101', 'Beban Operasional', 'Beban'],
  ['beban-penyusutan', '6102', 'Beban Penyusutan', 'Beban'], ['selisih-stok', '6103', 'Selisih Stok', 'Beban'],
  ['laba-rugi-pelepasan', '6104', 'Laba atau Rugi Pelepasan', 'Beban']
]

export const salesTaxAccountId = 'utang-pajak-penjualan'

export function isSystemAccount(id: string): boolean {
  return id === salesTaxAccountId || systemAccounts.some(([accountId]) => accountId === id)
}

export function isValidTaxRate(rate: Cell | undefined): rate is number {
  return typeof rate === 'number' && rate >= 0 && rate <= 100 && Math.round(rate * 100) / 100 === rate
}

export function isCashLedgerAccount(state: DemoState, id: string): boolean {
  return findRecord(state, 'daftar-akun', id)?.values.kind === 'Aset'
    && (id === 'kas' || id === 'bank' || !isSystemAccount(id))
    && !records(state, 'inventory-item').some(item => item.values.inventoryAccountId === id)
}

export const productAccountFields = [
  { key: 'salesAccountId', label: 'Akun penjualan', kind: 'Pendapatan', defaultId: 'penjualan' },
  { key: 'returnAccountId', label: 'Akun retur penjualan', kind: 'Pendapatan', defaultId: 'retur-penjualan' },
  { key: 'cogsAccountId', label: 'Akun HPP', kind: 'Beban', defaultId: 'hpp' }
] as const

export function productAccounts(values?: Values) {
  return {
    salesAccountId: s(values?.salesAccountId ?? 'penjualan'),
    returnAccountId: s(values?.returnAccountId ?? 'retur-penjualan'),
    cogsAccountId: s(values?.cogsAccountId ?? 'hpp')
  }
}

export function inventoryLedgerAccount(state: DemoState, itemId: string): string {
  return s(findRecord(state, 'inventory-item', itemId)?.values.inventoryAccountId ?? 'persediaan')
}

export function isInventoryLedgerAccount(state: DemoState, id: string): boolean {
  return findRecord(state, 'daftar-akun', id)?.values.kind === 'Aset'
    && (id === 'persediaan' || !isSystemAccount(id))
    && !records(state, 'rekening').some(row => row.values.accountId === id)
}

function validProductAccounts(state: DemoState, values: Values): boolean {
  const accounts = productAccounts(values)
  return productAccountFields.every(field =>
    findRecord(state, 'daftar-akun', accounts[field.key])?.values.kind === field.kind)
}

function checkTradeSnapshot(state: DemoState): boolean {
  const amountValid = (value: Cell | undefined): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
  function saleTotalsValid(values: Values, lines: Values[], base: number) {
    const { taxId, taxName, taxRate, taxBase, taxAmount, amount } = values
    if (taxId === undefined && taxName === undefined && taxRate === undefined && taxBase === undefined && taxAmount === undefined) {
      return base === amount && lines.every(line => line.allocatedTax === undefined)
    }
    if (typeof taxId !== 'string' || typeof taxName !== 'string' || !isValidTaxRate(taxRate)
      || taxBase !== base || !amountValid(taxAmount) || base + taxAmount !== amount) return false
    if (!taxId && (taxName || taxRate || taxAmount)) return false
    if (taxId && !taxName.trim()) return false
    if (!taxRate && taxAmount) return false
    return lines.every(line => {
      const allocation = line.allocatedTax ?? (taxId ? undefined : 0)
      return amountValid(allocation) && allocation <= n(line.lineAmount)
    }) && lines.reduce((sum, line) => sum + n(line.allocatedTax), 0) === taxAmount
  }
  function matchesSaleTax(values: Values, source: Values) {
    return s(values.taxId) === s(source.taxId) && s(values.taxName) === s(source.taxName)
      && n(values.taxRate) === n(source.taxRate)
  }
  function discountTotalsValid(values: Values, lines: Values[], invoice: boolean) {
    const { grossAmount, productDiscount, orderDiscount, invoiceDiscount } = values
    if (grossAmount === undefined && productDiscount === undefined && orderDiscount === undefined && invoiceDiscount === undefined
      && lines.every(line => line.grossAmount === undefined && line.productDiscount === undefined
        && line.allocatedOrderDiscount === undefined && line.allocatedInvoiceDiscount === undefined)) return true

    const orderTotal = invoice && orderDiscount === undefined ? 0 : orderDiscount
    const invoiceTotal = invoice ? invoiceDiscount : 0
    if (!amountValid(grossAmount) || !amountValid(productDiscount) || !amountValid(orderTotal) || !amountValid(invoiceTotal)) return false
    let grossSum = 0
    let productSum = 0
    let orderSum = 0
    let invoiceSum = 0
    for (const line of lines) {
      const { grossAmount: gross, productDiscount: product, allocatedOrderDiscount, allocatedInvoiceDiscount } = line
      const order = invoice && allocatedOrderDiscount === undefined ? 0 : allocatedOrderDiscount
      const billed = invoice ? allocatedInvoiceDiscount : 0
      if (!amountValid(gross) || !amountValid(product) || !amountValid(order) || !amountValid(billed)
        || gross - product - order - billed !== line.lineAmount) return false
      grossSum += gross
      productSum += product
      orderSum += order
      invoiceSum += billed
    }
    return grossSum === grossAmount && productSum === productDiscount && orderSum === orderTotal && invoiceSum === invoiceTotal
  }
  const documentTypes = [
    'quotation', 'sales-order', 'sales-invoice', 'sales-payment', 'sales-return', 'purchase-order',
    'good-receive', 'pembelian-tunai', 'pembelian-kredit', 'pembayaran-pemasok'
  ]
  const documentLines = new Set(documentTypes.filter(key => !['sales-payment', 'pembayaran-pemasok'].includes(key)))
  const paymentTotals = new Map<string, number>()
  const returnTotals = new Map<string, number>()
  const creditTotals = new Map<string, number>()
  const supplierPaymentTotals = new Map<string, number>()
  const total = (map: Map<string, number>, id: string, amount: number) => {
    map.set(id, (map.get(id) ?? 0) + amount)
  }
  for (const key of documentTypes) {
    const rows = records(state, key)
    if (new Set(rows.map(row => s(row.values.code).toLowerCase())).size !== rows.length) return false
    for (const row of rows) {
      const values = row.values
      if (!s(values.code).trim() || !isDate(values.date) || !amountValid(values.amount)) return false
      if (key === 'sales-payment' || key === 'sales-return') {
        const invoice = findRecord(state, 'sales-invoice', s(values.invoiceId))
        if (!invoice || values.date < s(invoice.values.date) || values.customerId !== invoice.values.customerId) return false
        if (key === 'sales-payment') {
          const paymentLines = row.lines ?? []
          if (paymentLines.length) {
            const paymentIds = paymentLines.map(line => s(line.paymentMethodId || line.accountId))
            if (new Set(paymentIds).size !== paymentIds.length
              || paymentLines.some(line => {
                const method = findRecord(state, 'metode-pembayaran', s(line.paymentMethodId))
                return !method || !amountValid(line.amount) || line.amount <= 0
                  || method.values.accountId !== line.accountId
                  || !findRecord(state, 'rekening', s(line.accountId))
              })
              || paymentLines.reduce((sum, line) => sum + n(line.amount), 0) !== values.amount) return false
          } else {
            const paymentMethod = values.paymentMethodId ? findRecord(state, 'metode-pembayaran', s(values.paymentMethodId)) : undefined
            if (!findRecord(state, 'rekening', s(values.accountId)) || !values.amount
              || (values.paymentMethodId && (!paymentMethod || paymentMethod.values.accountId !== values.accountId))) return false
          }
          if ((values.invoiceTaxAmount !== undefined || invoice.values.taxId)
            && values.invoiceTaxAmount !== n(invoice.values.taxAmount)) return false
          total(paymentTotals, invoice.id, values.amount)
        } else {
          if (!amountValid(values.customerCredit) || !amountValid(values.receivableReduction)
            || values.amount !== values.customerCredit + values.receivableReduction
            || !matchesSaleTax(values, invoice.values)) return false
          total(returnTotals, invoice.id, values.amount)
          total(creditTotals, invoice.id, values.customerCredit)
        }
      } else if (key === 'pembayaran-pemasok') {
        const bill = findRecord(state, 'pembelian-kredit', s(values.billId))
        if (!bill || values.date < s(bill.values.date) || values.supplierId !== bill.values.supplierId
          || !findRecord(state, 'rekening', s(values.accountId)) || !values.amount) return false
        total(supplierPaymentTotals, bill.id, values.amount)
      }
      if (key === 'pembelian-tunai' && !findRecord(state, 'rekening', s(values.accountId))) return false
      if (!documentLines.has(key)) continue
      const sale = key.startsWith('sales-') || key === 'quotation'
      if (!row.lines?.length) {
        if (key !== 'pembelian-tunai' || values.receiptId || !amountValid(values.amount) || n(values.amount) <= 0) return false
        const expense = findRecord(state, 'daftar-akun', s(values.expenseAccountId))
        if (!expense || s(expense.values.kind) !== 'Beban') return false
        continue
      }
      const needsWarehouse = !sale || row.lines.some(line => s(line.itemId))
      if ((needsWarehouse || values.warehouseId) && !findRecord(state, 'gudang', s(values.warehouseId))) return false
      if (sale) {
        if (values.customerId && !findRecord(state, 'pelanggan', s(values.customerId))) return false
      } else if (key !== 'pembelian-tunai' && !findRecord(state, 'pemasok', s(values.supplierId))) return false
      if (!row.lines.every(line => {
        if (!amountValid(line.lineAmount) || typeof line.quantity !== 'number' || line.quantity <= 0) return false
        if (sale && !findRecord(state, 'produk', s(line.productId))) return false
        if (s(line.itemId)) return !!findRecord(state, 'inventory-item', s(line.itemId))
        return sale && (line.stockQuantity ?? 0) === 0 && (line.costAmount ?? 0) === 0 && !line.inventoryAccountId
      })) return false
      const base = row.lines.reduce((sum, line) => sum + n(line.lineAmount), 0)
      if (sale ? !saleTotalsValid(values, row.lines, base) : base !== values.amount) return false
      if ((key === 'sales-invoice' || key === 'sales-return') && n(values.taxAmount) > 0
        && !findRecord(state, 'daftar-akun', salesTaxAccountId)) return false
      if (key === 'sales-order' && values.quotationId) {
        const quotation = findRecord(state, 'quotation', s(values.quotationId))
        if (!quotation || quotation.values.orderId !== row.id || quotation.values.status !== 'Dikonversi'
          || quotation.values.customerId !== values.customerId || !matchesSaleTax(values, quotation.values)) return false
      }
      if ((key === 'sales-order' || key === 'sales-invoice') && !discountTotalsValid(values, row.lines, key === 'sales-invoice')) return false
    }
  }
  for (const row of records(state, 'sales-invoice')) {
    const { orderId, amount, paid, returned, balance, customerCredit } = row.values
    const order = orderId ? findRecord(state, 'sales-order', s(orderId)) : undefined
    if ((orderId && (!order || order.values.customerId !== row.values.customerId || !matchesSaleTax(row.values, order.values))) || paid !== (paymentTotals.get(row.id) ?? 0)
      || returned !== (returnTotals.get(row.id) ?? 0) || customerCredit !== (creditTotals.get(row.id) ?? 0)
      || n(paid) > n(amount) || n(returned) > n(amount) || !amountValid(balance)
      || balance !== n(amount) - n(paid) - n(returned) + n(customerCredit)) return false
  }
  const billedReceipts = new Set<string>()
  for (const key of ['pembelian-tunai', 'pembelian-kredit']) {
    for (const row of records(state, key)) {
      const { amount, balance, paid } = row.values
      if (paid !== (key === 'pembelian-tunai' ? amount : supplierPaymentTotals.get(row.id) ?? 0)
        || balance !== n(amount) - n(paid) || n(balance) < 0) return false
      const receiptId = s(row.values.receiptId)
      if (!receiptId) continue
      const receipt = findRecord(state, 'good-receive', receiptId)
      if (!receipt || receipt.values.billId !== row.id || receipt.values.billType !== key
        || receipt.values.amount !== amount || billedReceipts.has(receiptId)) return false
      billedReceipts.add(receiptId)
    }
  }
  return records(state, 'good-receive').every(row => findRecord(state, 'purchase-order', s(row.values.orderId))
    && (!!row.values.billId === billedReceipts.has(row.id)))
}

export function validateSnapshot(value: unknown, { allowEmptyBank = false } = {}): DemoState {
  const invalid = () => new Error('Cadangan data tidak valid atau versi belum didukung.')
  if (!isObject(value) || value.version !== 1 || !isObject(value.records)
    || !Array.isArray(value.journal) || !Array.isArray(value.movements) || !Array.isArray(value.activity)
    || !Object.entries(value.records).every(([key, rows]) =>
      /^[a-z][a-z0-9-]*$/.test(key) && Array.isArray(rows) && rows.every(isRow) && uniqueIds(rows))) throw invalid()
  const state = value as DemoState
  const required = ['profil-usaha', 'daftar-akun', 'periode-akuntansi', ...(allowEmptyBank ? [] : ['rekening'])]
  if (required.some(key => !records(state, key).length)) throw invalid()
  if (systemAccounts.some(([id, , , kind]) => findRecord(state, 'daftar-akun', id)?.values.kind !== kind)) throw invalid()
  const salesTaxAccount = findRecord(state, 'daftar-akun', salesTaxAccountId)
  if (salesTaxAccount && salesTaxAccount.values.kind !== 'Liabilitas') throw invalid()
  if (records(state, 'inventory-item').some(row =>
    !isInventoryLedgerAccount(state, inventoryLedgerAccount(state, row.id)))) throw invalid()
  if (records(state, 'produk').some(row => (s(row.values.itemId)
    ? !findRecord(state, 'inventory-item', s(row.values.itemId)) : !!row.lines?.length)
    || !validProductAccounts(state, row.values)
    || row.lines?.some(line => !findRecord(state, 'inventory-item', s(line.itemId))
      || !findRecord(state, 'satuan-barang', s(line.unitId)) || !(n(line.quantity) > 0)))) throw invalid()
  if (records(state, 'sales-invoice').some(row => row.lines?.some(line =>
    !validProductAccounts(state, line) || (line.inventoryAccountId !== undefined
      && line.inventoryAccountId !== inventoryLedgerAccount(state, s(line.itemId)))))) throw invalid()
  if (!checkTradeSnapshot(state)) throw invalid()
  const periods = records(state, 'periode-akuntansi')
  if (periods.some((row, index) => {
    const { startDate, endDate, status } = row.values
    return !isDate(startDate) || !isDate(endDate) || startDate > endDate
      || (status !== 'Terbuka' && status !== 'Ditutup')
      || periods.slice(index + 1).some(other => startDate <= s(other.values.endDate) && endDate >= s(other.values.startDate))
  })) throw invalid()
  const bankAccounts = records(state, 'rekening').map(account => s(account.values.accountId))
  if (new Set(bankAccounts).size !== bankAccounts.length
    || !bankAccounts.every(accountId => isCashLedgerAccount(state, accountId))) throw invalid()
  if ((!allowEmptyBank || records(state, 'rekening').length)
    && records(state, 'metode-pembayaran').some(method => !findRecord(state, 'rekening', s(method.values.accountId)))) throw invalid()
  try {
    for (const entry of state.journal) {
      if (!entry || typeof entry.id !== 'string' || !isDate(entry.date)
        || typeof entry.source !== 'string' || typeof entry.description !== 'string' || !Array.isArray(entry.lines)) throw invalid()
      checkJournal(state, entry.lines)
    }
    for (const move of state.movements) {
      if (!move || typeof move.id !== 'string' || !isDate(move.date)
        || typeof move.reference !== 'string' || typeof move.description !== 'string') throw invalid()
      checkStockFields(state, move)
    }
    checkStockSequence(state.movements)
    if (!state.activity.every(entry => entry && typeof entry.id === 'string'
      && isDate(entry.date) && typeof entry.description === 'string')) throw invalid()
    if (![state.journal, state.movements, state.activity].every(list => uniqueIds(list))) throw invalid()
  } catch {
    throw invalid()
  }
  return state
}

export function seedDemo(): DemoState {
  const state: DemoState = { version: 1, records: {}, journal: [], movements: [], activity: [] }
  const date = today()
  const year = new Date().getFullYear()
  saveRecord(state, 'periode-akuntansi', { name: String(year), startDate: `${year}-01-01`, endDate: `${year}-12-31`, status: 'Terbuka' }, undefined, 'period-1')
  saveRecord(state, 'profil-usaha', { name: 'Kedai Rupa', owner: 'Dewi Lestari', email: 'halo@example.com', phone: '0812 0000 0000', address: 'Makassar, Sulawesi Selatan', currency: 'IDR' }, undefined, 'business')
  for (const [id, code, name, kind] of systemAccounts) saveRecord(state, 'daftar-akun', { code, name, kind }, undefined, id)
  saveRecord(state, 'rekening', { name: 'Kas Toko', code: 'KAS', accountId: 'kas', type: 'Kas' }, undefined, 'cash-1')
  saveRecord(state, 'rekening', { name: 'Bank Operasional', code: 'BANK', accountId: 'bank', type: 'Bank' }, undefined, 'bank-1')
  saveRecord(state, 'metode-pembayaran', { name: 'Tunai', code: 'CASH', accountId: 'cash-1' }, undefined, 'payment-cash')
  saveRecord(state, 'metode-pembayaran', { name: 'Transfer Bank', code: 'BANK', accountId: 'bank-1' }, undefined, 'payment-bank')
  saveRecord(state, 'pengaturan-dokumen', { documentTemplate: 'classic', defaultCustomerId: 'cust-1' }, undefined, 'default')
  saveRecord(state, 'pelanggan', { name: 'Kopi Selatan', code: 'PLG-001', phone: '0812 0000 1001', city: 'Makassar' }, undefined, 'cust-1')
  saveRecord(state, 'pelanggan', { name: 'Ruang Seduh', code: 'PLG-002', city: 'Gowa' }, undefined, 'cust-2')
  saveRecord(state, 'pemasok', { name: 'Mitra Pangan', code: 'PMS-001', city: 'Makassar' }, undefined, 'sup-1')
  saveRecord(state, 'gudang', { name: 'Gudang Utama', code: 'GD-01', location: 'Makassar' }, undefined, 'wh-1')
  saveRecord(state, 'gudang', { name: 'Rak Toko', code: 'GD-02', location: 'Makassar' }, undefined, 'wh-2')
  saveRecord(state, 'kategori-inventory', { name: 'Bahan Baku', code: 'BAHAN' }, undefined, 'cat-raw')
  saveRecord(state, 'kategori-inventory', { name: 'Barang Jadi', code: 'JADI' }, undefined, 'cat-finished')
  saveRecord(state, 'satuan-barang', { name: 'Buah', code: 'pcs' }, undefined, 'unit-pcs')
  saveRecord(state, 'satuan-barang', { name: 'Kilogram', code: 'kg' }, undefined, 'unit-kg')
  saveRecord(state, 'satuan-barang', { name: 'Gram', code: 'g' }, undefined, 'unit-g')
  saveRecord(state, 'inventory-item', { name: 'Biji Kopi Arabika', code: 'ITM-001', categoryId: 'cat-raw', unitId: 'unit-kg', unitCost: 65000, minimum: 10, warehouseId: 'wh-1' }, undefined, 'raw-1')
  saveRecord(state, 'inventory-item', { name: 'Kantong Kopi 250 g', code: 'ITM-002', categoryId: 'cat-raw', unitId: 'unit-pcs', unitCost: 2500, minimum: 50, warehouseId: 'wh-1' }, undefined, 'raw-2')
  saveRecord(state, 'inventory-item', { name: 'Kopi Rupa 250 g', code: 'ITM-003', categoryId: 'cat-finished', unitId: 'unit-pcs', unitCost: 18750, minimum: 25, warehouseId: 'wh-1' }, undefined, 'finished-1')
  saveRecord(state, 'produk', { name: 'Kopi Rupa 250 g', code: 'PRD-001', price: 48000, itemId: 'finished-1' },
    [{ itemId: 'raw-1', quantity: 0.25, unitId: 'unit-kg' }, { itemId: 'raw-2', quantity: 1, unitId: 'unit-pcs' }], 'prod-1')
  let inventory = 0
  for (const [itemId, count] of [['raw-1', 45], ['raw-2', 42], ['finished-1', 76]] as const) {
    const unitCost = n(findRecord(state, 'inventory-item', itemId)?.values.unitCost)
    inventory += count * unitCost
    moveStock(state, { date, itemId, warehouseId: 'wh-1', quantity: count, unitCost, reference: 'AWAL-001', description: 'Persediaan awal demo' })
  }
  postJournal(state, { date, source: 'saldo-awal', description: 'Saldo awal demo', lines: [
    { accountId: 'kas', debit: 2_350_000, credit: 0 },
    { accountId: 'bank', debit: 12_450_000, credit: 0 },
    { accountId: 'persediaan', debit: inventory, credit: 0 },
    { accountId: 'modal', debit: 0, credit: 14_800_000 + inventory }
  ] })
  state.activity.push({ id: newId(), date, description: 'Data demo Kedai Rupa disiapkan' })
  return state
}
