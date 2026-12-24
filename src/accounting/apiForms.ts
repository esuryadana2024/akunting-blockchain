import { isDate, n, s, type Cell, type DemoState, type Field, type FormData, type FormDefinition, type Row, type Values } from './model'

export class AccountingError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

export function invalid(message: string): never {
  throw new AccountingError(422, message)
}

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function hasKey(value: object, key: string) {
  return Object.prototype.hasOwnProperty.call(value, key)
}

function inputObject(value: unknown): Record<string, unknown> {
  if (value === undefined || (Array.isArray(value) && value.length === 0)) return {}
  if (!isObject(value)) invalid('Isian harus berupa objek.')
  return value
}

function optionsFor(field: Field, state: DemoState, values: Values, line?: Values) {
  return typeof field.options === 'function' ? field.options(state, values, line) : field.options
}

function fieldMetadata(field: Field, state: DemoState, values: Values, line?: Values) {
  const { visible: _visible, onChange, options: _options, ...metadata } = field
  return { ...metadata, options: optionsFor(field, state, values, line), reactive: !!onChange }
}

function fieldValue(field: Field, value: unknown): Cell {
  if (typeof value === 'string' && value.trim() === '') return ''
  if (field.type === 'number') {
    const parsed = typeof value === 'string' && /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim())
      ? Number(value) : value
    if (typeof parsed === 'number' && Number.isFinite(parsed) && Math.abs(parsed) <= Number.MAX_SAFE_INTEGER
      && parsed >= (field.min ?? -Infinity)) {
      const factor = field.step ? 1 / field.step : 0
      if (!factor || Math.round(parsed * factor) / factor === parsed) return parsed
    }
  } else if (typeof value === 'string' && (field.type !== 'date' || isDate(value))) {
    return value
  }
  return invalid(`${field.label} tidak valid.`)
}

function defaults(fields: Field[], initial?: Values): Values {
  return Object.fromEntries(fields.map(field => [field.key, initial?.[field.key] ?? field.default ?? '']))
}

function editableValues(
  state: DemoState, fields: Field[], base: Values, raw: Record<string, unknown>, required: boolean, header?: Values
): Values {
  const fieldMap = new Map(fields.map(field => [field.key, field]))
  const changes = Object.fromEntries(Object.entries(raw).map(([key, value]) => {
    const field = fieldMap.get(key)
    if (!field) invalid(`Isian ${key} tidak tersedia.`)
    const next = fieldValue(field, value)
    if (field.readOnly && next !== base[key]) invalid(`${field.label} tidak dapat diubah.`)
    return [key, next]
  }))
  const values = { ...base }
  for (const field of fields) {
    if (!hasKey(changes, field.key)) continue
    const value = changes[field.key]
    const previous = values[field.key]
    values[field.key] = value
    if (!field.readOnly && value !== previous) field.onChange?.(state, value, header ?? values, header ? values : undefined)
  }
  for (const field of fields) {
    const context = header ?? values
    if (field.visible?.(context) === false) {
      if (hasKey(changes, field.key)) invalid(`${field.label} tidak tersedia.`)
      delete values[field.key]
      continue
    }
    const value = values[field.key]
    if (value === '' || value === undefined) {
      if (required && field.required) invalid(`${field.label} wajib diisi.`)
    } else if (field.type === 'select' && !field.readOnly
      && !optionsFor(field, state, context, header ? values : undefined)?.some(option => option.value === value)) {
      invalid(`${field.label} tidak valid.`)
    }
  }
  return values
}

function knownValues(fields: Field[], values: Values | undefined): Values {
  if (!values) return {}
  const keys = new Set(fields.filter(field => !field.readOnly).map(field => field.key))
  return Object.fromEntries(Object.entries(values).filter(([key]) => keys.has(key)))
}

function prepareFixedLines(
  state: DemoState, fields: Field[], values: Values, liveLines: Values[], raw: unknown[] | undefined, required: boolean, saved?: Row
) {
  const available = new Map(liveLines.map(line => [s(line.sourceLineId), line]))
  const savedLines = new Map(saved?.lines?.map(line => [s(line.sourceLineId), line]))
  const explicit = new Map<string, Record<string, unknown>>()
  for (const item of raw ?? []) {
    const { sourceLineId, ...line } = inputObject(item)
    if (typeof sourceLineId !== 'string' || !available.has(sourceLineId) || explicit.has(sourceLineId)) {
      invalid('Pilih baris yang tersedia dari dokumen sumber, tanpa duplikasi.')
    }
    explicit.set(sourceLineId, line)
  }
  const lines = liveLines.flatMap(live => {
    const id = s(live.sourceLineId)
    if (raw && !explicit.has(id)) return []
    const base = { ...defaults(fields), ...live }
    const draft = savedLines.get(id)
    const input = explicit.get(id) ?? { ...(saved ? { quantity: 0 } : {}), ...knownValues(fields, draft) }
    return [editableValues(state, fields, base, input, required, values)]
  })
  const stale = saved?.lines?.some(line => n(line.quantity) > 0
    && n(line.remaining) !== n(available.get(s(line.sourceLineId))?.remaining))
  return { lines, warning: stale ? 'Sisa kuantitas pada Sales Order berubah. Periksa kembali baris sebelum menerbitkan invoice.' : undefined }
}

export function prepareForm(
  state: DemoState, definition: FormDefinition, mode: 'create' | 'edit' | 'action', row: Row | undefined,
  valuesInput: unknown, linesInput: unknown, required = false, saved?: Row
) {
  const { fields } = definition
  const raw = { ...knownValues(fields, saved?.values), ...inputObject(valuesInput) }
  const initial = { ...(mode === 'edit' ? row?.values : {}), ...definition.initial?.(state, row) }
  const values = editableValues(state, fields, defaults(fields, initial), raw, required)
  if (linesInput !== undefined && !Array.isArray(linesInput)) invalid('Baris harus berupa daftar.')
  const config = definition.lines?.visible?.(values) === false ? undefined : definition.lines
  if (!config) {
    if (linesInput?.length) invalid('Formulir ini tidak menerima baris.')
    const form: FormData = { values, lines: [] }
    return { form, warning: undefined, metadata: { fields: fieldsFor(fields, state, values), values, lines: [], lineConfig: undefined } }
  }
  const live = config.initial?.(state, values, row) ?? (mode === 'edit' ? row?.lines : undefined)
  const { lines, warning } = config.fixed
    ? prepareFixedLines(state, config.fields, values, live ?? [], linesInput, required, saved)
    : {
        lines: (linesInput ?? (saved?.lines ?? live)?.map(line => knownValues(config.fields, line)) ?? [{}])
          .map(line => editableValues(state, config.fields, defaults(config.fields), inputObject(line), required, values)),
        warning: undefined
      }
  const visibleLines = lines.map(line => ({ ...defaults(config.fields, line), ...(config.fixed && { sourceLineId: line.sourceLineId }) }))
  const lineConfig = {
    label: config.label, fixed: !!config.fixed,
    fields: fieldsFor(config.fields, state, values),
    rowFields: lines.map(line => fieldsFor(config.fields, state, values, line))
  }
  return { form: { values, lines }, warning, metadata: { fields: fieldsFor(fields, state, values), values, lines: visibleLines, lineConfig } }
}

export function fieldsFor(fields: Field[], state: DemoState, values: Values, line?: Values) {
  return fields.filter(field => field.visible?.(values) !== false).map(field => fieldMetadata(field, state, values, line))
}

export function readFilters(state: DemoState, fields: Field[], input: unknown): Values {
  return editableValues(state, fields, {}, inputObject(input), false)
}
