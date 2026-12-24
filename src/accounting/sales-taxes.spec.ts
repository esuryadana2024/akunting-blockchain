import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ModulePage from './ModulePage.vue'
import { settingsPages } from './master'
import { accountBalance, n, records, rupiah, saveRecord, seedDemo, today, validateSnapshot, type DemoState } from './model'
import { saleDocument, saleEmailDraft } from './sale-documents'
import { useDemo } from './store'
import { tradingPages } from './trading'
import { invoiceFromOrderForm, previewSaleDraft } from './trading-sales'

const values = { date: today(), customerId: 'cust-1', warehouseId: 'wh-1', taxId: 'tax-test' }
const lines = [{ productId: 'prod-1', quantity: 2, unitPrice: 10000 }]

function setTax(state: DemoState, rate = 10, status = 'Aktif') {
  saveRecord(state, 'pengaturan-pajak', { code: 'TEST', name: 'Pajak uji', rate, status }, undefined, values.taxId)
}

describe('pajak penjualan', () => {
  it('membatasi tarif di pengaturan agar dapat digunakan pada dokumen penjualan', () => {
    const state = seedDemo()
    const createTax = settingsPages['pengaturan-pajak'].create!
    const tariff = { code: 'TEST', name: 'Pajak uji', rate: 7.255, status: 'Aktif' }
    expect(() => createTax.submit(state, { values: tariff, lines: [] })).toThrow(/dua angka desimal/)
    createTax.submit(state, { values: { ...tariff, rate: 7.25 }, lines: [] })
    const taxId = records(state, 'pengaturan-pajak')[0].id
    tradingPages['sales-invoice'].create!.submit(state, { values: { ...values, taxId }, lines })
    expect(records(state, 'sales-invoice')[0].values).toMatchObject({ taxRate: 7.25, taxAmount: 1450, amount: 21450 })
  })

  it('meneruskan tarif penawaran setelah perubahan master, dan membukukan pajak invoice serta retur', () => {
    const state = seedDemo()
    setTax(state)
    const quotation = tradingPages.quotation
    const draft = previewSaleDraft(state, 'quotation', { values, lines })
    expect(draft.values).toMatchObject({ taxBase: 20000, taxAmount: 2000, amount: 22000 })
    expect(saleEmailDraft(saleDocument(state, 'quotation', draft)).body).toContain(rupiah(2000))
    quotation.create!.submit(state, { values, lines })
    const [accept, convert] = quotation.actions!
    accept.form.submit(state, { values, lines: [] }, records(state, 'quotation')[0])
    setTax(state, 20, 'Nonaktif')
    convert.form.submit(state, { values: { date: today(), discountValue: 10 }, lines: [] }, records(state, 'quotation')[0])
    const order = records(state, 'sales-order')[0]
    expect(order.values).toMatchObject({ taxRate: 10, orderDiscount: 2000, taxBase: 18000, taxAmount: 1800, amount: 19800 })
    const invoiceLines = invoiceFromOrderForm.lines!.initial!(state, {}, order)
    invoiceFromOrderForm.submit(state, { values: { date: today(), discountValue: 10 }, lines: invoiceLines }, order)
    const invoice = records(state, 'sales-invoice')[0]
    expect(invoice.values).toMatchObject({ taxRate: 10, invoiceDiscount: 1800, taxBase: 16200, taxAmount: 1620, amount: 17820 })
    expect(accountBalance(state, 'penjualan')).toBe(-16200)
    expect(accountBalance(state, 'utang-pajak-penjualan')).toBe(-1620)
    const doc = saleDocument(state, 'sales-invoice', invoice)
    expect(doc.totals).toContainEqual(expect.objectContaining({ label: expect.stringContaining('Pajak uji'), amount: 1620 }))

    const pay = tradingPages['sales-payment'].create!
    const payment = { date: today(), invoiceId: invoice.id, accountId: 'bank-1', amount: 8910 }
    expect(pay.preview?.(state, { values: payment, lines: [] }).rows).toContainEqual(expect.objectContaining({
      values: expect.objectContaining({ amount: 1620 })
    }))
    pay.submit(state, { values: payment, lines: [] })
    expect(records(state, 'sales-payment')[0].values).toMatchObject({ amount: 8910, invoiceTaxAmount: 1620 })
    expect(accountBalance(state, 'utang-pajak-penjualan')).toBe(-1620)
    tradingPages['sales-return'].create!.submit(state, {
      values: { date: today(), invoiceId: invoice.id }, lines: [{ sourceLineId: invoice.lines![0].lineId, quantity: 1 }]
    })
    expect(records(state, 'sales-return')[0].values).toMatchObject({ taxBase: 8100, taxAmount: 810, amount: 8910 })
    expect(accountBalance(state, 'utang-pajak-penjualan')).toBe(-810)
    expect(accountBalance(state, 'piutang')).toBe(0)
    expect(validateSnapshot(state)).toBe(state)
  })

  it('mempertahankan pembulatan pajak saat Sales Order ditagih melalui beberapa invoice', () => {
    const state = seedDemo()
    setTax(state, 50)
    tradingPages['sales-order'].create!.submit(state, {
      values, lines: [{ ...lines[0], quantity: 3, unitPrice: 1 }]
    })
    const order = records(state, 'sales-order')[0]
    for (let i = 0; i < 3; i++) {
      const [line] = invoiceFromOrderForm.lines!.initial!(state, {}, order)
      invoiceFromOrderForm.submit(state, { values, lines: [{ ...line, quantity: 1 }] }, order)
    }
    const invoices = records(state, 'sales-invoice')
    expect(order.values).toMatchObject({ taxAmount: 2, amount: 5 })
    expect(invoices.map(row => row.values.taxAmount)).toEqual([1, 0, 1])
    expect(invoices.reduce((sum, row) => sum + n(row.values.amount), 0)).toBe(5)
    expect(validateSnapshot(state)).toBe(state)
  })

  it('membalik seluruh pajak invoice ketika retur dilakukan bertahap', () => {
    const state = seedDemo()
    setTax(state, 50)
    tradingPages['sales-invoice'].create!.submit(state, {
      values, lines: [{ ...lines[0], quantity: 3, unitPrice: 1 }]
    })
    const invoice = records(state, 'sales-invoice')[0]
    const sourceLineId = invoice.lines![0].lineId
    for (let i = 0; i < 3; i++) {
      tradingPages['sales-return'].create!.submit(state, {
        values: { date: today(), invoiceId: invoice.id }, lines: [{ sourceLineId, quantity: 1 }]
      })
    }
    expect(records(state, 'sales-return').map(row => row.values.taxAmount)).toEqual([1, 0, 1])
    expect(accountBalance(state, 'utang-pajak-penjualan')).toBe(0)
    expect(accountBalance(state, 'piutang')).toBe(0)
    expect(validateSnapshot(state)).toBe(state)
  })

  it('menampilkan tarif aktif dan total dengan pajak di formulir Quotation', async () => {
    const demo = useDemo()
    const before = demo.state.value
    demo.transact(state => setTax(state))
    const wrapper = mount(ModulePage, { props: { pageKey: 'quotation', title: 'Quotation' } })
    try {
      await wrapper.get('header button').trigger('click')
      await flushPromises()
      expect(wrapper.get('#form-taxId option[value=""]').text()).toBe('Tanpa pajak')
      await wrapper.get('#form-taxId').setValue(values.taxId)
      await wrapper.get('#line-0-productId').setValue('prod-1')
      await wrapper.get('#line-0-quantity').setValue('1')
      const summary = wrapper.get('[aria-label="Pratinjau transaksi"]').text()
      expect(summary).toContain('Pajak uji')
      expect(summary).toContain(rupiah(52800))
    } finally {
      wrapper.unmount()
      demo.restore(before)
    }
  })
})
