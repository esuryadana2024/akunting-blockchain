import { describe, expect, it } from 'vitest'
import { accountingApi, type AccountingRequest } from './apiEngine'
import { records, saveRecord, seedDemo, today, type DemoState } from './model'

const admin = { admin: true, permissions: {} }
const asMember = (permissions: Record<string, string>) => ({ admin: false, permissions })

function run(state: DemoState, input: Omit<AccountingRequest, 'state' | 'access'>, access = admin) {
  return accountingApi({ ...input, state, access })
}

function salesState() {
  const state = seedDemo()
  saveRecord(state, 'pengaturan-pajak', { code: 'PPN', name: 'PPN', rate: 11, status: 'Aktif' }, undefined, 'ppn')
  return state
}

const sale = { date: today(), customerId: 'cust-1', warehouseId: 'wh-1', taxId: 'ppn' }
const products = [{ productId: 'prod-1', quantity: 2, unitPrice: 48_000 }]

function quotation(state: DemoState) {
  const result = run(state, { operation: 'create', page: 'quotation', values: sale, lines: products })
  expect(result.status).toBe(201)
  return { id: records(result.state!, 'quotation')[0].id, state: result.state! }
}

describe('accounting API', () => {
  it('requires edit permission on both sides of a cross-page action', () => {
    const { id, state } = quotation(salesState())
    const accepted = run(state, { operation: 'action', page: 'quotation', action: 'terima-penawaran', id })
    expect(accepted.status).toBe(200)
    const result = run(accepted.state!, {
      operation: 'action', page: 'quotation', action: 'buat-pesanan', id
    }, asMember({ quotation: 'edit', 'sales-order': 'view' }))
    expect(result.status).toBe(403)
    expect(result.state).toBeUndefined()
    expect(records(accepted.state!, 'sales-order')).toHaveLength(0)
  })

  it('derives line prices and taxes from the source of a converted document', () => {
    const { id, state } = quotation(salesState())
    const accepted = run(state, { operation: 'action', page: 'quotation', action: 'terima-penawaran', id })
    const forged = run(accepted.state!, {
      operation: 'action', page: 'quotation', action: 'buat-pesanan', id,
      lines: [{ sourceLineId: 'baris-1', unitPrice: 1 }]
    })
    expect(forged.status).toBe(422)
    expect(forged.state).toBeUndefined()
    const order = run(accepted.state!, {
      operation: 'action', page: 'quotation', action: 'buat-pesanan', id,
      lines: [{ sourceLineId: 'baris-1' }]
    })
    expect(order.status).toBe(200)
    expect(order.body.data).toMatchObject({ values: { amount: 106_560, taxAmount: 10_560 }, lines: [{ unitPrice: 48_000 }] })
  })

  it('issues a sale draft only once and exports the posted invoice with lookup labels', () => {
    const state = salesState()
    const draft = run(state, { operation: 'draft-save', page: 'sales-invoice', values: sale, lines: products })
    expect(draft.status).toBe(201)
    const { id } = records(draft.state!, 'sales-invoice-draft')[0]
    const issued = run(draft.state!, { operation: 'draft-issue', page: 'sales-invoice', id })
    expect(issued.status).toBe(201)
    expect(records(issued.state!, 'sales-invoice-draft')).toHaveLength(0)
    expect(run(issued.state!, { operation: 'draft-issue', page: 'sales-invoice', id }).status).toBe(404)
    const report = run(issued.state!, {
      operation: 'export', page: 'laporan-penjualan', filters: { customerId: 'cust-1' }, search: 'Kopi Selatan'
    })
    expect(report.csv).toContain('"Kopi Selatan",106560')
  })

  it('keeps a linked draft when its sales order is partly billed after saving', () => {
    const created = run(salesState(), { operation: 'create', page: 'sales-order', values: sale, lines: products })
    const orderId = records(created.state!, 'sales-order')[0].id
    const draft = run(created.state!, { operation: 'draft-save', page: 'sales-invoice', sourceOrderId: orderId,
      lines: [{ sourceLineId: 'baris-1', quantity: 1 }] })
    const draftId = records(draft.state!, 'sales-invoice-draft')[0].id
    const invoice = run(draft.state!, { operation: 'action', page: 'sales-order', id: orderId, action: 'buat-invoice',
      lines: [{ sourceLineId: 'baris-1', quantity: 1 }] })
    expect(invoice.status).toBe(200)
    const issued = run(invoice.state!, { operation: 'draft-issue', page: 'sales-invoice', id: draftId })
    expect(issued.status).toBe(409)
    expect(issued.state).toBeUndefined()
    expect(records(invoice.state!, 'sales-invoice-draft')).toHaveLength(1)
  })

  it('accepts a fresh business with no bank records and restricts account administration', () => {
    const state = salesState()
    state.records.rekening = []
    expect(run(state, { operation: 'validate' }).status).toBe(200)
    expect(run(state, { operation: 'list', page: 'pengguna' }, asMember({ pengguna: 'edit' })).status).toBe(403)
  })

  it('books and edits assets through the master asset menu alias', () => {
    const access = asMember({ 'master-aset': 'edit' })
    const acquired = run(salesState(), {
      operation: 'create', page: 'master-aset', values: {
        name: 'Mesin Kopi', date: today(), cost: 120_000, bankId: 'cash-1'
      }
    }, access)
    expect(acquired.status).toBe(201)
    const { id } = records(acquired.state!, 'daftar-aset')[0]
    expect(acquired.body.data).toMatchObject({ id, values: { bookValue: 120_000 } })
    expect(acquired.state!.journal.slice(-1)[0]?.source).toBe('penambahan-aset')
    const edited = run(acquired.state!, { operation: 'update', page: 'master-aset', id,
      values: { name: 'Mesin Kopi Utama' } }, access)
    expect(edited.body.data).toMatchObject({ id, values: { name: 'Mesin Kopi Utama', bookValue: 120_000 } })
    expect(edited.state!.journal).toHaveLength(acquired.state!.journal.length)
  })
})
