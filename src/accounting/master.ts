import {
  accountBalance, findRecord, inventoryLedgerAccount, isCashLedgerAccount, isSystemAccount, isValidTaxRate,
  n, postJournal, productAccountFields, productAccounts, recordLabel, recordOptions, records, s, saveRecord, today,
  type Column, type DemoState, type Field, type FormDefinition, type PageDefinition, type Row, type Values
} from './model'
import { conversionRate } from './trading-inventory'
import { documentTemplateLabel, documentTemplates } from './document-templates'

const text = (key: string, label: string, required = true): Field => ({ key, label, required })
const number = (key: string, label: string, min = 0, step = 1): Field =>
  ({ key, label, type: 'number', required: true, min, step })
const lookup = (key: string, label: string, source: string, required = true): Field =>
  ({ key, label, type: 'select', required, options: state => recordOptions(state, source) })
const choices = (key: string, label: string, values: string[]): Field => ({
  key, label, type: 'select', required: true, options: values.map(value => ({ label: value, value }))
})
const basic = [text('code', 'Kode'), text('name', 'Nama')]
const codeName: Column[] = [{ key: 'code', label: 'Kode' }, { key: 'name', label: 'Nama' }]
const contact = [...basic, text('phone', 'Telepon', false), text('email', 'Email', false), text('city', 'Kota', false)]
const contactColumns = [...codeName, { key: 'phone', label: 'Telepon' }, { key: 'city', label: 'Kota' }]

function tidy(values: Values, fields: Field[]): Values {
  const result: Values = {}
  for (const field of fields) {
    const entry = values[field.key]
    const value = typeof entry === 'string' ? entry.trim() : entry
    if (field.required && (value === '' || value === undefined)) throw new Error(`${field.label} wajib diisi.`)
    if (field.type === 'number' && value !== '' && value !== undefined) {
      if (!Number.isFinite(Number(value)) || Number(value) < (field.min ?? -Infinity)) {
        throw new Error(`${field.label} tidak valid.`)
      }
      result[field.key] = Number(value)
    } else if (value !== undefined) {
      result[field.key] = value
    }
  }
  return result
}

function requireUniqueCode(state: DemoState, key: string, code: string, id?: string): void {
  if (code && records(state, key).some(row => row.id !== id && s(row.values.code).toLowerCase() === code.toLowerCase())) {
    throw new Error('Kode sudah dipakai.')
  }
}

function catalog(
  key: string, label: string, description: string, fields: Field[], columns: Column[],
  validate?: (state: DemoState, values: Values, row?: Row) => void
): PageDefinition {
  const form: FormDefinition = {
    fields,
    submit(state, { values }, row) {
      const next = tidy(values, fields)
      requireUniqueCode(state, key, s(next.code), row?.id)
      validate?.(state, next, row)
      saveRecord(state, key, next, undefined, row?.id)
    }
  }
  return { description, columns, create: { ...form, label: `Tambah ${label}` }, edit: form }
}

const profile = catalog('profil-usaha', 'profil', 'Kelola identitas yang ditampilkan pada dokumen dan laporan.', [
  text('name', 'Nama usaha'), text('owner', 'Pemilik'), text('email', 'Email', false), text('phone', 'Telepon', false),
  { ...text('address', 'Alamat'), type: 'textarea' }, { ...text('currency', 'Mata uang'), default: 'IDR', readOnly: true }
], [{ key: 'name', label: 'Nama usaha' }, { key: 'owner', label: 'Pemilik' }, { key: 'address', label: 'Alamat' },
  { key: 'email', label: 'Email' }, { key: 'currency', label: 'Mata uang' }])
delete profile.create

const hasInventoryItem = (values: Values) => !!s(values.itemId).trim()
const accountChoices = (state: DemoState) => records(state, 'daftar-akun').map(account => ({
  value: account.id, label: [s(account.values.code), s(account.values.name)].filter(Boolean).join(' · ')
}))
const productFields: Field[] = [
  ...basic,
  { key: 'description', label: 'Deskripsi produk', type: 'textarea', required: false },
  { key: 'imageUrl', label: 'Gambar produk', type: 'file', required: false, accept: 'image/jpeg,image/png,image/webp,image/gif' },
  { ...lookup('itemId', 'Item persediaan', 'inventory-item', false), placeholder: 'Tanpa item (jasa / non-stok)' },
  { ...number('price', 'Harga jual (Rp)'), format: 'money' },
  ...productAccountFields.map(field => ({
    ...lookup(field.key, field.label, 'daftar-akun'),
    visible: field.key === 'cogsAccountId' ? hasInventoryItem : undefined,
    default: field.defaultId,
    options: (state: DemoState) => accountChoices(state).filter(option =>
      findRecord(state, 'daftar-akun', option.value)?.values.kind === field.kind)
  }))
]
const compositionFields = [
  lookup('itemId', 'Bahan inventory', 'inventory-item'),
  number('quantity', 'Kuantitas per produk', 0.000001, 0.000001),
  lookup('unitId', 'Satuan kebutuhan', 'satuan-barang')
]
compositionFields[0].onChange = (state, value, _values, line) => {
  if (line) line.unitId = s(findRecord(state, 'inventory-item', s(value))?.values.unitId)
}
const productForm: FormDefinition = {
  fields: productFields,
  initial: (state, row) => productAccounts(row && findRecord(state, 'produk', row.id)?.values),
  lines: {
    label: 'Komposisi bahan per unit produk', fields: compositionFields,
    initial: (_state, _values, row) => row?.lines ?? [], visible: hasInventoryItem
  },
  submit(state, form, row) {
    const hasItem = hasInventoryItem(form.values)
    const previous = row && findRecord(state, 'produk', row.id)
    const values = tidy({ ...productAccounts(row?.values), ...form.values },
      productFields.filter(field => field.visible?.(form.values) !== false))
    if (!hasItem && previous?.values.cogsAccountId) values.cogsAccountId = previous.values.cogsAccountId
    requireUniqueCode(state, 'produk', s(values.code), row?.id)
    if (hasItem && !findRecord(state, 'inventory-item', s(values.itemId))) throw new Error('Pilih item persediaan yang valid.')
    if (!hasItem && form.lines.length) throw new Error('Komposisi bahan memerlukan item persediaan.')
    for (const field of productAccountFields) {
      if (!hasItem && field.key === 'cogsAccountId') continue
      if (findRecord(state, 'daftar-akun', s(values[field.key]))?.values.kind !== field.kind) {
        throw new Error(`${field.label} harus dari kelompok ${field.kind}.`)
      }
    }
    const lines = form.lines.map(line => tidy(line, compositionFields))
    const ingredients = new Set<string>()
    for (const line of lines) {
      const itemId = s(line.itemId)
      if (itemId === values.itemId) throw new Error('Bahan tidak boleh sama dengan barang jadi.')
      const material = findRecord(state, 'inventory-item', itemId)
      if (!material || !findRecord(state, 'satuan-barang', s(line.unitId))) {
        throw new Error('Item dan satuan komposisi harus valid.')
      }
      if (!conversionRate(state, itemId, s(line.unitId), s(material.values.unitId))) {
        throw new Error('Konversi dari satuan komposisi ke satuan dasar bahan belum tersedia.')
      }
      if (ingredients.has(itemId)) throw new Error('Satu bahan tidak boleh dipakai lebih dari satu kali.')
      ingredients.add(itemId)
    }
    saveRecord(state, 'produk', values, lines, row?.id)
  }
}

function usesProductAccount(values: Values, accountId: string): boolean {
  return productAccountFields.some(field => values[field.key] === accountId)
}

export const masterPages: Record<string, PageDefinition> = {
  'profil-usaha': profile,
  'daftar-akun': catalog('daftar-akun', 'akun', 'Daftar akun yang dipakai untuk pembukuan debit dan kredit.', [
    ...basic, choices('kind', 'Kelompok akun', ['Aset', 'Liabilitas', 'Ekuitas', 'Pendapatan', 'Beban'])
  ], [...codeName, { key: 'kind', label: 'Kelompok' }], (state, values, row) => {
    if (row && row.values.kind !== values.kind
      && (isSystemAccount(row.id) || state.journal.some(entry => entry.lines.some(line => line.accountId === row.id))
        || records(state, 'rekening').some(account => account.values.accountId === row.id)
        || records(state, 'inventory-item').some(item => item.values.inventoryAccountId === row.id)
        || records(state, 'produk').some(product => usesProductAccount(product.values, row.id))
        || records(state, 'sales-invoice').some(invoice => invoice.lines?.some(line => usesProductAccount(line, row.id))))) {
      throw new Error('Kelompok akun yang sudah dipakai tidak dapat diubah.')
    }
  }),
  pelanggan: catalog('pelanggan', 'pelanggan', 'Kelola kontak untuk penawaran, pesanan, dan tagihan penjualan.', contact, contactColumns),
  pemasok: catalog('pemasok', 'pemasok', 'Kelola kontak pemasok untuk pesanan, pembelian, dan utang.', contact, contactColumns),
  rekening: catalog('rekening', 'rekening', 'Hubungkan setiap rekening kas atau bank ke akun buku besar yang berbeda.', [
    ...basic, choices('type', 'Jenis', ['Kas', 'Bank']),
    {
      ...lookup('accountId', 'Akun buku besar', 'daftar-akun'),
      options: state => recordOptions(state, 'daftar-akun').filter(option => isCashLedgerAccount(state, option.value))
    }
  ], [...codeName, { key: 'type', label: 'Jenis' }, { key: 'accountId', label: 'Akun', lookup: 'daftar-akun' },
    { key: 'balance', label: 'Saldo', format: 'money' }], (state, values, row) => {
    if (!isCashLedgerAccount(state, s(values.accountId))) throw new Error('Pilih akun yang dapat digunakan sebagai kas atau bank.')
    if (records(state, 'rekening').some(account => account.id !== row?.id && account.values.accountId === values.accountId)) {
      throw new Error('Akun buku besar ini sudah terhubung ke rekening lain.')
    }
    if (row && row.values.accountId !== values.accountId) throw new Error('Akun terhubung pada rekening yang sudah dibuat tidak dapat diubah.')
  }),
  'metode-pembayaran': catalog('metode-pembayaran', 'metode pembayaran', 'Tentukan nama metode pembayaran dan rekening kas atau bank yang menerima dananya.', [
    ...basic, lookup('accountId', 'Rekening kas atau bank', 'rekening')
  ], [...codeName, { key: 'accountId', label: 'Rekening kas atau bank', lookup: 'rekening' }], (state, values, row) => {
    if (!findRecord(state, 'rekening', s(values.accountId))) throw new Error('Pilih rekening kas atau bank yang valid.')
    if (row && records(state, 'sales-payment').some(payment => payment.values.paymentMethodId === row.id)) {
      throw new Error('Metode pembayaran yang sudah digunakan tidak dapat diubah.')
    }
  }),
  produk: {
    description: 'Atur harga jual, akun pembukuan, dan kebutuhan bahan untuk satu unit produk.',
    note: 'Kosongkan Item persediaan untuk jasa atau produk non-stok. Produk dengan stok mengikuti akun dari menu Inventory Item.',
    columns: [{ key: 'imageUrl', label: 'Gambar', format: 'image' }, ...codeName, { key: 'description', label: 'Deskripsi' },
      { key: 'stockType', label: 'Jenis' }, { key: 'itemId', label: 'Item persediaan', lookup: 'inventory-item' },
      { key: 'price', label: 'Harga jual', format: 'money' },
      ...productAccountFields.map(field => ({ key: field.key, label: field.label, lookup: 'daftar-akun' })),
      { key: 'inventoryAccountId', label: 'Akun persediaan', lookup: 'daftar-akun' },
      { key: 'parts', label: 'Jumlah bahan' }],
    rows: state => records(state, 'produk').map(row => {
      const itemId = s(row.values.itemId)
      const accounts = productAccounts(row.values)
      return { ...row, values: {
        ...row.values, ...accounts,
        stockType: itemId ? 'Dengan stok' : 'Non-stok',
        cogsAccountId: itemId ? accounts.cogsAccountId : '',
        inventoryAccountId: itemId ? inventoryLedgerAccount(state, itemId) : '',
        parts: row.lines?.length ?? 0
      } }
    }),
    create: { ...productForm, label: 'Tambah produk' }, edit: productForm
  },
  'kategori-inventory': catalog('kategori-inventory', 'kategori', 'Kelompokkan bahan baku dan barang jadi.', basic, codeName),
  'satuan-barang': catalog('satuan-barang', 'satuan', 'Kelola satuan dasar item dan satuan alternatif untuk konversi.', basic, codeName),
  gudang: catalog('gudang', 'gudang', 'Tentukan lokasi penyimpanan untuk transaksi dan saldo stok.',
    [...basic, text('location', 'Lokasi')], [...codeName, { key: 'location', label: 'Lokasi' }])
}

masterPages.rekening.rows = state => records(state, 'rekening').map(row => ({
  ...row, values: { ...row.values, balance: accountBalance(state, s(row.values.accountId)) }
}))

masterPages['metode-pembayaran'].columns = [
  ...masterPages['metode-pembayaran'].columns,
  { key: 'ledgerAccount', label: 'Akun buku besar' }
]
masterPages['metode-pembayaran'].rows = state => records(state, 'metode-pembayaran').map(row => {
  const rekening = findRecord(state, 'rekening', s(row.values.accountId))
  return {
    ...row,
    values: {
      ...row.values,
      ledgerAccount: recordLabel(state, 'daftar-akun', s(rekening?.values.accountId))
    }
  }
})

const periodFields = [text('name', 'Nama periode'), { ...text('startDate', 'Mulai'), type: 'date' as const },
  { ...text('endDate', 'Sampai'), type: 'date' as const }]
const periodForm: FormDefinition = {
  fields: periodFields,
  submit(state, form, row) {
    const values = tidy(form.values, periodFields)
    const start = s(values.startDate)
    const end = s(values.endDate)
    if (start > end) throw new Error('Tanggal selesai harus sama atau setelah tanggal mulai.')
    if (records(state, 'periode-akuntansi').some(period => period.id !== row?.id
      && start <= s(period.values.endDate) && end >= s(period.values.startDate))) {
      throw new Error('Tanggal periode tumpang tindih dengan periode lain.')
    }
    if (row && (row.values.status === 'Ditutup' || start !== row.values.startDate || end !== row.values.endDate)) {
      throw new Error('Tanggal periode yang telah dibuat tidak dapat diubah.')
    }
    saveRecord(state, 'periode-akuntansi', { ...values, status: 'Terbuka' }, undefined, row?.id)
  }
}

const periodPage: PageDefinition = {
  description: 'Tentukan periode pembukuan yang tersedia untuk transaksi.',
  columns: [{ key: 'name', label: 'Periode' }, { key: 'startDate', label: 'Mulai', format: 'date' },
    { key: 'endDate', label: 'Sampai', format: 'date' }, { key: 'status', label: 'Status', format: 'status' }],
  create: { ...periodForm, label: 'Tambah periode' },
  actions: [{
    label: 'Ubah nama', available: (_state, row) => row.values.status === 'Terbuka',
    form: { fields: [periodFields[0]], initial: (_state, row) => ({ name: s(row?.values.name) }), submit(state, form, row) {
      if (!row) throw new Error('Periode tidak ditemukan.')
      periodForm.submit(state, { ...form, values: { ...row.values, ...form.values } }, row)
    } }
  }]
}

const tax = catalog('pengaturan-pajak', 'tarif', 'Kelola tarif pajak yang dapat dipilih pada dokumen penjualan.', [
  ...basic, number('rate', 'Tarif (%)', 0, 0.01), choices('status', 'Status', ['Aktif', 'Nonaktif'])
], [...codeName, { key: 'rate', label: 'Tarif (%)' }, { key: 'status', label: 'Status', format: 'status' }],
(_state, values) => {
  if (!isValidTaxRate(values.rate)) throw new Error('Tarif pajak harus antara 0% dan 100%, maksimal dua angka desimal.')
})

const documentTemplateOptions = documentTemplates.map(template => ({ value: template.id, label: template.label }))
const defaultCustomerOptions = (state: DemoState) => [
  { value: '', label: 'Tanpa pelanggan (umum)' },
  ...recordOptions(state, 'pelanggan')
]
const documentTemplateFields: Field[] = [
  { key: 'documentTemplate', label: 'Template dokumen', type: 'select', required: true, options: documentTemplateOptions },
  { key: 'defaultCustomerId', label: 'Pelanggan default penjualan', type: 'select', required: false, options: defaultCustomerOptions }
]
const documentTemplatePage: PageDefinition = {
  description: 'Pilih tampilan landscape yang digunakan saat mencetak seluruh dokumen.',
  columns: [{ key: 'documentTemplateLabel', label: 'Template aktif' }, { key: 'defaultCustomerLabel', label: 'Pelanggan default' }],
  rows: state => records(state, 'pengaturan-dokumen').map(row => ({
    ...row,
    values: {
      ...row.values,
      documentTemplateLabel: documentTemplateLabel(s(row.values.documentTemplate || row.values.invoiceTemplate || row.values.quotationTemplate)),
      defaultCustomerLabel: s(row.values.defaultCustomerId) ? recordOptions(state, 'pelanggan').find(option => option.value === row.values.defaultCustomerId)?.label ?? 'Pelanggan tidak ditemukan' : 'Tanpa pelanggan (umum)'
    }
  })),
  create: {
    label: 'Simpan Template',
    fields: documentTemplateFields,
    initial: () => ({ documentTemplate: 'classic', defaultCustomerId: '' }),
    submit(state, form) {
      const customerId = s(form.values.defaultCustomerId)
      if (customerId && !findRecord(state, 'pelanggan', customerId)) throw new Error('Pelanggan default tidak ditemukan.')
      saveRecord(state, 'pengaturan-dokumen', form.values, undefined, 'default')
    }
  },
  edit: {
    label: 'Ubah Template',
    fields: documentTemplateFields,
    initial: (state) => {
      const values = records(state, 'pengaturan-dokumen')[0]?.values
      return {
        documentTemplate: s(values?.documentTemplate || values?.invoiceTemplate || values?.quotationTemplate) || 'classic',
        defaultCustomerId: s(values?.defaultCustomerId)
      }
    },
    submit(state, form) {
      const customerId = s(form.values.defaultCustomerId)
      if (customerId && !findRecord(state, 'pelanggan', customerId)) throw new Error('Pelanggan default tidak ditemukan.')
      saveRecord(state, 'pengaturan-dokumen', form.values, undefined, 'default')
    }
  }
}

export const settingsPages: Record<string, PageDefinition> = {
  'periode-akuntansi': periodPage,
  'saldo-awal': {
    description: 'Catat saldo pembuka setiap akun dengan total debit dan kredit yang sama.',
    columns: [{ key: 'date', label: 'Tanggal', format: 'date' }, { key: 'description', label: 'Keterangan' },
      { key: 'amount', label: 'Total debit', format: 'money' }],
    rows: state => state.journal.filter(entry => entry.source === 'saldo-awal').map(entry => ({
      id: entry.id,
      values: { date: entry.date, description: entry.description, amount: entry.lines.reduce((sum, line) => sum + line.debit, 0) },
      lines: entry.lines
    })),
    create: {
      label: 'Catat saldo awal',
      fields: [{ key: 'date', label: 'Tanggal', type: 'date', default: today(), required: true }, text('description', 'Keterangan')],
      lines: { label: 'Baris saldo awal', fields: [lookup('accountId', 'Akun', 'daftar-akun'),
        number('debit', 'Debit (Rp)'), number('credit', 'Kredit (Rp)')], initial: () => [{ debit: 0, credit: 0 }, { debit: 0, credit: 0 }] },
      submit(state, form) {
        postJournal(state, { date: s(form.values.date), description: s(form.values.description).trim(),
          source: 'saldo-awal', lines: form.lines.map(line => ({ accountId: s(line.accountId), debit: n(line.debit), credit: n(line.credit) })) })
      }
    }
  },
  'pengaturan-pajak': tax,
  'template-dokumen': documentTemplatePage,
  pengguna: catalog('pengguna', 'pengguna', 'Atur nama dan peran pengguna di data demo.', [
    text('name', 'Nama'), text('email', 'Email'), choices('role', 'Peran', ['Pemilik', 'Staf Akuntansi', 'Staf Gudang', 'Pembaca']),
    choices('status', 'Status', ['Aktif', 'Nonaktif'])
  ], [{ key: 'name', label: 'Nama' }, { key: 'email', label: 'Email' },
    { key: 'role', label: 'Peran' }, { key: 'status', label: 'Status', format: 'status' }], (state, values, row) => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s(values.email))) throw new Error('Alamat email tidak valid.')
    if (records(state, 'pengguna').some(user => user.id !== row?.id
      && s(user.values.email).toLowerCase() === s(values.email).toLowerCase())) throw new Error('Email sudah dipakai.')
  }),
  'riwayat-aktivitas': {
    description: 'Lihat perubahan data demo yang tersimpan di browser.',
    columns: [{ key: 'date', label: 'Tanggal', format: 'date' }, { key: 'description', label: 'Aktivitas' }],
    rows: state => state.activity.map(entry => ({ id: entry.id, values: { date: entry.date, description: entry.description } })).reverse(),
    filters: [{ key: 'dateFrom', label: 'Dari', type: 'date' }, { key: 'dateTo', label: 'Sampai', type: 'date' }]
  }
}
