import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ModulePage from './ModulePage.vue'
import { accountBalance, n, records, rupiah, saveRecord, seedDemo, today, validateSnapshot, type DemoState, type Values } from './model'
import { saleDocument, saleEmailDraft } from './sale-documents'
import { useDemo } from './store'
import { invoiceFromOrderForm, previewSaleDraft, salesReturnInvoiceOptions } from './trading-sales'
import { tradingPages } from './trading'

const values = { date: today(), customerId: 'cust-1', warehouseId: 'wh-1' }
const lines = [
  { productId: 'prod-1', quantity: 2, unitPrice: 10000, discountType: 'percent', discountValue: 10 },
  { productId: 'prod-1', quantity: 1, unitPrice: 15000, discountType: 'fixed', discountValue: 5000 }
]

function invoice(state: DemoState, header: Values, items: Values[]) {
  tradingPages['sales-invoice'].create!.submit(state, { values: { ...values, ...header }, lines: items })
  return records(state, 'sales-invoice').at(-1)!
}

describe('diskon Sales Invoice', () => {
  it('mengurangi diskon produk lalu invoice, dan memakai hasil yang sama pada jurnal, retur, serta dokumen', () => {
    const state = seedDemo()
    const form = { values: { ...values, discountType: 'percent', discountValue: 10 }, lines }
    const draft = previewSaleDraft(state, 'sales-invoice', form)
    const row = invoice(state, form.values, form.lines)
    expect(row.values).toMatchObject({ grossAmount: 35000, productDiscount: 7000, invoiceDiscount: 2800, amount: 25200, balance: 25200 })
    expect(draft.values).toMatchObject({ invoiceDiscount: 2800, amount: 25200 })
    expect(row.lines?.map(item => item.lineAmount)).toEqual([16200, 9000])
    expect(accountBalance(state, 'piutang')).toBe(25200)
    expect(accountBalance(state, 'penjualan')).toBe(-25200)
    const doc = saleDocument(state, 'sales-invoice', row)
    expect(saleEmailDraft(doc).body).toContain('Diskon invoice: ' + rupiah(2800))
    expect(doc.lines[0]).toMatchObject({ productDiscount: 2000, amount: 18000 })

    const returns = tradingPages['sales-return'].create!
    for (let i = 0; i < 2; i += 1) {
      returns.submit(state, { values: { date: today(), invoiceId: row.id }, lines: [{ sourceLineId: row.lines![0].lineId, quantity: 1 }] })
    }
    expect(records(state, 'sales-return').map(ret => ret.values.amount)).toEqual([8100, 8100])
    expect(accountBalance(state, 'piutang')).toBe(9000)
    expect(validateSnapshot(state)).toBe(state)
    records(state, 'sales-invoice')[0].values.invoiceDiscount = 1
    expect(() => validateSnapshot(state)).toThrow(/cadangan/i)
  })

  it('menggunakan diskon tiap invoice parsial tanpa mengubah baris Sales Order', () => {
    const state = seedDemo()
    tradingPages['sales-order'].create!.submit(state, {
      values, lines: [{ productId: 'prod-1', quantity: 5, unitPrice: 10000 }]
    })
    const order = records(state, 'sales-order')[0]
    const source = { sourceLineId: order.lines![0].lineId, quantity: 2, discountType: 'percent', discountValue: 25 }
    invoiceFromOrderForm.submit(state, { values: { date: today(), discountType: 'fixed', discountValue: 2000 }, lines: [source] }, order)
    expect(records(state, 'sales-invoice')[0].values).toMatchObject({ grossAmount: 20000, productDiscount: 5000, invoiceDiscount: 2000, amount: 13000 })
    expect(records(state, 'sales-order')[0].lines?.[0].lineAmount).toBe(50000)
    expect(invoiceFromOrderForm.lines?.initial?.(state, {}, order)[0].remaining).toBe(3)
  })

  it('menolak diskon melebihi dasar pengenaan sebelum membukukan transaksi', () => {
    const state = seedDemo()
    const before = JSON.stringify(state)
    expect(() => invoice(state, { discountType: 'fixed', discountValue: 28001 }, lines)).toThrow(/diskon invoice/i)
    expect(() => invoice(state, {}, [{ ...lines[0], discountValue: 100.01 }])).toThrow(/diskon produk/i)
    expect(() => invoice(state, { discountType: 'fixed', discountValue: 10.5 }, lines)).toThrow(/rupiah utuh/i)
    expect(() => invoice(state, {}, [{ ...lines[0], unitPrice: 1e308 }])).toThrow(/jumlah pada baris/i)
    expect(JSON.stringify(state)).toBe(before)
  })

  it('membagi potongan rupiah tanpa menyisakan selisih atau menghasilkan baris negatif', () => {
    const state = seedDemo()
    const row = invoice(state, { discountType: 'fixed', discountValue: 2 },
      Array.from({ length: 3 }, () => ({ productId: 'prod-1', quantity: 1, unitPrice: 1 })))
    expect(row.lines?.map(line => line.allocatedInvoiceDiscount)).toEqual([1, 0, 1])
    expect(row.lines?.map(line => line.lineAmount)).toEqual([0, 1, 0])
    expect(row.values.amount).toBe(1)
  })

  it('menampilkan dua tingkat diskon dan total terbaru di formulir', async () => {
    const wrapper = mount(ModulePage, { props: { pageKey: 'sales-invoice', title: 'Sales Invoice' } })
    try {
      await wrapper.get('header button').trigger('click')
      await flushPromises()
      await wrapper.get('#line-0-productId').setValue('prod-1')
      await wrapper.get('#line-0-quantity').setValue(1)
      await wrapper.get('#line-0-discountValue').setValue(10)
      await wrapper.get('#form-discountType').setValue('fixed')
      await wrapper.get('#form-discountValue').setValue(3200)
      expect(wrapper.get('[aria-label="Pratinjau transaksi"]').text()).toContain(rupiah(40000))
    } finally {
      wrapper.unmount()
    }
  })

  it('hanya menawarkan invoice yang masih memiliki sisa retur', () => {
    const state = seedDemo()
    const row = invoice(state, {}, [{ productId: 'prod-1', quantity: 2, unitPrice: 10000 }])
    expect(salesReturnInvoiceOptions(state)).toHaveLength(1)
    tradingPages['sales-return'].create!.submit(state, {
      values: { date: today(), invoiceId: row.id },
      lines: [{ sourceLineId: row.lines![0].lineId, quantity: 2 }]
    })
    expect(salesReturnInvoiceOptions(state)).toHaveLength(0)
  })

  it('mengisi semua baris retur setelah invoice dipilih', async () => {
    const demo = useDemo()
    const before = demo.state.value
    const invoice = records(before, 'sales-invoice')[0]
    const wrapper = mount(ModulePage, { props: { pageKey: 'sales-return', title: 'Sales Return' } })
    try {
      await wrapper.get('header button').trigger('click')
      await flushPromises()
      await wrapper.get('#form-invoiceId').setValue(invoice.id)
      await flushPromises()
      expect(wrapper.get('#line-0-sourceLineId').element).toHaveProperty('value', JSON.stringify([invoice.id, 'baris-1']))
      expect(wrapper.get('#line-0-quantity').element).toHaveProperty('value', '6')
    } finally {
      wrapper.unmount()
      demo.restore(before)
    }
  })

  it('mengisi lebih dari satu baris untuk invoice dengan banyak produk', async () => {
    const demo = useDemo()
    const before = demo.state.value
    demo.transact(state => {
      tradingPages['sales-invoice'].create!.submit(state, {
        values: { date: today(), customerId: 'cust-1', warehouseId: 'wh-1' },
        lines: [
          { productId: 'prod-1', quantity: 1, unitPrice: 48000 },
          { productId: 'prod-1', quantity: 2, unitPrice: 48000 }
        ]
      })
    })
    const invoice = records(demo.state.value, 'sales-invoice').at(-1)!
    const wrapper = mount(ModulePage, { props: { pageKey: 'sales-return', title: 'Sales Return' } })
    try {
      await wrapper.get('header button').trigger('click')
      await flushPromises()
      await wrapper.get('#form-invoiceId').setValue(invoice.id)
      await flushPromises()
      expect(wrapper.findAll('select[id$="-sourceLineId"]')).toHaveLength(2)
      expect(wrapper.findAll('input[id$="-quantity"]')).toHaveLength(2)
      expect(wrapper.get('#line-0-quantity').element).toHaveProperty('value', '1')
      expect(wrapper.get('#line-1-quantity').element).toHaveProperty('value', '2')
    } finally {
      wrapper.unmount()
      demo.restore(before)
    }
  })
})

describe('diskon Sales Order', () => {
  it('membagi kedua potongan ke invoice parsial tanpa selisih rupiah', () => {
    const state = seedDemo()
    const journal = state.journal.length
    const movements = state.movements.length
    tradingPages['sales-order'].create!.submit(state, {
      values: { ...values, discountType: 'fixed', discountValue: 2 },
      lines: [{ productId: 'prod-1', quantity: 3, unitPrice: 2, discountType: 'fixed', discountValue: 2 }]
    })
    const order = records(state, 'sales-order')[0]
    expect(order.values).toMatchObject({ grossAmount: 6, productDiscount: 2, orderDiscount: 2, amount: 2 })
    expect(state.journal).toHaveLength(journal)
    expect(state.movements).toHaveLength(movements)

    for (let i = 0; i < 3; i += 1) {
      const form = { values: { date: today() }, lines: [{ sourceLineId: order.lines![0].lineId, quantity: 1 }] }
      const draft = previewSaleDraft(state, 'sales-invoice', form, order)
      invoiceFromOrderForm.submit(state, form, order)
      expect(records(state, 'sales-invoice').at(-1)?.values.amount).toBe(draft.values.amount)
    }
    const invoices = records(state, 'sales-invoice')
    expect(invoices.map(row => row.values.grossAmount)).toEqual([2, 2, 2])
    expect(invoices.map(row => row.values.productDiscount)).toEqual([1, 0, 1])
    expect(invoices.map(row => row.values.orderDiscount)).toEqual([1, 1, 0])
    expect(invoices.map(row => row.values.amount)).toEqual([0, 1, 1])
    expect(accountBalance(state, 'piutang')).toBe(2)
    expect(records(state, 'sales-order')[0].values.status).toBe('Ditagih penuh')
    expect(validateSnapshot(state)).toBe(state)
    records(state, 'sales-order')[0].values.orderDiscount = 1
    expect(() => validateSnapshot(state)).toThrow(/cadangan/i)
  })

  it('meneruskan diskon pesanan dari penawaran dan menghitung diskon tambahan setelahnya', () => {
    const state = seedDemo()
    tradingPages.quotation.create!.submit(state, { values, lines: [lines[0]] })
    const [accept, convert] = tradingPages.quotation.actions!
    accept.form.submit(state, { values: {}, lines: [] }, records(state, 'quotation')[0])
    const quote = records(state, 'quotation')[0]
    const items = convert.form.lines!.initial!(state, {}, quote)
    convert.form.submit(state, {
      values: { discountValue: 10 }, lines: [{ ...items[0], discountType: 'fixed', discountValue: 2000 }]
    }, quote)
    const order = records(state, 'sales-order')[0]
    expect(order.values).toMatchObject({ productDiscount: 2000, orderDiscount: 1800, amount: 16200 })
    expect(records(state, 'quotation')[0].values.amount).toBe(20000)
    const input = invoiceFromOrderForm.lines!.initial!(state, {}, order)[0]
    invoiceFromOrderForm.submit(state, {
      values: { discountType: 'fixed', discountValue: 200 },
      lines: [{ ...input, discountType: 'fixed', discountValue: 1000 }]
    }, order)
    const row = records(state, 'sales-invoice')[0]
    expect(row.values).toMatchObject({ grossAmount: 20000, productDiscount: 3000, orderDiscount: 1800, invoiceDiscount: 200, amount: 15000 })
    const doc = saleDocument(state, 'sales-invoice', row)
    expect(saleEmailDraft(doc).body).toContain('Diskon pesanan: ' + rupiah(1800))
    expect(doc.lines[0].amount).toBe(17000)
  })

  it('mempertahankan total rupiah saat kuantitas pecahan yang sangat besar ditagih bertahap', () => {
    const state = seedDemo()
    const product = saveRecord(state, 'produk', { name: 'Jasa', price: 537971 })
    tradingPages['sales-order'].create!.submit(state, {
      values,
      lines: [{ productId: product.id, quantity: 16742885801.270056, discountType: 'fixed', discountValue: 1 }]
    })
    const order = records(state, 'sales-order')[0]
    for (const quantity of [2595630491.812256, 1883277843.540133, undefined]) {
      const [item] = invoiceFromOrderForm.lines!.initial!(state, {}, order)
      invoiceFromOrderForm.submit(state, { values, lines: [{ ...item, quantity: quantity ?? item.quantity }] }, order)
    }
    const invoices = records(state, 'sales-invoice')
    expect(invoices.reduce((gross, row) => gross + n(row.values.grossAmount), 0)).toBe(order.values.grossAmount)
    expect(invoices.reduce((net, row) => net + n(row.values.amount), 0)).toBe(order.values.amount)
    expect(records(state, 'sales-order')[0].values.status).toBe('Ditagih penuh')
  })

  it('menampilkan pilihan diskon dan hitungan langsung di Sales Order', async () => {
    const demo = useDemo()
    const before = demo.state.value
    const wrapper = mount(ModulePage, { props: { pageKey: 'sales-order', title: 'Sales Order' } })
    try {
      await wrapper.get('header button').trigger('click')
      await flushPromises()
      await wrapper.get('#form-customerId').setValue('cust-1')
      await wrapper.get('#form-warehouseId').setValue('wh-1')
      await wrapper.get('#line-0-productId').setValue('prod-1')
      await wrapper.get('#line-0-quantity').setValue('1')
      await wrapper.get('#line-0-discountValue').setValue('10')
      await wrapper.get('#form-discountType').setValue('fixed')
      await wrapper.get('#form-discountValue').setValue('3200')
      const summary = wrapper.get('[aria-label="Pratinjau transaksi"]').text()
      expect(summary).toContain('Diskon pesanan')
      expect(summary).toContain(rupiah(40000))
      await wrapper.get('form').trigger('submit')
      expect(wrapper.find('form').exists()).toBe(false)
      await wrapper.findAll('tbody button').filter(button => button.text() === 'Detail').at(-1)!.trigger('click')
      const detail = wrapper.get('[aria-label="Detail baris"]').text()
      expect(detail).toContain(rupiah(4800))
      expect(detail).toContain(rupiah(3200))
      expect(detail).toContain(rupiah(40000))
    } finally {
      wrapper.unmount()
      demo.restore(before)
    }
  })
})
