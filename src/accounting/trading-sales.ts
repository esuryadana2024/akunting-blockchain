import {
  findRecord,
  inventoryLedgerAccount,
  n,
  productAccounts,
  recordLabel,
  records,
  s,
  saveRecord,
  type DemoState,
  type Field,
  type FormData,
  type FormDefinition,
  type PageDefinition,
  type Row,
  type Values
} from './model'
import { recordStock, requireStock, stockUnitCost } from './trading-inventory'
import { applySaleDiscounts, apportionOrderLine, discountFields } from './sale-discounts'
import { applySaleTax, ensureSalesTaxAccount, saleTax, saleTaxField, saleTaxLabel } from './sale-taxes'
import {
  amountColumn,
  amountField,
  cashLedgerAccount,
  credit,
  customerColumn,
  customerField,
  dateFilters,
  debit,
  defaultLineIds,
  docOptions,
  documentValues,
  dueDateField,
  fulfillmentStatus,
  headerColumns,
  headerFields,
  lineTotal,
  linkedLines,
  money,
  nextHeader,
  optionalCustomerField,
  notesField,
  numberAtLeast,
  numeric,
  postTrade,
  productField,
  quantityField,
  remainingLines,
  requireChronologicalDate,
  requireRecord,
  requireWarehouse,
  sourceLineChoice,
  statusColumn,
  unitPriceField,
  units,
  warehouseField
} from './trading-shared'

const customerFilters = [...dateFilters, { ...customerField, required: false }]
const invoiceColumn = {
  key: 'invoiceId',
  label: 'Invoice',
  lookup: 'sales-invoice'
}
const paidColumn = { ...amountColumn, key: 'paid', label: 'Dibayar' }
const taxColumn = { ...amountColumn, key: 'taxAmount', label: 'Pajak penjualan' }
const invoiceTaxColumn = { ...taxColumn, key: 'invoiceTaxAmount', label: 'Pajak dalam invoice' }
const balanceColumn = {
  ...amountColumn,
  key: 'balance',
  label: 'Sisa tagihan'
}

const productLine: Field = {
  ...productField,
  onChange: (state, value, _values, line) => {
    if (line) line.unitPrice = n(findRecord(state, 'produk', s(value))?.values.price)
  }
}
const directLines: NonNullable<FormDefinition['lines']> = {
  label: 'Baris produk',
  fields: [productLine, quantityField, unitPriceField]
}
const salesWarehouseField = { ...warehouseField, label: 'Gudang (untuk produk stok)', required: false }
const customerFields = [...headerFields, optionalCustomerField, salesWarehouseField, saleTaxField, notesField]
const invoiceDiscountFields = discountFields('Diskon invoice')
const orderDiscountFields = discountFields('Diskon pesanan')
const productDiscountFields = discountFields('Diskon produk')
const discountedProductLines = { ...directLines, fields: [...directLines.fields, ...productDiscountFields] }
const tracksStock = (line: Values) => !!s(line.itemId)

function defaultCustomerId(state: DemoState): string {
  const id = s(records(state, 'pengaturan-dokumen')[0]?.values.defaultCustomerId)
  return id && findRecord(state, 'pelanggan', id) ? id : ''
}

function salesHeader(state: DemoState, table: string, prefix: string): Values {
  return { ...nextHeader(state, table, prefix), customerId: defaultCustomerId(state) }
}

function salesLines(state: DemoState, lines: Values[]) {
  return defaultLineIds(
    lines.map((line) => {
      const product = requireRecord(state, 'produk', line.productId, 'Produk')
      const item = s(product.values.itemId) ? requireRecord(
        state,
        'inventory-item',
        product.values.itemId,
        'Item barang jadi pada master produk'
      ) : undefined
      const quantity = units(numberAtLeast(line.quantity, 'Kuantitas', 0.000001))
      const unitPrice = money(
        numberAtLeast(line.unitPrice ?? product.values.price, 'Harga satuan', 0)
      )
      return {
        productId: product.id,
        quantity,
        ...(item ? { itemId: item.id, stockQuantity: quantity, unitId: s(item.values.unitId) } : { stockQuantity: 0 }),
        unitPrice,
        lineAmount: money(quantity * unitPrice)
      }
    })
  )
}

function saleWarehouse(state: DemoState, values: Values, lines: Values[]) {
  return values.warehouseId || lines.some(tracksStock) ? requireWarehouse(state, values.warehouseId) : ''
}

function saleParties(state: DemoState, values: Values, lines: Values[]) {
  const customerId = s(values.customerId)
  if (customerId) requireRecord(state, 'pelanggan', customerId, 'Pelanggan')
  return {
    customerId,
    warehouseId: saleWarehouse(state, values, lines)
  }
}

function invoiceRemaining(state: DemoState, order: Row) {
  return remainingLines(order, records(state, 'sales-invoice'), 'orderId')
}

function quotationAmounts(state: DemoState, form: FormData) {
  return applySaleTax(salesLines(state, form.lines), saleTax(state, form.values))
}

function discountedAmounts(state: DemoState, header: Values, lines: Values[], inputs: Values[], document: 'order' | 'invoice', source?: Row) {
  const discounted = applySaleDiscounts(lines, inputs, header, document)
  const preserveAllocation = document === 'invoice' && !!source && discounted.totals.amount === lineTotal(lines)
  const taxed = applySaleTax(discounted.lines, saleTax(state, header, source), preserveAllocation)
  return { lines: taxed.lines, totals: { ...discounted.totals, ...taxed.totals } }
}

function invoiceAmounts(state: DemoState, form: FormData, order?: Row) {
  if (!order) return discountedAmounts(state, form.values, salesLines(state, form.lines), form.lines, 'invoice')
  const remaining = invoiceRemaining(state, order)
  const sourceById = new Map(remaining.map(line => [s(line.sourceLineId), line]))
  const lines = linkedLines(form.lines, remaining, order.id)
    .map(line => apportionOrderLine(line, sourceById.get(s(line.sourceLineId))!))
  const inputs = sourceLineInputs(order.id, lines, form.lines.filter(line => units(n(line.quantity)) > 0))
  return discountedAmounts(state, form.values, lines, inputs, 'invoice', order)
}

function sourceLineInputs(sourceId: string, lines: Values[], inputs: Values[]) {
  const byLine = new Map(inputs.map(line => [s(line.sourceLineId), line]))
  return lines.map(line => byLine.get(s(line.sourceLineId)) ?? byLine.get(sourceLineChoice(sourceId, line)) ?? {})
}

function orderAmounts(state: DemoState, form: FormData, quotation?: Row) {
  if (!quotation) return discountedAmounts(state, form.values, salesLines(state, form.lines), form.lines, 'order')
  const source = quotation.lines ?? []
  const inputs = sourceLineInputs(quotation.id, quotationOrderLines(quotation), form.lines)
  return discountedAmounts(state, form.values, source, inputs, 'order', quotation)
}

function salesTotalsPreview(label: 'penawaran' | 'invoice' | 'pesanan', calculate: (state: DemoState, form: FormData, source?: Row) => { totals: Values }): NonNullable<FormDefinition['preview']> {
  return (state, form, row) => {
    const title = `Ringkasan ${label}`
    const columns = [{ key: 'label', label: 'Rincian' }, amountColumn]
    if (!form.lines.some(line => n(line.quantity) > 0)) {
      return { title, columns, rows: [], note: `Isi produk dan kuantitas untuk melihat total ${label}.` }
    }
    try {
      const { totals } = calculate(state, form, row)
      const { grossAmount, productDiscount, orderDiscount, amount } = totals
      const rows = [
        ...(label === 'penawaran' ? [] : [
          ['Subtotal sebelum diskon', grossAmount],
          ['Diskon produk', productDiscount],
          ['Subtotal setelah diskon produk', n(grossAmount) - n(productDiscount)],
          ...(label === 'pesanan' || orderDiscount ? [['Diskon pesanan', orderDiscount]] : []),
          ...('invoiceDiscount' in totals ? [['Diskon invoice', totals.invoiceDiscount]] : [])
        ]),
        ...(totals.taxId ? [['Subtotal sebelum pajak', totals.taxBase], [saleTaxLabel(totals), totals.taxAmount]] : []),
        [`Total ${label}`, amount]
      ].map(([label, amount], index) => ({ id: String(index), values: { label, amount } }))
      return { title, columns, rows }
    } catch (error) {
      return { title, columns, rows: [], note: error instanceof Error ? error.message : `Periksa baris ${label}.` }
    }
  }
}

const invoiceTotalsPreview = salesTotalsPreview('invoice', invoiceAmounts)
const orderTotalsPreview = salesTotalsPreview('pesanan', orderAmounts)
const quotationTotalsPreview = salesTotalsPreview('penawaran', quotationAmounts)

function quotationOrderLines(quotation?: Row) {
  return (quotation?.lines ?? []).map((line, index) => ({ ...line, sourceLineId: s(line.lineId || `baris-${index + 1}`) }))
}

function returnRemaining(state: DemoState, invoice: Row) {
  return remainingLines(invoice, records(state, 'sales-return'), 'invoiceId')
}

export function salesReturnInvoiceOptions(state: DemoState) {
  return docOptions(
    records(state, 'sales-invoice').filter((invoice) =>
      returnRemaining(state, invoice).some((line) => n(line.remaining) > 0)
    )
  )
}

export function salesReturnLines(state: DemoState, invoiceId: string): Values[] {
  const invoice = findRecord(state, 'sales-invoice', invoiceId)
  if (!invoice) return []
  return returnRemaining(state, invoice)
    .filter((line) => n(line.remaining) > 0)
    .map((line) => ({
      sourceLineId: sourceLineChoice(invoice.id, line),
      quantity: line.remaining
    }))
}

export function previewSaleDraft(state: DemoState, type: 'quotation' | 'sales-invoice', form: FormData, source?: Row): Row {
  const order = source && requireRecord(state, 'sales-order', source.id, 'Pesanan')
  const { lines, totals } = type === 'sales-invoice' ? invoiceAmounts(state, form, order) : quotationAmounts(state, form)
  const customerId = s((order?.values ?? form.values).customerId)
  const suggested = nextHeader(state, type, type === 'quotation' ? 'QT' : 'INV')
  const values = { ...suggested, ...form.values }
  return { id: '', values: {
    ...values, code: s(values.code || suggested.code), date: s(values.date || suggested.date),
    customerId, orderId: order?.id ?? '', ...totals, status: 'Draft'
  }, lines }
}

function invoiceSettlements(state: DemoState, invoiceId: string) {
  return [...records(state, 'sales-payment'), ...records(state, 'sales-return')].filter(
    (row) => row.values.invoiceId === invoiceId
  )
}

function issueInvoice(state: DemoState, form: FormData, order?: Row) {
  const values = documentValues(state, 'sales-invoice', 'INV', form.values)
  const date = s(values.date)
  const dueDate = s(values.dueDate || date)
  if (dueDate < date) throw new Error('Jatuh tempo harus pada atau setelah tanggal invoice.')
  if (order) {
    const invoices = records(state, 'sales-invoice').filter(
      (row) => row.values.orderId === order.id
    )
    requireChronologicalDate(date, order, invoices)
  }
  const { lines, totals } = invoiceAmounts(state, form, order)
  const parties = saleParties(state, order?.values ?? values, lines)
  const { warehouseId } = parties
  requireStock(state, warehouseId, date, lines.filter(tracksStock))
  const postedLines: Values[] = lines.map((line) => {
    const product = requireRecord(state, 'produk', line.productId, 'Produk')
    const { salesAccountId, returnAccountId, cogsAccountId } = productAccounts(product.values)
    if (!tracksStock(line)) return { ...line, salesAccountId, returnAccountId, costAmount: 0 }
    const unitCost = stockUnitCost(state, s(line.itemId), warehouseId, date)
    return {
      ...line, salesAccountId, returnAccountId, cogsAccountId, inventoryAccountId: inventoryLedgerAccount(state, s(line.itemId)),
      unitCost, costAmount: money(n(line.stockQuantity) * unitCost)
    }
  })
  const { amount, taxAmount } = totals
  postTrade(state, 'sales-invoice', values, 'Invoice penjualan', [
    debit('piutang', amount),
    ...(taxAmount ? [credit(ensureSalesTaxAccount(state), taxAmount)] : []),
    ...postedLines.flatMap(line => [
      credit(s(line.salesAccountId), n(line.lineAmount)),
      ...(tracksStock(line) ? [
        debit(s(line.cogsAccountId), n(line.costAmount)),
        credit(s(line.inventoryAccountId), n(line.costAmount))
      ] : [])
    ])
  ])
  recordStock(state, { ...values, warehouseId }, postedLines.filter(tracksStock), -1, 'Penjualan')
  saveRecord(
    state,
    'sales-invoice',
    {
      ...values,
      ...parties,
      dueDate,
      orderId: order?.id ?? '',
      ...totals,
      paid: 0,
      returned: 0,
      balance: amount,
      customerCredit: 0,
      status: amount ? 'Belum lunas' : 'Lunas'
    },
    postedLines
  )
  if (order) {
    const status = fulfillmentStatus(
      invoiceRemaining(state, order),
      'Terbuka',
      'Ditagih sebagian',
      'Ditagih penuh'
    )
    saveRecord(state, 'sales-order', { ...order.values, status }, order.lines, order.id)
  }
}

function submitOrder(state: DemoState, form: FormData, source?: Row) {
  const quotation = source && requireRecord(state, 'quotation', source.id, 'Penawaran')
  if (quotation && quotation.values.status !== 'Diterima')
    throw new Error('Pilih penawaran yang sudah diterima dan belum dibuatkan pesanan.')
  if (quotation && quotation.values.orderId)
    throw new Error('Penawaran ini sudah terhubung ke Sales Order.')
  const values = documentValues(state, 'sales-order', 'SO', form.values, false)
  if (quotation && s(values.date) < s(quotation.values.date))
    throw new Error('Tanggal pesanan mendahului tanggal penawaran.')
  const { lines, totals } = orderAmounts(state, form, quotation)
  const parties = saleParties(state, quotation?.values ?? values, lines)
  const order = saveRecord(
    state,
    'sales-order',
    {
      ...values,
      ...parties,
      quotationId: quotation?.id ?? '',
      ...totals,
      status: 'Terbuka'
    },
    lines
  )
  if (quotation) {
    saveRecord(
      state,
      'quotation',
      { ...quotation.values, orderId: order.id, status: 'Dikonversi' },
      quotation.lines,
      quotation.id
    )
  }
}

function updateInvoice(
  state: DemoState,
  invoice: Row,
  paid: number,
  returned: number,
  customerCredit: number
) {
  const balance = Math.max(0, n(invoice.values.amount) - paid - returned)
  const status = balance === 0 ? 'Lunas' : paid > 0 ? 'Dibayar sebagian' : 'Belum lunas'
  saveRecord(
    state,
    'sales-invoice',
    { ...invoice.values, paid, returned, customerCredit, balance, status },
    invoice.lines,
    invoice.id
  )
}

const invoiceField: Field = {
  key: 'invoiceId',
  label: 'Invoice penjualan',
  type: 'select',
  required: true
}
const payInvoiceField: Field = {
  ...invoiceField,
  options: (state) =>
    docOptions(records(state, 'sales-invoice').filter((invoice) => n(invoice.values.balance) > 0)),
  onChange: (state, value, values) => {
    values.amount = n(findRecord(state, 'sales-invoice', s(value))?.values.balance)
  }
}
const paymentMethodField: Field = {
  key: 'paymentMethodId',
  label: 'Metode pembayaran',
  type: 'select',
  required: true,
  options: (state) => records(state, 'metode-pembayaran').map(method => ({
    value: method.id,
    label: `${s(method.values.name)} · ${recordLabel(state, 'rekening', s(method.values.accountId))}`
  }))
}
const paymentLineAmountField: Field = { ...amountField, label: 'Jumlah metode', min: 1 }
const returnInvoiceField: Field = {
  ...invoiceField,
  options: salesReturnInvoiceOptions
}

function submitPayment(state: DemoState, { values: input, lines: inputLines }: FormData, row?: Row) {
  const values = documentValues(state, 'sales-payment', 'PAY', input)
  const invoice = requireRecord(state, 'sales-invoice', row?.id ?? values.invoiceId, 'Invoice')
  requireChronologicalDate(s(values.date), invoice, invoiceSettlements(state, invoice.id))
  const allocations = inputLines.length ? inputLines.map(line => {
    const method = requireRecord(state, 'metode-pembayaran', line.paymentMethodId, 'Metode pembayaran')
    const amount = money(numberAtLeast(line.amount, 'Jumlah metode', 1))
    return { paymentMethodId: method.id, accountId: s(method.values.accountId), amount }
  }) : (() => {
    const method = findRecord(state, 'metode-pembayaran', s(values.paymentMethodId))
    const rekeningId = s(method?.values.accountId || values.accountId)
    return [{ paymentMethodId: method?.id || '', accountId: rekeningId, amount: money(numberAtLeast(values.amount, 'Jumlah pembayaran', 1)) }]
  })()
  if (new Set(allocations.map(line => line.paymentMethodId || line.accountId)).size !== allocations.length) {
    throw new Error('Gunakan setiap metode pembayaran satu kali dalam satu pembayaran.')
  }
  const amount = allocations.reduce((sum, line) => sum + line.amount, 0)
  if (amount > n(invoice.values.balance))
    throw new Error('Jumlah pembayaran melebihi sisa tagihan.')
  allocations.forEach(line => cashLedgerAccount(state, line.accountId))
  postTrade(state, 'sales-payment', values, 'Pembayaran pelanggan', [
    ...allocations.map(line => debit(cashLedgerAccount(state, line.accountId), line.amount)),
    credit('piutang', amount)
  ])
  const savedLines = inputLines.length || allocations[0].paymentMethodId ? allocations : undefined
  saveRecord(state, 'sales-payment', {
    ...values,
    paymentMethodId: allocations.length === 1 ? allocations[0].paymentMethodId : '',
    accountId: allocations.length === 1 ? allocations[0].accountId : '',
    invoiceId: invoice.id,
    customerId: invoice.values.customerId,
    amount,
    invoiceTaxAmount: n(invoice.values.taxAmount),
    status: 'Dibukukan'
  }, savedLines)
  updateInvoice(
    state,
    invoice,
    n(invoice.values.paid) + amount,
    n(invoice.values.returned),
    n(invoice.values.customerCredit)
  )
}

const returnLineField: Field = {
  key: 'sourceLineId',
  label: 'Baris invoice',
  type: 'select',
  required: true,
  options: (state, values) => {
    const invoice = findRecord(state, 'sales-invoice', s(values.invoiceId))
    if (!invoice) return []
    return returnRemaining(state, invoice)
      .filter((line) => n(line.remaining) > 0)
      .map((line) => ({
        value: sourceLineChoice(invoice.id, line),
        label: `${recordLabel(state, 'produk', s(line.productId))} · ${s(line.sourceLineId)} · Sisa ${n(line.remaining)}`
      }))
  }
}

function submitReturn(state: DemoState, form: FormData, row?: Row) {
  const values = documentValues(state, 'sales-return', 'RET', form.values)
  const invoice = requireRecord(state, 'sales-invoice', row?.id ?? values.invoiceId, 'Invoice')
  requireChronologicalDate(s(values.date), invoice, invoiceSettlements(state, invoice.id))
  const returnedLines = linkedLines(form.lines, returnRemaining(state, invoice), invoice.id).map(line => {
    const { grossAmount: _gross, productDiscount: _productDiscount, allocatedOrderDiscount: _orderDiscount,
      allocatedInvoiceDiscount: _invoiceDiscount, ...returned } = line
    return returned
  })
  const { lines, totals } = applySaleTax(returnedLines, saleTax(state, values, invoice), true)
  const { amount, taxAmount } = totals
  const receivableReduction = Math.min(amount, n(invoice.values.balance))
  const customerCredit = amount - receivableReduction
  const warehouseId = saleWarehouse(state, invoice.values, lines)
  postTrade(state, 'sales-return', values, 'Retur penjualan', [
    credit('piutang', receivableReduction),
    credit('kredit-pelanggan', customerCredit),
    ...(taxAmount ? [debit(ensureSalesTaxAccount(state), taxAmount)] : []),
    ...lines.flatMap(line => {
      const accounts = productAccounts(line)
      return [
        debit(accounts.returnAccountId, n(line.lineAmount)),
        ...(tracksStock(line) ? [
          debit(s(line.inventoryAccountId ?? 'persediaan'), n(line.costAmount)),
          credit(accounts.cogsAccountId, n(line.costAmount))
        ] : [])
      ]
    })
  ])
  recordStock(state, { ...values, warehouseId }, lines.filter(tracksStock), 1, 'Retur penjualan')
  saveRecord(
    state,
    'sales-return',
    {
      ...values,
      invoiceId: invoice.id,
      customerId: invoice.values.customerId,
      warehouseId,
      ...totals,
      receivableReduction,
      customerCredit,
      status: 'Dibukukan'
    },
    lines
  )
  updateInvoice(
    state,
    invoice,
    n(invoice.values.paid),
    n(invoice.values.returned) + amount,
    n(invoice.values.customerCredit) + customerCredit
  )
}

function fixedSalesLines(
  getLines: (state: DemoState, row: Row) => Values[]
): NonNullable<FormDefinition['lines']> {
  return {
    label: 'Kuantitas per baris produk',
    fixed: true,
    fields: [
      { ...productField, readOnly: true },
      { ...unitPriceField, readOnly: true },
      { ...numeric('remaining', 'Sisa'), readOnly: true },
      quantityField
    ],
    initial: (state, _values, row) =>
      row
        ? getLines(state, row)
            .filter((line) => n(line.remaining) > 0)
            .map((line) => ({ ...line, quantity: line.remaining }))
        : []
  }
}

const paymentForm: FormDefinition = {
  fields: [...headerFields, payInvoiceField, notesField],
  initial: (state) => nextHeader(state, 'sales-payment', 'PAY'),
  lines: {
    label: 'Rincian pembayaran per metode',
    fields: [paymentMethodField, paymentLineAmountField],
    initial: (state, _values, row) => [{
      paymentMethodId: records(state, 'metode-pembayaran')[0]?.id ?? '',
      amount: row ? n(row.values.balance) : 0
    }]
  },
  preview: (state, { values, lines }, row) => {
    const title = 'Ringkasan pembayaran'
    const columns = [{ key: 'label', label: 'Rincian' }, amountColumn]
    const invoice = row ?? findRecord(state, 'sales-invoice', s(values.invoiceId))
    if (!invoice) return { title, columns, rows: [], note: 'Pilih invoice untuk melihat rincian tagihan.' }
    const paymentTotal = lines.reduce((sum, line) => sum + n(line.amount), 0)
    const remaining = n(invoice.values.balance) - paymentTotal
    const rows = [
      ['Total invoice', n(invoice.values.amount)],
      [invoice.values.taxId ? `${saleTaxLabel(invoice.values)} dalam invoice` : 'Pajak dalam invoice', n(invoice.values.taxAmount)],
      ['Sisa tagihan sebelum pembayaran', n(invoice.values.balance)],
      ['Jumlah pembayaran', paymentTotal],
      ['Sisa tagihan setelah pembayaran', remaining]
    ].map(([label, amount], index) => ({ id: String(index), values: { label, amount } }))
    return { title, columns, rows, note: remaining < 0 ? 'Jumlah pembayaran melebihi sisa tagihan.' : undefined }
  },
  submit: submitPayment
}

const returnForm: FormDefinition = {
  fields: [...headerFields, returnInvoiceField, notesField],
  initial: (state) => nextHeader(state, 'sales-return', 'RET'),
  lines: {
    label: 'Baris yang diretur',
    fields: [returnLineField, quantityField]
  },
  submit: submitReturn
}

const orderInvoiceLines = fixedSalesLines(invoiceRemaining)
export const invoiceFromOrderForm: FormDefinition = {
  saleDraft: 'sales-invoice',
  fields: [...headerFields, dueDateField, ...discountFields('Diskon invoice tambahan'), notesField],
  initial: (state) => salesHeader(state, 'sales-invoice', 'INV'),
  lines: { ...orderInvoiceLines, fields: [...orderInvoiceLines.fields, ...discountFields('Diskon produk tambahan')] },
  preview: invoiceTotalsPreview,
  submit(state, form, row) {
    issueInvoice(state, form, requireRecord(state, 'sales-order', row?.id, 'Pesanan'))
  }
}

export const salesPages: Record<string, PageDefinition> = {
  quotation: {
    description:
      'Siapkan penawaran harga, catat penerimaan pelanggan, dan lanjutkan menjadi pesanan.',
    columns: [...headerColumns, customerColumn, taxColumn, amountColumn, statusColumn],
    create: {
      saleDraft: 'quotation',
      label: 'Tambah Quotation',
      fields: customerFields,
      initial: (state) => salesHeader(state, 'quotation', 'QT'),
      lines: directLines,
      preview: quotationTotalsPreview,
      submit(state, form) {
        const values = documentValues(state, 'quotation', 'QT', form.values, false)
        const { lines, totals } = quotationAmounts(state, form)
        const parties = saleParties(state, values, lines)
        saveRecord(
          state,
          'quotation',
          {
            ...values,
            ...parties,
            ...totals,
            status: 'Menunggu'
          },
          lines
        )
      }
    },
    actions: [
      {
        label: 'Terima penawaran',
        available: (_state, row) => row.values.status === 'Menunggu',
        form: {
          fields: [],
          submit(state, _form, row) {
            const quotation = requireRecord(state, 'quotation', row?.id, 'Penawaran')
            if (quotation.values.status !== 'Menunggu')
              throw new Error('Penawaran ini sudah diproses.')
            saveRecord(
              state,
              'quotation',
              { ...quotation.values, status: 'Diterima' },
              quotation.lines,
              quotation.id
            )
          }
        }
      },
      {
        label: 'Buat pesanan',
        available: (_state, row) => row.values.status === 'Diterima' && !row.values.orderId,
        form: {
          permissionPage: 'sales-order',
          fields: [...headerFields, ...orderDiscountFields, notesField],
          initial: (state) => salesHeader(state, 'sales-order', 'SO'),
          lines: {
            ...discountedProductLines,
            fixed: true,
            fields: [...directLines.fields.map(field => ({ ...field, readOnly: true })), ...productDiscountFields],
            initial: (_state, _values, quotation) => quotationOrderLines(quotation)
          },
          preview: orderTotalsPreview,
          submit: submitOrder
        }
      }
    ],
    filters: customerFilters,
    note: 'Alur penjualan dimulai dari Quotation. Setelah pelanggan menerima penawaran, gunakan Terima penawaran lalu Buat pesanan.'
  },
  'sales-order': {
    description:
      'Kelola pesanan pelanggan dan buat invoice untuk sebagian atau seluruh kuantitas yang tersisa.',
    columns: [
      ...headerColumns,
      customerColumn,
      { key: 'quotationId', label: 'Penawaran', lookup: 'quotation' },
      { ...amountColumn, key: 'productDiscount', label: 'Diskon produk' },
      { ...amountColumn, key: 'orderDiscount', label: 'Diskon pesanan' },
      taxColumn,
      { ...amountColumn, label: 'Total pesanan' },
      statusColumn
    ],
    create: {
      label: 'Tambah Sales Order',
      fields: [...headerFields, optionalCustomerField, salesWarehouseField, ...orderDiscountFields, saleTaxField, notesField],
      initial: (state) => salesHeader(state, 'sales-order', 'SO'),
      lines: discountedProductLines,
      preview: orderTotalsPreview,
      submit: submitOrder
    },
    actions: [
      {
        label: 'Buat invoice',
        available: (state, row) =>
          invoiceRemaining(state, row).some((line) => n(line.remaining) > 0),
        form: { ...invoiceFromOrderForm, permissionPage: 'sales-invoice' }
      }
    ],
    filters: customerFilters,
    note: 'Sales Order dibuat dari Quotation yang diterima. Gunakan Buat invoice untuk menagih seluruh atau sebagian sisa pesanan.'
  },
  'sales-invoice': {
    description:
      'Bukukan penjualan, pantau saldo tagihan, dan catat pembayaran atau retur pelanggan.',
    columns: [
      ...headerColumns,
      customerColumn,
      { key: 'orderId', label: 'Pesanan', lookup: 'sales-order' },
      taxColumn,
      amountColumn,
      paidColumn,
      { ...amountColumn, key: 'returned', label: 'Retur' },
      balanceColumn,
      { ...amountColumn, key: 'customerCredit', label: 'Kredit pelanggan' },
      statusColumn
    ],
    create: {
      saleDraft: 'sales-invoice',
      label: 'Tambah Invoice',
      fields: [...headerFields, dueDateField, optionalCustomerField, salesWarehouseField, ...invoiceDiscountFields, saleTaxField, notesField],
      initial: (state) => salesHeader(state, 'sales-invoice', 'INV'),
      lines: discountedProductLines,
      preview: invoiceTotalsPreview,
      submit: issueInvoice
    },
    actions: [
      {
        label: 'Catat pembayaran',
        available: (_state, row) => n(row.values.balance) > 0,
        form: {
          ...paymentForm,
          permissionPage: 'sales-payment',
          fields: [...headerFields, notesField],
          initial: (state, row) => ({
            ...nextHeader(state, 'sales-payment', 'PAY'),
            amount: n(row?.values.balance)
          })
        }
      },
      {
        label: 'Catat retur',
        available: (state, row) =>
          returnRemaining(state, row).some((line) => n(line.remaining) > 0),
        form: {
          ...returnForm,
          permissionPage: 'sales-return',
          fields: [...headerFields, notesField],
          lines: fixedSalesLines(returnRemaining)
        }
      }
    ],
    filters: customerFilters,
    note: 'Sales Invoice dapat dibuat dari Sales Order atau langsung untuk penjualan tanpa pesanan. Gunakan Catat pembayaran untuk pembayaran penuh atau sebagian.'
  },
  'sales-payment': {
    description: 'Terima pembayaran sebagian atau penuh dan cocokkan dengan Sales Invoice pelanggan.',
    columns: [
      ...headerColumns,
      invoiceColumn,
      customerColumn,
      { key: 'paymentMethodLabel', label: 'Metode pembayaran' },
      { key: 'accountLabel', label: 'Rekening kas/bank' },
      invoiceTaxColumn,
      amountColumn,
      statusColumn
    ],
    rows: state => records(state, 'sales-payment').map(row => {
      const allocations = row.lines?.length ? row.lines : [row.values]
      return {
        ...row,
        values: {
          ...row.values,
          paymentMethodLabel: allocations.map(line => line.paymentMethodId
            ? recordLabel(state, 'metode-pembayaran', s(line.paymentMethodId))
            : 'Metode lama').join(', '),
          accountLabel: allocations.map(line => recordLabel(state, 'rekening', s(line.accountId))).join(', ')
        }
      }
    }),
    create: paymentForm,
    filters: customerFilters
  },
  'sales-return': {
    description:
      'Terima barang retur untuk baris invoice dan kurangi tagihan atau catat kredit pelanggan.',
    columns: [
      ...headerColumns,
      invoiceColumn,
      customerColumn,
      taxColumn,
      amountColumn,
      {
        ...amountColumn,
        key: 'receivableReduction',
        label: 'Pengurang piutang'
      },
      { ...amountColumn, key: 'customerCredit', label: 'Kredit pelanggan' },
      statusColumn
    ],
    create: returnForm,
    filters: customerFilters
  }
}
