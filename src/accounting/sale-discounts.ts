import { n, roundQuantity, type Field, type Values } from './model'
import { allocatedShare, roundedShare } from './trading-shared'

export function discountFields(label: string): Field[] {
  return [
    {
      key: 'discountType', label: `Jenis ${label.toLowerCase()}`, type: 'select', default: 'percent',
      options: [{ value: 'percent', label: 'Persen (%)' }, { value: 'fixed', label: 'Rupiah (Rp)' }]
    },
    { key: 'discountValue', label, type: 'number', min: 0, step: 0.01 }
  ]
}

function discountAmount(gross: number, input: Values, label: string) {
  const value = input.discountValue === '' || input.discountValue === undefined ? 0 : Number(input.discountValue)
  const type = input.discountType || 'percent'
  if (!Number.isFinite(value) || value < 0) throw new Error(`${label} harus bernilai nol atau lebih.`)
  if (type === 'fixed') {
    if (!Number.isSafeInteger(value)) throw new Error(`${label} harus diisi dalam rupiah utuh.`)
    if (value > gross) throw new Error(`${label} melebihi jumlah yang dapat dipotong.`)
    return value
  }
  if (type !== 'percent') throw new Error(`Pilih jenis ${label.toLowerCase()} yang valid.`)
  const basisPoints = Math.round(value * 100)
  if (value > 100 || basisPoints / 100 !== value)
    throw new Error(`${label} harus antara 0% dan 100%, maksimal dua angka desimal.`)
  return roundedShare(gross, basisPoints, 10000)
}

export function apportionOrderLine(line: Values, source: Values): Values {
  const productDiscount = n(source.productDiscount)
  const orderDiscount = n(source.allocatedOrderDiscount)
  if (!productDiscount && !orderDiscount) return line

  const gross = n(source.grossAmount)
  const quantity = Math.round(n(source.quantity) * 1_000_000)
  const used = Math.round(n(source.usedQuantity) * 1_000_000)
  const billedThrough = roundQuantity(n(source.usedQuantity) + n(line.quantity))
  const through = n(line.quantity) === n(source.remaining)
    ? quantity
    : Math.min(quantity, Math.round(billedThrough * 1_000_000))
  function shares(quantityThrough: number) {
    const grossThrough = roundedShare(gross, quantityThrough, quantity)
    const product = roundedShare(productDiscount, grossThrough, gross)
    const afterProduct = grossThrough - product
    const order = roundedShare(orderDiscount, afterProduct, gross - productDiscount)
    return { product, order, net: afterProduct - order }
  }
  // Apportion each discount from its own base so every partial invoice stays nonnegative.
  const before = shares(used)
  const after = shares(through)
  return {
    ...line, lineAmount: after.net - before.net,
    ...(source.allocatedTax === undefined ? {} : {
      allocatedTax: allocatedShare(n(source.allocatedTax), before.net, after.net, n(source.lineAmount))
    }),
    productDiscount: after.product - before.product,
    allocatedOrderDiscount: after.order - before.order
  }
}

export function applySaleDiscounts(lines: Values[], inputs: Values[], header: Values, document: 'order' | 'invoice') {
  const label = document === 'order' ? 'pesanan' : 'invoice'
  let grossAmount = 0
  let productDiscount = 0
  let inheritedOrderDiscount = 0
  const discounted = lines.map((line, index): Values & { lineAmount: number } => {
    const base = line.lineAmount
    if (typeof base !== 'number' || !Number.isSafeInteger(base) || base < 0)
      throw new Error(`Jumlah pada baris ${index + 1} tidak valid.`)
    const inheritedProduct = n(line.productDiscount)
    const inheritedOrder = n(line.allocatedOrderDiscount)
    const gross = base + inheritedProduct + inheritedOrder
    grossAmount += gross
    if (!Number.isSafeInteger(grossAmount)) throw new Error(`Total ${label} terlalu besar.`)
    const discount = discountAmount(base, inputs[index] ?? {}, `Diskon produk pada baris ${index + 1}`)
    productDiscount += inheritedProduct + discount
    inheritedOrderDiscount += inheritedOrder
    return { ...line, grossAmount: gross, productDiscount: inheritedProduct + discount, lineAmount: base - discount }
  })
  const subtotal = grossAmount - productDiscount - inheritedOrderDiscount
  const documentDiscount = discountAmount(subtotal, header, `Diskon ${label}`)
  let subtotalThrough = 0
  let allocatedThrough = 0
  const allocationKey = document === 'order' ? 'allocatedOrderDiscount' : 'allocatedInvoiceDiscount'
  const netLines = discounted.map<Values>(line => {
    subtotalThrough += line.lineAmount
    // Differences between rounded cumulative shares preserve the exact discount.
    const shareThrough = roundedShare(documentDiscount, subtotalThrough, subtotal)
    const allocated = shareThrough - allocatedThrough
    allocatedThrough = shareThrough
    return { ...line, [allocationKey]: allocated, lineAmount: line.lineAmount - allocated }
  })
  const totals = {
    grossAmount, productDiscount, amount: subtotal - documentDiscount,
    ...(document === 'order' ? { orderDiscount: documentDiscount } : { orderDiscount: inheritedOrderDiscount, invoiceDiscount: documentDiscount })
  }
  return { lines: netLines, totals }
}
