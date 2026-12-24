import { describe, expect, it } from 'vitest'
import { accountBalance, findRecord, records, saveRecord, seedDemo, today, validateSnapshot, type DemoState, type Values } from './model'
import { masterPages } from './master'
import { tradingPages } from './trading'

function transaction(state: DemoState, key: string, values: Values, lines: Values[] = []) {
  tradingPages[key].create!.submit(state, { values: { date: today(), warehouseId: 'wh-1', ...values }, lines })
  return records(state, key).at(-1)!
}

function productFixture() {
  const state = seedDemo()
  for (const [id, code, kind] of [
    ['kopi-sales', '4110', 'Pendapatan'], ['kopi-return', '4111', 'Pendapatan'],
    ['kopi-cogs', '5110', 'Beban'], ['kopi-stock', '1110', 'Aset']
  ]) saveRecord(state, 'daftar-akun', { code, name: id, kind }, undefined, id)
  const item = saveRecord(state, 'inventory-item', {
    name: 'Kopi Uji', code: 'UJI', categoryId: 'cat-finished', unitId: 'unit-pcs',
    warehouseId: 'wh-1', unitCost: 0, minimum: 0
  }, undefined, 'kopi-item')
  tradingPages['inventory-item'].edit!.submit(state, {
    values: { ...item.values, inventoryAccountId: 'kopi-stock' }, lines: []
  }, item)
  masterPages.produk.create!.submit(state, {
    values: {
      name: 'Kopi Uji', code: 'PRD-UJI', itemId: 'kopi-item', price: 60000,
      salesAccountId: 'kopi-sales', returnAccountId: 'kopi-return',
      cogsAccountId: 'kopi-cogs'
    },
    lines: [{ itemId: 'raw-1', unitId: 'unit-kg', quantity: 0.25 }]
  })
  return { state, product: records(state, 'produk').at(-1)! }
}

describe('akun produk', () => {
  it('menampilkan akun bawaan untuk produk lama serta menolak akun dari kelompok yang salah', () => {
    const state = seedDemo()
    const product = findRecord(state, 'produk', 'prod-1')!
    const page = masterPages.produk
    expect(page.edit!.fields.map(field => field.key)).toEqual(expect.arrayContaining([
      'salesAccountId', 'returnAccountId', 'cogsAccountId'
    ]))
    expect(page.edit!.fields.map(field => field.key)).not.toContain('inventoryAccountId')
    expect(tradingPages['inventory-item'].edit!.fields.map(field => field.key)).toContain('inventoryAccountId')
    expect(page.rows!(state)[0].values).toMatchObject({
      salesAccountId: 'penjualan', returnAccountId: 'retur-penjualan',
      cogsAccountId: 'hpp', inventoryAccountId: 'persediaan'
    })
    expect(() => page.edit!.submit(state, {
      values: { ...product.values, salesAccountId: 'kas' }, lines: product.lines!
    }, product)).toThrow(/akun penjualan/i)
  })

  it('menjurnal produksi dan invoice ke akun yang dipilih, serta memakai akun invoice saat retur', () => {
    const { state, product } = productFixture()
    expect(product.values).toMatchObject({ salesAccountId: 'kopi-sales', returnAccountId: 'kopi-return', cogsAccountId: 'kopi-cogs' })
    transaction(state, 'production', { productId: product.id, quantity: 2 })
    expect(accountBalance(state, 'kopi-stock')).toBe(32500)
    const invoice = transaction(state, 'sales-invoice', { customerId: 'cust-1' }, [{ productId: product.id, quantity: 1, unitPrice: 60000 }])
    expect(accountBalance(state, 'kopi-sales')).toBe(-60000)
    expect(accountBalance(state, 'kopi-cogs')).toBe(16250)
    expect(accountBalance(state, 'kopi-stock')).toBe(16250)

    masterPages.produk.edit!.submit(state, {
      values: { ...product.values, returnAccountId: 'retur-penjualan', cogsAccountId: 'hpp' }, lines: product.lines!
    }, product)
    const originalReturnAccount = findRecord(state, 'daftar-akun', 'kopi-return')!
    expect(() => masterPages['daftar-akun'].edit!.submit(state, {
      values: { ...originalReturnAccount.values, kind: 'Beban' }, lines: []
    }, originalReturnAccount)).toThrow(/akun yang sudah dipakai/i)
    transaction(state, 'sales-return', { invoiceId: invoice.id }, [
      { sourceLineId: invoice.lines![0].lineId, quantity: 1 }
    ])
    expect(accountBalance(state, 'kopi-return')).toBe(60000)
    expect(accountBalance(state, 'retur-penjualan')).toBe(0)
    expect(accountBalance(state, 'kopi-cogs')).toBe(0)
    expect(accountBalance(state, 'kopi-stock')).toBe(32500)
    expect(() => validateSnapshot(state)).not.toThrow()
  })

  it('memakai akun persediaan yang sama untuk pembelian dan opname serta melindungi saldo lama', () => {
    const { state } = productFixture()
    const itemId = 'kopi-item'
    transaction(state, 'pembelian-kredit', { supplierId: 'sup-1' }, [{ itemId, quantity: 2, unitPrice: 20000 }])
    expect(accountBalance(state, 'kopi-stock')).toBe(40000)
    transaction(state, 'stock-opname', { itemId, physicalQuantity: 1 })
    expect(accountBalance(state, 'kopi-stock')).toBe(20000)
    const item = findRecord(state, 'inventory-item', itemId)!
    expect(() => tradingPages['inventory-item'].edit!.submit(state, {
      values: { ...item.values, inventoryAccountId: 'persediaan' }, lines: []
    }, item)).toThrow(/sudah memiliki mutasi/i)
  })

  it('membukukan stok pada penerimaan dan hanya memindahkan kewajiban saat tagihan dicatat', () => {
    const { state } = productFixture()
    const supplier = { supplierId: 'sup-1' }
    const order = transaction(state, 'purchase-order', supplier, [{ itemId: 'kopi-item', quantity: 2, unitPrice: 15000 }])
    const receipt = transaction(state, 'good-receive', { orderId: order.id }, [
      { sourceLineId: order.lines![0].lineId, quantity: 2 }
    ])
    expect(accountBalance(state, 'kopi-stock')).toBe(30000)
    expect(accountBalance(state, 'penerimaan-belum-ditagih')).toBe(-30000)
    transaction(state, 'pembelian-kredit', { receiptId: receipt.id })
    expect(accountBalance(state, 'kopi-stock')).toBe(30000)
    expect(accountBalance(state, 'penerimaan-belum-ditagih')).toBe(0)
    expect(accountBalance(state, 'utang')).toBe(-30000)
  })

  it('mempertahankan retur stok untuk invoice lama setelah produk dipindah ke non-stok', () => {
    const { state } = productFixture()
    const legacy = findRecord(state, 'produk', 'prod-1')!
    const invoice = transaction(state, 'sales-invoice', { customerId: 'cust-1' }, [{ productId: legacy.id, quantity: 1 }])
    for (const key of ['salesAccountId', 'returnAccountId', 'cogsAccountId', 'inventoryAccountId']) {
      delete invoice.lines![0][key]
    }
    masterPages.produk.edit!.submit(state, {
      values: { ...legacy.values, itemId: '', returnAccountId: 'kopi-return' }, lines: []
    }, legacy)
    transaction(state, 'sales-return', { invoiceId: invoice.id }, [
      { sourceLineId: invoice.lines![0].lineId, quantity: 1 }
    ])
    expect(accountBalance(state, 'retur-penjualan')).toBe(48000)
    expect(accountBalance(state, 'kopi-return')).toBe(0)
    expect(accountBalance(state, 'hpp')).toBe(0)
    expect(state.movements.at(-1)).toMatchObject({ itemId: 'finished-1', quantity: 1 })
    expect(() => validateSnapshot(state)).not.toThrow()
  })

  it('menjual dan meretur jasa dari pesanan secara bertahap tanpa gudang atau mutasi stok', () => {
    const state = seedDemo()
    const movements = state.movements.length
    const stockBalance = accountBalance(state, 'persediaan')
    masterPages.produk.create!.submit(state, {
      values: { name: 'Jasa desain', code: 'JS-01', price: 200000 }, lines: []
    })
    const product = records(state, 'produk').at(-1)!
    const quote = transaction(state, 'quotation', { warehouseId: '', customerId: 'cust-1' }, [
      { productId: product.id, quantity: 2 }
    ])
    const actions = tradingPages.quotation.actions!
    actions.find(action => action.label === 'Terima penawaran')!.form.submit(state, { values: {}, lines: [] }, quote)
    actions.find(action => action.label === 'Buat pesanan')!.form.submit(state, { values: { date: today() }, lines: [] }, quote)
    const order = records(state, 'sales-order')[0]
    const invoiceForm = tradingPages['sales-order'].actions!.find(action => action.label === 'Buat invoice')!.form
    const issue = () => invoiceForm.submit(state, {
      values: { date: today() },
      lines: [{ ...invoiceForm.lines!.initial!(state, {}, order)[0], quantity: 1 }]
    }, order)
    issue()
    issue()
    const [first, second] = records(state, 'sales-invoice')
    expect([first.values.amount, second.values.amount]).toEqual([200000, 200000])
    transaction(state, 'sales-return', { warehouseId: '', invoiceId: first.id }, [
      { sourceLineId: first.lines![0].lineId, quantity: 1 }
    ])
    expect(state.movements).toHaveLength(movements)
    expect(accountBalance(state, 'hpp')).toBe(0)
    expect(accountBalance(state, 'persediaan')).toBe(stockBalance)
    expect(accountBalance(state, 'piutang')).toBe(200000)
    const production = tradingPages.production.create!.fields.find(field => field.key === 'productId')!
    const options = typeof production.options === 'function' ? production.options(state, {}) : production.options!
    expect(options.map(option => option.value)).not.toContain(product.id)
    expect(() => validateSnapshot(state)).not.toThrow()
  })

  it('memerlukan gudang untuk invoice campuran dan hanya mengurangi stok baris barang', () => {
    const state = seedDemo()
    masterPages.produk.create!.submit(state, {
      values: { name: 'Jasa antar', code: 'JS-02', price: 10000, itemId: '' }, lines: []
    })
    const service = records(state, 'produk').at(-1)!
    const lines = [{ productId: 'prod-1', quantity: 1 }, { productId: service.id, quantity: 1 }]
    const originalCount = state.movements.length
    expect(() => transaction(state, 'sales-invoice', { warehouseId: '', customerId: 'cust-1' }, lines)).toThrow(/gudang/i)
    const invoice = transaction(state, 'sales-invoice', { customerId: 'cust-1' }, lines)
    expect(invoice.values.amount).toBe(58000)
    expect(state.movements.slice(originalCount).map(move => move.itemId)).toEqual(['finished-1'])
    expect(() => validateSnapshot(state)).not.toThrow()
  })
})
