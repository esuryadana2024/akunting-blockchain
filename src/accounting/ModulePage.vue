<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import ModuleField from './ModuleField.vue'
import { routerKey } from 'vue-router'
import { currentAccount, pagePermission, refreshActionAccount, saveMasterProduct, uploadProductImage } from './accountAccess'
import SaleDocumentPanel from './SaleDocumentPanel.vue'
import DocumentTemplatePreview from './DocumentTemplatePreview.vue'
import { isPrintableDocumentKey, printableDocument } from './printable-documents'
import { modulePages } from './pages'
import { useDemo } from './store'
import { cellText, downloadFile, encodeCsv, inPeriod, reportCell } from './reporting'
import { finishSaleDraft, isSaleDocumentKey, saleDocument, saleDraftRows, saveSaleDraft, type SaleDocument } from './sale-documents'
import { invoiceFromOrderForm, previewSaleDraft, salesReturnLines } from './trading-sales'
import { findRecord, n, quantity, recordLabel, records, rupiah, s, saveRecord,
  today, type Cell, type Column, type Field, type FormData, type FormDefinition, type Row, type Values } from './model'
import './module.css'

const props = withDefaults(defineProps<{
  pageKey: string
  title: string
  editable?: boolean
  enforceAccount?: boolean
}>(), { editable: true })
const canEdit = computed(() => props.editable &&
  (!props.enforceAccount || pagePermission(currentAccount.value, props.pageKey) === 'edit'))
const { state, transact } = useDemo()
const router = inject(routerKey, undefined)
let mounted = true
onBeforeUnmount(() => { mounted = false })
const checkingWrite = ref(false)
const permissionError = ref('')
const page = computed(() => modulePages[props.pageKey])
const isProductPage = computed(() => props.pageKey === 'produk')
const isSalesPage = computed(() => ['quotation', 'sales-order', 'sales-invoice', 'sales-payment', 'sales-return'].includes(props.pageKey))
const isTemplatePage = computed(() => props.pageKey === 'template-dokumen')
const selectedDocumentTemplate = computed(() => {
  const values = records(state.value, 'pengaturan-dokumen')[0]?.values
  return s(values?.documentTemplate || values?.invoiceTemplate || values?.quotationTemplate) || 'classic'
})
const productView = ref<'list' | 'grid'>('grid')
const productPageSize = ref(10)
const pageSizes = [10, 25, 50]
const printing = ref(false)
const search = ref('')
const statusFilter = ref('')
function defaultFilters(): Values {
  return Object.fromEntries((page.value.filters ?? [])
    .filter(field => field.key === 'dateFrom' || field.key === 'dateTo')
    .map(field => [field.key, today()]))
}
const filters = ref<Values>(defaultFilters())
const currentPage = ref(1)
const alert = ref('')
const confirmation = ref('')
const detail = ref<Row>()
const detailDialog = ref<HTMLElement>()
let detailTrigger: HTMLElement | undefined
const shownDocument = ref<SaleDocument>()
const documentRevision = ref(0)
const documentAnchor = ref<HTMLElement>()
const documentPanel = ref<InstanceType<typeof SaleDocumentPanel>>()
let documentTrigger: HTMLElement | undefined
let documentFromForm = false
const editor = ref<HTMLElement>()
type EditorForm = { definition: FormDefinition; title: string; row?: Row; savedDraftId?: string }
const form = ref<EditorForm>()
const uploadingImage = ref(false)
const imageUploadError = ref('')
const invoiceFromSavedOrderForm = { ...invoiceFromOrderForm, permissionPage: 'sales-order' }
const draftError = ref('')
const values = ref<Values>({})
const lines = ref<Values[]>([])
const formFields = computed(() => form.value?.definition.fields.filter(field => field.visible?.(values.value) !== false) ?? [])
const lineConfig = computed(() => {
  const config = form.value?.definition.lines
  return config?.visible?.(values.value) === false ? undefined : config
})
const preview = computed(() => form.value?.definition.preview?.(state.value, { values: values.value, lines: lines.value }, form.value.row))
const dateFormat = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

const allRows = computed(() => page.value.selectRows?.(state.value, filters.value)
  ?? page.value.rows?.(state.value) ?? records(state.value, props.pageKey))
const savedDrafts = computed(() => isSaleDocumentKey(props.pageKey)
  ? saleDraftRows(state.value, props.pageKey).filter(canOpenDraft)
  : [])
const statuses = computed(() => [...new Set(allRows.value.map(row => s(row.values.status)).filter(Boolean))])
const filteredRows = computed(() => allRows.value.filter(row => {
  if (statusFilter.value && row.values.status !== statusFilter.value) return false
  if (!page.value.selectRows) {
    if (!inPeriod(s(row.values.date), filters.value)) return false
    for (const [key, value] of Object.entries(filters.value)) {
      if (!value || key === 'dateFrom' || key === 'dateTo') continue
      if (s(row.values[key]) !== s(value)) return false
    }
  }
  const term = search.value.trim().toLocaleLowerCase('id-ID')
  return !term || page.value.columns.some(column => formatCell(column, row.values[column.key]).toLocaleLowerCase('id-ID').includes(term))
}))
const pageSize = computed(() => isProductPage.value ? productPageSize.value : 12)
const pageCount = computed(() => Math.max(1, Math.ceil(filteredRows.value.length / pageSize.value)))
const shownRows = computed(() => filteredRows.value.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value))
const productRows = computed(() => printing.value ? filteredRows.value : shownRows.value)
const availableActions = computed(() => page.value.actions?.filter(action => canUseForm(action.form)) ?? [])
const hasActions = computed(() => isSalesPage.value || allRows.value.some(row => !!row.lines?.length) ||
  (canEdit.value && (!!page.value.edit || !!availableActions.value.length)))
const filtersActive = computed(() => !!search.value || !!statusFilter.value || Object.values(filters.value).some(Boolean))
const detailLineFields = computed<Column[]>(() => {
  const definitions = [...(page.value.create?.lines?.fields ?? []), ...(page.value.edit?.lines?.fields ?? []),
    ...((page.value.actions ?? []).flatMap(action => action.form.lines?.fields ?? []))]
  const keys = new Set(detail.value?.lines?.flatMap(line => Object.keys(line)) ?? [])
  const included = new Set<string>()
  const relation: Record<string, string> = {
    accountId: 'daftar-akun', itemId: 'inventory-item', productId: 'produk', unitId: 'satuan-barang', paymentMethodId: 'metode-pembayaran'
  }
  const columns = definitions.filter(field => {
    if (!keys.has(field.key) || included.has(field.key)
      || (field.key === 'sourceLineId' && (keys.has('itemId') || keys.has('productId')))) return false
    included.add(field.key)
    return true
  }).map(field => ({ key: field.key, label: field.label, lookup: relation[field.key], format: field.format }))
  const common = {
    accountId: 'Akun', itemId: 'Item', productId: 'Produk', unitId: 'Satuan', quantity: 'Kuantitas',
    debit: 'Debit', credit: 'Kredit', unitPrice: 'Harga satuan',
    ...(detail.value?.values.productDiscount ? { productDiscount: 'Diskon produk' } : {}),
    ...(detail.value?.values.orderDiscount ? { allocatedOrderDiscount: 'Bagian diskon pesanan' } : {}),
    ...(detail.value?.values.invoiceDiscount ? { allocatedInvoiceDiscount: 'Bagian diskon invoice' } : {}),
    lineAmount: 'Jumlah', description: 'Keterangan'
  }
  const extra = Object.entries(common).filter(([key]) => keys.has(key) && !included.has(key)).map(([key, label]): Column => ({
    key, label, lookup: relation[key],
    format: ['debit', 'credit', 'unitPrice', 'lineAmount', 'productDiscount', 'allocatedOrderDiscount', 'allocatedInvoiceDiscount'].includes(key) ? 'money' : undefined
  }))
  return [...columns, ...extra]
})

watch(() => props.pageKey, () => {
  search.value = ''
  statusFilter.value = ''
  filters.value = defaultFilters()
  form.value = undefined
  detail.value = undefined
  detailTrigger = undefined
  clearDocument()
  draftError.value = ''
  alert.value = ''
  confirmation.value = ''
  permissionError.value = ''
  imageUploadError.value = ''
  uploadingImage.value = false
})
watch(() => form.value && !canUseForm(form.value.definition), blocked => {
  if (blocked) cancelEdit()
})
watch([search, statusFilter, filters], () => { currentPage.value = 1 }, { deep: true })
watch(productPageSize, () => { currentPage.value = 1 })
watch(pageCount, count => { currentPage.value = Math.min(currentPage.value, count) })

function formatCell(column: Column, value: Cell | undefined): string {
  if (value === '' || value === undefined) return '—'
  if (column.format === 'money') return rupiah(n(value))
  if (column.format === 'quantity') return quantity(n(value))
  if (column.format === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(s(value))) {
    const date = new Date(s(value) + 'T00:00:00Z')
    return Number.isNaN(date.getTime()) ? s(value) : dateFormat.format(date)
  }
  return cellText(state.value, column, value)
}

function hideBrokenImage(event: Event) {
  const image = event.target as HTMLImageElement
  image.hidden = true
}

function openDetail(row: Row, event?: Event) {
  detail.value = row
  detailTrigger = event?.currentTarget as HTMLElement | undefined
  form.value = undefined
  shownDocument.value = undefined
  if (isSalesPage.value) void nextTick(() => detailDialog.value?.focus())
}

function closeDetail() {
  detail.value = undefined
  detailTrigger?.focus()
  detailTrigger = undefined
}

function defaults(fields: Field[]): Values {
  return Object.fromEntries(fields.map(field => [field.key, field.default ?? '']))
}

function canUseForm(definition: FormDefinition): boolean {
  return canEdit.value && (!props.enforceAccount || !definition.permissionPage ||
    pagePermission(currentAccount.value, definition.permissionPage) === 'edit')
}

function canOpenDraft(saved: Row): boolean {
  return canEdit.value && (props.pageKey !== 'sales-invoice' || !saved.values.sourceOrderId ||
    canUseForm(invoiceFromSavedOrderForm))
}

async function writeWithPermission(current: EditorForm, write: () => void | Promise<void>) {
  if (checkingWrite.value || !canUseForm(current.definition)) return
  if (!props.enforceAccount) {
    await write()
    return
  }

  const startRoute = router?.currentRoute.value
  const accountId = currentAccount.value?.id
  const pageKey = props.pageKey
  const stillOnPage = () => mounted && props.pageKey === pageKey && startRoute === router?.currentRoute.value
  checkingWrite.value = true
  permissionError.value = ''
  try {
    const account = await refreshActionAccount(router)
    if (!stillOnPage()) return
    if (!account || account.id !== accountId || !canUseForm(current.definition)) {
      permissionError.value = 'Hak akses atau sesi akun berubah. Perubahan tidak disimpan.'
      cancelEdit()
      return
    }
    if (form.value === current) await write()
  } catch (failure) {
    if (stillOnPage()) permissionError.value = failure instanceof Error ? failure.message : 'Hak akses tidak dapat diperiksa.'
  } finally {
    checkingWrite.value = false
  }
}

async function showForm(definition: FormDefinition, title: string, row?: Row, edit = false, saved?: Row) {
  if (!canUseForm(definition)) return
  permissionError.value = ''
  confirmation.value = ''
  alert.value = ''
  imageUploadError.value = ''
  detail.value = undefined
  clearDocument()
  draftError.value = ''
  const restoredFields = Object.fromEntries(definition.fields.flatMap(field =>
    saved && saved.values[field.key] !== undefined ? [[field.key, saved.values[field.key]]] : []))
  values.value = { ...defaults(definition.fields), ...(edit ? row?.values : {}),
    ...definition.initial?.(state.value, row), ...restoredFields }
  const config = definition.lines
  const liveLines = config?.initial?.(state.value, values.value, row)
  let initial = saved?.lines ?? liveLines ?? (edit ? row?.lines : undefined)
  if (saved?.lines && config?.fixed && liveLines) {
    const savedLines = new Map(saved.lines.map(line => [s(line.sourceLineId), line]))
    const available = new Map(liveLines.map(line => [s(line.sourceLineId), n(line.remaining)]))
    const editableFields = config.fields.filter(field => !field.readOnly)
    initial = liveLines.map(line => {
      const savedLine = savedLines.get(s(line.sourceLineId))
      const edits = Object.fromEntries(editableFields.flatMap(({ key }) =>
        savedLine?.[key] === undefined ? [] : [[key, savedLine[key]]]))
      return { ...line, quantity: 0, ...edits }
    })
    if (saved.lines.some(line => n(line.quantity) > 0 && n(line.remaining) !== available.get(s(line.sourceLineId)))) {
      alert.value = 'Sisa kuantitas pada Sales Order berubah. Periksa kembali baris sebelum menerbitkan invoice.'
    }
  }
  lines.value = config ? (initial ?? (config.fixed ? [] : [{}])).map(line => ({ ...defaults(config.fields), ...line })) : []
  form.value = { definition, title, row, savedDraftId: saved?.id }
  await nextTick()
  editor.value?.focus()
  editor.value?.scrollIntoView?.({ block: 'nearest' })
}

function formData(): FormData {
  return { values: { ...values.value }, lines: lineConfig.value ? lines.value.map(line => ({ ...line })) : [] }
}

function saveDraft() {
  const current = form.value
  const type = current?.definition.saleDraft
  if (!current || !type || !canUseForm(current.definition)) return
  const input = formData()
  void writeWithPermission(current, () => {
    try {
      let id = ''
      transact(draft => {
        id = saveSaleDraft(draft, type, input, current.row?.id, current.savedDraftId).id
      }, 'Simpan Draft · ' + current.title)
      current.savedDraftId = id
      confirmation.value = 'Draft tersimpan. Buka kembali dari daftar ' + (type === 'quotation' ? 'Quotation.' : 'Sales Invoice.')
      alert.value = ''
    } catch (error) {
      alert.value = error instanceof Error ? error.message : 'Draft gagal disimpan.'
    }
  })
}

function openSavedDraft(saved: Row) {
  if (!canOpenDraft(saved)) return
  const orderId = props.pageKey === 'sales-invoice' ? s(saved.values.sourceOrderId) : ''
  const source = orderId ? findRecord(state.value, 'sales-order', orderId) : undefined
  if (orderId && !source) {
    draftError.value = 'Sales Order untuk draft ini tidak ditemukan.'
    return
  }
  const definition = source ? invoiceFromSavedOrderForm : page.value.create
  if (definition?.saleDraft) void showForm(definition, 'Lanjutkan draft', source, false, saved)
}

async function revealDocument(sale: SaleDocument, mode: 'print' | 'email', event: Event, fromForm = false) {
  documentTrigger = event.currentTarget as HTMLElement
  documentFromForm = fromForm
  shownDocument.value = sale
  const revision = ++documentRevision.value
  await nextTick()
  if (revision !== documentRevision.value) return
  documentAnchor.value?.focus()
  documentAnchor.value?.scrollIntoView?.({ block: 'nearest' })
  if (mode === 'print') await documentPanel.value?.printSale()
  else await documentPanel.value?.showDraft()
}

function openDocument(row: Row, mode: 'print' | 'email', event: Event) {
  if ((!isSaleDocumentKey(props.pageKey) && !isPrintableDocumentKey(props.pageKey))
    || (mode === 'email' && (!isSaleDocumentKey(props.pageKey) || !canEdit.value))) return
  detail.value = undefined
  const sale = isSaleDocumentKey(props.pageKey)
    ? saleDocument(state.value, props.pageKey, row)
    : printableDocument(state.value, props.pageKey, props.title, row)
  void revealDocument(sale, mode, event)
}

function openFormDocument(mode: 'print' | 'email', event: Event) {
  const current = form.value
  const type = current?.definition.saleDraft
  if (!current || !type || !canUseForm(current.definition)) return
  try {
    const row = previewSaleDraft(state.value, type, formData(), current.row)
    alert.value = ''
    void revealDocument(saleDocument(state.value, type, row), mode, event, true)
  } catch (error) {
    invalidateFormDocument()
    alert.value = error instanceof Error ? error.message : 'Lengkapi data dokumen terlebih dahulu.'
  }
}

function clearDocument() {
  shownDocument.value = undefined
  documentFromForm = false
  ++documentRevision.value
}

function closeDocument() {
  clearDocument()
  documentTrigger?.focus()
}

function invalidateFormDocument() {
  if (documentFromForm) clearDocument()
}

function cancelEdit() {
  form.value = undefined
  invalidateFormDocument()
}

function changed(field: Field, value: Cell, line?: Values) {
  const target = line ?? values.value
  target[field.key] = value
  field.onChange?.(state.value, value, values.value, line)
  if (!line && props.pageKey === 'sales-payment' && field.key === 'invoiceId'
    && lines.value.length === 1 && !n(lines.value[0].amount)) {
    lines.value[0].amount = n(findRecord(state.value, 'sales-invoice', s(value))?.values.balance)
  }
  if (!line && props.pageKey === 'sales-return' && field.key === 'invoiceId') {
    const config = form.value?.definition.lines
    const selected = salesReturnLines(state.value, s(value))
    lines.value = selected.length ? selected : config ? [defaults(config.fields)] : []
  }
  invalidateFormDocument()
}

async function changedFile(field: Field, file: File) {
  if (!isProductPage.value || field.key !== 'imageUrl' || uploadingImage.value) return
  imageUploadError.value = ''
  const current = form.value
  uploadingImage.value = true
  try {
    if (props.enforceAccount) {
      const uploaded = await uploadProductImage(file)
      if (form.value !== current) return
      values.value.imageUrl = uploaded.url || uploaded.path
    } else {
      values.value.imageUrl = URL.createObjectURL(file)
    }
  } catch (error) {
    imageUploadError.value = error instanceof Error ? error.message : 'Gambar produk gagal diunggah.'
  } finally {
    uploadingImage.value = false
  }
}

function addLine() {
  const config = form.value?.definition.lines
  if (config) {
    lines.value.push(defaults(config.fields))
    invalidateFormDocument()
  }
}

function removeLine(index: number) {
  lines.value.splice(index, 1)
  invalidateFormDocument()
}

function productDraft(input: FormData, row?: Row): Row {
  const draft = structuredClone(state.value)
  const definition = page.value.edit ?? page.value.create
  if (!definition) throw new Error('Formulir produk tidak tersedia.')
  definition.submit(draft, input, row)
  const id = row?.id ?? records(draft, 'produk').at(-1)?.id
  const saved = id ? findRecord(draft, 'produk', id) : undefined
  if (!saved) throw new Error('Produk tidak dapat disiapkan.')
  return saved
}

async function submit() {
  const current = form.value
  if (!current) return
  const input = formData()
  const { definition, row, title, savedDraftId } = current
  void writeWithPermission(current, async () => {
    try {
      if (props.enforceAccount && props.pageKey === 'produk') {
        const prepared = productDraft(input, row)
        const persisted = await saveMasterProduct(row?.id, prepared.values, prepared.lines ?? [])
        const localId = row?.id ?? persisted.id
        const localValues = persisted.metadataOnly ? prepared.values : persisted.values
        const localLines = persisted.metadataOnly ? prepared.lines : persisted.lines
        transact(draft => saveRecord(draft, 'produk', localValues, localLines, localId), `${title} · ${props.title}`)
      } else {
        transact(draft => {
          definition.submit(draft, input, row)
          if (definition.saleDraft && savedDraftId) finishSaleDraft(draft, definition.saleDraft, savedDraftId)
        }, `${title} · ${props.title}`)
      }
      confirmation.value = definition.saleDraft === 'sales-invoice' ? 'Invoice diterbitkan.' : 'Perubahan disimpan di browser.'
      form.value = undefined
      clearDocument()
      alert.value = ''
    } catch (error) {
      alert.value = error instanceof Error ? error.message : 'Perubahan gagal disimpan.'
    }
  })
}

function resetFilters() {
  search.value = ''
  statusFilter.value = ''
  filters.value = defaultFilters()
}

function exportCsv() {
  const columns = page.value.columns
  const csv = encodeCsv([columns.map(column => column.label),
    ...filteredRows.value.map(row => columns.map(column => reportCell(state.value, row, column)))])
  downloadFile(`${props.pageKey}.csv`, csv, 'text/csv;charset=utf-8')
}

async function printReport() {
  printing.value = true
  try {
    await nextTick()
    window.print()
  } finally {
    printing.value = false
  }
}
</script>

<template>
  <section class="sia-page">
    <header class="sia-page-heading">
      <div><h1>{{ title }}</h1><p>{{ page.description }}</p></div>
      <div class="sia-heading-actions sia-no-print">
        <button v-if="page.report" type="button" class="sia-button sia-button--secondary" @click="printReport">
          <i class="las la-print" aria-hidden="true"></i> Cetak
        </button>
        <button v-if="page.report" type="button" class="sia-button sia-button--primary" @click="exportCsv">
          <i class="las la-download" aria-hidden="true"></i> Ekspor CSV
        </button>
        <button v-if="page.create && canEdit" type="button" class="sia-button sia-button--primary"
          @click="showForm(page.create, page.create.label ?? 'Tambah data')">
          <i class="las la-plus" aria-hidden="true"></i> {{ page.create.label ?? 'Tambah data' }}
        </button>
      </div>
    </header>

    <p v-if="permissionError" class="sia-notice sia-notice--error" role="alert">{{ permissionError }}</p>
    <p v-if="page.note" class="sia-notice">{{ page.note }}</p>
    <p v-if="confirmation" class="sia-notice sia-notice--success" role="status">{{ confirmation }}</p>

    <DocumentTemplatePreview v-if="isTemplatePage" :selected="selectedDocumentTemplate" />

    <div v-if="shownDocument" ref="documentAnchor" tabindex="-1">
      <SaleDocumentPanel :key="documentRevision" ref="documentPanel" :sale="shownDocument" :allow-email="isSaleDocumentKey(shownDocument.type) && canEdit" @close="closeDocument" />
    </div>

    <div v-if="form && canUseForm(form.definition)" ref="editor" class="sia-panel sia-editor sia-no-print"
      :class="{ 'sia-editor--product': isProductPage }" tabindex="-1">
      <h2>{{ form.title }}</h2>
      <form :aria-busy="checkingWrite" @submit.prevent="submit">
        <div v-if="formFields.length" class="sia-fields">
          <ModuleField v-for="field in formFields" :id="'form-' + field.key" :key="field.key"
            :field="field" :state="state" :values="values" :target="values"
            @change="changed(field, $event)" @file-change="changedFile(field, $event)" />
        </div>
        <fieldset v-if="lineConfig" class="sia-lines">
          <legend>{{ lineConfig.label }}</legend>
          <div v-for="(line, index) in lines" :key="index" class="sia-line">
            <div class="sia-line-heading">
              <span>Baris {{ index + 1 }}</span>
              <button v-if="!lineConfig.fixed" class="sia-link-button" type="button" @click="removeLine(index)">
                Hapus <span class="visually-hidden">baris {{ index + 1 }}</span>
              </button>
            </div>
            <div class="sia-fields">
              <ModuleField v-for="field in lineConfig.fields" :id="'line-' + index + '-' + field.key"
                :key="field.key" :field="field" :state="state" :values="values" :target="line" :line="line"
                @change="changed(field, $event, line)" />
            </div>
          </div>
          <button v-if="!lineConfig.fixed" class="sia-button sia-button--secondary" type="button" @click="addLine">
            <i class="las la-plus" aria-hidden="true"></i> Tambah baris
          </button>
        </fieldset>
        <section v-if="preview" class="sia-line" aria-label="Pratinjau transaksi">
          <h3 class="sia-preview-heading">{{ preview.title }}</h3>
          <p v-if="preview.note">{{ preview.note }}</p>
          <div v-if="preview.rows.length" class="sia-table-wrap">
            <table class="sia-table" :aria-label="preview.title">
              <thead><tr><th v-for="column in preview.columns" :key="column.key" scope="col">{{ column.label }}</th></tr></thead>
              <tbody><tr v-for="row in preview.rows" :key="row.id">
                <td v-for="column in preview.columns" :key="column.key">{{ formatCell(column, row.values[column.key]) }}</td>
              </tr></tbody>
            </table>
          </div>
        </section>
        <p v-if="uploadingImage" class="sia-notice">Mengunggah gambar produk…</p>
        <p v-if="imageUploadError" class="sia-notice sia-notice--error" role="alert">{{ imageUploadError }}</p>
        <p v-if="alert" class="sia-notice sia-notice--error" role="alert">{{ alert }}</p>
        <div class="sia-heading-actions">
          <template v-if="form.definition.saleDraft">
            <button type="button" class="sia-button sia-button--secondary" :disabled="checkingWrite" @click="saveDraft">Simpan Draft</button>
            <button type="button" class="sia-button sia-button--secondary" @click="openFormDocument('print', $event)">Cetak</button>
            <button type="button" class="sia-button sia-button--secondary" @click="openFormDocument('email', $event)">Kirim Email</button>
          </template>
          <button type="submit" class="sia-button sia-button--primary" :disabled="checkingWrite || uploadingImage">{{ form.definition.saleDraft === 'sales-invoice'
            ? 'Terbitkan Invoice' : form.definition.saleDraft === 'quotation' ? 'Simpan Penawaran' : 'Simpan' }}</button>
          <button type="button" class="sia-button sia-button--secondary" @click="cancelEdit">Batal</button>
        </div>
      </form>
    </div>

    <section v-if="canEdit && savedDrafts.length" class="sia-panel sia-editor sia-no-print">
      <h2>Draft tersimpan</h2>
      <p v-if="draftError" class="sia-notice sia-notice--error" role="alert">{{ draftError }}</p>
      <ul class="sia-doc-drafts">
        <li v-for="saved in savedDrafts" :key="saved.id">
          <div>
            <strong>{{ saved.values.code || 'Tanpa nomor' }}</strong>
            <span v-if="saved.values.customerId"> · {{ recordLabel(state, 'pelanggan', s(saved.values.customerId)) }}</span>
            <span v-else-if="saved.values.sourceOrderId"> · {{ recordLabel(state, 'sales-order', s(saved.values.sourceOrderId)) }}</span>
            <span v-if="saved.values.updatedOn"> · {{ formatCell({ key: 'updatedOn', label: '', format: 'date' }, saved.values.updatedOn) }}</span>
          </div>
          <button type="button" class="sia-link-button" @click="openSavedDraft(saved)">Lanjutkan Draft</button>
        </li>
      </ul>
    </section>

    <div v-if="detail && isSalesPage" class="sia-modal-backdrop sia-no-print" @click.self="closeDetail" @keydown.esc="closeDetail">
      <section ref="detailDialog" class="sia-modal sia-modal--detail" role="dialog" aria-modal="true" tabindex="-1"
        :aria-labelledby="'sia-detail-title-' + detail.id">
        <div class="sia-panel-heading">
          <h2 :id="'sia-detail-title-' + detail.id">{{ detail.values.code || detail.values.name || 'Detail' }}</h2>
          <button type="button" class="sia-link-button" @click="closeDetail">Tutup detail</button>
        </div>
        <dl class="sia-detail-fields">
          <div v-for="column in page.columns" :key="column.key">
            <dt>{{ column.label }}</dt><dd>{{ formatCell(column, detail.values[column.key]) }}</dd>
          </div>
        </dl>
        <div v-if="detail.lines?.length && detailLineFields.length" class="sia-table-wrap">
          <table class="sia-table" aria-label="Detail baris">
            <thead><tr><th v-for="column in detailLineFields" :key="column.key" scope="col">{{ column.label }}</th></tr></thead>
            <tbody><tr v-for="(line, index) in detail.lines" :key="index">
              <td v-for="column in detailLineFields" :key="column.key">{{ formatCell(column, line[column.key]) }}</td>
            </tr></tbody>
          </table>
        </div>
      </section>
    </div>

    <div v-if="detail && !isSalesPage" class="sia-panel sia-editor sia-no-print">
      <div class="sia-panel-heading">
        <h2>{{ detail.values.code || detail.values.name || 'Detail' }}</h2>
        <button type="button" class="sia-link-button" @click="closeDetail">Tutup detail</button>
      </div>
      <dl class="sia-detail-fields">
        <div v-for="column in page.columns" :key="column.key">
          <dt>{{ column.label }}</dt><dd>{{ formatCell(column, detail.values[column.key]) }}</dd>
        </div>
      </dl>
      <div v-if="detail.lines?.length && detailLineFields.length" class="sia-table-wrap">
        <table class="sia-table" aria-label="Detail baris">
          <thead><tr><th v-for="column in detailLineFields" :key="column.key" scope="col">{{ column.label }}</th></tr></thead>
          <tbody><tr v-for="(line, index) in detail.lines" :key="index">
            <td v-for="column in detailLineFields" :key="column.key">{{ formatCell(column, line[column.key]) }}</td>
          </tr></tbody>
        </table>
      </div>
    </div>

    <div class="sia-panel">
      <div class="sia-toolbar sia-no-print">
        <div class="sia-field">
          <label for="sia-search">Pencarian</label>
          <input id="sia-search" v-model="search" type="search" placeholder="Cari di tabel…" />
        </div>
        <ModuleField v-for="field in page.filters" :id="'filter-' + field.key" :key="field.key"
          :field="field" :state="state" :values="filters" :target="filters" placeholder="Semua"
          @change="filters[field.key] = $event" />
        <div v-if="statuses.length && !page.filters?.some(field => field.key === 'status')" class="sia-field">
          <label for="sia-status">Status</label>
          <select id="sia-status" v-model="statusFilter">
            <option value="">Semua</option><option v-for="status in statuses" :key="status">{{ status }}</option>
          </select>
        </div>
        <button v-if="filtersActive" class="sia-link-button sia-clear-filters" type="button" @click="resetFilters">Hapus filter</button>
        <div v-if="isProductPage" class="sia-field sia-page-size">
          <label for="product-page-size">Tampilkan</label>
          <select id="product-page-size" v-model.number="productPageSize">
            <option v-for="size in pageSizes" :key="size" :value="size">{{ size }} produk</option>
          </select>
        </div>
        <div v-if="isProductPage" class="sia-view-switch" aria-label="Tampilan produk">
          <button type="button" class="sia-button sia-button--secondary" :aria-pressed="productView === 'list'" @click="productView = 'list'">
            <i class="las la-list" aria-hidden="true"></i> List
          </button>
          <button type="button" class="sia-button sia-button--secondary" :aria-pressed="productView === 'grid'" @click="productView = 'grid'">
            <i class="las la-th-large" aria-hidden="true"></i> Grid
          </button>
        </div>
      </div>
      <div v-if="isProductPage && productView === 'grid'" class="sia-product-grid" aria-label="Grid produk">
        <article v-for="row in productRows" :key="row.id" class="sia-product-card">
          <div class="sia-product-card-image">
            <img v-if="row.values.imageUrl" :src="s(row.values.imageUrl)" :alt="s(row.values.name)" @error="hideBrokenImage" />
            <span v-else aria-hidden="true"><i class="las la-image"></i></span>
          </div>
          <div class="sia-product-card-content">
            <p class="sia-product-card-code">{{ s(row.values.code) }}</p>
            <h3>{{ s(row.values.name) }}</h3>
            <p v-if="row.values.description" class="sia-product-card-description">{{ s(row.values.description) }}</p>
            <p class="sia-product-card-price">{{ rupiah(n(row.values.price)) }}</p>
            <div class="sia-product-card-actions sia-row-actions">
              <button type="button" class="sia-link-button" @click="openDetail(row)">Detail</button>
              <button v-if="canEdit && page.edit" type="button" class="sia-link-button" @click="showForm(page.edit, 'Ubah data', row, true)">Ubah</button>
            </div>
          </div>
        </article>
        <div v-if="!productRows.length" class="sia-empty sia-product-empty">
          <strong>{{ filtersActive ? 'Tidak ada produk yang cocok' : 'Belum ada produk' }}</strong>
          <span>{{ filtersActive ? 'Coba kata kunci atau filter lain.' : 'Produk akan tampil setelah dicatat.' }}</span>
        </div>
      </div>
      <div v-else class="sia-table-wrap">
        <table class="sia-table" :aria-label="title">
          <thead><tr>
            <th v-for="column in page.columns" :key="column.key" scope="col"
              :class="{ 'sia-numeric': column.format === 'money' || column.format === 'quantity' }">{{ column.label }}</th>
            <th v-if="hasActions" scope="col" class="sia-no-print sia-action-column">Tindakan</th>
          </tr></thead>
          <tbody>
            <tr v-for="row in printing ? filteredRows : shownRows" :key="row.id">
              <td v-for="column in page.columns" :key="column.key"
                :class="{ 'sia-numeric': column.format === 'money' || column.format === 'quantity' }">
                <img v-if="isProductPage && column.key === 'imageUrl' && row.values.imageUrl" class="sia-product-table-image"
                  :src="s(row.values.imageUrl)" :alt="s(row.values.name)" @error="hideBrokenImage" />
                <span v-else :class="{ 'sia-status': column.format === 'status' && row.values[column.key] }">{{ formatCell(column, row.values[column.key]) }}</span>
                <div v-if="column.key === page.columns[0]?.key && (isSaleDocumentKey(pageKey) || isPrintableDocumentKey(pageKey))" class="sia-row-actions sia-no-print">
                  <button type="button" class="sia-link-button" @click="openDocument(row, 'print', $event)">Cetak</button>
                  <button v-if="canEdit && isSaleDocumentKey(pageKey)" type="button" class="sia-link-button" @click="openDocument(row, 'email', $event)">Kirim Email</button>
                </div>
              </td>
              <td v-if="hasActions" class="sia-no-print sia-action-column">
                <div class="sia-row-actions">
                  <button v-if="isSalesPage || row.lines?.length" type="button" class="sia-link-button"
                    @click="openDetail(row, $event)">Detail</button>
                  <button v-if="canEdit && page.edit" type="button" class="sia-link-button" @click="showForm(page.edit, 'Ubah data', row, true)">Ubah</button>
                  <template v-for="action in availableActions" :key="action.label">
                    <button v-if="!action.available || action.available(state, row)" type="button" class="sia-link-button"
                      @click="showForm(action.form, action.label, row)">{{ action.label }}</button>
                  </template>
                  <span v-if="!isSalesPage && !row.lines?.length && !(canEdit && page.edit) && !availableActions.some(action => !action.available || action.available(state, row))">—</span>
                </div>
              </td>
            </tr>
            <tr v-if="!filteredRows.length">
              <td class="sia-empty" :colspan="page.columns.length + Number(hasActions)">
                <strong>{{ filtersActive ? 'Tidak ada data yang cocok' : 'Belum ada data' }}</strong>
                <span>{{ filtersActive ? 'Coba kata kunci atau filter lain.' : 'Data akan tampil setelah transaksi atau pencatatan tersedia.' }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="sia-table-footer sia-no-print">
        <span>{{ filteredRows.length }} data</span>
        <div v-if="pageCount > 1" class="sia-pagination">
          <button class="sia-button sia-button--secondary" type="button" :disabled="currentPage <= 1" @click="currentPage--">Sebelumnya</button>
          <span>{{ currentPage }} / {{ pageCount }}</span>
          <button class="sia-button sia-button--secondary" type="button" :disabled="currentPage >= pageCount" @click="currentPage++">Berikutnya</button>
        </div>
      </div>
    </div>
  </section>
</template>
