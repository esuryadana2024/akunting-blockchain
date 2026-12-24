import { records, today, type DemoState, type PageDefinition } from './model'
import { inventoryPages } from './trading-inventory'
import { purchasePages } from './trading-purchases'
import { salesPages } from './trading-sales'

export { conversionRate, inventoryItemRows, stockCardRows } from './trading-inventory'

export const tradingPages: Record<string, PageDefinition> = {
  ...salesPages,
  ...purchasePages,
  ...inventoryPages
}

export function seedTrading(state: DemoState) {
  const date = today()
  const customer = { date, customerId: 'cust-1', warehouseId: 'wh-1' }
  const supplier = { date, supplierId: 'sup-1', warehouseId: 'wh-1' }
  const sale = [{ productId: 'prod-1', quantity: 10, unitPrice: 48000 }]
  tradingPages.quotation.create!.submit(state, {
    values: customer,
    lines: sale
  })
  tradingPages['sales-order'].create!.submit(state, {
    values: customer,
    lines: sale
  })
  const order = records(state, 'sales-order')[0]
  const invoiceForm = tradingPages['sales-order'].actions![0].form
  const invoiceLines = invoiceForm.lines!.initial!(state, { date }, order)
  invoiceForm.submit(
    state,
    { values: { date }, lines: [{ ...invoiceLines[0], quantity: 6 }] },
    order
  )
  const invoice = records(state, 'sales-invoice')[0]
  tradingPages['sales-payment'].create!.submit(state, {
    values: {
      date,
      invoiceId: invoice.id,
      accountId: 'bank-1',
      amount: 100000
    },
    lines: []
  })

  tradingPages['purchase-order'].create!.submit(state, {
    values: supplier,
    lines: [{ itemId: 'raw-1', quantity: 12, unitPrice: 62000 }]
  })
  const purchaseOrder = records(state, 'purchase-order')[0]
  const receiveForm = tradingPages['purchase-order'].actions![0].form
  const receiptLines = receiveForm.lines!.initial!(state, { date }, purchaseOrder)
  receiveForm.submit(
    state,
    { values: { date }, lines: [{ ...receiptLines[0], quantity: 5 }] },
    purchaseOrder
  )
  const receipt = records(state, 'good-receive')[0]
  tradingPages['pembelian-kredit'].create!.submit(state, {
    values: { date, receiptId: receipt.id },
    lines: []
  })
  const bill = records(state, 'pembelian-kredit')[0]
  tradingPages['pembayaran-pemasok'].create!.submit(state, {
    values: { date, billId: bill.id, accountId: 'bank-1', amount: 100000 },
    lines: []
  })
}
