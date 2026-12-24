import { describe, expect, it } from 'vitest'
import { accountBalance, moveStock, postJournal, records, seedDemo, stockOnHand, today, validateSnapshot } from './model'
import { createDemoStore } from './store'
import { seedTrading } from './trading'

describe('data akuntansi demo', () => {
  it('menolak jurnal tidak seimbang dan menolak pembukuan pada periode tertutup', () => {
    const state = seedDemo()
    const entry = {
      date: today(), source: 'uji', description: 'Uji',
      lines: [{ accountId: 'kas', debit: 2000, credit: 0 }, { accountId: 'modal', debit: 0, credit: 1000 }]
    }
    expect(() => postJournal(state, entry)).toThrow(/seimbang/)
    expect(state.journal.some(row => row.source === 'uji')).toBe(false)
    records(state, 'periode-akuntansi')[0].values.status = 'Ditutup'
    entry.lines[1].credit = 2000
    expect(() => postJournal(state, entry)).toThrow(/ditutup/i)
  })

  it('menolak stok negatif per gudang', () => {
    const state = seedDemo()
    const warehouseId = 'wh-1'
    const before = stockOnHand(state, 'raw-1', warehouseId)
    expect(() => moveStock(state, {
      date: today(), itemId: 'raw-1', warehouseId, quantity: -before - 1,
      reference: 'UJI', description: 'Uji penarikan', unitCost: 1000
    })).toThrow(/stok/i)
    expect(stockOnHand(state, 'raw-1', warehouseId)).toBe(before)
  })

  it('membatalkan perubahan parsial dan memuat ulang data yang disimpan', () => {
    let snapshot: string | null = null
    const storage = { getItem: () => snapshot, setItem: (_key: string, data: string) => { snapshot = data } }
    const store = createDemoStore(storage, seedDemo)
    const balance = accountBalance(store.state.value, 'kas')
    expect(() => store.transact(draft => {
      draft.journal.length = 0
      throw new Error('Batal')
    })).toThrow('Batal')
    expect(accountBalance(store.state.value, 'kas')).toBe(balance)
    expect(snapshot).toBeNull()
    store.transact(draft => { records(draft, 'profil-usaha')[0].values.name = 'Usaha Baru' })
    expect(records(createDemoStore(storage, seedDemo).state.value, 'profil-usaha')[0].values.name).toBe('Usaha Baru')
  })

  it('menolak cadangan rusak dan mempertahankan data ketika penulisan gagal', () => {
    const store = createDemoStore({ getItem: () => null, setItem: () => { throw new Error('Penyimpanan penuh') } }, seedDemo)
    const original = store.state.value
    expect(() => validateSnapshot({ ...seedDemo(), journal: [null] })).toThrow(/cadangan/i)
    expect(() => store.restore({ version: 3 })).toThrow(/cadangan/i)
    expect(() => store.transact(draft => { draft.journal.length = 0 })).toThrow('Penyimpanan penuh')
    expect(store.state.value).toBe(original)
  })

  it('menolak cadangan dengan sisa invoice yang tidak sesuai dan akun sistem yang hilang', () => {
    const state = seedDemo()
    seedTrading(state)
    expect(validateSnapshot(state)).toBe(state)
    records(state, 'sales-invoice')[0].values.balance = 100_000_000
    expect(() => validateSnapshot(state)).toThrow(/cadangan/i)
    const missingAccount = seedDemo()
    missingAccount.records['daftar-akun'] = records(missingAccount, 'daftar-akun').filter(row => row.id !== 'retur-penjualan')
    expect(() => validateSnapshot(missingAccount)).toThrow(/cadangan/i)
  })

  it('mencegah tab lama menimpa perubahan yang sudah disimpan tab lain', () => {
    let snapshot: string | null = null
    const storage = { getItem: () => snapshot, setItem: (_key: string, data: string) => { snapshot = data } }
    const first = createDemoStore(storage, seedDemo)
    const second = createDemoStore(storage, seedDemo)
    first.transact(draft => { records(draft, 'profil-usaha')[0].values.name = 'Kedai dari tab satu' })
    expect(() => second.transact(draft => { records(draft, 'profil-usaha')[0].values.name = 'Kedai dari tab dua' }))
      .toThrow(/tab lain/)
    expect(() => second.restore(seedDemo())).toThrow(/tab lain/)
    expect(records(createDemoStore(storage, seedDemo).state.value, 'profil-usaha')[0].values.name).toBe('Kedai dari tab satu')
  })
})
