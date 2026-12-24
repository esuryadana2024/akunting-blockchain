import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { encodeCsv } from './reporting'
import { masterPages, settingsPages } from './master'
import { records, seedDemo, today, type FormData } from './model'
import ModulePage from './ModulePage.vue'

describe('halaman data master dan laporan', () => {
  it.each([
    ['sales-order', 'Sales Order', ['filter-dateFrom', 'filter-dateTo']],
    ['posisi-keuangan', 'Laporan Posisi Keuangan', ['filter-dateTo']],
    ['laporan-kartu-stok', 'Laporan Kartu Stok', ['filter-dateFrom', 'filter-dateTo']]
  ] as const)('mengisi rentang tanggal %s dengan tanggal hari ini', async (pageKey, title, filterIds) => {
    const wrapper = mount(ModulePage, { props: { pageKey, title } })
    try {
      for (const id of filterIds) expect(wrapper.get('#' + id).element).toHaveProperty('value', today())
      const reset = wrapper.find('.sia-clear-filters')
      expect(reset.exists()).toBe(true)
      await reset.trigger('click')
      for (const id of filterIds) expect(wrapper.get('#' + id).element).toHaveProperty('value', today())
    } finally {
      wrapper.unmount()
    }
  })

  it('menyimpan beberapa bahan produk dan menolak bahan yang sama dua kali', () => {
    const state = seedDemo()
    const form: FormData = {
      values: { code: 'PRD-002', name: 'Paket Uji', price: 20000, itemId: 'finished-1' },
      lines: [{ itemId: 'raw-1', quantity: 0.3, unitId: 'unit-kg' }, { itemId: 'raw-2', quantity: 1, unitId: 'unit-pcs' }]
    }
    const submit = masterPages.produk.create!.submit
    submit(state, form)
    expect(records(state, 'produk').at(-1)?.lines).toEqual(form.lines)
    expect(() => submit(state, { ...form, values: { ...form.values, code: 'PRD-003' }, lines: [form.lines[0], form.lines[0]] }))
      .toThrow(/lebih dari satu kali/)
  })

  it('menampilkan komposisi dan HPP hanya saat item persediaan dipilih', async () => {
    const wrapper = mount(ModulePage, { props: { pageKey: 'produk', title: 'Produk' } })
    try {
      await wrapper.get('header button').trigger('click')
      await flushPromises()
      const item = wrapper.get('#form-itemId')
      expect(item.find('option[value=""]').text()).toContain('jasa / non-stok')
      expect(wrapper.find('#form-inventoryAccountId').exists()).toBe(false)
      expect(wrapper.find('#form-cogsAccountId').exists()).toBe(false)
      expect(wrapper.find('fieldset').exists()).toBe(false)
      await item.setValue('finished-1')
      expect(wrapper.get('#form-cogsAccountId').element).toBeInstanceOf(HTMLSelectElement)
      expect(wrapper.get('fieldset legend').text()).toContain('Komposisi')
      await item.setValue('')
      expect(wrapper.find('fieldset').exists()).toBe(false)
    } finally {
      wrapper.unmount()
    }
  })

  it('menyediakan deskripsi, URL gambar, dan tampilan list/grid untuk produk', async () => {
    const wrapper = mount(ModulePage, { props: { pageKey: 'produk', title: 'Produk' } })
    try {
      expect(wrapper.get('[aria-label="Grid produk"]').element).toBeTruthy()
      const pageSize = wrapper.get('#product-page-size')
      expect(pageSize.element).toBeInstanceOf(HTMLSelectElement)
      expect(pageSize.findAll('option').map(option => option.element.value)).toEqual(['10', '25', '50'])
      expect((pageSize.element as HTMLSelectElement).value).toBe('10')
      await wrapper.get('header button').trigger('click')
      await flushPromises()
      expect(wrapper.find('.sia-editor--product').exists()).toBe(true)
      expect(wrapper.get('#form-description').element).toBeInstanceOf(HTMLTextAreaElement)
      expect(wrapper.get('#form-imageUrl').element).toBeInstanceOf(HTMLInputElement)
      expect(wrapper.get('#form-imageUrl').attributes('type')).toBe('file')
      expect(wrapper.get('#form-imageUrl').attributes('accept')).toContain('image/jpeg')
      await wrapper.get('#form-description').setValue('Kopi pilihan dengan aroma cokelat.')
      await wrapper.get('#form-code').setValue('PRD-GRID')
      await wrapper.get('#form-name').setValue('Kopi Grid')
      await wrapper.get('#form-price').setValue('35000')
      const imageInput = wrapper.get('#form-imageUrl')
      const createObjectUrl = vi.fn(() => 'blob:kopi-grid')
      const originalCreateObjectUrl = URL.createObjectURL
      Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectUrl })
      Object.defineProperty(imageInput.element, 'files', {
        configurable: true, value: [new File(['image'], 'kopi.jpg', { type: 'image/jpeg' })]
      })
      await imageInput.trigger('change')
      await flushPromises()
      expect(createObjectUrl).toHaveBeenCalledOnce()
      expect(wrapper.get('.sia-field-image-preview').attributes('src')).toBe('blob:kopi-grid')
      if (originalCreateObjectUrl) Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: originalCreateObjectUrl })
      else delete (URL as { createObjectURL?: typeof URL.createObjectURL }).createObjectURL
      await wrapper.get('form').trigger('submit')
      await flushPromises()
      const cards = wrapper.findAll('.sia-product-card')
      const productCard = cards.find(card => card.text().includes('Kopi Grid'))
      expect(productCard?.text()).toContain('Kopi Grid')
      expect(productCard?.text()).toContain('Kopi pilihan')
      await wrapper.get('button[aria-pressed="false"]').trigger('click')
      expect(wrapper.find('.sia-table').exists()).toBe(true)
      expect(wrapper.findAll('.sia-product-table-image')).toHaveLength(1)
    } finally {
      wrapper.unmount()
    }
  })

  it('membolehkan formulir invoice langsung tanpa gudang untuk penjualan jasa', async () => {
    const wrapper = mount(ModulePage, { props: { pageKey: 'sales-invoice', title: 'Sales Invoice' } })
    try {
      await wrapper.get('header button').trigger('click')
      const field = wrapper.get('#form-warehouseId').element as HTMLSelectElement
      expect(field.required).toBe(false)
    } finally {
      wrapper.unmount()
    }
  })

  it('menolak periode yang tumpang tindih', () => {
    const state = seedDemo()
    const original = records(state, 'periode-akuntansi')[0].values
    expect(() => settingsPages['periode-akuntansi'].create!.submit(state, {
      values: { name: 'Bentrok', startDate: original.startDate, endDate: original.endDate },
      lines: []
    })).toThrow(/tumpang tindih/)
  })

  it('menyimpan pilihan template global dari pengaturan', () => {
    const state = seedDemo()
    const form = settingsPages['template-dokumen'].edit!
    form.submit(state, { values: { documentTemplate: 'emerald' }, lines: [] })
    expect(records(state, 'pengaturan-dokumen')[0].values).toMatchObject({ documentTemplate: 'emerald' })
  })

  it('mencegah piutang usaha didaftarkan sebagai rekening kas dan bank', () => {
    const state = seedDemo()
    expect(() => masterPages.rekening.create!.submit(state, {
      values: { name: 'Bank Uji', code: 'BANK-02', type: 'Bank', accountId: 'piutang' }, lines: []
    })).toThrow(/kas atau bank/i)
  })

  it('membuat CSV valid dan menetralkan rumus yang dimasukkan sebagai teks', () => {
    expect(encodeCsv([['Kode', 'Nilai'], ['=1+2', -2500], ['Nama, satu', 'Nama "dua"']]))
      .toBe('\uFEFF"Kode","Nilai"\r\n"\'=1+2",-2500\r\n"Nama, satu","Nama ""dua"""')
  })

  it('menampilkan kebutuhan bahan dari produk dan jumlah yang dipilih di formulir', async () => {
    const wrapper = mount(ModulePage, { props: { pageKey: 'production', title: 'Production' } })
    try {
      await wrapper.get('header button').trigger('click')
      await flushPromises()
      await wrapper.get('#form-productId').setValue('prod-1')
      await wrapper.get('#form-warehouseId').setValue('wh-1')
      await wrapper.get('#form-quantity').setValue('4')
      const preview = wrapper.get('[aria-label="Pratinjau transaksi"]')
      expect(preview.text()).toContain('Biji Kopi Arabika')
      expect(preview.text()).toContain('Kantong Kopi 250 g')
    } finally {
      wrapper.unmount()
    }
  })

  it('menyertakan seluruh hasil di halaman cetak, termasuk baris di halaman kedua', async () => {
    const wrapper = mount(ModulePage, { props: { pageKey: 'posisi-keuangan', title: 'Posisi Keuangan' } })
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      expect(wrapper.get('tbody').text()).toContain('Total liabilitas dan ekuitas')
      expect(wrapper.findAll('tbody tr').length).toBeGreaterThan(12)
    })
    try {
      expect(wrapper.findAll('tbody tr')).toHaveLength(12)
      await wrapper.get('header button').trigger('click')
      await flushPromises()
      expect(print).toHaveBeenCalledOnce()
      expect(wrapper.findAll('tbody tr')).toHaveLength(12)
    } finally {
      print.mockRestore()
      wrapper.unmount()
    }
  })
})
