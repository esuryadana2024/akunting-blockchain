import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import router, { installAccountingAccessGuard } from '@/router'
import { saveMasterProduct } from './accountAccess'
import ModulePage from './ModulePage.vue'
import { useDemo } from './store'
import { saveSaleDraft } from './sale-documents'

const administrator = {
  id: 1, name: 'Ayu', email: 'ayu@example.test', role: 'admin', active: true, permissions: {}
}
const member = {
  id: 2, name: 'Bima', email: 'bima@example.test', role: 'member', active: true,
  permissions: { pelanggan: 'view', 'sales-invoice': 'edit' }
}

function testRouter() {
  const navigation = createRouter({ history: createMemoryHistory(), routes: router.options.routes })
  installAccountingAccessGuard(navigation)
  return navigation
}

function response(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

afterEach(() => vi.unstubAllGlobals())

describe('akses akun SIA UMKM', () => {
  it('mengembalikan tamu ke tautan semula setelah masuk dan menolak halaman yang belum diberikan', async () => {
    let signedIn = false
    vi.stubGlobal('fetch', async (path: string, options?: RequestInit) => {
      if (path === '/api/auth/me') return signedIn
        ? response(200, { user: member }) : response(401, {})
      if (path === '/api/auth/csrf') return response(200, { token: 'test-token' })
      if (path === '/api/auth/login' && new Headers(options?.headers).get('X-CSRF-TOKEN') === 'test-token') {
        signedIn = true
        return response(200, { user: member })
      }
      return response(404, {})
    })
    const navigation = testRouter()
    await navigation.push('/data-master/pelanggan?test=1')
    expect(navigation.currentRoute.value.path).toBe('/login')
    const app = mount(RouterView, { global: { plugins: [navigation] } })
    try {
      await app.get('input[type="email"]').setValue(member.email)
      await app.get('input[type="password"]').setValue('test-password-123')
      await app.get('form').trigger('submit')
      await vi.waitFor(() => expect(navigation.currentRoute.value.fullPath).toBe('/data-master/pelanggan?test=1'))
      expect(app.find('nav a[href="/data-master/pelanggan"]').exists()).toBe(true)
      expect(app.find('nav a[href="/data-master/pemasok"]').exists()).toBe(false)
      expect(app.find('nav a[href="/pengaturan/pengguna"]').exists()).toBe(false)
      await navigation.push('/pengaturan/pengguna')
      expect(navigation.currentRoute.value.path).toBe('/akses-ditolak')
      await navigation.push('/')
      expect(navigation.currentRoute.value.path).toBe('/data-master/pelanggan')
    } finally {
      app.unmount()
    }
  })

  it('menyimpan hak akses anggota melalui formulir pengelolaan akun', async () => {
    let created: unknown
    vi.stubGlobal('fetch', async (path: string, options?: RequestInit) => {
      if (path === '/api/auth/me') return response(200, { user: administrator })
      if (path === '/api/auth/csrf') return response(200, { token: 'test-token' })
      if (path === '/api/accounts' && options?.method === 'POST' &&
          new Headers(options.headers).get('X-CSRF-TOKEN') === 'test-token') {
        created = JSON.parse(String(options.body))
        return response(201, { user: member })
      }
      if (path === '/api/accounts') return response(200, { users: [administrator] })
      return response(404, {})
    })
    const navigation = testRouter()
    await navigation.push('/pengaturan/pengguna')
    const app = mount(RouterView, { global: { plugins: [navigation] } })
    try {
      await flushPromises()
      await app.get('main header button').trigger('click')
      await app.get('#sia-account-name').setValue(member.name)
      await app.get('#sia-account-email').setValue(member.email)
      await app.get('#sia-account-password').setValue('test-password-123')
      await app.get('#sia-permission-pelanggan').setValue('view')
      await app.get('#sia-permission-sales-invoice').setValue('edit')
      expect(app.find('#sia-permission-pengguna').exists()).toBe(false)
      await app.get('main form').trigger('submit')
      await flushPromises()
      expect(created).toEqual({
        name: 'Bima', email: 'bima@example.test', role: 'member', active: true,
        password: 'test-password-123', permissions: { pelanggan: 'view', 'sales-invoice': 'edit' }
      })
      expect(app.get('main table').text()).toContain(member.email)
    } finally {
      app.unmount()
    }
  })

  it('membatasi tindakan lintas halaman ke halaman tujuan yang dapat diubah', async () => {
    let invoicePermission = 'view'
    vi.stubGlobal('fetch', async (path: string) => path === '/api/auth/me'
      ? response(200, { user: { ...member, permissions: { 'sales-order': 'edit', 'sales-invoice': invoicePermission } } })
      : response(404, {}))
    const navigation = testRouter()
    await navigation.push('/penjualan/sales-order')
    const app = mount(RouterView, { global: { plugins: [navigation] } })
    try {
      const actions = () => app.findAll('main button').map(button => button.text())
      expect(actions()).toContain('Tambah Sales Order')
      expect(actions()).not.toContain('Buat invoice')
      invoicePermission = 'edit'
      await navigation.push('/penjualan/sales-invoice')
      await navigation.push('/penjualan/sales-order')
      await flushPromises()
      expect(actions()).toContain('Buat invoice')
    } finally {
      app.unmount()
    }
  })

  it('menyaring draft invoice pesanan jika anggota hanya dapat mengubah invoice', async () => {
    vi.stubGlobal('fetch', async (path: string) => path === '/api/auth/me'
      ? response(200, { user: member }) : response(404, {}))
    const navigation = testRouter()
    const demo = useDemo()
    const original = demo.state.value
    demo.transact(state => {
      const order = state.records['sales-order'][0]
      saveSaleDraft(state, 'sales-invoice', { values: { code: 'DRAF-LANGSUNG' }, lines: [] })
      saveSaleDraft(state, 'sales-invoice', { values: { code: 'DRAF-DARI-PESANAN' }, lines: [] }, order.id)
    })
    await navigation.push('/penjualan/sales-invoice')
    const app = mount(RouterView, { global: { plugins: [navigation] } })
    try {
      expect(app.get('main').text()).toContain('DRAF-LANGSUNG')
      expect(app.get('main').text()).not.toContain('DRAF-DARI-PESANAN')
    } finally {
      app.unmount()
      demo.restore(original)
    }
  })

  it('memeriksa ulang hak akses sebelum menyimpan formulir yang sudah terbuka', async () => {
    let permission = 'edit'
    vi.stubGlobal('fetch', async (path: string) => path === '/api/auth/me'
      ? response(200, { user: { ...member, permissions: { 'profil-usaha': permission } } })
      : response(404, {}))
    const navigation = testRouter()
    await navigation.push('/data-master/profil-usaha')
    const demo = useDemo()
    const original = demo.state.value
    const app = mount(RouterView, { global: { plugins: [navigation] } })
    try {
      await app.findAll('main button').find(button => button.text() === 'Ubah')!.trigger('click')
      await app.get('#form-name').setValue('Perubahan tanpa izin')
      permission = 'view'
      await app.get('main form').trigger('submit')
      await flushPromises()
      expect(demo.state.value).toBe(original)
      expect(app.find('main form').exists()).toBe(false)
      expect(app.get('main [role="alert"]').text()).toContain('Hak akses')
    } finally {
      app.unmount()
      if (demo.state.value !== original) demo.restore(original)
    }
  })

  it('mengizinkan pembaca membuka detail tanpa formulir perubahan atau draft', async () => {
    const props = { pageKey: 'sales-invoice', title: 'Sales Invoice', editable: false }
    const app = mount(ModulePage, { props })
    const print = vi.spyOn(window, 'print').mockImplementation(() => window.dispatchEvent(new Event('afterprint')))
    try {
      expect(app.find('header button').exists()).toBe(false)
      expect(app.findAll('button').map(button => button.text())).not.toContain('Ubah')
      expect(app.findAll('button').map(button => button.text())).not.toContain('Lanjutkan Draft')
      const details = app.findAll('button').find(button => button.text() === 'Detail')
      expect(details).toBeDefined()
      await details!.trigger('click')
      expect(app.find('table[aria-label="Detail baris"]').exists()).toBe(true)
      await app.findAll('button').find(button => button.text() === 'Cetak')!.trigger('click')
      await flushPromises()
      expect(app.find('[aria-label="Pratinjau dokumen"]').exists()).toBe(true)
      expect(app.findAll('button').map(button => button.text())).not.toContain('Kirim Email')
    } finally {
      print.mockRestore()
      app.unmount()
    }
  })

  it('menyimpan metadata gambar saat referensi inventory lokal belum tersedia di server', async () => {
    const requests: { path: string; body: unknown }[] = []
    vi.stubGlobal('fetch', async (path: string, options?: RequestInit) => {
      if (path === '/api/auth/csrf') return response(200, { token: 'test-token' })
      requests.push({ path, body: JSON.parse(String(options?.body)) })
      if (path === '/api/master-data/produk/local-id') {
        return response(422, { errors: { 'values.itemId': ['Pilih referensi yang tersedia.'] } })
      }
      return response(200, { data: {
        id: 'local-id', values: { code: 'PRD-01', name: 'Produk', description: 'Uji', imageUrl: '/storage/products/uji.jpg', price: 1000 }, lines: []
      } })
    })

    const saved = await saveMasterProduct('local-id', {
      code: 'PRD-01', name: 'Produk', description: 'Uji', imageUrl: '/storage/products/uji.jpg',
      itemId: 'finished-1', price: 1000, salesAccountId: 'penjualan', returnAccountId: 'retur-penjualan'
    }, [])

    expect(requests.map(request => request.path)).toEqual([
      '/api/master-data/produk/local-id', '/api/master-data/produk/local-id/image'
    ])
    expect((requests.at(-1)?.body as { values: Record<string, unknown> }).values).toEqual({
      code: 'PRD-01', name: 'Produk', description: 'Uji', imageUrl: '/storage/products/uji.jpg', price: 1000
    })
    expect(saved.metadataOnly).toBe(true)
  })
})
