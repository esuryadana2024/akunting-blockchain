<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { accountBalance, findRecord, inventoryValue, n, quantity, records, rupiah, s, stockOnHand, today, type JournalEntry } from './model'
import { useDemo } from './store'
import { canOpenPath, currentAccount } from './accountAccess'

const props = defineProps<{ enforceAccount?: boolean }>()

function canOpen(path: string): boolean {
  return !props.enforceAccount || canOpenPath(currentAccount.value, path)
}


const { state, warning } = useDemo()
const date = new Date(`${today()}T12:00:00`)
const fullDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' })
const shortDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const shortMonth = new Intl.DateTimeFormat('id-ID', { month: 'short' })
const monthAndYear = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })
const compactNumber = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 })
const name = computed(() => s(records(state.value, 'profil-usaha')[0]?.values.name) || 'usaha Anda')

const shortcuts = computed(() => [
  { label: 'Invoice Penjualan', icon: 'la-file-invoice-dollar', path: '/penjualan/sales-invoice' },
  { label: 'Pembelian Tunai', icon: 'la-shopping-cart', path: '/pembelian/pembelian-tunai' },
  { label: 'Jurnal Umum', icon: 'la-book', path: '/akuntansi/jurnal-umum' },
  { label: 'Stock Opname', icon: 'la-boxes', path: '/inventory/stock-opname' },
].filter(shortcut => canOpen(shortcut.path)))

function cashBalance(type: string) {
  const keys = new Set(records(state.value, 'rekening')
    .filter((row) => row.values.type === type)
    .map((row) => s(row.values.accountId)))
  return [...keys].reduce((total, key) => total + accountBalance(state.value, key), 0)
}

const cash = computed(() => cashBalance('Kas'))
const bank = computed(() => cashBalance('Bank'))
const purchases = computed(() => [
  ...records(state.value, 'pembelian-tunai'),
  ...records(state.value, 'pembelian-kredit'),
])
const purchaseTotal = computed(() => purchases.value.reduce((sum, row) => sum + n(row.values.amount), 0))
function saleLines(entry: JournalEntry) {
  return entry.lines.filter(line => {
    if (entry.source === 'sales-invoice' || entry.source === 'sales-return') {
      return findRecord(state.value, 'daftar-akun', line.accountId)?.values.kind === 'Pendapatan'
    }
    return line.accountId === 'penjualan' || line.accountId === 'retur-penjualan'
  })
}
const netSales = computed(() => state.value.journal.reduce((total, entry) =>
  total + saleLines(entry).reduce((sum, line) => sum + line.credit - line.debit, 0), 0))
const netProfit = computed(() => records(state.value, 'daftar-akun').reduce((total, account) => {
  const kind = account.values.kind
  return kind === 'Pendapatan' || kind === 'Beban' ? total - accountBalance(state.value, account.id) : total
}, 0))

const metrics = computed(() => [
  { label: 'Penjualan Bersih', value: netSales.value, icon: 'la-chart-line', tone: 'green', path: '/laporan/laporan-penjualan' },
  { label: 'Pembelian', value: purchaseTotal.value, icon: 'la-shopping-bag', tone: 'blue', path: '/laporan/laporan-pembelian' },
  { label: 'Piutang Usaha', value: accountBalance(state.value, 'piutang'), icon: 'la-hand-holding-usd', tone: 'amber', path: '/laporan/laporan-piutang' },
  { label: 'Utang Usaha', value: 0 - accountBalance(state.value, 'utang'), icon: 'la-receipt', tone: 'violet', path: '/laporan/laporan-utang' },
  { label: 'Laba Bersih', value: netProfit.value, icon: 'la-coins', tone: 'green', path: '/laporan/laba-rugi' },
])

const items = computed(() => records(state.value, 'inventory-item').map((row) => {
  const count = stockOnHand(state.value, row.id)
  const unit = findRecord(state.value, 'satuan-barang', s(row.values.unitId))
  return {
    id: row.id,
    name: s(row.values.name),
    unit: s(unit?.values.code || unit?.values.name),
    count,
    minimum: n(row.values.minimum),
  }
}))
const stockValue = computed(() => inventoryValue(state.value))
const lowStock = computed(() => items.value
  .filter((item) => item.count <= item.minimum)
  .sort((first, second) => first.count / Math.max(1, first.minimum) - second.count / Math.max(1, second.minimum)))

const monthly = computed(() => {
  const salesByMonth = new Map<string, number>()
  const purchasesByMonth = new Map<string, number>()
  let latestMonth = today().slice(0, 7)
  for (const entry of state.value.journal) {
    const month = entry.date.slice(0, 7)
    const sales = entry.source === 'sales-return' ? 0 : saleLines(entry)
      .reduce((sum, line) => entry.source === 'sales-invoice' || line.accountId === 'penjualan' ? sum + line.credit : sum, 0)
    salesByMonth.set(month, (salesByMonth.get(month) ?? 0) + sales)
    if (sales > 0 && month > latestMonth) latestMonth = month
  }
  for (const row of purchases.value) {
    const month = s(row.values.date).slice(0, 7)
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) continue
    purchasesByMonth.set(month, (purchasesByMonth.get(month) ?? 0) + n(row.values.amount))
    if (month > latestMonth) latestMonth = month
  }
  const anchor = new Date(`${latestMonth}-01T12:00:00`)
  return Array.from({ length: 6 }, (_, index) => {
    const month = new Date(anchor.getFullYear(), anchor.getMonth() + index - 5, 1)
    const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
    const sales = salesByMonth.get(key) ?? 0
    const spend = purchasesByMonth.get(key) ?? 0
    return {
      key,
      label: shortMonth.format(month),
      sales,
      spend,
      description: `${monthAndYear.format(month)}, penjualan ${rupiah(sales)}, pembelian ${rupiah(spend)}`,
    }
  })
})
const scale = computed(() => {
  const peak = Math.max(...monthly.value.flatMap(({ sales, spend }) => [sales, spend]))
  if (peak <= 0) return 1_000_000
  const step = 10 ** Math.floor(Math.log10(peak))
  return Math.ceil(peak / step) * step
})
const recentActivity = computed(() => [...state.value.activity].reverse()
  .sort((first, second) => second.date.localeCompare(first.date)).slice(0, 4))
</script>

<template>
  <div class="sia-dashboard">
    <div class="dashboard-heading">
      <div>
        <h1>Dashboard</h1>
        <p>Ringkasan keuangan dan persediaan {{ name }}.</p>
      </div>
      <time class="dashboard-date" :datetime="today()">
        <i class="las la-calendar-alt" aria-hidden="true"></i>
        {{ fullDate.format(date) }}
      </time>
    </div>

    <p v-if="warning" class="dashboard-warning" role="alert">{{ warning }}</p>

    <div class="dashboard-overview" :class="{ 'dashboard-overview--single': !shortcuts.length }">
      <section class="dashboard-cash" aria-labelledby="dashboard-cash-title">
        <div class="dashboard-cash-top">
          <div class="dashboard-cash-icon"><i class="las la-wallet" aria-hidden="true"></i></div>
          <RouterLink v-if="canOpen('/laporan/laporan-kas-bank')" to="/laporan/laporan-kas-bank">Laporan Kas dan Bank <i class="las la-arrow-right" aria-hidden="true"></i></RouterLink>
        </div>
        <h2 id="dashboard-cash-title">Saldo Kas dan Bank</h2>
        <p class="dashboard-cash-value">{{ rupiah(cash + bank) }}</p>
        <dl class="dashboard-cash-split">
          <div><dt>Kas</dt><dd>{{ rupiah(cash) }}</dd></div>
          <div><dt>Bank</dt><dd>{{ rupiah(bank) }}</dd></div>
        </dl>
      </section>

      <section v-if="shortcuts.length" class="dashboard-panel dashboard-shortcuts" aria-labelledby="dashboard-shortcut-title">
        <div class="dashboard-panel-head">
          <h2 id="dashboard-shortcut-title">Akses Cepat</h2>
        </div>
        <div class="dashboard-shortcut-grid">
          <RouterLink v-for="shortcut in shortcuts" :key="shortcut.path" :to="shortcut.path" class="dashboard-shortcut">
            <i class="las" :class="shortcut.icon" aria-hidden="true"></i>
            <span>{{ shortcut.label }}</span>
            <i class="las la-angle-right dashboard-shortcut-arrow" aria-hidden="true"></i>
          </RouterLink>
        </div>
      </section>
    </div>

    <section class="dashboard-metrics" aria-label="Ringkasan keuangan seluruh periode">
      <component v-for="metric in metrics" :key="metric.path" :is="canOpen(metric.path) ? RouterLink : 'div'"
        :to="canOpen(metric.path) ? metric.path : undefined" class="dashboard-metric">
        <span class="dashboard-metric-top">
          <span class="dashboard-metric-icon" :class="`dashboard-metric-icon--${metric.tone}`"><i class="las" :class="metric.icon" aria-hidden="true"></i></span>
          <i v-if="canOpen(metric.path)" class="las la-arrow-right dashboard-metric-arrow" aria-hidden="true"></i>
        </span>
        <span class="dashboard-metric-label">{{ metric.label }}</span>
        <strong>{{ rupiah(metric.value) }}</strong>
      </component>
    </section>

    <div class="dashboard-details">
      <section class="dashboard-panel dashboard-chart" aria-labelledby="dashboard-chart-title">
        <div class="dashboard-panel-head">
          <div>
            <h2 id="dashboard-chart-title">Penjualan dan Pembelian</h2>
            <p>6 bulan terakhir</p>
          </div>
          <div class="dashboard-chart-key" aria-hidden="true">
            <span><i></i> Penjualan bruto</span><span><i></i> Pembelian</span>
          </div>
        </div>
        <div class="dashboard-chart-area" role="img" :aria-label="monthly.map((month) => month.description).join('. ')">
          <div class="dashboard-chart-axis" aria-hidden="true">
            <span v-for="ratio in [1, 0.75, 0.5, 0.25, 0]" :key="ratio">{{ compactNumber.format(scale * ratio) }}</span>
          </div>
          <div class="dashboard-chart-columns" aria-hidden="true">
            <div v-for="month in monthly" :key="month.key" class="dashboard-chart-month" :title="month.description">
              <div class="dashboard-chart-pair">
                <div :style="{ height: `${100 * month.sales / scale}%` }"></div>
                <div :style="{ height: `${100 * month.spend / scale}%` }"></div>
              </div>
              <span>{{ month.label }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="dashboard-panel dashboard-inventory" aria-labelledby="dashboard-stock-title">
        <div class="dashboard-panel-head">
          <h2 id="dashboard-stock-title">Persediaan</h2>
          <RouterLink v-if="canOpen('/laporan/laporan-persediaan')" class="dashboard-text-link" to="/laporan/laporan-persediaan">Lihat laporan <i class="las la-arrow-right" aria-hidden="true"></i></RouterLink>
        </div>
        <div class="dashboard-stock-summary">
          <div><span>Nilai stok</span><strong>{{ rupiah(stockValue) }}</strong></div>
          <div><span>Jenis item</span><strong>{{ quantity(items.length) }}</strong></div>
        </div>
        <div class="dashboard-stock-alert" :class="{ 'dashboard-stock-alert--clear': !lowStock.length }">
          <i class="las" :class="lowStock.length ? 'la-exclamation-triangle' : 'la-check-circle'" aria-hidden="true"></i>
          <div>
            <h3>Peringatan Stok Minimum</h3>
            <p v-if="lowStock.length">{{ quantity(lowStock.length) }} item mencapai batas minimum</p>
            <p v-else>Semua item di atas stok minimum</p>
          </div>
        </div>
        <ul v-if="lowStock.length" class="dashboard-stock-list">
          <li v-for="item in lowStock.slice(0, 3)" :key="item.id">
            <span>{{ item.name }}</span>
            <span>{{ quantity(item.count) }} / {{ quantity(item.minimum) }} {{ item.unit }}</span>
          </li>
        </ul>
        <RouterLink v-if="lowStock.length > 3 && canOpen('/inventory/inventory-item')" class="dashboard-text-link" to="/inventory/inventory-item">Lihat semua item <i class="las la-arrow-right" aria-hidden="true"></i></RouterLink>
      </section>
    </div>

    <section class="dashboard-panel dashboard-activity" aria-labelledby="dashboard-activity-title">
      <div class="dashboard-panel-head">
        <h2 id="dashboard-activity-title">Aktivitas Terkini</h2>
        <RouterLink v-if="canOpen('/pengaturan/riwayat-aktivitas')" class="dashboard-text-link" to="/pengaturan/riwayat-aktivitas">Lihat riwayat <i class="las la-arrow-right" aria-hidden="true"></i></RouterLink>
      </div>
      <ul v-if="recentActivity.length" class="dashboard-activity-list">
        <li v-for="activity in recentActivity" :key="activity.id">
          <i class="las la-history" aria-hidden="true"></i>
          <span>{{ activity.description }}</span>
          <time :datetime="activity.date">{{ shortDate.format(new Date(`${activity.date}T12:00:00`)) }}</time>
        </li>
      </ul>
      <p v-else>Belum ada aktivitas tercatat.</p>
    </section>
  </div>
</template>

<style scoped>
.sia-dashboard {
  display: grid;
  gap: 17px;
  color: var(--sia-ink);
}

.dashboard-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 4px;
}

.dashboard-heading h1 {
  margin: 0;
  color: var(--sia-ink);
  font-size: clamp(28px, 3vw, 35px);
  font-weight: 780;
  line-height: 1.1;
  letter-spacing: -.045em;
}

.dashboard-heading p {
  margin: 6px 0 0;
  color: var(--sia-muted);
  font-size: 13px;
}

.dashboard-date {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 7px;
  padding: 7px 10px;
  border: 1px solid var(--sia-line);
  border-radius: 8px;
  background: var(--sia-surface);
  color: var(--sia-muted);
  font-size: 11px;
  font-weight: 650;
}

.dashboard-date .las {
  color: var(--sia-accent);
  font-size: 15px;
}

.dashboard-warning {
  margin: 0;
  padding: 10px 13px;
  border: 1px solid #eaddba;
  border-radius: 10px;
  background: #fff8e6;
  color: #745016;
}

.dashboard-overview,
.dashboard-details {
  display: grid;
  grid-template-columns: minmax(0, 1.54fr) minmax(0, 1fr);
  gap: 17px;
}

.dashboard-overview.dashboard-overview--single { grid-template-columns: minmax(0, 1fr); }

.dashboard-cash {
  overflow: hidden;
  min-width: 0;
  padding: 15px 18px 14px;
  border-radius: 15px;
  background:
    repeating-radial-gradient(circle at 105% 118%, transparent 0 22px, rgb(180 250 224 / 9%) 23px 24px, transparent 25px 40px),
    linear-gradient(110deg, #0c3c32 5%, #11634f 100%);
  color: #f4fffa;
  box-shadow: 0 5px 14px rgb(8 58 46 / 12%);
}

.dashboard-cash-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.dashboard-cash-icon {
  display: grid;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  place-items: center;
  border: 1px solid rgb(179 244 222 / 30%);
  border-radius: 8px;
  background: rgb(148 236 204 / 14%);
  color: #a2f4d3;
  font-size: 19px;
}

.dashboard-cash-top a,
.dashboard-text-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 750;
  line-height: 1.2;
  text-decoration: none;
}

.dashboard-cash-top a {
  color: #d2fae9;
}

.dashboard-cash-top a:hover,
.dashboard-text-link:hover {
  text-decoration: underline;
}

.dashboard-cash h2 {
  margin: 0 0 4px;
  color: #bce7d8;
  font-size: 12px;
  font-weight: 650;
}

.dashboard-cash-value {
  margin: 0 0 12px;
  color: #fff;
  font-size: clamp(29px, 3.2vw, 43px);
  font-weight: 780;
  line-height: 1.1;
  letter-spacing: -.045em;
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}

.dashboard-cash-split {
  display: flex;
  flex-wrap: wrap;
  gap: 7px 12px;
  margin: 0;
}

.dashboard-cash-split > div {
  display: inline-flex;
  align-items: baseline;
  gap: 7px;
  padding: 5px 9px;
  border: 1px solid rgb(183 251 227 / 20%);
  border-radius: 6px;
  background: rgb(9 43 33 / 19%);
  font-size: 11px;
  line-height: 1.4;
}

.dashboard-cash-split dt { color: #bce7d8; font-weight: 600; }
.dashboard-cash-split dd { margin: 0; color: #f4fffa; font-weight: 700; }

.dashboard-panel,
.dashboard-metric {
  min-width: 0;
  border: 1px solid var(--sia-line);
  border-radius: 14px;
  background: var(--sia-surface);
  box-shadow: 0 2px 4px rgb(28 57 47 / 3%);
}

.dashboard-panel { padding: 15px 16px; }

.dashboard-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 9px;
  margin-bottom: 11px;
}

.dashboard-panel-head h2 {
  margin: 0;
  color: var(--sia-ink);
  font-size: 15px;
  font-weight: 750;
  line-height: 1.25;
  letter-spacing: -.017em;
}

.dashboard-panel-head p,
.dashboard-activity > p {
  margin: 4px 0 0;
  color: var(--sia-muted);
  font-size: 12px;
}

.dashboard-shortcuts {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.dashboard-shortcut-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.dashboard-shortcut {
  display: flex;
  min-height: 45px;
  align-items: center;
  gap: 7px;
  padding: 6px 8px;
  border: 1px solid #e4ece8;
  border-radius: 8px;
  background: #f7faf8;
  color: var(--sia-ink);
  font-size: 11px;
  font-weight: 650;
  line-height: 1.2;
  text-decoration: none;
}

.dashboard-shortcut:hover {
  border-color: #9bd2c2;
  background: #ecf8f3;
  color: #085746;
}

.dashboard-shortcut > i:first-child { flex: 0 0 auto; color: var(--sia-accent); font-size: 16px; }
.dashboard-shortcut-arrow { margin-inline-start: auto; color: var(--sia-muted); font-size: 10px; }

.dashboard-metrics {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
}

.dashboard-metric {
  display: flex;
  flex-direction: column;
  padding: 12px 13px;
  color: var(--sia-ink);
  text-decoration: none;
}

.dashboard-metric[href]:hover { border-color: #93cbbc; color: #0b5e4c; }

.dashboard-metric-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 7px;
}

.dashboard-metric-icon {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border-radius: 8px;
  font-size: 17px;
}

.dashboard-metric-icon--green { background: #e4f6eb; color: #0b7056; }
.dashboard-metric-icon--blue { background: #e8f2fb; color: #256599; }
.dashboard-metric-icon--amber { background: #fdf1d9; color: #8a5d15; }
.dashboard-metric-icon--violet { background: #f0eafa; color: #7246a1; }
.dashboard-metric-arrow { color: #6e8b80; font-size: 13px; }
.dashboard-metric-label { color: var(--sia-muted); font-size: 11px; font-weight: 650; }

.dashboard-metric strong {
  margin-top: 2px;
  font-size: clamp(15px, 1.55vw, 20px);
  font-weight: 770;
  line-height: 1.2;
  letter-spacing: -.035em;
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}

.dashboard-chart .dashboard-panel-head { align-items: flex-start; }

.dashboard-chart-key {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px 10px;
  color: var(--sia-muted);
  font-size: 10px;
  font-weight: 650;
}

.dashboard-chart-key span { display: inline-flex; align-items: center; gap: 4px; }
.dashboard-chart-key i { width: 8px; height: 8px; border-radius: 2px; background: #1a9477; }
.dashboard-chart-key span + span i { background: #96c9bc; }

.dashboard-chart-area {
  display: grid;
  grid-template-columns: minmax(28px, auto) minmax(0, 1fr);
  gap: 8px;
  margin-top: 12px;
  color: var(--sia-muted);
  font-size: 10px;
}

.dashboard-chart-axis {
  display: flex;
  height: 141px;
  flex-direction: column;
  justify-content: space-between;
  text-align: end;
}

.dashboard-chart-axis span:first-child { transform: translateY(-5px); }
.dashboard-chart-axis span:last-child { transform: translateY(5px); }

.dashboard-chart-columns {
  display: grid;
  min-width: 0;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  background: repeating-linear-gradient(to bottom, #e4ece8 0 1px, transparent 1px 35px) left top / 100% 141px no-repeat;
}

.dashboard-chart-month { display: grid; min-width: 0; justify-items: center; gap: 6px; }

.dashboard-chart-pair {
  display: flex;
  width: 100%;
  height: 140px;
  align-items: flex-end;
  justify-content: center;
  gap: clamp(2px, .7vw, 7px);
}

.dashboard-chart-pair > div {
  width: min(23%, 20px);
  border-radius: 4px 4px 0 0;
  background: #1a9477;
}

.dashboard-chart-pair > div + div { background: #96c9bc; }
.dashboard-text-link { color: var(--sia-accent); }

.dashboard-stock-summary {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, .7fr);
  gap: 10px;
  margin-bottom: 10px;
}

.dashboard-stock-summary > div {
  display: grid;
  gap: 2px;
  min-width: 0;
  padding: 7px 9px;
  border: 1px solid #e4ece8;
  border-radius: 8px;
  background: #f6faf8;
}

.dashboard-stock-summary span { color: var(--sia-muted); font-size: 10px; font-weight: 650; }
.dashboard-stock-summary strong { font-size: 15px; font-weight: 770; overflow-wrap: anywhere; }

.dashboard-stock-alert {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 9px;
  border: 1px solid #f0e1b9;
  border-radius: 8px;
  background: #fff8e7;
  color: #785214;
}

.dashboard-stock-alert--clear { border-color: #d2ecdf; background: #edf8f1; color: #1f664e; }
.dashboard-stock-alert .las { flex-shrink: 0; font-size: 18px; }
.dashboard-stock-alert h3 { margin: 0; color: inherit; font-size: 11px; font-weight: 750; }
.dashboard-stock-alert p { margin: 1px 0 0; font-size: 10px; }

.dashboard-stock-list,
.dashboard-activity-list {
  display: grid;
  margin: 5px 0 0;
  padding: 0;
  list-style: none;
}

.dashboard-stock-list li,
.dashboard-activity-list li {
  display: flex;
  align-items: baseline;
  gap: 9px;
  padding: 7px 0;
  border-bottom: 1px solid #edf1ee;
  font-size: 11px;
}

.dashboard-stock-list li:last-child,
.dashboard-activity-list li:last-child { border-bottom: 0; }

.dashboard-stock-list span:last-child,
.dashboard-activity-list time {
  flex-shrink: 0;
  margin-inline-start: auto;
  color: var(--sia-muted);
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}

.dashboard-activity-list .las { color: var(--sia-accent); font-size: 15px; }

@media (max-width: 1110px) {
  .dashboard-overview, .dashboard-details { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); }
  .dashboard-metrics { gap: 8px; }
  .dashboard-metric { padding-inline: 9px; }
}

@media (max-width: 700px) {
  .dashboard-overview, .dashboard-details { grid-template-columns: minmax(0, 1fr); }
  .dashboard-metrics { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 480px) {
  .sia-dashboard { gap: 12px; }
  .dashboard-heading { align-items: flex-start; flex-direction: column; gap: 9px; }
  .dashboard-date { padding-block: 4px; }
  .dashboard-overview, .dashboard-details { gap: 12px; }
  .dashboard-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .dashboard-metric { padding-inline: 11px; }
  .dashboard-chart-key { max-width: 110px; }
}

@media print {
  .dashboard-date, .dashboard-shortcuts { display: none; }
  .dashboard-cash, .dashboard-cash :is(h2, p, a, dt, dd) { background: #fff; color: #000; }
  .dashboard-panel, .dashboard-metric, .dashboard-cash { break-inside: avoid; box-shadow: none; }
}
</style>
