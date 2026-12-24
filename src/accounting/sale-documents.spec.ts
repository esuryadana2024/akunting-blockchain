import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import ModulePage from './ModulePage.vue'
import { records, rupiah, saveRecord, seedDemo } from './model'
import { saleDocument, saleEmailDraft, saleEmailLink } from './sale-documents'
import { seedTrading } from './trading'
import { invoiceFromOrderForm } from './trading-sales'
import { useDemo } from './store'

describe('cetak dokumen penjualan', () => {
  it('memakai template dokumen yang dipilih untuk quotation dan invoice', () => {
    const state = seedDemo()
    seedTrading(state)
    saveRecord(state, 'pengaturan-dokumen', { documentTemplate: 'minimal' }, undefined, 'default')
    expect(saleDocument(state, 'quotation', records(state, 'quotation')[0]).template).toBe('minimal')
    expect(saleDocument(state, 'sales-invoice', records(state, 'sales-invoice')[0]).template).toBe('minimal')
  })

  it('menyusun penawaran dan invoice dengan baris dokumen dan saldo yang tersimpan', () => {
    const state = seedDemo()
    seedTrading(state)
    const quote = saleDocument(state, 'quotation', records(state, 'quotation')[0])
    expect(quote.title).toBe('Penawaran Harga')
    expect(quote.seller.name).toBe('Kedai Rupa')
    expect(quote.customer.name).toBe('Kopi Selatan')
    expect(quote.lines[0]).toMatchObject({ name: 'Kopi Rupa 250 g', quantity: 10, amount: 480000 })
    expect(quote.totals.at(-1)).toMatchObject({ label: 'Total penawaran', amount: 480000 })

    const invoice = saleDocument(state, 'sales-invoice', records(state, 'sales-invoice')[0])
    expect(invoice.title).toBe('Invoice Penjualan')
    expect(invoice.totals).toEqual(expect.arrayContaining([
      expect.objectContaining({ label: 'Pembayaran', amount: 100000 }),
      expect.objectContaining({ label: 'Sisa tagihan', amount: 188000 })
    ]))
    expect(invoice.dueDate).toBeTruthy()
  })

  it.each([
    ['quotation', 'Quotation', 'Penawaran Harga', 480000],
    ['sales-invoice', 'Sales Invoice', 'Invoice Penjualan', 188000]
  ] as const)('mencetak hanya dokumen yang dipilih dari %s', async (pageKey, title, heading, amount) => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      const sheet = document.body.querySelector('.sia-sale-print-only')
      expect(sheet?.textContent).toContain(heading)
      expect(sheet?.textContent).toContain('Kopi Rupa 250 g')
      expect(sheet?.textContent).toContain(rupiah(amount))
      expect(document.body.classList.contains('sia-printing-sale')).toBe(true)
    })
    const wrapper = mount(ModulePage, { props: { pageKey, title } })
    try {
      const trigger = wrapper.findAll('tbody button').find(button => button.text() === 'Cetak')
      expect(trigger).toBeDefined()
      await trigger!.trigger('click')
      await flushPromises()
      expect(print).toHaveBeenCalledOnce()
      expect(document.body.classList.contains('sia-printing-sale')).toBe(true)
      window.dispatchEvent(new Event('afterprint'))
      await flushPromises()
      expect(document.body.classList.contains('sia-printing-sale')).toBe(false)
    } finally {
      wrapper.unmount()
      print.mockRestore()
    }
  })

  it('membuka pelanggan sebagai daftar pilihan pada formulir quotation', async () => {
    const wrapper = mount(ModulePage, { props: { pageKey: 'quotation', title: 'Quotation' } })
    try {
      await wrapper.get('header button').trigger('click')
      await flushPromises()
      expect(wrapper.get('#form-customerId').element).toBeInstanceOf(HTMLSelectElement)
      expect(wrapper.get('#form-customerId').attributes('type')).toBeUndefined()
      expect(wrapper.get('label[for="form-customerId"]').text()).toContain('Pelanggan')
    } finally {
      wrapper.unmount()
    }
  })

  it('memperbarui sisa tagihan saat nominal multi payment diubah', async () => {
    const invoice = useDemo().state.value.records['sales-invoice'][0]
    const wrapper = mount(ModulePage, { props: { pageKey: 'sales-payment', title: 'Sales Payment' } })
    try {
      await wrapper.get('header button').trigger('click')
      await flushPromises()
      await wrapper.get('#form-invoiceId').setValue(invoice.id)
      await flushPromises()
      await wrapper.get('#line-0-amount').setValue('50000')
      await flushPromises()
      expect(wrapper.get('[aria-label="Pratinjau transaksi"]').text()).toContain(rupiah(invoice.values.balance - 50000))
    } finally {
      wrapper.unmount()
    }
  })

  it('menampilkan detail penjualan dalam modal dan menutupnya dengan tombol', async () => {
    const wrapper = mount(ModulePage, { props: { pageKey: 'sales-invoice', title: 'Sales Invoice' } })
    try {
      const detailButton = wrapper.findAll('tbody button').find(button => button.text() === 'Detail')
      expect(detailButton).toBeDefined()
      await detailButton!.trigger('click')
      await flushPromises()

      const dialog = wrapper.find('[role="dialog"]')
      expect(dialog.exists()).toBe(true)
      expect(dialog.text()).toContain('SO-001')
      expect(dialog.text()).toContain('Kopi Rupa 250 g')

      const closeButton = dialog.get('button')
      expect(closeButton.text()).toContain('Tutup detail')
      await closeButton.trigger('click')
      await flushPromises()
      expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    } finally {
      wrapper.unmount()
    }
  })
})

describe('draf email dokumen penjualan', () => {
  it('menyiapkan penerima, subjek, saldo dan rincian, serta mengenkode isi draf', () => {
    const state = seedDemo()
    seedTrading(state)
    records(state, 'pelanggan')[0].values.email = 'pelanggan+tag@example.com'
    const invoice = saleDocument(state, 'sales-invoice', records(state, 'sales-invoice')[0])
    const draft = saleEmailDraft(invoice)
    expect(draft.recipient).toBe('pelanggan+tag@example.com')
    expect(draft.subject).toContain(invoice.number)
    expect(draft.body).toContain('Kopi Rupa 250 g')
    expect(draft.body).toContain('Sisa tagihan: ' + rupiah(188000))
    const url = new URL(saleEmailLink({ ...draft, subject: 'Invoice & Layanan\r\nBCC: test' }))
    expect(decodeURIComponent(url.pathname)).toBe(draft.recipient)
    expect(url.searchParams.get('subject')).toBe('Invoice & Layanan BCC: test')
    expect(url.searchParams.has('bcc')).toBe(false)
    expect(url.searchParams.get('body')).toContain('Jatuh tempo')
    expect(saleEmailLink({ ...draft, recipient: 'a@example.com,b@example.com' })).toBe('')
    expect(saleEmailLink({ ...draft, recipient: 'a..b@example.com' })).toBe('')
    expect(new URL(saleEmailLink({ ...draft, body: 'Baris produk '.repeat(1000) })).searchParams.has('body')).toBe(false)
    expect(() => saleEmailLink({ ...draft, subject: 'Judul \uD800' })).not.toThrow()
  })

  it('meminta alamat email jika pelanggan belum memiliki alamat tersimpan', async () => {
    const wrapper = mount(ModulePage, { props: { pageKey: 'quotation', title: 'Quotation' } })
    try {
      await wrapper.findAll('tbody button').find(button => button.text() === 'Kirim Email')!.trigger('click')
      await flushPromises()
      expect(wrapper.find('a[href^="mailto:"]').exists()).toBe(false)
      await wrapper.get('#sia-sale-recipient').setValue('pelanggan@example.com')
      const draft = wrapper.get<HTMLAnchorElement>('a[href^="mailto:"]').element.href
      expect(new URL(draft).searchParams.get('subject')).toContain('Penawaran Harga')
    } finally {
      wrapper.unmount()
    }
  })
})

describe('draft dokumen penjualan', () => {
  it('membuka preview sebagai DRAFT lalu melanjutkan draft dari Sales Order sampai terbit', async () => {
    const demo = useDemo()
    const before = demo.state.value
    const order = records(before, 'sales-order')[0]
    const wrapper = mount(ModulePage, { props: { pageKey: 'sales-order', title: 'Sales Order' } })
    try {
      await wrapper.findAll('tbody button').find(button => button.text() === 'Buat invoice')!.trigger('click')
      await flushPromises()
      await wrapper.get('#line-0-quantity').setValue('2')
      await wrapper.get('#line-0-discountValue').setValue('25')
      await wrapper.get('#form-discountType').setValue('fixed')
      await wrapper.get('#form-discountValue').setValue('2000')
      await wrapper.get('form').findAll('button').find(button => button.text() === 'Kirim Email')!.trigger('click')
      await flushPromises()
      expect(wrapper.get('.sia-sale-sheet').text()).toContain('DRAFT')
      expect(wrapper.get('.sia-sale-sheet').text()).toContain('Diskon produk')
      expect(wrapper.get('.sia-sale-sheet').text()).toContain(rupiah(70000))
      expect(wrapper.get('#sia-sale-subject').element).toHaveProperty('value', expect.stringContaining('[DRAFT]'))
      await wrapper.get('#line-0-quantity').setValue('3')
      expect(wrapper.find('.sia-sale-sheet').exists()).toBe(false)
      await wrapper.get('#line-0-quantity').setValue('2')
      await wrapper.get('form').findAll('button').find(button => button.text() === 'Simpan Draft')!.trigger('click')
      expect(demo.state.value.journal).toEqual(before.journal)
      expect(records(demo.state.value, 'sales-invoice-draft')[0].values.sourceOrderId).toBe(order.id)
      demo.transact(state => {
        const values = invoiceFromOrderForm.initial!(state, order)
        const line = invoiceFromOrderForm.lines!.initial!(state, values, order)[0]
        invoiceFromOrderForm.submit(state, { values, lines: [{ ...line, quantity: 1 }] }, order)
      })
      const beforePublishingDraft = demo.state.value
      await wrapper.setProps({ pageKey: 'sales-invoice', title: 'Sales Invoice' })
      await wrapper.findAll('button').find(button => button.text() === 'Lanjutkan Draft')!.trigger('click')
      await flushPromises()
      expect(wrapper.get('#line-0-quantity').element).toHaveProperty('value', '2')
      expect(wrapper.get('#line-0-remaining').element).toHaveProperty('value', '3')
      expect(wrapper.get('#line-0-discountValue').element).toHaveProperty('value', '25')
      expect(wrapper.get('#form-discountType').element).toHaveProperty('value', 'fixed')
      expect(wrapper.get('#form-discountValue').element).toHaveProperty('value', '2000')

      await wrapper.get('#line-0-quantity').setValue('5')
      await wrapper.get('form').trigger('submit')
      expect(wrapper.get('[role="alert"]').text()).toContain('Kuantitas')
      expect(records(demo.state.value, 'sales-invoice-draft')).toHaveLength(1)
      expect(demo.state.value.journal).toEqual(beforePublishingDraft.journal)

      await wrapper.get('#line-0-quantity').setValue('2')
      await wrapper.get('form').trigger('submit')
      expect(wrapper.text()).toContain('Invoice diterbitkan.')
      expect(records(demo.state.value, 'sales-invoice-draft')).toHaveLength(0)
      expect(records(demo.state.value, 'sales-invoice').at(-1)?.values).toMatchObject({
        orderId: order.id, productDiscount: 24000, invoiceDiscount: 2000, amount: 70000
      })
      expect(demo.state.value.journal).toHaveLength(beforePublishingDraft.journal.length + 1)
      expect(demo.state.value.movements).toHaveLength(beforePublishingDraft.movements.length + 1)
    } finally {
      wrapper.unmount()
      demo.restore(before)
    }
  })

  it.each([['quotation', 'Quotation'], ['sales-invoice', 'Sales Invoice']])(
    'menampilkan tombol di formulir %s dan menyimpan draft yang belum lengkap',
    async (pageKey, title) => {
      const demo = useDemo()
      const previous = demo.state.value
      const wrapper = mount(ModulePage, { props: { pageKey, title } })
      try {
        await wrapper.get('header button').trigger('click')
        await flushPromises()
        const code = (wrapper.get('#form-code').element as HTMLInputElement).value
        const formButtons = () => wrapper.get('form').findAll('button')
        expect(formButtons().map(button => button.text())).toEqual(expect.arrayContaining(['Simpan Draft', 'Cetak', 'Kirim Email']))
        await formButtons().find(button => button.text() === 'Simpan Draft')!.trigger('click')
        await flushPromises()
        expect(wrapper.text()).toContain('Draft tersimpan.')
        expect(wrapper.get('.sia-doc-drafts').findAll('li')).toHaveLength(1)
        const persisted = JSON.parse(window.localStorage.getItem('sia-umkm-demo-v1') || 'null')
        expect(persisted?.records[pageKey + '-draft']).toHaveLength(1)
        expect(records(demo.state.value, pageKey + '-draft')).toHaveLength(1)
        expect(demo.state.value.journal).toEqual(previous.journal)
        expect(demo.state.value.movements).toEqual(previous.movements)
        expect(records(demo.state.value, pageKey)).toEqual(records(previous, pageKey))
        await wrapper.get('header button').trigger('click')
        expect(wrapper.get('#form-code').element).not.toHaveProperty('value', code)
      } finally {
        wrapper.unmount()
        demo.restore(previous)
      }
    }
  )
})
