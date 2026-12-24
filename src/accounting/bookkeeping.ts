import {
  accountBalance, findRecord, postJournal, recordLabel, recordOptions, records, requireOpenPeriod,
  s, saveRecord
} from './model'
import type { DemoState, Field, FormDefinition, Option, PageDefinition, Values } from './model'
import {
  amountColumn, amountField, bankField, credit, dateColumn, dateField, dateRange, dateTo, debit,
  descriptionColumn, descriptionField, linkedAccount, positiveAmount, statusColumn
} from './bookkeeping-shared'
import { assetPages } from './bookkeeping-assets'

const accountField: Field = {
  key: 'accountId', label: 'Akun', type: 'select', required: true,
  options: (state) => recordOptions(state, 'daftar-akun')
}
const debitColumn = { key: 'debit', label: 'Debit', format: 'money' } as const
const creditColumn = { key: 'credit', label: 'Kredit', format: 'money' } as const
const accountColumn = { key: 'account', label: 'Akun' }

const accountFilter = { ...accountField, required: false }
const bankFilter = { ...bankField, required: false }

function accountName(state: DemoState, accountId: string) {
  const account = findRecord(state, 'daftar-akun', accountId)
  if (!account) return accountId
  return [account.values.code, account.values.name].filter(Boolean).join(' · ')
}

function journalRows(state: DemoState, sources?: string[]) {
  return state.journal
    .filter((entry) => sources === undefined || sources.includes(entry.source))
    .map((entry) => ({
      id: entry.id,
      values: {
        date: entry.date,
        source: entry.source,
        description: entry.description,
        accounts: [...new Set(entry.lines.map((line) => accountName(state, line.accountId)))].join(', '),
        debit: entry.lines.reduce((sum, line) => sum + line.debit, 0),
        credit: entry.lines.reduce((sum, line) => sum + line.credit, 0)
      },
      lines: entry.lines.map((line) => ({ ...line, account: accountName(state, line.accountId) }))
    }))
    .reverse()
    .sort((left, right) => right.values.date.localeCompare(left.values.date))
}

function journalForm(source: 'jurnal-umum' | 'jurnal-penyesuaian'): FormDefinition {
  return {
    label: source === 'jurnal-umum' ? 'Buat jurnal umum' : 'Buat penyesuaian',
    fields: [dateField, descriptionField],
    lines: {
      label: 'Baris jurnal',
      fields: [
        accountField,
        { key: 'debit', label: 'Debit', type: 'number', min: 0, step: 1, default: 0 },
        { key: 'credit', label: 'Kredit', type: 'number', min: 0, step: 1, default: 0 }
      ],
      initial: () => [{ debit: 0, credit: 0 }, { debit: 0, credit: 0 }]
    },
    submit(state, { values, lines }) {
      postJournal(state, {
        date: s(values.date),
        description: s(values.description),
        source,
        lines: lines.map((line) => ({
          accountId: s(line.accountId),
          debit: Number(line.debit ?? 0),
          credit: Number(line.credit ?? 0)
        }))
      })
    }
  }
}

function cashEntry(source: 'penerimaan-kas' | 'pengeluaran-kas'): FormDefinition {
  const receipt = source === 'penerimaan-kas'
  return {
    label: receipt ? 'Catat penerimaan' : 'Catat pengeluaran',
    fields: [dateField, bankField, { ...accountField, label: 'Akun lawan' }, amountField, descriptionField],
    submit(state, { values }) {
      const bankId = s(values.bankId)
      const bankAccount = linkedAccount(state, bankId)
      const oppositeAccount = s(values.accountId)
      if (bankAccount === oppositeAccount) throw new Error('Pilih akun lawan yang berbeda dari akun rekening.')
      const amount = positiveAmount(values.amount, 'Jumlah')
      const entry = postJournal(state, {
        date: s(values.date),
        description: s(values.description),
        source,
        lines: receipt
          ? [debit(bankAccount, amount), credit(oppositeAccount, amount)]
          : [debit(oppositeAccount, amount), credit(bankAccount, amount)]
      })
      saveRecord(state, source, { ...values, amount, journalId: entry.id })
    }
  }
}

const transferForm: FormDefinition = {
  label: 'Buat transfer',
  fields: [
    dateField,
    { ...bankField, key: 'fromBankId', label: 'Rekening asal' },
    { ...bankField, key: 'toBankId', label: 'Rekening tujuan' },
    amountField,
    { ...descriptionField, required: false }
  ],
  submit(state, { values }) {
    const source = 'transfer-rekening'
    const fromBankId = s(values.fromBankId)
    const toBankId = s(values.toBankId)
    const fromAccount = linkedAccount(state, fromBankId)
    const toAccount = linkedAccount(state, toBankId)
    if (fromAccount === toAccount) throw new Error('Rekening asal dan tujuan harus berbeda.')
    const description = s(values.description).trim()
      || `Transfer dari ${recordLabel(state, 'rekening', fromBankId)} ke ${recordLabel(state, 'rekening', toBankId)}`
    const amount = positiveAmount(values.amount, 'Jumlah')
    const entry = postJournal(state, {
      date: s(values.date), description, source,
      lines: [debit(toAccount, amount), credit(fromAccount, amount)]
    })
    saveRecord(state, source, { ...values, description, amount, journalId: entry.id })
  }
}

function ledgerRows(state: DemoState) {
  const balances = new Map<string, number>()
  const entries = [...state.journal].sort((left, right) => left.date.localeCompare(right.date))
  return entries.flatMap((entry) => entry.lines.map((line, index) => {
    const balance = (balances.get(line.accountId) ?? 0) + line.debit - line.credit
    balances.set(line.accountId, balance)
    return {
      id: `${entry.id}-${index}`,
      values: { date: entry.date, description: entry.description, account: accountName(state, line.accountId), ...line, balance }
    }
  }))
}

function accountBalances(state: DemoState, endingDate: string) {
  const balances = new Map<string, number>()
  for (const entry of state.journal) {
    if (endingDate && entry.date > endingDate) continue
    for (const line of entry.lines) {
      balances.set(line.accountId, (balances.get(line.accountId) ?? 0) + line.debit - line.credit)
    }
  }
  return balances
}

function trialBalanceRows(state: DemoState, filters: Values = {}) {
  const balances = accountBalances(state, s(filters.dateTo))
  const accountIds = new Set([...records(state, 'daftar-akun').map((account) => account.id), ...balances.keys()])
  const rows = [...accountIds]
    .filter((accountId) => !filters.accountId || accountId === filters.accountId)
    .map((accountId) => {
      const balance = balances.get(accountId) ?? 0
      return {
        id: accountId,
        values: {
          accountId,
          account: accountName(state, accountId),
          debit: Math.max(0, balance),
          credit: Math.max(0, -balance)
        }
      }
    })
  if (rows.length) {
    rows.push({
      id: 'total', values: {
        accountId: '', account: 'Total',
        debit: rows.reduce((sum, row) => sum + row.values.debit, 0),
        credit: rows.reduce((sum, row) => sum + row.values.credit, 0)
      }
    })
  }
  return rows
}

function bankOptions(state: DemoState): Option[] {
  const cashIds = new Set(records(state, 'rekening')
    .filter((row) => s(row.values.type || row.values.kind).toLowerCase() === 'kas')
    .map((row) => row.id))
  return recordOptions(state, 'rekening').filter((option) => !cashIds.has(option.value))
}

const reconciliationForm: FormDefinition = {
  label: 'Catat rekonsiliasi',
  fields: [
    { ...dateField, label: 'Tanggal rekening koran' },
    { ...bankField, label: 'Rekening bank', options: bankOptions },
    { key: 'statementBalance', label: 'Saldo rekening koran', type: 'number', step: 1, required: true },
    { ...descriptionField, required: false }
  ],
  submit(state, { values }) {
    const bankId = s(values.bankId)
    const date = s(values.date)
    const statementBalance = Number(values.statementBalance)
    if (!date || !Number.isSafeInteger(statementBalance)) throw new Error('Isi tanggal dan saldo rekening koran dalam rupiah utuh.')
    if (!bankOptions(state).some((option) => option.value === bankId)) throw new Error('Pilih rekening bank.')
    const bookBalance = accountBalance(state, linkedAccount(state, bankId), date)
    const difference = statementBalance - bookBalance
    saveRecord(state, 'rekonsiliasi-bank', {
      ...values, statementBalance, bookBalance, difference, status: difference === 0 ? 'Cocok' : 'Selisih'
    })
  }
}

const periodCloseForm: FormDefinition = {
  label: 'Tutup periode',
  fields: [{
    key: 'periodId', label: 'Periode akuntansi', type: 'select', required: true,
    options: (state) => records(state, 'periode-akuntansi')
      .filter((period) => period.values.status === 'Terbuka')
      .map((period) => ({ value: period.id, label: s(period.values.name) }))
  }],
  submit(state, { values }) {
    const period = findRecord(state, 'periode-akuntansi', s(values.periodId))
    if (!period || period.values.status !== 'Terbuka') throw new Error('Pilih periode yang masih terbuka.')
    const date = s(period.values.endDate)
    requireOpenPeriod(state, date)
    const entries = state.journal.filter((entry) => entry.date >= s(period.values.startDate) && entry.date <= date)
    saveRecord(state, 'periode-akuntansi', { ...period.values, status: 'Ditutup' }, period.lines, period.id)
    saveRecord(state, 'tutup-buku', {
      date, periodId: period.id, period: s(period.values.name), entryCount: entries.length, status: 'Ditutup'
    })
  }
}

const journalColumns = [
  dateColumn, descriptionColumn, { key: 'accounts', label: 'Akun jurnal' }, debitColumn, creditColumn
]

const cashColumns = [
  dateColumn, descriptionColumn, { key: 'bank', label: 'Rekening' }, { key: 'account', label: 'Akun lawan' }, amountColumn
]

const cashRows = (state: DemoState, page: string) => records(state, page).map((row) => ({
  ...row,
  values: {
    ...row.values,
    bank: recordLabel(state, 'rekening', s(row.values.bankId)),
    account: accountName(state, s(row.values.accountId))
  }
}))

const sourceLabels: Record<string, string> = {
  'saldo-awal': 'Saldo awal',
  'jurnal-umum': 'Jurnal umum',
  'jurnal-penyesuaian': 'Jurnal penyesuaian',
  'penerimaan-kas': 'Penerimaan kas',
  'pengeluaran-kas': 'Pengeluaran kas',
  'transfer-rekening': 'Transfer rekening',
  'penambahan-aset': 'Penambahan aset',
  'penyusutan': 'Penyusutan',
  'pelepasan-aset': 'Pelepasan aset'
}

function sourceLabel(source: string) {
  if (sourceLabels[source]) return sourceLabels[source]
  return source.charAt(0).toUpperCase() + source.slice(1).replace(/-/g, ' ')
}

export const bookkeepingPages: Record<string, PageDefinition> = {
  'jurnal-umum': {
    description: 'Catat debit dan kredit untuk transaksi yang dibukukan secara manual.',
    columns: journalColumns,
    rows: (state) => journalRows(state, ['jurnal-umum']),
    create: journalForm('jurnal-umum'),
    filters: dateRange
  },
  'jurnal-transaksi': {
    description: 'Lihat jurnal dari semua transaksi yang telah dibukukan.',
    columns: [dateColumn, { key: 'sourceLabel', label: 'Sumber' }, ...journalColumns.slice(1)],
    rows: (state) => journalRows(state).map((row) => ({
      ...row, values: { ...row.values, sourceLabel: sourceLabel(row.values.source) }
    })),
    filters: [
      ...dateRange,
      {
        key: 'source', label: 'Sumber', type: 'select',
        options: (state) => [...new Set(state.journal.map((entry) => entry.source))]
          .map((source) => ({ value: source, label: sourceLabel(source) }))
      }
    ]
  },
  'penerimaan-kas': {
    description: 'Bukukan penerimaan lain ke rekening kas atau bank.',
    columns: cashColumns,
    rows: (state) => cashRows(state, 'penerimaan-kas'),
    create: cashEntry('penerimaan-kas'),
    filters: [...dateRange, bankFilter]
  },
  'pengeluaran-kas': {
    description: 'Bukukan pengeluaran lain dari rekening kas atau bank.',
    columns: cashColumns,
    rows: (state) => cashRows(state, 'pengeluaran-kas'),
    create: cashEntry('pengeluaran-kas'),
    filters: [...dateRange, bankFilter]
  },
  'transfer-rekening': {
    description: 'Pindahkan dana antara rekening kas dan bank.',
    columns: [
      dateColumn,
      { key: 'fromBank', label: 'Rekening asal' },
      { key: 'toBank', label: 'Rekening tujuan' },
      amountColumn,
      descriptionColumn
    ],
    rows: (state) => records(state, 'transfer-rekening').map((row) => ({
      ...row, values: {
        ...row.values,
        fromBank: recordLabel(state, 'rekening', s(row.values.fromBankId)),
        toBank: recordLabel(state, 'rekening', s(row.values.toBankId))
      }
    })),
    create: transferForm,
    filters: dateRange
  },
  'rekonsiliasi-bank': {
    description: 'Bandingkan saldo buku dengan saldo rekening koran pada tanggal yang sama.',
    columns: [
      dateColumn, { key: 'bank', label: 'Rekening bank' },
      { key: 'bookBalance', label: 'Saldo buku', format: 'money' },
      { key: 'statementBalance', label: 'Saldo rekening koran', format: 'money' },
      { key: 'difference', label: 'Selisih', format: 'money' }, statusColumn, descriptionColumn
    ],
    rows: (state) => records(state, 'rekonsiliasi-bank').map((row) => ({
      ...row, values: { ...row.values, bank: recordLabel(state, 'rekening', s(row.values.bankId)) }
    })),
    create: reconciliationForm,
    filters: [...dateRange, { ...bankFilter, label: 'Rekening bank', options: bankOptions }]
  },
  'buku-besar': {
    description: 'Telusuri debit, kredit, dan saldo berjalan setiap akun.',
    columns: [
      dateColumn, accountColumn, descriptionColumn, debitColumn, creditColumn,
      { key: 'balance', label: 'Saldo (debit − kredit)', format: 'money' }
    ],
    rows: ledgerRows,
    filters: [...dateRange, accountFilter],
    report: true
  },
  'neraca-saldo': {
    description: 'Tinjau saldo akhir debit dan kredit setiap akun hingga tanggal pilihan.',
    columns: [accountColumn, debitColumn, creditColumn],
    rows: trialBalanceRows,
    selectRows: trialBalanceRows,
    filters: [dateTo, accountFilter],
    report: true
  },
  'jurnal-penyesuaian': {
    description: 'Bukukan koreksi dan penyesuaian saldo akun dalam periode yang terbuka.',
    columns: journalColumns,
    rows: (state) => journalRows(state, ['jurnal-penyesuaian']),
    create: journalForm('jurnal-penyesuaian'),
    filters: dateRange
  },
  'tutup-buku': {
    description: 'Kunci periode yang selesai agar jurnal baru tidak dapat dibukukan pada periode itu.',
    columns: [
      { key: 'period', label: 'Periode' }, dateColumn,
      { key: 'entryCount', label: 'Jumlah jurnal', format: 'quantity' }, statusColumn
    ],
    create: periodCloseForm
  },
  ...assetPages
}
