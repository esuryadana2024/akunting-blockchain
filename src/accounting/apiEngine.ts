import { dashboard } from './apiDashboard'
import { AccountingError, fieldsFor, invalid, prepareForm, readFilters } from './apiForms'
import { findRecord, isDate, n, newId, quantity, recordLabel, records, rupiah, s, today, validateSnapshot,
  type Cell, type Column, type DemoState, type FormDefinition, type PageDefinition, type Row, type Values } from './model'
import { groups } from './navigation'
import { modulePages } from './pages'
import { cellText, encodeCsv, inPeriod, reportCell } from './reporting'
import { finishSaleDraft, isSaleDocumentKey, saleDocument, saleDraftRows, saleEmailDraft, saveSaleDraft, type SaleDocumentKey } from './sale-documents'
import { conversionRate } from './trading-inventory'
import { invoiceFromOrderForm, previewSaleDraft } from './trading-sales'

export interface AccountingRequest {
  operation: string
  state: DemoState
  access: { admin: boolean; permissions: Record<string, string> }
  page?: string
  id?: string
  action?: string
  filters?: unknown
  search?: string
  status?: string
  pageNumber?: number | string
  perPage?: number | string
  formOperation?: string
  values?: unknown
  lines?: unknown
  sourceOrderId?: string | null
  email?: boolean
  draft?: boolean
}

type Reply = { status: number; body: Record<string, unknown>; csv?: string; state?: DemoState }
type Permission = 'view' | 'edit'
type FormMode = 'create' | 'edit' | 'action'
type FormContext = { definition: FormDefinition; mode: FormMode; label: string; row?: Row; targetPage: string }

const navigationItems = groups.flatMap(group => group.items)
const pageTitles = new Map(navigationItems.map(item => [item.key, item.label]))
const adminOnly = new Set(['pengguna', 'cadangkan-data', 'cetak-ekspor'])
const externalWrites = new Set([
  'profil-usaha', 'daftar-akun', 'pelanggan', 'pemasok', 'rekening', 'produk', 'kategori-inventory',
  'satuan-barang', 'gudang', 'inventory-item', 'pengguna'
])
const snapshotOptions = { allowEmptyBank: true }
const dateFormat = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const apiDescriptions: Record<string, string> = {
  'catatan-laporan': 'Lihat identitas usaha dan dasar pencatatan laporan keuangan.',
  'riwayat-aktivitas': 'Lihat perubahan data akuntansi yang tersimpan di server.'
}
const noteDescriptions: Record<string, string> = {
  dasar: 'Jurnal debit dan kredit dari transaksi yang dibukukan.',
  aset: 'Penyusutan garis lurus menurut umur manfaat aset.',
  lingkup: 'Data akuntansi yang tersimpan di server.'
}

function notFound(message = 'Halaman atau tindakan tidak ditemukan.'): never {
  throw new AccountingError(404, message)
}

function forbidden(): never {
  throw new AccountingError(403, 'Akun Anda tidak memiliki izin untuk tindakan ini.')
}

function permission(access: AccountingRequest['access'], page: string): Permission | undefined {
  if (access.admin === true) return 'edit'
  if (adminOnly.has(page)) return undefined
  const value = access.permissions?.[page]
  return value === 'view' || value === 'edit' ? value : undefined
}

function allow(access: AccountingRequest['access'], page: string, mode: Permission = 'view') {
  const grant = permission(access, page)
  if (!grant || (mode === 'edit' && grant !== 'edit')) forbidden()
}

function canUseForm(access: AccountingRequest['access'], page: string, definition?: FormDefinition) {
  return !!definition && permission(access, page) === 'edit'
    && (!definition.permissionPage || permission(access, definition.permissionPage) === 'edit')
}

function pageDefinition(key: string) {
  if (!pageTitles.has(key) || !Object.prototype.hasOwnProperty.call(modulePages, key)) notFound()
  return modulePages[key]
}

function allRows(state: DemoState, page: string, definition: PageDefinition, filters: Values = {}) {
  const rows = definition.selectRows?.(state, filters) ?? definition.rows?.(state) ?? records(state, page)
  return page === 'catatan-laporan' ? rows.map(row => Object.hasOwn(noteDescriptions, row.id)
    ? { ...row, values: { ...row.values, description: noteDescriptions[row.id] } }
    : row) : rows
}

function rowFor(state: DemoState, page: string, definition: PageDefinition, id: string | undefined) {
  if (!id) notFound('Data tidak ditemukan.')
  return allRows(state, page, definition).find(row => row.id === id) ?? notFound('Data tidak ditemukan.')
}

function editableRow(state: DemoState, page: string, definition: PageDefinition, id: string | undefined) {
  return (id && findRecord(state, page === 'master-aset' ? 'daftar-aset' : page, id)) || rowFor(state, page, definition, id)
}

function actionKey(label: string) {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function actionsFor(state: DemoState, page: string, definition: PageDefinition, row: Row, access: AccountingRequest['access']) {
  return (definition.actions ?? []).filter(action => canUseForm(access, page, action.form)
    && action.available?.(state, row) !== false).map(action => ({ key: actionKey(action.label), label: action.label }))
}

function cellDisplay(state: DemoState, column: Column, value: Cell | undefined) {
  if (value === undefined || value === '') return ''
  if (column.format === 'money') return rupiah(n(value))
  if (column.format === 'quantity') return quantity(n(value))
  if (column.format === 'date' && isDate(value)) return dateFormat.format(new Date(value + 'T00:00:00Z'))
  return cellText(state, column, value)
}

const lineSources: Record<string, string> = { accountId: 'daftar-akun', itemId: 'inventory-item', productId: 'produk', unitId: 'satuan-barang' }

function displayRow(state: DemoState, page: string, definition: PageDefinition, row: Row, access: AccountingRequest['access']) {
  const display = Object.fromEntries(definition.columns.map(column => [column.key, cellDisplay(state, column, row.values[column.key])]))
  const lineDisplay = row.lines?.map(line => Object.fromEntries(Object.entries(line).flatMap(([key, value]) =>
    Object.prototype.hasOwnProperty.call(lineSources, key) ? [[key, recordLabel(state, lineSources[key], s(value))]] : [])))
  return { ...row, display, lineDisplay, actions: actionsFor(state, page, definition, row, access) }
}

function listRows(request: AccountingRequest, page: string, definition: PageDefinition) {
  const { state, search, status } = request
  const filters = readFilters(state, definition.filters ?? [], request.filters)
  if ((search !== undefined && typeof search !== 'string') || (status !== undefined && typeof status !== 'string')) {
    invalid('Isian pencarian atau status tidak valid.')
  }
  const term = search?.trim().toLocaleLowerCase('id-ID')
  const rows = allRows(state, page, definition, filters)
  return { rows: rows.filter(row => {
    if (status && row.values.status !== status) return false
    if (!definition.selectRows && (!inPeriod(s(row.values.date), filters) || Object.entries(filters).some(([key, value]) =>
      value !== '' && key !== 'dateFrom' && key !== 'dateTo' && s(row.values[key]) !== s(value)))) return false
    return !term || definition.columns.some(column => {
      const value = row.values[column.key]
      return cellDisplay(state, column, value).toLocaleLowerCase('id-ID').includes(term) || s(value).toLocaleLowerCase('id-ID').includes(term)
    })
  }), filters, statuses: [...new Set(rows.map(row => s(row.values.status)).filter(Boolean))] }
}

function positiveInteger(value: unknown, fallback: number) {
  if (value === undefined || value === '') return fallback
  const number = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value
  if (typeof number !== 'number' || !Number.isSafeInteger(number) || number < 1) invalid('Parameter halaman tidak valid.')
  return number
}

function ok(data: unknown, status = 200, state?: DemoState): Reply {
  return { status, body: { data }, ...(state && { state }) }
}

function getForm(request: AccountingRequest, page: string, definition: PageDefinition, mode: FormMode): FormContext {
  allow(request.access, page, 'edit')
  if (mode === 'action') {
    const selected = definition.actions?.find(action => actionKey(action.label) === request.action)
    if (!selected) notFound()
    if (!canUseForm(request.access, page, selected.form)) forbidden()
    const row = editableRow(request.state, page, definition, request.id)
    if (selected.available?.(request.state, row) === false) {
      throw new AccountingError(409, 'Tindakan ini sudah tidak tersedia untuk data yang dipilih.')
    }
    return { definition: selected.form, mode, label: selected.label, row, targetPage: selected.form.permissionPage ?? page }
  }
  const form = definition[mode] ?? notFound()
  if (!canUseForm(request.access, page, form)) forbidden()
  const row = mode === 'edit' ? editableRow(request.state, page, definition, request.id) : undefined
  return { definition: form, mode, label: form.label ?? (mode === 'edit' ? 'Ubah data' : 'Tambah data'), row, targetPage: page }
}

function formResponse(request: AccountingRequest, context: FormContext, saved?: Row) {
  const { definition, mode, row, label, targetPage } = context
  const prepared = prepareForm(request.state, definition, mode, row, request.values, request.lines, false, saved)
  const preview = definition.preview?.(request.state, prepared.form, row)
  const displayedPreview = preview && {
    ...preview,
    rows: preview.rows.map(row => ({ ...row, display: Object.fromEntries(preview.columns.map(column =>
      [column.key, cellDisplay(request.state, column, row.values[column.key])])) }))
  }
  return { ...prepared.metadata, mode, label, targetPage, preview: displayedPreview, saleDraft: definition.saleDraft, warning: prepared.warning }
}

function commit(state: DemoState, label: string, title: string) {
  state.activity.push({ id: newId(), date: today(), description: `${label} · ${title}` })
  return validateSnapshot(state, snapshotOptions)
}

function changedRows(previous: DemoState, state: DemoState, page: string) {
  const before = new Map(records(previous, page).map(row => [row.id, JSON.stringify(row)]))
  return records(state, page).filter(row => before.get(row.id) !== JSON.stringify(row))
}

function checkProductConversions(state: DemoState) {
  for (const product of records(state, 'produk')) {
    for (const line of product.lines ?? []) {
      const item = findRecord(state, 'inventory-item', s(line.itemId))
      if (!item || !conversionRate(state, item.id, s(line.unitId), s(item.values.unitId))) {
        invalid('Konversi yang digunakan dalam komposisi produk tidak dapat diputus.')
      }
    }
  }
}

function submit(request: AccountingRequest, page: string, context: FormContext, saved?: Row) {
  const { definition, mode, row, label, targetPage } = context
  const prepared = prepareForm(request.state, definition, mode, row,
    saved ? undefined : request.values, saved ? undefined : request.lines, true, saved)
  if (saved && prepared.warning) throw new AccountingError(409, prepared.warning)
  const state = structuredClone(request.state)
  definition.submit(state, prepared.form, row)
  if (targetPage === 'conversion') checkProductConversions(state)
  if (saved && definition.saleDraft) finishSaleDraft(state, definition.saleDraft, saved.id)
  const persisted = commit(state, label, pageTitles.get(page) ?? page)
  const changes = Object.keys(persisted.records).filter(recordPage => permission(request.access, recordPage))
    .flatMap(recordPage => changedRows(request.state, persisted, recordPage).map(row => ({ page: recordPage, row })))
  const targetDefinition = pageDefinition(targetPage)
  const before = new Map(allRows(request.state, targetPage, targetDefinition).map(row => [row.id, JSON.stringify(row)]))
  const after = allRows(persisted, targetPage, targetDefinition)
  const selected = (row && targetPage === page && after.find(item => item.id === row.id))
    || after.find(item => before.get(item.id) !== JSON.stringify(item))
  const data = selected ? displayRow(persisted, targetPage, targetDefinition, selected, request.access) : { success: true }
  return { ...ok(data, mode === 'create' || saved ? 201 : 200, persisted), body: { data, changes } }
}

function orderContext(request: AccountingRequest, sourceOrderId: string): FormContext {
  allow(request.access, 'sales-invoice', 'edit')
  allow(request.access, 'sales-order', 'edit')
  const row = findRecord(request.state, 'sales-order', sourceOrderId) ?? notFound('Sales Order untuk draft ini tidak ditemukan.')
  return { definition: invoiceFromOrderForm, mode: 'action', row, label: 'Buat invoice', targetPage: 'sales-invoice' }
}

function draftContext(request: AccountingRequest, page: SaleDocumentKey, definition: PageDefinition, sourceOrderId?: string) {
  if (sourceOrderId && page !== 'sales-invoice') invalid('Sales Order hanya dapat digunakan untuk invoice.')
  return sourceOrderId ? orderContext(request, sourceOrderId) : getForm(request, page, definition, 'create')
}

function getDraft(request: AccountingRequest, page: SaleDocumentKey) {
  allow(request.access, page, 'edit')
  const saved = saleDraftRows(request.state, page).find(row => row.id === request.id) ?? notFound('Draft tidak ditemukan.')
  if (saved.values.sourceOrderId) allow(request.access, 'sales-order', 'edit')
  return saved
}

function sourceOrder(request: AccountingRequest, saved?: Row) {
  const previous = s(saved?.values.sourceOrderId)
  const source = request.sourceOrderId ?? undefined
  if (source !== undefined && typeof source !== 'string') invalid('Sales Order tidak valid.')
  if (saved && source !== undefined && source !== previous) invalid('Sales Order untuk draft ini tidak dapat diubah.')
  return previous || source || ''
}

function saleOperation(request: AccountingRequest, page: string, definition: PageDefinition): Reply {
  if (!isSaleDocumentKey(page)) notFound()
  const { state, access, operation } = request
  if (operation === 'document') {
    if (request.email) allow(access, page, 'edit')
    let row: Row
    if (request.id && !request.draft) row = rowFor(state, page, definition, request.id)
    else {
      const saved = request.id ? getDraft(request, page) : undefined
      const context = draftContext(request, page, definition, sourceOrder(request, saved))
      const { form } = prepareForm(state, context.definition, context.mode, context.row, request.values, request.lines, false, saved)
      row = previewSaleDraft(state, page, form, context.row)
    }
    const data = saleDocument(state, page, row)
    return { status: 200, body: { data, ...(request.email ? { email: saleEmailDraft(data) } : {}) } }
  }
  allow(access, page, 'edit')
  if (operation === 'draft-list') return ok(saleDraftRows(state, page).filter(row =>
    !row.values.sourceOrderId || permission(access, 'sales-order') === 'edit'))
  const saved = request.id ? getDraft(request, page) : undefined
  if (!saved && operation !== 'draft-save') notFound('Draft tidak ditemukan.')
  const source = sourceOrder(request, saved)
  const context = draftContext(request, page, definition, source)
  if (operation === 'draft-detail' && saved) return ok({ ...saved, form: formResponse(request, context, saved) })
  if (operation === 'draft-save') {
    const { form } = prepareForm(state, context.definition, context.mode, context.row, request.values, request.lines, false, saved)
    const next = structuredClone(state)
    const draft = saveSaleDraft(next, page, form, source, saved?.id)
    return ok(draft, saved ? 200 : 201, commit(next, 'Simpan draft', pageTitles.get(page) ?? page))
  }
  return submit(request, page, context, saved)
}

function dispatch(request: AccountingRequest): Reply {
  const { state, access, operation } = request
  if (!access || typeof access.admin !== 'boolean') forbidden()
  switch (operation) {
    case 'menu':
      return ok(groups.map(group => ({ ...group, items: group.items.flatMap(item => {
        const grant = permission(access, item.key)
        return grant ? [{ ...item, permission: grant }] : []
      }) })).filter(group => group.items.length))
    case 'reports':
      allow(access, 'cetak-ekspor')
      return ok(groups.find(group => group.key === 'laporan')?.items.filter(item => modulePages[item.key]?.report) ?? [])
    case 'validate':
      allow(access, 'cadangkan-data', 'edit')
      validateSnapshot(state, snapshotOptions)
      return ok({ valid: true })
    case 'dashboard':
      allow(access, 'dashboard')
      return ok(dashboard(state))
  }
  const page = request.page ?? ''
  const definition = pageDefinition(page)
  allow(access, page)
  switch (operation) {
    case 'list': {
      const { rows, filters, statuses } = listRows(request, page, definition)
      const perPage = Math.min(100, positiveInteger(request.perPage, 12))
      const number = positiveInteger(request.pageNumber, 1)
      const data = rows.slice((number - 1) * perPage, number * perPage).map(row => displayRow(state, page, definition, row, access))
      return { status: 200, body: {
        data, meta: { page: number, perPage, total: rows.length, lastPage: Math.max(1, Math.ceil(rows.length / perPage)) },
        columns: definition.columns, filters: fieldsFor(definition.filters ?? [], state, filters), filterValues: filters, statuses,
        canCreate: canUseForm(access, page, definition.create), canEdit: canUseForm(access, page, definition.edit),
        report: !!definition.report, description: apiDescriptions[page] ?? definition.description, note: definition.note
      } }
    }
    case 'detail':
      return ok(displayRow(state, page, definition, rowFor(state, page, definition, request.id), access))
    case 'export': {
      if (!definition.report) notFound()
      const { rows } = listRows(request, page, definition)
      const csv = encodeCsv([definition.columns.map(column => column.label),
        ...rows.map(row => definition.columns.map(column => reportCell(state, row, column)))])
      return { status: 200, body: { filename: `${page}.csv` }, csv }
    }
    case 'form': {
      const mode = request.formOperation ?? 'create'
      if (mode !== 'edit' && mode !== 'create' && mode !== 'action') notFound()
      if (request.sourceOrderId) {
        if (!isSaleDocumentKey(page) || mode === 'edit') notFound()
        return ok(formResponse(request, draftContext(request, page, definition, sourceOrder(request))))
      }
      return ok(formResponse(request, getForm(request, page, definition, mode)))
    }
    case 'create':
    case 'update':
    case 'action':
      if (externalWrites.has(page)) notFound()
      return submit(request, page, getForm(request, page, definition, operation === 'update' ? 'edit' : operation))
    case 'document':
    case 'draft-list':
    case 'draft-detail':
    case 'draft-save':
    case 'draft-issue':
      return saleOperation(request, page, definition)
    default:
      return notFound()
  }
}

export function accountingApi(request: AccountingRequest): Reply {
  try {
    if (!request || typeof request !== 'object' || Array.isArray(request) || typeof request.operation !== 'string') {
      invalid('Permintaan tidak valid.')
    }
    return dispatch(request)
  } catch (error) {
    if (error instanceof AccountingError) return { status: error.status, body: { message: error.message } }
    const message = error instanceof Error && error.constructor === Error && error.message
      ? error.message : 'Permintaan data tidak dapat diproses.'
    return { status: 422, body: { message } }
  }
}
