import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { describe, expect, it } from 'vitest'
import AccountingDashboard from './AccountingDashboard.vue'
import AccountingShell from './AccountingShell.vue'
import { moveStock, postJournal, rupiah, saveRecord, seedDemo, today } from './model'
import { groups } from './navigation'
import { useDemo } from './store'

function shellRouter() {
  const component = { template: '<p>Rute uji</p>' }
  return createRouter({
    history: createMemoryHistory(),
    routes: groups.flatMap((group) => group.items.map(({ path }) => ({ path, component }))),
  })
}

describe('accounting sidebar navigation', () => {
  it('lists every requested module in its accounting group', () => {
    expect(groups.map(({ key, items }) => [key, items.map((item) => item.key)])).toEqual([
      ['dashboard', ['dashboard']],
      ['data-master', ['profil-usaha', 'daftar-akun', 'pelanggan', 'pemasok', 'rekening', 'produk', 'kategori-inventory', 'satuan-barang', 'gudang', 'master-aset']],
      ['penjualan', ['quotation', 'sales-order', 'sales-invoice', 'sales-payment', 'sales-return']],
      ['pembelian', ['pembelian-tunai', 'pembelian-kredit', 'pembayaran-pemasok', 'riwayat-pembelian']],
      ['inventory', ['inventory-item', 'conversion', 'purchase-order', 'good-receive', 'stock-card', 'stock-opname', 'production']],
      ['akuntansi', ['jurnal-umum', 'jurnal-transaksi', 'penerimaan-kas', 'pengeluaran-kas', 'transfer-rekening', 'rekonsiliasi-bank', 'buku-besar', 'neraca-saldo', 'jurnal-penyesuaian', 'tutup-buku']],
      ['aset-tetap', ['daftar-aset', 'penambahan-aset', 'penyusutan', 'pelepasan-aset', 'riwayat-aset']],
      ['laporan', ['posisi-keuangan', 'laba-rugi', 'catatan-laporan', 'laporan-penjualan', 'laporan-pembelian', 'laporan-piutang', 'laporan-utang', 'laporan-persediaan', 'laporan-kartu-stok', 'laporan-stock-opname', 'laporan-produksi', 'laporan-kas-bank', 'cetak-ekspor']],
      ['pengaturan', ['periode-akuntansi', 'saldo-awal', 'pengaturan-pajak', 'template-dokumen', 'metode-pembayaran', 'pengguna', 'cadangkan-data', 'riwayat-aktivitas']],
    ])
  })

  it('links to 61 unique pages by absolute path', () => {
    const items = groups.flatMap((group) => group.items)
    expect(new Set(items.map((item) => item.key)).size).toBe(63)
    expect(new Set(items.map((item) => item.path)).size).toBe(63)
    expect(items.every((item) => item.label && /^\/(?:[a-z-]+\/[a-z-]+)?$/.test(item.path))).toBe(true)
    expect(items.find((item) => item.key === 'dashboard')?.path).toBe('/')
    expect(items.find((item) => item.key === 'profil-usaha')?.path).toBe('/data-master/profil-usaha')
    expect(items.find((item) => item.key === 'master-aset')?.path).toBe('/data-master/master-aset')
    expect(items.find((item) => item.key === 'daftar-aset')?.path).toBe('/aset-tetap/daftar-aset')
  })

  it('opens the group of a directly visited page and highlights its link', async () => {
    const router = shellRouter()
    await router.push('/laporan/laba-rugi')
    const wrapper = mount(AccountingShell, { global: { plugins: [router] } })
    expect(wrapper.get('button[aria-controls="sia-menu-laporan"]').attributes('aria-expanded')).toBe('true')
    expect(wrapper.get('a[href="/laporan/laba-rugi"]').attributes('aria-current')).toBe('page')
    expect(wrapper.get('main').text()).toContain('Rute uji')
    wrapper.unmount()
  })

  it('closes the mobile menu with Escape and returns focus to its trigger', async () => {
    const router = shellRouter()
    await router.push('/')
    const wrapper = mount(AccountingShell, { attachTo: document.body, global: { plugins: [router] } })
    const trigger = wrapper.get('button[aria-controls="sia-navigation"]')
    await trigger.trigger('click')
    await flushPromises()
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Tutup menu')

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger.element)
    wrapper.unmount()
  })
})

describe('accounting dashboard', () => {
  it('updates balances and minimum stock warnings after the shared demo state changes', async () => {
    const fixture = seedDemo()
    fixture.journal = []
    fixture.movements = []
    fixture.records['produk'] = []
    fixture.records['inventory-item'] = [
      { id: 'test-item', values: {
        name: 'Stok uji', code: 'ITM-UJI', minimum: 4, unitCost: 3000,
        categoryId: 'cat-raw', unitId: 'unit-pcs', warehouseId: 'wh-1',
      } },
    ]
    const demo = useDemo()
    const original = demo.state.value
    demo.restore(fixture)
    const router = shellRouter()
    await router.push('/')
    const wrapper = mount(AccountingDashboard, { global: { plugins: [router] } })

    try {
      expect(wrapper.get('[aria-labelledby="dashboard-cash-title"]').text()).toContain(rupiah(0))
      expect(wrapper.get('[aria-labelledby="dashboard-stock-title"]').text()).toContain('Stok uji')

      demo.transact((draft) => {
        saveRecord(draft, 'daftar-akun', { code: '4110', name: 'Penjualan Kopi', kind: 'Pendapatan' }, undefined, 'penjualan-kopi')
        postJournal(draft, {
          date: today(), description: 'Penjualan uji', source: 'sales-invoice',
          lines: [{ accountId: 'bank', debit: 48_000, credit: 0 }, { accountId: 'penjualan-kopi', debit: 0, credit: 48_000 }],
        })
        moveStock(draft, {
          date: today(), itemId: 'test-item', warehouseId: 'wh-1', quantity: 6,
          unitCost: 2000, reference: 'P-001', description: 'Stok uji masuk',
        })
      })
      await nextTick()

      expect(wrapper.get('[aria-labelledby="dashboard-cash-title"]').text()).toContain(rupiah(48_000))
      expect(wrapper.get('a[href="/laporan/laporan-penjualan"]').text()).toContain(rupiah(48_000))
      expect(wrapper.get('[aria-labelledby="dashboard-stock-title"]').text()).toContain(rupiah(12_000))
      expect(wrapper.get('[aria-labelledby="dashboard-stock-title"]').text()).not.toContain('Stok uji')
    } finally {
      wrapper.unmount()
      demo.restore(original)
    }
  })
})
