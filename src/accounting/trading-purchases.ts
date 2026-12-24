import {
  findRecord,
  inventoryLedgerAccount,
  n,
  recordLabel,
  records,
  s,
  saveRecord,
  type Cell,
  type DemoState,
  type Field,
  type FormData,
  type FormDefinition,
  type PageDefinition,
  type Row,
  type Values
} from './model'
import { conversionRate, recordStock, toStockUnits } from './trading-inventory'
import {
  accountColumn,
  accountField,
  amountColumn,
  amountField,
  cashLedgerAccount,
  credit,
  dateFilters,
  debit,
  defaultLineIds,
  docOptions,
  documentValues,
  dueDateField,
  fulfillmentStatus,
  headerColumns,
  headerFields,
  itemField,
  lineTotal,
  linkedLines,
  money,
  nextHeader,
  notesField,
  numberAtLeast,
  numeric,
  postTrade,
  quantityField,
  remainingLines,
  requireChronologicalDate,
  requireRecord,
  requireWarehouse,
  sourceLineChoice,
  statusColumn,
  supplierColumn,
  supplierField,
  unitField,
  unitPriceField,
  units,
  warehouseColumn,
  warehouseField
} from './trading-shared'

const supplierFilters = [...dateFilters, { ...supplierField, required: false }]
const orderColumn = {
  key: 'orderId',
  label: 'Pesanan pembelian',
  lookup: 'purchase-order'
}
const receiptColumn = {
  key: 'receiptId',
  label: 'Penerimaan',
  lookup: 'good-receive'
}
const paidColumn = { ...amountColumn, key: 'paid', label: 'Dibayar' }
const balanceColumn = { ...amountColumn, key: 'balance', label: 'Sisa utang' }
const billColumn = {
  key: 'billId',
  label: 'Tagihan pemasok',
  lookup: 'pembelian-kredit'
}
const goodsLiability = 'penerimaan-belum-ditagih'

const purchaseLinesFields: NonNullable<FormDefinition['lines']> = {
  label: 'Baris barang',
  fields: [
    {
      ...itemField,
      onChange: (state, value, _values, line) => {
        const item = findRecord(state, 'inventory-item', s(value))
        if (line && item) {
          line.unitId = s(item.values.unitId)
          line.unitPrice = n(item.values.unitCost)
        }
      }
    },
    {
      ...unitField,
      onChange: (state, value, _values, line) => {
        if (!line) return
        const item = findRecord(state, 'inventory-item', s(line.itemId))
        if (!item) return
        const factor = conversionRate(state, item.id, s(value), s(item.values.unitId))
        if (factor !== undefined) line.unitPrice = money(factor * n(item.values.unitCost))
      }
    },
    quantityField,
    unitPriceField
  ]
}

function purchaseLines(state: DemoState, lines: Values[]) {
  return defaultLineIds(
    lines.map((line) => {
      const item = requireRecord(state, 'inventory-item', line.itemId, 'Item persediaan')
      const unitId = requireRecord(
        state,
        'satuan-barang',
        line.unitId || item.values.unitId,
        'Satuan'
      ).id
      const quantity = units(numberAtLeast(line.quantity, 'Kuantitas', 0.000001))
      const stockQuantity = toStockUnits(state, item, unitId, quantity)
      const unitPrice = money(
        numberAtLeast(line.unitPrice ?? item.values.unitCost, 'Harga satuan', 0)
      )
      const lineAmount = money(quantity * unitPrice)
      return {
        itemId: item.id,
        unitId,
        quantity,
        stockQuantity,
        unitPrice,
        unitCost: lineAmount / stockQuantity,
        lineAmount
      }
    })
  )
}

function purchaseParties(state: DemoState, values: Values) {
  return {
    supplierId: requireRecord(state, 'pemasok', values.supplierId, 'Pemasok').id,
    warehouseId: requireWarehouse(state, values.warehouseId)
  }
}

function expenseAccount(state: DemoState, id: Cell | undefined) {
  const account = requireRecord(state, 'daftar-akun', id, 'Akun pengeluaran')
  if (s(account.values.kind) !== 'Beban') throw new Error('Akun pengeluaran harus termasuk kelompok Beban.')
  return account.id
}

function receiptRemaining(state: DemoState, order: Row) {
  return remainingLines(order, records(state, 'good-receive'), 'orderId')
}

const purchaseOrderField: Field = {
  key: 'orderId',
  label: 'Pesanan pembelian',
  type: 'select',
  required: true,
  options: (state) =>
    docOptions(
      records(state, 'purchase-order').filter((order) =>
        receiptRemaining(state, order).some((line) => n(line.remaining) > 0)
      )
    )
}
const orderLineField: Field = {
  key: 'sourceLineId',
  label: 'Baris pesanan',
  type: 'select',
  required: true,
  options: (state, values) => {
    const order = findRecord(state, 'purchase-order', s(values.orderId))
    if (!order) return []
    return receiptRemaining(state, order)
      .filter((line) => n(line.remaining) > 0)
      .map((line) => ({
        value: sourceLineChoice(order.id, line),
        label: `${recordLabel(state, 'inventory-item', s(line.itemId))} · ${s(line.sourceLineId)} · Sisa ${n(line.remaining)} ${recordLabel(state, 'satuan-barang', s(line.unitId))}`
      }))
  }
}
const fixedReceiptLines: NonNullable<FormDefinition['lines']> = {
  label: 'Kuantitas per baris pesanan',
  fields: [
    { ...itemField, readOnly: true },
    { ...unitField, readOnly: true },
    { ...numeric('remaining', 'Sisa'), readOnly: true },
    quantityField
  ],
  fixed: true,
  initial: (state, _values, row) =>
    row
      ? receiptRemaining(state, row)
          .filter((line) => n(line.remaining) > 0)
          .map((line) => ({ ...line, quantity: line.remaining }))
      : []
}

function submitReceipt(state: DemoState, form: FormData, source?: Row) {
  const values = documentValues(state, 'good-receive', 'GR', form.values)
  const order = requireRecord(
    state,
    'purchase-order',
    source?.id ?? values.orderId,
    'Pesanan pembelian'
  )
  if (s(values.date) < s(order.values.date))
    throw new Error('Tanggal penerimaan mendahului tanggal pesanan.')
  const parties = purchaseParties(state, order.values)
  const lines: Values[] = linkedLines(form.lines, receiptRemaining(state, order), order.id).map((line) => ({
    ...line,
    unitCost: n(line.lineAmount) / n(line.stockQuantity)
  }))
  const amount = lineTotal(lines)
  postTrade(state, 'good-receive', values, 'Penerimaan barang', [
    ...lines.map(line => debit(inventoryLedgerAccount(state, s(line.itemId)), n(line.lineAmount))),
    credit(goodsLiability, amount)
  ])
  recordStock(state, { ...values, ...parties }, lines, 1, 'Penerimaan barang')
  saveRecord(
    state,
    'good-receive',
    {
      ...values,
      ...parties,
      orderId: order.id,
      amount,
      status: 'Belum ditagih'
    },
    lines
  )
  const status = fulfillmentStatus(
    receiptRemaining(state, order),
    'Terbuka',
    'Diterima sebagian',
    'Diterima penuh'
  )
  saveRecord(state, 'purchase-order', { ...order.values, status }, order.lines, order.id)
}

const receiptForm: FormDefinition = {
  fields: [...headerFields, purchaseOrderField, notesField],
  initial: (state) => nextHeader(state, 'good-receive', 'GR'),
  lines: {
    label: 'Barang yang diterima',
    fields: [orderLineField, quantityField]
  },
  submit: submitReceipt
}

function billedReceipt(state: DemoState, receipt: Row) {
  return (
    Boolean(receipt.values.billId) ||
    ['pembelian-kredit', 'pembelian-tunai'].some((key) =>
      records(state, key).some((bill) => bill.values.receiptId === receipt.id)
    )
  )
}

const unbilledReceiptField: Field = {
  key: 'receiptId',
  label: 'Penerimaan barang (opsional)',
  type: 'select',
  options: (state) =>
    docOptions(records(state, 'good-receive').filter((receipt) => !billedReceipt(state, receipt)))
}
const billSupplierField = {
  ...supplierField,
  label: 'Pemasok untuk pembelian langsung',
  required: false
}
const billWarehouseField = {
  ...warehouseField,
  label: 'Gudang untuk pembelian langsung',
  required: false
}
const expenseAccountField: Field = {
  key: 'expenseAccountId',
  label: 'Akun pengeluaran umum',
  type: 'select',
  required: false,
  options: state => records(state, 'daftar-akun')
    .filter(account => s(account.values.kind) === 'Beban')
    .map(account => ({ value: account.id, label: `${s(account.values.code)} · ${s(account.values.name)}` }))
}
const expenseAmountField: Field = { ...amountField, label: 'Jumlah pengeluaran', required: false }

function purchaseForm(cash: boolean, fromReceipt = false): FormDefinition {
  const key = cash ? 'pembelian-tunai' : 'pembelian-kredit'
  const prefix = cash ? 'PT' : 'PK'
  return {
    fields: [
      ...headerFields,
      ...(fromReceipt ? [] : [unbilledReceiptField, billSupplierField, billWarehouseField]),
      ...(cash && !fromReceipt ? [accountField, expenseAccountField, expenseAmountField] : [cash ? accountField : dueDateField]),
      notesField
    ],
    initial: (state) => nextHeader(state, key, prefix),
    lines: fromReceipt ? undefined : { ...purchaseLinesFields, initial: () => [] },
    submit(state, form, source) {
      const values = documentValues(state, key, prefix, form.values)
      const date = s(values.date)
      const receiptId = s(source?.id ?? values.receiptId)
      const receipt = receiptId
        ? requireRecord(state, 'good-receive', receiptId, 'Penerimaan barang')
        : undefined
      if (receipt && billedReceipt(state, receipt))
        throw new Error('Penerimaan barang sudah ditagih.')
      if (receipt && date < s(receipt.values.date))
        throw new Error('Tanggal pembelian mendahului tanggal penerimaan.')
      if (receipt && form.lines.length)
        throw new Error('Kosongkan baris barang untuk menggunakan rincian dari dokumen penerimaan.')
      const dueDate = s(values.dueDate || date)
      if (!cash && dueDate < date)
        throw new Error('Jatuh tempo harus pada atau setelah tanggal tagihan.')
      const lines = receipt?.lines ?? (form.lines.length ? purchaseLines(state, form.lines) : [])
      if (!cash && !receipt && !lines.length)
        throw new Error('Masukkan sedikitnya satu baris barang untuk pembelian kredit.')
      const parties = receipt
        ? purchaseParties(state, receipt.values)
        : lines.length
          ? cash
            ? { supplierId: s(values.supplierId), warehouseId: requireWarehouse(state, values.warehouseId) }
            : purchaseParties(state, values)
          : { supplierId: s(values.supplierId), warehouseId: '' }
      const amount = lines.length
        ? lineTotal(lines)
        : money(numberAtLeast(values.amount, 'Jumlah pengeluaran', 1))
      const accountId = cash ? cashLedgerAccount(state, values.accountId) : 'utang'
      const debitAccount = receipt
        ? goodsLiability
        : lines.length
          ? undefined
          : expenseAccount(state, values.expenseAccountId)
      postTrade(state, key, values, cash ? 'Pembelian tunai' : 'Pembelian kredit', [
        ...(receipt
          ? [debit(goodsLiability, amount)]
          : lines.length
            ? lines.map(line => debit(inventoryLedgerAccount(state, s(line.itemId)), n(line.lineAmount)))
            : [debit(s(debitAccount), amount)]),
        credit(accountId, amount)
      ])
      if (!receipt) recordStock(state, { ...values, ...parties }, lines, 1, 'Pembelian langsung')
      const paid = cash ? amount : 0
      const balance = amount - paid
      const bill = saveRecord(
        state,
        key,
        {
          ...values,
          ...parties,
          receiptId,
          dueDate,
          amount,
          paid,
          balance,
          status: balance > 0 ? 'Belum lunas' : 'Lunas'
        },
        lines
      )
      if (receipt) {
        saveRecord(
          state,
          'good-receive',
          {
            ...receipt.values,
            billId: bill.id,
            billType: key,
            status: 'Ditagih'
          },
          receipt.lines,
          receipt.id
        )
      }
    }
  }
}

const billField: Field = {
  key: 'billId',
  label: 'Tagihan pemasok',
  type: 'select',
  required: true,
  options: (state) =>
    docOptions(records(state, 'pembelian-kredit').filter((bill) => n(bill.values.balance) > 0)),
  onChange: (state, value, values) => {
    values.amount = n(findRecord(state, 'pembelian-kredit', s(value))?.values.balance)
  }
}

const supplierPaymentForm: FormDefinition = {
  fields: [...headerFields, billField, accountField, amountField, notesField],
  initial: (state) => nextHeader(state, 'pembayaran-pemasok', 'PP'),
  submit(state, { values: input }, row) {
    const values = documentValues(state, 'pembayaran-pemasok', 'PP', input)
    const bill = requireRecord(
      state,
      'pembelian-kredit',
      row?.id ?? values.billId,
      'Tagihan pemasok'
    )
    const payments = records(state, 'pembayaran-pemasok').filter(
      (entry) => entry.values.billId === bill.id
    )
    requireChronologicalDate(s(values.date), bill, payments)
    const amount = money(numberAtLeast(values.amount, 'Jumlah pembayaran', 1))
    const balance = n(bill.values.balance) - amount
    if (balance < 0) throw new Error('Jumlah pembayaran melebihi sisa utang.')
    const accountId = cashLedgerAccount(state, values.accountId)
    postTrade(state, 'pembayaran-pemasok', values, 'Pembayaran pemasok', [
      debit('utang', amount),
      credit(accountId, amount)
    ])
    saveRecord(state, 'pembayaran-pemasok', {
      ...values,
      billId: bill.id,
      supplierId: bill.values.supplierId,
      amount,
      status: 'Dibukukan'
    })
    saveRecord(
      state,
      'pembelian-kredit',
      {
        ...bill.values,
        paid: n(bill.values.paid) + amount,
        balance,
        status: balance ? 'Dibayar sebagian' : 'Lunas'
      },
      bill.lines,
      bill.id
    )
  }
}

const billColumns = [
  ...headerColumns,
  supplierColumn,
  receiptColumn,
  amountColumn,
  paidColumn,
  balanceColumn,
  statusColumn
]
const billNote =
  'Untuk memakai rincian dari penerimaan barang, pilih penerimaannya dan kosongkan baris barang. Tindakan pembelian juga tersedia pada Good Receive.'
const cashBillNote =
  'Untuk listrik, gaji, retribusi, atau jasa accidental, kosongkan baris barang lalu pilih Akun pengeluaran umum dan Jumlah pengeluaran. Gudang dan barang tidak diperlukan.'

export const purchasePages: Record<string, PageDefinition> = {
  'purchase-order': {
    description: 'Buat pesanan kepada pemasok dan pantau kuantitas yang masih perlu diterima.',
    columns: [...headerColumns, supplierColumn, warehouseColumn, amountColumn, statusColumn],
    create: {
      fields: [...headerFields, supplierField, warehouseField, notesField],
      initial: (state) => nextHeader(state, 'purchase-order', 'PO'),
      lines: purchaseLinesFields,
      submit(state, form) {
        const values = documentValues(state, 'purchase-order', 'PO', form.values, false)
        const parties = purchaseParties(state, values)
        const lines = purchaseLines(state, form.lines)
        saveRecord(
          state,
          'purchase-order',
          {
            ...values,
            ...parties,
            amount: lineTotal(lines),
            status: 'Terbuka'
          },
          lines
        )
      }
    },
    actions: [
      {
        label: 'Terima barang',
        available: (state, row) =>
          receiptRemaining(state, row).some((line) => n(line.remaining) > 0),
        form: {
          ...receiptForm,
          permissionPage: 'good-receive',
          fields: [...headerFields, notesField],
          lines: fixedReceiptLines
        }
      }
    ],
    filters: supplierFilters
  },
  'good-receive': {
    description:
      'Catat barang yang diterima dari pesanan. Gunakan penerimaan sebagai dasar pembelian tunai atau kredit.',
    columns: [
      ...headerColumns,
      orderColumn,
      supplierColumn,
      warehouseColumn,
      amountColumn,
      statusColumn
    ],
    create: receiptForm,
    actions: [
      {
        label: 'Buat pembelian tunai',
        available: (state, row) => !billedReceipt(state, row),
        form: { ...purchaseForm(true, true), permissionPage: 'pembelian-tunai' }
      },
      {
        label: 'Buat pembelian kredit',
        available: (state, row) => !billedReceipt(state, row),
        form: { ...purchaseForm(false, true), permissionPage: 'pembelian-kredit' }
      }
    ],
    filters: supplierFilters
  },
  'pembelian-tunai': {
    description: 'Bukukan pembelian barang atau pengeluaran umum yang langsung dibayar melalui kas atau bank.',
    columns: [
      ...headerColumns,
      supplierColumn,
      receiptColumn,
      accountColumn,
      amountColumn,
      statusColumn
    ],
    create: purchaseForm(true),
    filters: supplierFilters,
    note: cashBillNote + ' ' + billNote
  },
  'pembelian-kredit': {
    description: 'Catat tagihan pemasok dan pantau sisa utang hingga pembayaran selesai.',
    columns: billColumns,
    create: purchaseForm(false),
    actions: [
      {
        label: 'Catat pembayaran',
        available: (_state, row) => n(row.values.balance) > 0,
        form: {
          ...supplierPaymentForm,
          permissionPage: 'pembayaran-pemasok',
          fields: [...headerFields, accountField, amountField, notesField],
          initial: (state, row) => ({
            ...nextHeader(state, 'pembayaran-pemasok', 'PP'),
            amount: n(row?.values.balance)
          })
        }
      }
    ],
    filters: supplierFilters,
    note: billNote
  },
  'pembayaran-pemasok': {
    description: 'Bayar sebagian atau seluruh sisa tagihan pemasok melalui kas atau bank.',
    columns: [
      ...headerColumns,
      billColumn,
      supplierColumn,
      accountColumn,
      amountColumn,
      statusColumn
    ],
    create: supplierPaymentForm,
    filters: supplierFilters
  },
  'riwayat-pembelian': {
    description: 'Tinjau pembelian tunai dan kredit, pembayaran, serta sisa utang pemasok.',
    columns: [...billColumns.slice(0, 2), { key: 'type', label: 'Jenis' }, ...billColumns.slice(2)],
    rows: (state) =>
      [
        ...records(state, 'pembelian-tunai').map<Row>((row) => ({
          ...row,
          values: { ...row.values, type: 'Tunai' }
        })),
        ...records(state, 'pembelian-kredit').map<Row>((row) => ({
          ...row,
          values: { ...row.values, type: 'Kredit' }
        }))
      ].sort((a, b) => s(b.values.date).localeCompare(s(a.values.date))),
    filters: [
      ...supplierFilters,
      {
        key: 'type',
        label: 'Jenis pembelian',
        type: 'select',
        options: [
          { value: 'Tunai', label: 'Tunai' },
          { value: 'Kredit', label: 'Kredit' }
        ]
      }
    ],
    report: true
  }
}
