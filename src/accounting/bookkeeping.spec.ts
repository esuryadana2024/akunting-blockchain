import { describe, expect, it } from 'vitest'
import { bookkeepingPages } from './bookkeeping'
import type { DemoState, Values } from './model'

const state = (): DemoState => ({
  version: 1,
  records: {
    'daftar-akun': [
      { id: 'kas', values: { code: '1101', name: 'Kas', kind: 'Aset' } },
      { id: 'bank', values: { code: '1102', name: 'Bank', kind: 'Aset' } },
      { id: 'modal', values: { code: '3101', name: 'Modal', kind: 'Ekuitas' } },
      { id: 'penjualan', values: { code: '4101', name: 'Penjualan', kind: 'Pendapatan' } },
      { id: 'beban', values: { code: '5101', name: 'Beban', kind: 'Beban' } },
      { id: 'aset-tetap', values: { name: 'Aset Tetap', kind: 'Aset' } },
      { id: 'akumulasi-penyusutan', values: { name: 'Akumulasi Penyusutan', kind: 'Aset' } },
      { id: 'beban-penyusutan', values: { name: 'Beban Penyusutan', kind: 'Beban' } },
      { id: 'laba-rugi-pelepasan', values: { name: 'Laba/Rugi Pelepasan', kind: 'Pendapatan' } }
    ],
    rekening: [
      { id: 'cash-1', values: { name: 'Kas Toko', accountId: 'kas', type: 'Kas' } },
      { id: 'bank-1', values: { name: 'Bank Usaha', accountId: 'bank', type: 'Bank' } }
    ],
    'periode-akuntansi': [
      { id: 'januari', values: { name: 'Januari 2025', startDate: '2025-01-01', endDate: '2025-01-31', status: 'Terbuka' } },
      { id: 'februari-april', values: { name: 'Februari–April 2025', startDate: '2025-02-01', endDate: '2025-04-30', status: 'Terbuka' } }
    ]
  },
  journal: [{
    id: 'saldo-1',
    date: '2025-01-01',
    description: 'Saldo awal',
    source: 'saldo-awal',
    lines: [
      { accountId: 'kas', debit: 20000, credit: 0 },
      { accountId: 'modal', debit: 0, credit: 20000 }
    ]
  }],
  movements: [],
  activity: []
})

function submit(demo: DemoState, page: string, values: Values, lines: Values[] = []) {
  bookkeepingPages[page].create!.submit(demo, { values, lines })
}

describe('Akuntansi', () => {
  it('menolak jurnal tidak seimbang tanpa menambah catatan', () => {
    const demo = state()
    expect(() => submit(demo, 'jurnal-umum', { date: '2025-01-02', description: 'Koreksi' }, [
      { accountId: 'kas', debit: 100, credit: 0 },
      { accountId: 'modal', debit: 0, credit: 80 }
    ])).toThrow(/seimbang/i)
    expect(demo.journal).toHaveLength(1)
  })

  it('menampilkan penyesuaian seimbang di jurnal transaksi dan neraca saldo', () => {
    const demo = state()
    submit(demo, 'jurnal-penyesuaian', { date: '2025-01-05', description: 'Koreksi beban' }, [
      { accountId: 'beban', debit: 500, credit: 0 },
      { accountId: 'kas', debit: 0, credit: 500 }
    ])
    const journal = bookkeepingPages['jurnal-transaksi'].rows!(demo)
    expect(journal.find((row) => row.values.description === 'Koreksi beban')?.values).toMatchObject({ debit: 500, credit: 500 })
    const trialBalance = bookkeepingPages['neraca-saldo'].rows!(demo)
    expect(trialBalance.find((row) => row.values.accountId === 'kas')?.values).toMatchObject({ debit: 19500, credit: 0 })
    expect(trialBalance.find((row) => row.values.accountId === 'modal')?.values).toMatchObject({ debit: 0, credit: 20000 })
  })

  it('mengecualikan jurnal setelah tanggal akhir dari neraca saldo', () => {
    const demo = state()
    submit(demo, 'penerimaan-kas', {
      date: '2025-02-02', bankId: 'cash-1', accountId: 'penjualan', amount: 500, description: 'Penerimaan'
    })
    const trialBalance = bookkeepingPages['neraca-saldo'].selectRows!(demo, { dateTo: '2025-01-31' })
    expect(trialBalance.find((row) => row.values.accountId === 'kas')?.values.debit).toBe(20000)
  })

  it('membukukan penerimaan, pengeluaran, dan transfer ke kedua rekening', () => {
    const demo = state()
    submit(demo, 'penerimaan-kas', { date: '2025-01-03', bankId: 'cash-1', accountId: 'penjualan', amount: 900, description: 'Pendapatan' })
    submit(demo, 'pengeluaran-kas', { date: '2025-01-04', bankId: 'cash-1', accountId: 'beban', amount: 200, description: 'Biaya' })
    submit(demo, 'transfer-rekening', { date: '2025-01-07', fromBankId: 'cash-1', toBankId: 'bank-1', amount: 300 })
    const ledger = bookkeepingPages['buku-besar'].rows!(demo)
    expect(ledger.find((row) => row.values.date === '2025-01-07' && row.values.accountId === 'kas')?.values).toMatchObject({ credit: 300, balance: 20400 })
    expect(ledger.find((row) => row.values.date === '2025-01-07' && row.values.accountId === 'bank')?.values).toMatchObject({ debit: 300, balance: 300 })
  })

  it('menghitung selisih rekonsiliasi dari saldo buku pada tanggal rekening koran', () => {
    const demo = state()
    submit(demo, 'transfer-rekening', { date: '2025-01-07', fromBankId: 'cash-1', toBankId: 'bank-1', amount: 300 })
    submit(demo, 'transfer-rekening', { date: '2025-01-12', fromBankId: 'cash-1', toBankId: 'bank-1', amount: 600 })
    submit(demo, 'rekonsiliasi-bank', { date: '2025-01-08', bankId: 'bank-1', statementBalance: 280 })
    expect(demo.records['rekonsiliasi-bank'][0].values).toMatchObject({ bookBalance: 300, difference: -20, status: 'Selisih' })
  })

  it('mengunci jurnal pada periode yang ditutup dan membolehkan tanggal di periode selanjutnya', () => {
    const demo = state()
    submit(demo, 'tutup-buku', { periodId: 'januari' })
    expect(demo.records['periode-akuntansi'][0].values.status).toBe('Ditutup')
    const expense = { bankId: 'cash-1', accountId: 'beban', amount: 200, description: 'Biaya' }
    expect(() => submit(demo, 'pengeluaran-kas', { ...expense, date: '2025-01-31' })).toThrow()
    submit(demo, 'pengeluaran-kas', { ...expense, date: '2025-02-01' })
    expect(demo.journal.at(-1)?.date).toBe('2025-02-01')
  })
})

describe('Aset Tetap', () => {
  it('menyusutkan aset garis lurus sampai tanggal pilihan tanpa menduplikasi bulan', () => {
    const demo = state()
    submit(demo, 'penambahan-aset', {
      name: 'Mesin Kasir', date: '2025-01-31', cost: 12000, residual: 2400, usefulMonths: 12, bankId: 'cash-1'
    })
    const assetId = demo.records['daftar-aset'][0].id
    submit(demo, 'penyusutan', { date: '2025-02-28', assetId })
    expect(demo.journal.at(-1)?.lines).toEqual([
      { accountId: 'beban-penyusutan', debit: 800, credit: 0 },
      { accountId: 'akumulasi-penyusutan', debit: 0, credit: 800 }
    ])
    expect(() => submit(demo, 'penyusutan', { date: '2025-03-30', assetId })).toThrow()
    submit(demo, 'penyusutan', { date: '2025-03-31', assetId })
    expect(bookkeepingPages['daftar-aset'].rows!(demo)[0].values).toMatchObject({ accumulated: 1600, bookValue: 10400 })
  })

  it('membukukan penyusutan terakhir dan laba pelepasan serta menyimpan riwayat aset', () => {
    const demo = state()
    submit(demo, 'penambahan-aset', {
      name: 'Mesin Kasir', date: '2025-01-31', cost: 12000, residual: 2400, usefulMonths: 12, bankId: 'cash-1'
    })
    const assetId = demo.records['daftar-aset'][0].id
    submit(demo, 'pelepasan-aset', { date: '2025-04-30', assetId, amount: 10000, bankId: 'bank-1' })
    expect(demo.journal.at(-1)?.lines).toEqual([
      { accountId: 'bank', debit: 10000, credit: 0 },
      { accountId: 'akumulasi-penyusutan', debit: 2400, credit: 0 },
      { accountId: 'aset-tetap', debit: 0, credit: 12000 },
      { accountId: 'laba-rugi-pelepasan', debit: 0, credit: 400 }
    ])
    expect(bookkeepingPages['daftar-aset'].rows!(demo)[0].values).toMatchObject({ status: 'Dilepas', bookValue: 0 })
    expect(bookkeepingPages['riwayat-aset'].rows!(demo).map((row) => row.values.event)).toEqual([
      'Pelepasan', 'Penyusutan', 'Penambahan'
    ])
  })

  it('membulatkan penyusutan kumulatif ke rupiah utuh hingga nilai residu', () => {
    const demo = state()
    submit(demo, 'penambahan-aset', {
      name: 'Rak Toko', date: '2025-01-10', cost: 111, residual: 10, usefulMonths: 3, bankId: 'cash-1'
    })
    const assetId = demo.records['daftar-aset'][0].id
    submit(demo, 'penyusutan', { date: '2025-02-10', assetId })
    submit(demo, 'penyusutan', { date: '2025-03-10', assetId })
    submit(demo, 'penyusutan', { date: '2025-04-10', assetId })
    expect(demo.records.penyusutan.map((row) => row.values.amount)).toEqual([34, 33, 34])
    expect(bookkeepingPages['daftar-aset'].rows!(demo)[0].values.bookValue).toBe(10)
  })
})
