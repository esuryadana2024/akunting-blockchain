import {
  findRecord, isValidTaxRate, n, quantity, records, s, salesTaxAccountId, saveRecord,
  type DemoState, type Field, type Row, type Values
} from './model'
import { allocatedShare, lineTotal, roundedShare } from './trading-shared'

type SaleTax = { taxId: string; taxName: string; taxRate: number }

export function saleTaxLabel(values: Values) {
  return `${s(values.taxName)} (${quantity(n(values.taxRate))}%)`
}

export const saleTaxField: Field = {
  key: 'taxId', label: 'Pajak penjualan', type: 'select', placeholder: 'Tanpa pajak',
  options: state => records(state, 'pengaturan-pajak')
    .filter(row => row.values.status === 'Aktif' && isValidTaxRate(row.values.rate))
    .map(row => ({ value: row.id, label: saleTaxLabel({ taxName: row.values.name, taxRate: row.values.rate }) }))
}

export function saleTax(state: DemoState, input: Values, source?: Row): SaleTax {
  if (source) {
    const { taxId, taxName, taxRate } = source.values
    return { taxId: s(taxId), taxName: s(taxName), taxRate: n(taxRate) }
  }
  const taxId = s(input.taxId)
  if (!taxId) return { taxId: '', taxName: '', taxRate: 0 }
  const tariff = findRecord(state, 'pengaturan-pajak', taxId)
  const { name, rate, status } = tariff?.values ?? {}
  if (status !== 'Aktif' || !s(name).trim() || !isValidTaxRate(rate))
    throw new Error('Pilih tarif pajak penjualan yang aktif dan valid.')
  return { taxId, taxName: s(name), taxRate: rate }
}

export function applySaleTax(lines: Values[], tax: SaleTax, useSourceAllocation = false) {
  const taxBase = lineTotal(lines)
  if (!Number.isSafeInteger(taxBase)) throw new Error('Total sebelum pajak terlalu besar.')
  const taxAmount = useSourceAllocation ? lineTotal(lines, 'allocatedTax')
    : roundedShare(taxBase, Math.round(tax.taxRate * 100), 10_000)
  const amount = taxBase + taxAmount
  if (!Number.isSafeInteger(amount)) throw new Error('Total dengan pajak terlalu besar.')
  let baseThrough = 0
  const taxedLines = useSourceAllocation || !tax.taxId ? lines : lines.map<Values>(line => {
    const before = baseThrough
    baseThrough += n(line.lineAmount)
    return { ...line, allocatedTax: allocatedShare(taxAmount, before, baseThrough, taxBase) }
  })
  return { lines: taxedLines, totals: { ...tax, taxBase, taxAmount, amount } }
}

export function ensureSalesTaxAccount(state: DemoState) {
  const existing = findRecord(state, 'daftar-akun', salesTaxAccountId)
  if (existing) {
    if (existing.values.kind !== 'Liabilitas') throw new Error('Akun utang pajak penjualan harus berupa liabilitas.')
    return salesTaxAccountId
  }
  const codes = new Set(records(state, 'daftar-akun').map(row => s(row.values.code).toLowerCase()))
  let code = '2104'
  for (let suffix = 1; codes.has(code); suffix++) code = `2104-${suffix}`
  saveRecord(state, 'daftar-akun', { code, name: 'Utang Pajak Penjualan', kind: 'Liabilitas' }, undefined, salesTaxAccountId)
  return salesTaxAccountId
}
