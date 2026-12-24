import { findRecord, n, postJournal, recordLabel, recordOptions, records, requireOpenPeriod, s, saveRecord } from './model'
import type { DemoState, Field, FormDefinition, JournalEntry, PageDefinition, Row, Values } from './model'
import {
  amountColumn, amountField, bankField, credit, dateColumn, dateField, dateRange, debit,
  descriptionColumn, descriptionField, linkedAccount, positiveAmount, statusColumn
} from './bookkeeping-shared'

const assetKey = 'daftar-aset'
const assetNameField: Field = { key: 'name', label: 'Nama aset', required: true }
const assetCodeField: Field = { key: 'code', label: 'Kode aset' }
const assetColumn = { key: 'asset', label: 'Aset' }
const bookValueColumn = { key: 'bookValue', label: 'Nilai buku', format: 'money' } as const
const costColumn = { key: 'cost', label: 'Harga perolehan', format: 'money' } as const
const residualColumn = { key: 'residual', label: 'Nilai residu', format: 'money' } as const
const activeAssetField: Field = {
  key: 'assetId', label: 'Aset', type: 'select', required: true,
  options: (state) => recordOptions(state, assetKey).filter((option) =>
    findRecord(state, assetKey, option.value)?.values.status === 'Aktif')
}
const assetFilter: Field = { ...activeAssetField, required: false, options: (state) => recordOptions(state, assetKey) }

function assetCode(state: DemoState, values: Values, id?: string) {
  const usedCodes = new Set(records(state, assetKey).filter((asset) => asset.id !== id)
    .map((asset) => s(asset.values.code).toUpperCase()))
  const suppliedCode = s(values.code).trim()
  if (suppliedCode) {
    if (usedCodes.has(suppliedCode.toUpperCase())) throw new Error('Kode aset sudah digunakan.')
    return suppliedCode
  }
  let number = usedCodes.size + 1
  let proposed = `AST-${String(number).padStart(3, '0')}`
  while (usedCodes.has(proposed)) {
    number += 1
    proposed = `AST-${String(number).padStart(3, '0')}`
  }
  return proposed
}

const acquisitionForm: FormDefinition = {
  label: 'Tambah aset',
  fields: [
    assetNameField, assetCodeField, { ...dateField, label: 'Tanggal perolehan' },
    { ...amountField, key: 'cost', label: 'Harga perolehan' },
    { ...amountField, key: 'residual', label: 'Nilai residu', min: 0, default: 0 },
    { key: 'usefulMonths', label: 'Umur manfaat (bulan)', type: 'number', min: 1, step: 1, required: true, default: 36 },
    { ...bankField, label: 'Rekening pembayaran' }
  ],
  submit(state, { values }) {
    const source = 'penambahan-aset'
    const name = s(values.name).trim()
    if (!name) throw new Error('Isi nama aset.')
    const code = assetCode(state, values)
    const cost = positiveAmount(values.cost, 'Harga perolehan')
    const residual = Number(values.residual ?? 0)
    if (!Number.isSafeInteger(residual) || residual < 0 || residual > cost) {
      throw new Error('Nilai residu harus berupa rupiah utuh antara nol dan harga perolehan.')
    }
    const usefulMonths = Number(values.usefulMonths)
    if (!Number.isSafeInteger(usefulMonths) || usefulMonths <= 0) {
      throw new Error('Umur manfaat harus berupa jumlah bulan yang lebih besar dari nol.')
    }
    const date = s(values.date)
    const bankId = s(values.bankId)
    const entry = postJournal(state, {
      date, description: `Perolehan aset ${name}`, source,
      lines: [debit('aset-tetap', cost), credit(linkedAccount(state, bankId), cost)]
    })
    const asset = saveRecord(state, assetKey, {
      code, name, date, bankId, cost, residual, usefulMonths, status: 'Aktif',
      accumulated: 0, depreciatedMonths: 0, lastDepreciationDate: ''
    })
    saveRecord(state, source, {
      assetId: asset.id, date, bankId, cost, residual, usefulMonths, amount: cost, bookValue: cost, journalId: entry.id
    })
  }
}

const assetMetadataForm: FormDefinition = {
  label: 'Ubah identitas aset',
  fields: [assetNameField, assetCodeField],
  initial: (_state, row) => ({ name: s(row?.values.name), code: s(row?.values.code) }),
  submit(state, { values }, row) {
    const asset = row && findRecord(state, assetKey, row.id)
    const name = s(values.name).trim()
    if (!asset || !name) throw new Error('Pilih aset dan isi namanya.')
    const code = assetCode(state, values, asset.id)
    saveRecord(state, assetKey, { ...asset.values, name, code }, asset.lines, asset.id)
  }
}

function datedAsset(state: DemoState, values: Values) {
  const asset = findRecord(state, assetKey, s(values.assetId))
  if (!asset || asset.values.status !== 'Aktif') throw new Error('Pilih aset yang masih aktif.')
  const date = s(values.date)
  requireOpenPeriod(state, date)
  if (date < s(asset.values.date) || date < s(asset.values.lastDepreciationDate)) {
    throw new Error('Tanggal tidak boleh mendahului perolehan atau penyusutan terakhir.')
  }
  return { asset, date }
}

function depreciationAt(asset: Row, date: string) {
  const [startYear, startMonth, startDay] = s(asset.values.date).split('-').map(Number)
  const [endYear, endMonth, endDay] = date.split('-').map(Number)
  const monthDays = new Date(Date.UTC(endYear, endMonth, 0)).getUTCDate()
  const monthDifference = (endYear - startYear) * 12 + endMonth - startMonth
  const elapsedMonths = monthDifference - Number(endDay < Math.min(startDay, monthDays))
  const life = n(asset.values.usefulMonths)
  const depreciatedMonths = Math.min(life, elapsedMonths)
  const cumulative = Math.round((n(asset.values.cost) - n(asset.values.residual)) * (depreciatedMonths / life))
  return { depreciatedMonths, amount: cumulative - n(asset.values.accumulated) }
}

function postDepreciation(
  state: DemoState, asset: Row, date: string, depreciation: ReturnType<typeof depreciationAt>
) {
  const { amount, depreciatedMonths } = depreciation
  const entry = postJournal(state, {
    date, source: 'penyusutan', description: `Penyusutan aset ${s(asset.values.name)}`,
    lines: [debit('beban-penyusutan', amount), credit('akumulasi-penyusutan', amount)]
  })
  const accumulated = n(asset.values.accumulated) + amount
  const bookValue = n(asset.values.cost) - accumulated
  saveRecord(state, 'penyusutan', {
    date, assetId: asset.id, amount, accumulated, bookValue, journalId: entry.id,
    months: depreciatedMonths - n(asset.values.depreciatedMonths)
  })
  return saveRecord(state, assetKey, {
    ...asset.values, accumulated, depreciatedMonths, lastDepreciationDate: date
  }, asset.lines, asset.id)
}

const depreciationForm: FormDefinition = {
  label: 'Bukukan penyusutan',
  fields: [activeAssetField, { ...dateField, label: 'Penyusutan sampai tanggal' }],
  submit(state, { values }) {
    const { asset, date } = datedAsset(state, values)
    const depreciation = depreciationAt(asset, date)
    if (depreciation.amount <= 0) throw new Error('Belum ada penyusutan baru untuk tanggal ini.')
    postDepreciation(state, asset, date, depreciation)
  }
}

const disposalForm: FormDefinition = {
  label: 'Lepas aset',
  fields: [
    activeAssetField, { ...dateField, label: 'Tanggal pelepasan' },
    { ...amountField, label: 'Hasil pelepasan', min: 0, default: 0 },
    { ...bankField, label: 'Rekening penerima', required: false },
    { ...descriptionField, required: false }
  ],
  submit(state, { values }) {
    const { asset, date } = datedAsset(state, values)
    const cost = n(asset.values.cost)
    const amount = Number(values.amount)
    if (!Number.isSafeInteger(amount) || amount < 0) throw new Error('Isi hasil pelepasan dalam rupiah utuh minimal nol.')
    const bankAccount = amount > 0 ? linkedAccount(state, s(values.bankId)) : ''
    const depreciation = depreciationAt(asset, date)
    const accumulated = n(asset.values.accumulated) + Math.max(0, depreciation.amount)
    const bookValue = cost - accumulated
    const gainLoss = amount - bookValue
    const lines: JournalEntry['lines'] = []
    if (amount > 0) lines.push(debit(bankAccount, amount))
    if (accumulated > 0) lines.push(debit('akumulasi-penyusutan', accumulated))
    lines.push(credit('aset-tetap', cost))
    if (gainLoss > 0) lines.push(credit('laba-rugi-pelepasan', gainLoss))
    if (gainLoss < 0) lines.push(debit('laba-rugi-pelepasan', -gainLoss))
    const description = s(values.description).trim() || `Pelepasan aset ${s(asset.values.name)}`
    const updatedAsset = depreciation.amount > 0 ? postDepreciation(state, asset, date, depreciation) : asset
    const entry = postJournal(state, { date, description, source: 'pelepasan-aset', lines })
    saveRecord(state, assetKey, {
      ...updatedAsset.values, status: 'Dilepas', disposalDate: date
    }, updatedAsset.lines, updatedAsset.id)
    saveRecord(state, 'pelepasan-aset', {
      ...values, date, assetId: asset.id, amount, bookValue, gainLoss, description, journalId: entry.id
    })
  }
}

const assetEvents = [
  { page: 'pelepasan-aset', event: 'Pelepasan' },
  { page: 'penyusutan', event: 'Penyusutan' },
  { page: 'penambahan-aset', event: 'Penambahan' }
]

function assetEventRows(state: DemoState, page: string): Row[] {
  return records(state, page).map((row) => ({
    ...row, values: { ...row.values, asset: recordLabel(state, assetKey, s(row.values.assetId)) }
  }))
}

export const assetPages: Record<string, PageDefinition> = {
  'daftar-aset': {
    description: 'Lihat biaya perolehan, nilai buku, dan status setiap aset tetap.',
    columns: [
      { key: 'code', label: 'Kode aset' }, { key: 'name', label: 'Nama aset' },
      { ...dateColumn, label: 'Tanggal perolehan' }, costColumn, residualColumn,
      { key: 'usefulMonths', label: 'Umur manfaat (bulan)', format: 'quantity' },
      { key: 'accumulated', label: 'Akumulasi penyusutan', format: 'money' }, bookValueColumn, statusColumn
    ],
    rows: (state) => records(state, assetKey).map((row) => ({
      ...row, values: {
        ...row.values,
        bookValue: row.values.status === 'Dilepas' ? 0 : n(row.values.cost) - n(row.values.accumulated)
      }
    })),
    create: acquisitionForm,
    edit: assetMetadataForm,
    filters: [
      ...dateRange,
      {
        key: 'status', label: 'Status', type: 'select',
        options: [{ value: 'Aktif', label: 'Aktif' }, { value: 'Dilepas', label: 'Dilepas' }]
      }
    ]
  },
  'penambahan-aset': {
    description: 'Catat perolehan aset tetap dan pembayaran dari rekening yang dipilih.',
    columns: [dateColumn, assetColumn, costColumn, residualColumn, { key: 'usefulMonths', label: 'Umur manfaat (bulan)' }],
    rows: (state) => assetEventRows(state, 'penambahan-aset'),
    create: acquisitionForm,
    filters: [...dateRange, assetFilter]
  },
  'penyusutan': {
    description: 'Bukukan penyusutan garis lurus untuk setiap bulan penggunaan aset yang telah selesai.',
    columns: [
      dateColumn, assetColumn, { key: 'months', label: 'Bulan dibukukan', format: 'quantity' },
      { ...amountColumn, label: 'Beban penyusutan' },
      { key: 'accumulated', label: 'Akumulasi penyusutan', format: 'money' }, bookValueColumn
    ],
    rows: (state) => assetEventRows(state, 'penyusutan'),
    create: depreciationForm,
    filters: [...dateRange, assetFilter]
  },
  'pelepasan-aset': {
    description: 'Bukukan pelepasan aset dan hitung laba atau rugi dari hasil pelepasannya.',
    columns: [
      dateColumn, assetColumn, { ...amountColumn, label: 'Hasil pelepasan' }, bookValueColumn,
      { key: 'gainLoss', label: 'Laba / rugi', format: 'money' }, descriptionColumn
    ],
    rows: (state) => assetEventRows(state, 'pelepasan-aset'),
    create: disposalForm,
    filters: [...dateRange, assetFilter]
  },
  'riwayat-aset': {
    description: 'Telusuri perolehan, penyusutan, dan pelepasan untuk setiap aset tetap.',
    columns: [dateColumn, assetColumn, { key: 'event', label: 'Aktivitas' }, amountColumn, bookValueColumn],
    rows: (state) => assetEvents.flatMap(({ page, event }) => assetEventRows(state, page).reverse().map((row): Row => ({
      ...row, id: `${page}-${row.id}`, values: { ...row.values, event }
    }))).sort((left, right) => s(right.values.date).localeCompare(s(left.values.date))),
    filters: [...dateRange, assetFilter],
    report: true
  }
}
