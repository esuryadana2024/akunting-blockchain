import { findRecord, recordOptions, s, today } from './model'
import type { DemoState, Field } from './model'

export const dateField: Field = { key: 'date', label: 'Tanggal', type: 'date', required: true, default: today() }
const dateFrom: Field = { key: 'dateFrom', label: 'Dari tanggal', type: 'date' }
export const dateTo: Field = { key: 'dateTo', label: 'Sampai tanggal', type: 'date' }
export const dateRange = [dateFrom, dateTo]
export const descriptionField: Field = { key: 'description', label: 'Keterangan', type: 'textarea', required: true }
export const amountField: Field = { key: 'amount', label: 'Jumlah', type: 'number', min: 1, step: 1, required: true }

export const bankField: Field = {
  key: 'bankId', label: 'Rekening kas atau bank', type: 'select', required: true,
  options: (state) => recordOptions(state, 'rekening')
}

export const dateColumn = { key: 'date', label: 'Tanggal', format: 'date' } as const
export const descriptionColumn = { key: 'description', label: 'Keterangan' }

export const amountColumn = { key: 'amount', label: 'Jumlah', format: 'money' } as const
export const statusColumn = { key: 'status', label: 'Status', format: 'status' } as const

export function positiveAmount(value: string | number, label: string) {
  const amount = Number(value)
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error(`${label} harus berupa rupiah utuh yang lebih besar dari nol.`)
  }
  return amount
}

export function linkedAccount(state: DemoState, bankId: string) {
  const bank = findRecord(state, 'rekening', bankId)
  if (!bank) throw new Error('Pilih rekening kas atau bank.')
  return s(bank.values.accountId)
}

export function debit(accountId: string, amount: number) {
  return { accountId, debit: amount, credit: 0 }
}

export function credit(accountId: string, amount: number) {
  return { accountId, debit: 0, credit: amount }
}
