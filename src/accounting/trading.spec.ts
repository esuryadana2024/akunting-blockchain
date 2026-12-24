import { describe, expect, it } from 'vitest'
import {
  records,
  seedDemo,
  stockOnHand,
  today,
  validateSnapshot,
  type DemoState,
  type Values
} from './model'
import { seedTrading, stockCardRows, tradingPages } from './trading'

function create(state: DemoState, key: string, values: Values, lines: Values[] = []) {
  const definition = tradingPages[key]?.create
  expect(definition, key).toBeDefined()
  definition!.submit(state, { values: { date: today(), ...values }, lines })
  const rows = records(state, key)
  return rows[rows.length - 1]
}

function action(
  state: DemoState,
  key: string,
  label: string,
  rowId: string,
  values: Values = {},
  lines?: Values[]
) {
  const row = records(state, key).find((entry) => entry.id === rowId)!
  const definition = tradingPages[key].actions!.find((entry) => entry.label === label)!
  expect(definition.available?.(state, row) ?? true).toBe(true)
  const form = definition.form
  const formValues = {
    date: today(),
    ...form.initial?.(state, row),
    ...values
  }
  form.submit(
    state,
    {
      values: formValues,
      lines: lines ?? form.lines?.initial?.(state, formValues, row) ?? []
    },
    row
  )
}

const customer = { customerId: 'cust-1', warehouseId: 'wh-1' }
const supplier = { supplierId: 'sup-1', warehouseId: 'wh-1' }
const january = (day: string) => `${today().slice(0, 4)}-01-${day}`

function januarySales() {
  const state = seedDemo()
  for (const movement of state.movements) movement.date = january('01')
  return state
}

describe('simulasi penjualan', () => {
  it('menggunakan pelanggan default dan mengizinkan dokumen tanpa pelanggan', () => {
    const state = seedDemo()
    expect(tradingPages.quotation.create!.initial?.(state).customerId).toBe('cust-1')
    state.records['pengaturan-dokumen'][0].values.defaultCustomerId = ''
    expect(tradingPages.quotation.create!.initial?.(state).customerId).toBe('')

    const quotation = create(state, 'quotation', { customerId: '', warehouseId: 'wh-1' }, [
      { productId: 'prod-1', quantity: 1, unitPrice: 1000 }
    ])
    expect(quotation.values.customerId).toBe('')
    expect(validateSnapshot(state)).toBe(state)
  })

  it('mengonversi penawaran yang diterima menjadi satu pesanan', () => {
    const state = seedDemo()
    const quotation = create(state, 'quotation', customer, [
      { productId: 'prod-1', quantity: 5, unitPrice: 1000 }
    ])
    expect(
      tradingPages.quotation.actions
        ?.find((entry) => entry.label === 'Buat pesanan')
        ?.available?.(state, quotation)
    ).toBe(false)

    action(state, 'quotation', 'Terima penawaran', quotation.id)
    action(state, 'quotation', 'Buat pesanan', quotation.id)

    expect(records(state, 'sales-order')).toEqual([
      expect.objectContaining({
        values: expect.objectContaining({
          quotationId: quotation.id,
          amount: 5000
        })
      })
    ])
    expect(() =>
      tradingPages.quotation
        .actions!.find((entry) => entry.label === 'Buat pesanan')!
        .form.submit(state, { values: {}, lines: [] }, quotation)
    ).toThrow()
  })

  it('menagih sisa kuantitas pesanan melalui dua invoice tanpa melebihi pesanan', () => {
    const state = seedDemo()
    const openingStock = stockOnHand(state, 'finished-1', 'wh-1')
    const order = create(state, 'sales-order', customer, [
      { productId: 'prod-1', quantity: 2, unitPrice: 1000 }
    ])
    const form = tradingPages['sales-order'].actions!.find(
      (entry) => entry.label === 'Buat invoice'
    )!.form
    const lines = form.lines!.initial!(state, {}, order)
    const journalCount = state.journal.length

    form.submit(state, { values: { date: today() }, lines: [{ ...lines[0], quantity: 1 }] }, order)
    const remaining = form.lines!.initial!(state, {}, order)
    expect(remaining[0].quantity).toBe(1)
    expect(() => form.submit(state, { values: { date: today() }, lines }, order)).toThrow(/sisa/i)
    form.submit(state, { values: { date: today() }, lines: remaining }, order)

    expect(records(state, 'sales-invoice').map((row) => row.values.amount)).toEqual([1000, 1000])
    expect(records(state, 'sales-order')[0].values.status).toBe('Ditagih penuh')
    expect(state.journal).toHaveLength(journalCount + 2)
    expect(stockOnHand(state, 'finished-1', 'wh-1')).toBe(openingStock - 2)
  })

  it('membatasi pembayaran dan mencatat bagian retur yang sudah dibayar sebagai kredit pelanggan', () => {
    const state = seedDemo()
    const openingStock = stockOnHand(state, 'finished-1', 'wh-1')
    const invoice = create(state, 'sales-invoice', customer, [
      { productId: 'prod-1', quantity: 2, unitPrice: 1000 }
    ])
    create(state, 'sales-payment', {
      invoiceId: invoice.id,
      accountId: 'cash-1',
      amount: 1500
    })
    expect(records(state, 'sales-invoice')[0].values.balance).toBe(500)
    expect(() =>
      create(state, 'sales-payment', {
        invoiceId: invoice.id,
        accountId: 'cash-1',
        amount: 501
      })
    ).toThrow(/sisa/i)

    const line = { sourceLineId: invoice.lines![0].lineId, quantity: 1 }
    create(state, 'sales-return', { invoiceId: invoice.id }, [line])

    expect(records(state, 'sales-invoice')[0].values).toMatchObject({
      paid: 1500,
      returned: 1000,
      balance: 0,
      customerCredit: 500
    })
    expect(state.journal.at(-1)?.lines).toContainEqual({
      accountId: 'kredit-pelanggan',
      debit: 0,
      credit: 500
    })
    expect(stockOnHand(state, 'finished-1', 'wh-1')).toBe(openingStock - 1)
    expect(() =>
      create(state, 'sales-return', { invoiceId: invoice.id }, [{ ...line, quantity: 2 }])
    ).toThrow(/sisa/i)
  })

  it('membukukan pembayaran melalui metode yang terhubung ke rekening', () => {
    const state = seedDemo()
    const invoice = create(state, 'sales-invoice', customer, [
      { productId: 'prod-1', quantity: 1, unitPrice: 1000 }
    ])
    const payment = create(state, 'sales-payment', {
      invoiceId: invoice.id,
      paymentMethodId: 'payment-bank',
      amount: 1000
    })
    expect(payment.values).toMatchObject({ paymentMethodId: 'payment-bank', accountId: 'bank-1' })
    expect(state.journal.at(-1)?.lines).toContainEqual({ accountId: 'bank', debit: 1000, credit: 0 })
  })

  it('membagi satu pembayaran ke beberapa metode pembayaran', () => {
    const state = seedDemo()
    const invoice = create(state, 'sales-invoice', customer, [
      { productId: 'prod-1', quantity: 1, unitPrice: 1000 }
    ])
    const payment = create(state, 'sales-payment', { invoiceId: invoice.id }, [
      { paymentMethodId: 'payment-cash', amount: 400 },
      { paymentMethodId: 'payment-bank', amount: 600 }
    ])
    expect(payment.values).toMatchObject({ amount: 1000, paymentMethodId: '', accountId: '' })
    expect(payment.lines).toEqual([
      { paymentMethodId: 'payment-cash', accountId: 'cash-1', amount: 400 },
      { paymentMethodId: 'payment-bank', accountId: 'bank-1', amount: 600 }
    ])
    expect(state.journal.at(-1)?.lines).toEqual([
      { accountId: 'kas', debit: 400, credit: 0 },
      { accountId: 'bank', debit: 600, credit: 0 },
      { accountId: 'piutang', debit: 0, credit: 1000 }
    ])
  })

  it('meretur nilai yang dibukukan pada invoice parsial tanpa membuat kredit yang tidak dibayar', () => {
    const state = seedDemo()
    const order = create(state, 'sales-order', customer, [
      { productId: 'prod-1', quantity: 1, unitPrice: 1 }
    ])
    const sourceLineId = order.lines![0].lineId
    action(state, 'sales-order', 'Buat invoice', order.id, {}, [{ sourceLineId, quantity: 0.5 }])
    action(state, 'sales-order', 'Buat invoice', order.id)
    const [first, second] = records(state, 'sales-invoice')
    expect([first.values.amount, second.values.amount]).toEqual([1, 0])

    const returned = create(state, 'sales-return', { invoiceId: second.id }, [
      { sourceLineId: second.lines![0].lineId, quantity: 0.5 }
    ])

    expect(returned.values).toMatchObject({ amount: 0, customerCredit: 0 })
    expect(records(state, 'sales-invoice')[1].values).toMatchObject({
      returned: 0,
      customerCredit: 0
    })
    expect(state.journal.at(-1)?.lines.some((line) => line.accountId === 'kredit-pelanggan')).toBe(
      false
    )
  })

  it('membalik biaya persediaan hanya sebesar harga pokok saat retur dilakukan bertahap', () => {
    const state = seedDemo()
    const movement = state.movements.find((row) => row.itemId === 'finished-1')!
    movement.unitCost = 1
    const invoice = create(state, 'sales-invoice', customer, [
      { productId: 'prod-1', quantity: 1, unitPrice: 1000 }
    ])
    const line = { sourceLineId: invoice.lines![0].lineId, quantity: 0.5 }

    create(state, 'sales-return', { invoiceId: invoice.id }, [line])
    create(state, 'sales-return', { invoiceId: invoice.id }, [line])

    const cogs = state.journal
      .flatMap((entry) => entry.lines)
      .filter((row) => row.accountId === 'hpp')
    expect(cogs.reduce((total, row) => total + row.debit - row.credit, 0)).toBe(0)
  })

  it('mencegah retur melewati urutan tanggal pembayaran yang sudah dibukukan', () => {
    const state = januarySales()
    const invoice = create(state, 'sales-invoice', { ...customer, date: january('02') }, [
      { productId: 'prod-1', quantity: 2, unitPrice: 1000 }
    ])
    create(state, 'sales-payment', {
      invoiceId: invoice.id,
      accountId: 'cash-1',
      amount: 1600,
      date: january('04')
    })
    const line = { sourceLineId: invoice.lines![0].lineId, quantity: 1 }

    expect(() =>
      create(state, 'sales-return', { invoiceId: invoice.id, date: january('03') }, [line])
    ).toThrow(/tanggal/i)
    expect(records(state, 'sales-return')).toHaveLength(0)
    const result = create(state, 'sales-return', { invoiceId: invoice.id, date: january('04') }, [
      line
    ])
    expect(result.values.customerCredit).toBe(600)
  })

  it('mencegah invoice kedua mendahului invoice yang sudah dibukukan untuk pesanan yang sama', () => {
    const state = januarySales()
    const order = create(state, 'sales-order', { ...customer, date: january('02') }, [
      { productId: 'prod-1', quantity: 2, unitPrice: 1000 }
    ])
    const line = { sourceLineId: order.lines![0].lineId, quantity: 1 }
    action(state, 'sales-order', 'Buat invoice', order.id, { date: january('04') }, [line])

    expect(() =>
      action(state, 'sales-order', 'Buat invoice', order.id, { date: january('03') }, [line])
    ).toThrow(/tanggal/i)
  })

  it('menolak pilihan baris retur yang berasal dari invoice sebelum pengguna mengganti sumber', () => {
    const state = seedDemo()
    const lines = [{ productId: 'prod-1', quantity: 1, unitPrice: 1000 }]
    const first = create(state, 'sales-invoice', customer, lines)
    const second = create(state, 'sales-invoice', customer, lines)
    const field = tradingPages['sales-return'].create!.lines!.fields[0]
    const firstChoice =
      typeof field.options === 'function'
        ? field.options(state, { invoiceId: first.id })[0].value
        : ''

    expect(() =>
      create(state, 'sales-return', { invoiceId: second.id }, [
        { sourceLineId: firstChoice, quantity: 1 }
      ])
    ).toThrow(/baris.*sumber/i)
  })
})

describe('simulasi pembelian dan persediaan', () => {
  it('menampilkan kebutuhan bahan dalam satuan dasar dan stok gudang sebelum produksi', () => {
    const state = seedDemo()
    const opening = stockOnHand(state, 'raw-1', 'wh-1')
    const product = records(state, 'produk').find((row) => row.id === 'prod-1')!
    product.lines![0].quantity = 250
    product.lines![0].unitId = 'unit-g'
    create(state, 'conversion', {
      itemId: 'raw-1',
      fromUnitId: 'unit-g',
      toUnitId: 'unit-kg',
      quantity: 1000,
      factor: 0.001
    })
    const preview = tradingPages.production.create?.preview
    expect(preview).toBeDefined()

    const requirements = preview!(state, {
      values: { date: today(), productId: 'prod-1', warehouseId: 'wh-1', quantity: 4 },
      lines: []
    })
    expect(requirements.rows.map((row) => row.values)).toContainEqual(
      expect.objectContaining({
        itemId: 'raw-1',
        unitId: 'unit-kg',
        required: 1,
        available: opening
      })
    )
    expect(stockOnHand(state, 'raw-1', 'wh-1')).toBe(opening)
  })

  it('menampilkan stok buku dan selisih fisik sebelum opname dibukukan', () => {
    const state = seedDemo()
    const bookQuantity = stockOnHand(state, 'raw-2', 'wh-1')
    const preview = tradingPages['stock-opname'].create?.preview
    expect(preview).toBeDefined()

    const comparison = preview!(state, {
      values: {
        date: today(),
        itemId: 'raw-2',
        warehouseId: 'wh-1',
        physicalQuantity: bookQuantity - 2
      },
      lines: []
    })
    expect(comparison.rows[0].values).toMatchObject({
      bookQuantity,
      physicalQuantity: bookQuantity - 2,
      quantity: -2
    })
    expect(stockOnHand(state, 'raw-2', 'wh-1')).toBe(bookQuantity)
  })

  it('mencegah pembayaran pemasok mendahului pembayaran lain pada tagihan yang sama', () => {
    const state = seedDemo()
    const bill = create(state, 'pembelian-kredit', { ...supplier, date: january('02') }, [
      { itemId: 'raw-1', quantity: 5, unitPrice: 200 }
    ])
    const payment = { billId: bill.id, accountId: 'cash-1', amount: 200 }
    create(state, 'pembayaran-pemasok', { ...payment, date: january('04') })

    expect(() => create(state, 'pembayaran-pemasok', { ...payment, date: january('03') })).toThrow(
      /tanggal/i
    )
    expect(records(state, 'pembelian-kredit')[0].values.balance).toBe(800)
  })

  it('menjaga satuan dasar item yang sudah dipakai pesanan sebelum penerimaan pertama', () => {
    const state = seedDemo()
    const item = create(state, 'inventory-item', {
      code: 'ITM-UJI',
      name: 'Item baru',
      categoryId: 'cat-raw',
      unitId: 'unit-kg',
      warehouseId: 'wh-1',
      unitCost: 1000,
      minimum: 0
    })
    create(state, 'purchase-order', supplier, [{ itemId: item.id, quantity: 2, unitPrice: 1000 }])
    const edit = tradingPages['inventory-item'].edit!

    expect(() =>
      edit.submit(state, { values: { ...item.values, unitId: 'unit-pcs' }, lines: [] }, item)
    ).toThrow(/satuan dasar/i)
    expect(records(state, 'inventory-item').find((row) => row.id === item.id)?.values.unitId).toBe(
      'unit-kg'
    )
  })

  it('menerima barang bertahap dan menagih penerimaan tanpa menambah stok dua kali', () => {
    const state = seedDemo()
    const openingStock = stockOnHand(state, 'raw-1', 'wh-1')
    const order = create(state, 'purchase-order', supplier, [
      { itemId: 'raw-1', quantity: 5, unitPrice: 200 }
    ])
    const line = { sourceLineId: order.lines![0].lineId, quantity: 2 }
    const receipt = create(state, 'good-receive', { orderId: order.id }, [line])
    expect(records(state, 'purchase-order')[0].values.status).toBe('Diterima sebagian')
    expect(() =>
      create(state, 'good-receive', { orderId: order.id }, [{ ...line, quantity: 4 }])
    ).toThrow(/sisa/i)
    create(state, 'good-receive', { orderId: order.id }, [{ ...line, quantity: 3 }])
    expect(records(state, 'purchase-order')[0].values.status).toBe('Diterima penuh')

    const invoice = create(state, 'pembelian-kredit', {
      receiptId: receipt.id
    })
    expect(invoice.values).toMatchObject({
      supplierId: 'sup-1',
      amount: 400,
      balance: 400
    })
    expect(stockOnHand(state, 'raw-1', 'wh-1')).toBe(openingStock + 5)
    expect(state.journal.at(-1)?.lines).toEqual([
      { accountId: 'penerimaan-belum-ditagih', debit: 400, credit: 0 },
      { accountId: 'utang', debit: 0, credit: 400 }
    ])
    expect(() =>
      create(state, 'pembelian-tunai', {
        receiptId: receipt.id,
        accountId: 'cash-1'
      })
    ).toThrow(/sudah/i)

    create(state, 'pembayaran-pemasok', {
      billId: invoice.id,
      accountId: 'cash-1',
      amount: 150
    })
    expect(records(state, 'pembelian-kredit')[0].values.balance).toBe(250)
    expect(() =>
      create(state, 'pembayaran-pemasok', {
        billId: invoice.id,
        accountId: 'cash-1',
        amount: 251
      })
    ).toThrow(/sisa/i)
  })

  it('membukukan selisih opname pada gudang yang dihitung', () => {
    const state = seedDemo()
    const openingStock = stockOnHand(state, 'raw-2', 'wh-1')

    create(state, 'stock-opname', {
      itemId: 'raw-2',
      warehouseId: 'wh-1',
      physicalQuantity: openingStock + 2
    })

    expect(records(state, 'stock-opname')[0].values).toMatchObject({
      bookQuantity: openingStock,
      quantity: 2
    })
    expect(stockOnHand(state, 'raw-2', 'wh-1')).toBe(openingStock + 2)
    expect(state.journal.at(-1)?.lines.map((line) => line.accountId)).toEqual([
      'persediaan',
      'selisih-stok'
    ])
  })

  it('mengonversi jumlah pembelian menjadi satuan dasar persediaan', () => {
    const state = seedDemo()
    const openingStock = stockOnHand(state, 'raw-1', 'wh-1')
    create(state, 'conversion', {
      itemId: 'raw-1',
      fromUnitId: 'unit-pcs',
      toUnitId: 'unit-kg',
      quantity: 2,
      factor: 0.25
    })

    const bill = create(state, 'pembelian-tunai', { ...supplier, accountId: 'cash-1' }, [
      { itemId: 'raw-1', unitId: 'unit-pcs', quantity: 4, unitPrice: 1000 }
    ])

    expect(bill.values.amount).toBe(4000)
    expect(records(state, 'conversion')[0].values.result).toBe(0.5)
    expect(stockOnHand(state, 'raw-1', 'wh-1')).toBe(openingStock + 1)
    expect(state.movements.at(-1)?.unitCost).toBe(4000)
  })

  it('mencatat pembelian tunai sebagai pengeluaran umum tanpa barang atau gudang', () => {
    const state = seedDemo()
    const movementCount = state.movements.length
    const bill = create(state, 'pembelian-tunai', {
      accountId: 'cash-1',
      expenseAccountId: 'beban',
      amount: 275000,
      notes: 'Tagihan listrik'
    })

    expect(bill.values).toMatchObject({
      accountId: 'cash-1', expenseAccountId: 'beban', amount: 275000, paid: 275000, balance: 0, status: 'Lunas',
      supplierId: '', warehouseId: ''
    })
    expect(bill.lines).toEqual([])
    expect(state.movements).toHaveLength(movementCount)
    expect(state.journal.at(-1)?.lines).toEqual([
      { accountId: 'beban', debit: 275000, credit: 0 },
      { accountId: 'kas', debit: 0, credit: 275000 }
    ])
    expect(validateSnapshot(state)).toBe(state)
  })

  it('menjaga ketepatan satuan dasar ketika penerimaan dibagi beberapa kali', () => {
    const state = seedDemo()
    const openingStock = stockOnHand(state, 'raw-1', 'wh-1')
    create(state, 'conversion', {
      itemId: 'raw-1',
      fromUnitId: 'unit-pcs',
      toUnitId: 'unit-kg',
      quantity: 1,
      factor: 0.5
    })
    const order = create(state, 'purchase-order', supplier, [
      {
        itemId: 'raw-1',
        unitId: 'unit-pcs',
        quantity: 0.000006,
        unitPrice: 200
      }
    ])
    const line = { sourceLineId: order.lines![0].lineId, quantity: 0.000003 }

    create(state, 'good-receive', { orderId: order.id }, [line])
    create(state, 'good-receive', { orderId: order.id }, [line])

    expect(stockOnHand(state, 'raw-1', 'wh-1')).toBeCloseTo(openingStock + 0.000003, 7)
  })

  it('mengurangi bahan produksi sesuai komposisi dan menolak jumlah melebihi stok', () => {
    const state = seedDemo()
    const product = records(state, 'produk').find((row) => row.id === 'prod-1')!
    const ingredient = product.lines![0]
    const itemId = String(ingredient.itemId)
    const openingIngredient = stockOnHand(state, itemId, 'wh-1')
    const openingFinished = stockOnHand(state, 'finished-1', 'wh-1')

    create(state, 'production', {
      productId: 'prod-1',
      warehouseId: 'wh-1',
      quantity: 1
    })
    expect(stockOnHand(state, itemId, 'wh-1')).toBeCloseTo(
      openingIngredient - Number(ingredient.quantity)
    )
    expect(stockOnHand(state, 'finished-1', 'wh-1')).toBe(openingFinished + 1)
    expect(() =>
      create(state, 'production', {
        productId: 'prod-1',
        warehouseId: 'wh-1',
        quantity: 1000000
      })
    ).toThrow(/stok/i)
    expect(records(state, 'production')).toHaveLength(1)
  })

  it('menyajikan saldo berjalan kartu stok setelah memfilter saldo awal', () => {
    const state = seedDemo()
    const openingStock = stockOnHand(state, 'raw-2', 'wh-1')
    const date = `${today().slice(0, 4)}-12-31`
    create(state, 'stock-opname', {
      date,
      itemId: 'raw-2',
      warehouseId: 'wh-1',
      physicalQuantity: openingStock + 1
    })
    create(state, 'stock-opname', {
      date,
      itemId: 'raw-2',
      warehouseId: 'wh-2',
      physicalQuantity: 4
    })
    const rows = stockCardRows(state, {
      dateFrom: date,
      itemId: 'raw-2',
      warehouseId: 'wh-1'
    })

    expect(rows.at(-1)?.values).toMatchObject({
      date,
      itemId: 'raw-2',
      warehouseId: 'wh-1',
      incoming: 1,
      outgoing: 0,
      balance: openingStock + 1
    })
    expect(rows.every(({ values }) => values.warehouseId === 'wh-1')).toBe(true)
    if (date !== today()) expect(rows).toHaveLength(1)
  })

  it('menyediakan dokumen dan saldo demo yang bisa dipulihkan dari cadangan', () => {
    const state = seedDemo()
    seedTrading(state)
    const restored = validateSnapshot(JSON.parse(JSON.stringify(state)))

    expect(records(restored, 'sales-invoice')[0].values.balance).toBe(188000)
    expect(records(restored, 'pembelian-kredit')[0].values.balance).toBe(210000)
    expect(records(restored, 'quotation')[0].values.status).toBe('Menunggu')
  })
})
