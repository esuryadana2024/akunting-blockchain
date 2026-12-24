import { findRecord, n, quantity, recordLabel, records, rupiah, s, saveRecord, today,
  type DemoState, type FormData, type Row, type Values } from './model'
import { saleTaxLabel } from './sale-taxes'
import { documentTemplates, isDocumentTemplateId, type DocumentTemplateId } from './document-templates'

export type SaleDocumentKey = 'quotation' | 'sales-invoice'

export function isSaleDocumentKey(key: string): key is SaleDocumentKey {
  return key === 'quotation' || key === 'sales-invoice'
}

export function saleDraftRows(state: DemoState, type: SaleDocumentKey): Row[] {
  return records(state, type + '-draft')
}

export function saveSaleDraft(state: DemoState, type: SaleDocumentKey, data: FormData, sourceOrderId?: string, id?: string): Row {
  return saveRecord(state, type + '-draft', { ...data.values, sourceOrderId: sourceOrderId || '', updatedOn: today() }, data.lines, id)
}

export function finishSaleDraft(state: DemoState, type: SaleDocumentKey, id: string) {
  state.records[type + '-draft'] = saleDraftRows(state, type).filter(row => row.id !== id)
}

function contact(values: Values | undefined, fallback: string) {
  return {
    name: s(values?.name) || fallback,
    address: s(values?.address || values?.city),
    email: s(values?.email).trim(),
    phone: s(values?.phone)
  }
}

const dateFormat = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

function formatDate(value: string) {
  if (!value) return ''
  const date = new Date(value + 'T00:00:00Z')
  return Number.isNaN(date.getTime()) ? value : dateFormat.format(date)
}

export function saleDocument(state: DemoState, type: SaleDocumentKey, row: Row) {
  const { values } = row
  const invoice = type === 'sales-invoice'
  const draft = values.status === 'Draft'
  const seller = records(state, 'profil-usaha')[0]?.values
  const customerId = s(values.customerId)
  const productDiscount = invoice ? n(values.productDiscount) : 0
  const orderDiscount = invoice ? n(values.orderDiscount) : 0
  const invoiceDiscount = invoice ? n(values.invoiceDiscount) : 0
  const documentSettings = records(state, 'pengaturan-dokumen')[0]?.values
  const configuredTemplate = s(documentSettings?.documentTemplate || documentSettings?.[invoice ? 'invoiceTemplate' : 'quotationTemplate'])
  const template: DocumentTemplateId = isDocumentTemplateId(configuredTemplate) ? configuredTemplate : documentTemplates[0].id
  const totals = []
  if (productDiscount || orderDiscount || invoiceDiscount) {
    totals.push({ label: 'Subtotal sebelum diskon', amount: n(values.grossAmount), emphasis: false })
    if (productDiscount) totals.push({ label: 'Diskon produk', amount: productDiscount, emphasis: false })
    if (orderDiscount) totals.push({ label: 'Diskon pesanan', amount: orderDiscount, emphasis: false })
    if (invoiceDiscount) totals.push({ label: 'Diskon invoice', amount: invoiceDiscount, emphasis: false })
  }
  if (values.taxId) {
    totals.push({ label: 'Subtotal sebelum pajak', amount: n(values.taxBase), emphasis: false })
    totals.push({ label: saleTaxLabel(values), amount: n(values.taxAmount), emphasis: false })
  }
  totals.push({ label: invoice ? 'Total invoice' : 'Total penawaran', amount: n(values.amount), emphasis: !invoice || draft })
  if (invoice && !draft) {
    if (n(values.returned)) totals.push({ label: 'Retur', amount: n(values.returned), emphasis: false })
    totals.push({ label: 'Pembayaran', amount: n(values.paid), emphasis: false })
    if (n(values.customerCredit)) totals.push({ label: 'Kredit pelanggan', amount: n(values.customerCredit), emphasis: false })
    totals.push({ label: 'Sisa tagihan', amount: n(values.balance), emphasis: true })
  }
  return {
    type,
    template,
    draft,
    title: invoice ? 'Invoice Penjualan' : 'Penawaran Harga',
    number: s(values.code),
    date: formatDate(s(values.date)),
    dueDate: invoice ? formatDate(s(values.dueDate)) : '',
    order: invoice && values.orderId ? recordLabel(state, 'sales-order', s(values.orderId)) : '',
    seller: contact(seller, 'Usaha'),
    customer: contact(findRecord(state, 'pelanggan', customerId)?.values, 'Pelanggan umum'),
    notes: s(values.notes).trim(),
    hasProductDiscount: productDiscount > 0,
    lines: (row.lines ?? []).map(line => {
      const product = findRecord(state, 'produk', s(line.productId))?.values
      const unit = findRecord(state, 'satuan-barang', s(line.unitId))
      return {
        name: s(product?.name || product?.code) || 'Produk / Jasa',
        quantity: n(line.quantity),
        unit: s(unit?.values.code || unit?.values.name),
        price: n(line.unitPrice),
        productDiscount: invoice ? n(line.productDiscount) : 0,
        amount: n(line.lineAmount) + (invoice ? n(line.allocatedOrderDiscount) + n(line.allocatedInvoiceDiscount) : 0)
      }
    }),
    totals
  }
}

export type SaleDocument = ReturnType<typeof saleDocument>
export type SaleEmailDraft = { recipient: string; subject: string; body: string }

export function saleEmailDraft(sale: SaleDocument): SaleEmailDraft {
  const heading = [
    `Yth. ${sale.customer.name},`, '',
    `Berikut ${sale.draft ? 'draft ' : ''}${sale.title.toLowerCase()} ${sale.number} dari ${sale.seller.name}.`,
    `Tanggal: ${sale.date}`,
    ...(sale.dueDate ? [`Jatuh tempo: ${sale.dueDate}`] : [])
  ]
  const lines = sale.lines.map(line => {
    const units = [quantity(line.quantity), line.unit].filter(Boolean).join(' ')
    const discount = line.productDiscount ? `, diskon ${rupiah(line.productDiscount)}` : ''
    return `- ${line.name} (${units} × ${rupiah(line.price)}${discount}): ${rupiah(line.amount)}`
  })
  const totals = sale.totals.map(total => `${total.label}: ${rupiah(total.amount)}`)
  const signature = ['', 'Terima kasih,', sale.seller.name]
  const body = [...heading, '', ...lines, '', ...totals,
    ...(sale.notes ? ['', `Catatan: ${sale.notes}`] : []), ...signature].join('\n')
  return { recipient: sale.customer.email, subject: `${sale.draft ? '[DRAFT] ' : ''}${sale.title} ${sale.number} · ${sale.seller.name}`, body }
}

export function saleEmailLink(draft: SaleEmailDraft): string {
  const recipient = draft.recipient.trim()
  const subject = draft.subject.replace(/[\x00-\x1f\x7f]+/g, ' ').trim()
  const body = draft.body.replace(/\r\n?|\n/g, '\r\n')
  const [local, domain, extra] = recipient.split('@')
  const dotAtom = /^[a-z0-9!#$%&'*+=/?^_{}|~-]+$/i
  const dnsLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i
  if (recipient.length > 254 || !local || local.length > 64 || !local.split('.').every(atom => dotAtom.test(atom))
    || extra !== undefined || !domain?.includes('.') || !domain.split('.').every(label => dnsLabel.test(label)) || !subject) return ''
  const to = encodeURIComponent(recipient).replace('%40', '@')
  const encode = (text: string) => encodeURIComponent(new TextDecoder().decode(new TextEncoder().encode(text)))
  const address = `mailto:${to}?subject=${encode(subject.slice(0, 160))}`
  if (!body.trim() || body.length > 1800) return address
  const full = `${address}&body=${encode(body)}`
  return full.length <= 1800 ? full : address
}
