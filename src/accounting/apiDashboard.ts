import { accountBalance, findRecord, inventoryValue, n, records, rupiah, s, stockOnHand, today, type DemoState, type JournalEntry } from './model'

export function dashboard(state: DemoState) {
  const business = records(state, 'profil-usaha')[0]?.values
  const date = today()
  const accounts = records(state, 'rekening')
  const cashBalance = (type: string) => accounts.filter(row => row.values.type === type)
    .reduce((total, row) => total + accountBalance(state, s(row.values.accountId)), 0)
  const cash = cashBalance('Kas')
  const bank = cashBalance('Bank')
  const purchases = [...records(state, 'pembelian-tunai'), ...records(state, 'pembelian-kredit')]
  const salesByMonth = new Map<string, number>()
  const purchasesByMonth = new Map<string, number>()
  let latestMonth = date.slice(0, 7)
  function saleLines(entry: JournalEntry) {
    return entry.lines.filter(line => entry.source === 'sales-invoice' || entry.source === 'sales-return'
      ? findRecord(state, 'daftar-akun', line.accountId)?.values.kind === 'Pendapatan'
      : line.accountId === 'penjualan' || line.accountId === 'retur-penjualan')
  }
  let netSales = 0
  for (const entry of state.journal) {
    const month = entry.date.slice(0, 7)
    const lines = saleLines(entry)
    netSales += lines.reduce((sum, line) => sum + line.credit - line.debit, 0)
    const sales = entry.source === 'sales-return' ? 0 : lines.reduce((sum, line) =>
      entry.source === 'sales-invoice' || line.accountId === 'penjualan' ? sum + line.credit : sum, 0)
    salesByMonth.set(month, (salesByMonth.get(month) ?? 0) + sales)
    if (sales > 0 && month > latestMonth) latestMonth = month
  }
  let purchaseTotal = 0
  for (const row of purchases) {
    const amount = n(row.values.amount)
    purchaseTotal += amount
    const month = s(row.values.date).slice(0, 7)
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) continue
    purchasesByMonth.set(month, (purchasesByMonth.get(month) ?? 0) + amount)
    if (month > latestMonth) latestMonth = month
  }
  const anchor = new Date(`${latestMonth}-01T12:00:00`)
  const shortMonth = new Intl.DateTimeFormat('id-ID', { month: 'short' })
  const monthAndYear = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const month = new Date(anchor.getFullYear(), anchor.getMonth() + index - 5, 1)
    const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
    const sales = salesByMonth.get(key) ?? 0
    const spend = purchasesByMonth.get(key) ?? 0
    return {
      key, label: shortMonth.format(month), sales, spend,
      description: `${monthAndYear.format(month)}, penjualan ${rupiah(sales)}, pembelian ${rupiah(spend)}`
    }
  })
  const items = records(state, 'inventory-item').map(row => {
    const unit = findRecord(state, 'satuan-barang', s(row.values.unitId))
    return {
      id: row.id, name: s(row.values.name), unit: s(unit?.values.code || unit?.values.name),
      count: stockOnHand(state, row.id), minimum: n(row.values.minimum)
    }
  })
  const lowStock = items.filter(item => item.count <= item.minimum)
    .sort((first, second) => first.count / Math.max(1, first.minimum) - second.count / Math.max(1, second.minimum))
  const activity = [...state.activity].reverse().sort((first, second) => second.date.localeCompare(first.date)).slice(0, 4)
  const netProfit = records(state, 'daftar-akun').filter(row => ['Pendapatan', 'Beban'].includes(s(row.values.kind)))
    .reduce((sum, row) => sum - accountBalance(state, row.id), 0)
  const receivables = accountBalance(state, 'piutang')
  const payables = 0 - accountBalance(state, 'utang')
  return {
    date, name: s(business?.name) || 'usaha Anda', cash, bank, cashAndBank: cash + bank,
    netSales, purchaseTotal, netProfit, receivables, payables, stockValue: inventoryValue(state),
    monthly, items, lowStock, activity
  }
}
