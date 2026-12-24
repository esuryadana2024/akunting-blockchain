import { findRecord, n, recordLabel, records, s, type DemoState, type Row } from './model'
import { documentTemplates, isDocumentTemplateId, type DocumentTemplateId } from './document-templates'
import type { SaleDocument } from './sale-documents'

const printableKeys = new Set([
  'sales-order', 'sales-payment', 'sales-return', 'purchase-order', 'good-receive',
  'pembelian-tunai', 'pembelian-kredit', 'pembayaran-pemasok', 'riwayat-pembelian',
  'conversion', 'stock-opname', 'production', 'jurnal-umum', 'jurnal-transaksi',
  'penerimaan-kas', 'pengeluaran-kas', 'transfer-rekening', 'rekonsiliasi-bank',
  'jurnal-penyesuaian', 'tutup-buku', 'saldo-awal', 'daftar-aset', 'penambahan-aset',
  'penyusutan-aset', 'pelepasan-aset'
])

export function isPrintableDocumentKey(key: string): boolean { return printableKeys.has(key) }

function configuredTemplate(state: DemoState): DocumentTemplateId {
  const values = records(state, 'pengaturan-dokumen')[0]?.values
  const value = s(values?.documentTemplate || values?.invoiceTemplate || values?.quotationTemplate)
  return isDocumentTemplateId(value) ? value : documentTemplates[0].id
}

function dateText(value: string): string {
  if (!value) return ''
  const date = new Date(value + 'T00:00:00Z')
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date)
}

function total(values: Row['values'], lines: Row['lines']): number {
  const direct = n(values.amount || values.total || values.totalAmount || values.value)
  return direct || (lines ?? []).reduce((sum, line) => sum + n(line.lineAmount || line.amount || line.total), 0)
}

export function printableDocument(state: DemoState, _key: string, title: string, row: Row): SaleDocument {
  const values = row.values
  const supplier = findRecord(state, 'pemasok', s(values.supplierId))?.values
  const customer = findRecord(state, 'pelanggan', s(values.customerId))?.values
  const counterpart = supplier || customer
  const profile = records(state, 'profil-usaha')[0]?.values
  const amount = total(values, row.lines)
  return {
    type: 'quotation', template: configuredTemplate(state), draft: s(values.status) === 'Draft',
    title, number: s(values.code || values.reference || values.number) || row.id.slice(0, 8),
    date: dateText(s(values.date)), dueDate: dateText(s(values.dueDate)), order: '',
    seller: { name: s(profile?.name) || 'Usaha', address: s(profile?.address), email: s(profile?.email), phone: s(profile?.phone) },
    customer: { name: s(counterpart?.name) || 'Dokumen internal', address: s(counterpart?.address || counterpart?.city), email: s(counterpart?.email), phone: s(counterpart?.phone) },
    notes: s(values.notes || values.description), hasProductDiscount: false,
    lines: (row.lines ?? []).map(line => {
      const product = findRecord(state, 'produk', s(line.productId))?.values
      const item = findRecord(state, 'inventory-item', s(line.itemId))?.values
      const account = line.accountId ? recordLabel(state, 'daftar-akun', s(line.accountId)) : ''
      const price = n(line.unitPrice || line.price || line.amount || line.lineAmount)
      return { name: s(product?.name || item?.name || account || line.description) || 'Baris dokumen', quantity: n(line.quantity) || 1, unit: '', price, productDiscount: 0, amount: n(line.lineAmount || line.amount || line.total || line.unitPrice) }
    }),
    totals: [{ label: 'Total', amount, emphasis: true }]
  }
}
