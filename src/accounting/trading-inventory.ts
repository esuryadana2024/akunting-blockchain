import {
  findRecord,
  inventoryLedgerAccount,
  isInventoryLedgerAccount,
  moveStock,
  n,
  recordLabel,
  recordOptions,
  records,
  s,
  saveRecord,
  stockOnHand,
  type DemoState,
  type Field,
  type FormData,
  type FormDefinition,
  type PageDefinition,
  type Row,
  type Values
} from './model'
import {
  amountColumn,
  credit,
  dateInRange,
  debit,
  documentValues,
  headerColumns,
  headerFields,
  itemColumn,
  itemField,
  money,
  nextHeader,
  notesField,
  numberAtLeast,
  numeric,
  postTrade,
  productColumn,
  productField,
  quantityColumn,
  quantityField,
  requireRecord,
  requireWarehouse,
  select,
  statusColumn,
  stockFilters,
  unitField,
  units,
  warehouseColumn,
  warehouseField
} from './trading-shared'

const unitColumn = { key: 'unitId', label: 'Satuan', lookup: 'satuan-barang' }

export function conversionRate(
  state: DemoState,
  itemId: string,
  fromUnitId: string,
  toUnitId: string
) {
  if (fromUnitId === toUnitId) return 1
  const conversions = records(state, 'conversion').filter((row) => row.values.itemId === itemId)
  const factors = new Map([[fromUnitId, 1]])
  for (const [unitId, distance] of factors) {
    for (const { values } of conversions) {
      const from = s(values.fromUnitId)
      const to = s(values.toUnitId)
      const factor = n(values.factor)
      if (factor <= 0) continue
      if (unitId === from && !factors.has(to)) factors.set(to, distance * factor)
      if (unitId === to && !factors.has(from)) factors.set(from, distance / factor)
    }
  }
  return factors.get(toUnitId)
}

export function toStockUnits(state: DemoState, item: Row, unitId: string, quantity: number) {
  const baseUnitId = s(item.values.unitId)
  const rate = conversionRate(state, item.id, unitId || baseUnitId, baseUnitId)
  if (!rate) throw new Error(`Konversi satuan ${s(item.values.name)} belum tersedia.`)
  const converted = units(quantity * rate)
  if (converted <= 0 || !Number.isFinite(converted))
    throw new Error('Kuantitas dalam satuan dasar harus lebih besar dari nol.')
  return converted
}

export function stockUnitCost(state: DemoState, itemId: string, warehouseId: string, date: string) {
  const onHand = stockOnHand(state, itemId, warehouseId, date)
  if (!onHand) return n(findRecord(state, 'inventory-item', itemId)?.values.unitCost)
  const value = state.movements.reduce(
    (sum, movement) =>
      movement.itemId === itemId && movement.warehouseId === warehouseId && movement.date <= date
        ? sum + movement.quantity * movement.unitCost
        : sum,
    0
  )
  return Math.max(0, value / onHand)
}

function stockRequirements(lines: Values[]) {
  const requested = new Map<string, number>()
  for (const line of lines) {
    const itemId = s(line.itemId)
    requested.set(itemId, units((requested.get(itemId) ?? 0) + n(line.stockQuantity)))
  }
  return requested
}

export function requireStock(state: DemoState, warehouseId: string, date: string, lines: Values[]) {
  for (const [itemId, quantity] of stockRequirements(lines)) {
    let balance = units(stockOnHand(state, itemId, warehouseId, date) - quantity)
    const later = state.movements
      .filter(
        (movement) =>
          movement.itemId === itemId && movement.warehouseId === warehouseId && movement.date > date
      )
      .sort((a, b) => a.date.localeCompare(b.date))
    if (
      balance < 0 ||
      later.some((movement) => {
        balance = units(balance + movement.quantity)
        return balance < 0
      })
    ) {
      throw new Error(
        `Stok ${recordLabel(state, 'inventory-item', itemId)} di gudang tidak mencukupi.`
      )
    }
  }
}

export function recordStock(
  state: DemoState,
  values: Values,
  lines: Values[],
  direction: 1 | -1,
  description: string
) {
  for (const line of lines) {
    moveStock(state, {
      date: s(values.date),
      itemId: s(line.itemId),
      warehouseId: s(values.warehouseId),
      quantity: n(line.stockQuantity ?? line.quantity) * direction,
      unitCost: n(line.unitCost),
      reference: s(values.code),
      description
    })
  }
}

const inventoryAccountField: Field = {
  ...select('inventoryAccountId', 'Akun persediaan', 'daftar-akun'),
  default: 'persediaan',
  options(state, values) {
    const itemId = s(values.itemId)
    const locked = state.movements.some(move => move.itemId === itemId)
    const current = inventoryLedgerAccount(state, itemId)
    return records(state, 'daftar-akun')
      .filter(account => isInventoryLedgerAccount(state, account.id) && (!locked || account.id === current))
      .map(account => ({ value: account.id, label: `${s(account.values.code)} · ${s(account.values.name)}` }))
  }
}

const itemFields = [
  { key: 'code', label: 'Kode item', required: true },
  { key: 'name', label: 'Nama item', required: true },
  select('categoryId', 'Kategori', 'kategori-inventory'),
  unitField,
  warehouseField,
  inventoryAccountField,
  numeric('unitCost', 'Biaya standar per satuan', true),
  numeric('minimum', 'Stok minimum'),
  notesField
]

function isStockItemReferenced(state: DemoState, itemId: string) {
  return (
    state.movements.some((movement) => movement.itemId === itemId) ||
    Object.entries(state.records).some(
      ([table, entries]) =>
        table !== 'inventory-item' &&
        entries.some(
          (entry) =>
            entry.values.itemId === itemId || entry.lines?.some((line) => line.itemId === itemId)
        )
    )
  )
}

const itemForm: FormDefinition = {
  fields: itemFields,
  initial: (state, row): Values =>
    row
      ? { ...row.values, itemId: row.id, inventoryAccountId: inventoryLedgerAccount(state, row.id) }
      : {
          code: nextHeader(state, 'inventory-item', 'ITM').code,
          unitCost: 0,
          minimum: 0
        },
  submit(state, { values }, row) {
    const current = row && requireRecord(state, 'inventory-item', row.id, 'Item persediaan')
    const code = s(values.code).trim()
    const name = s(values.name).trim()
    if (!code || !name) throw new Error('Kode dan nama item wajib diisi.')
    if (
      records(state, 'inventory-item').some(
        (item) =>
          item.id !== current?.id && s(item.values.code).toLowerCase() === code.toLowerCase()
      )
    ) {
      throw new Error('Kode item sudah digunakan.')
    }
    const categoryId = requireRecord(state, 'kategori-inventory', values.categoryId, 'Kategori').id
    const unitId = requireRecord(state, 'satuan-barang', values.unitId, 'Satuan dasar').id
    const warehouseId = requireWarehouse(state, values.warehouseId)
    const currentAccount = inventoryLedgerAccount(state, current?.id ?? '')
    const inventoryAccountId = s(values.inventoryAccountId ?? currentAccount)
    if (!isInventoryLedgerAccount(state, inventoryAccountId)) throw new Error('Pilih akun aset untuk persediaan.')
    if (current && inventoryAccountId !== currentAccount && state.movements.some(move => move.itemId === current.id)) {
      throw new Error('Akun persediaan terkunci karena item sudah memiliki mutasi stok.')
    }
    if (current && unitId !== current.values.unitId && isStockItemReferenced(state, current.id)) {
      throw new Error('Satuan dasar tidak dapat diubah setelah item digunakan.')
    }
    saveRecord(
      state,
      'inventory-item',
      {
        ...current?.values,
        code,
        name,
        unitId,
        categoryId,
        warehouseId,
        inventoryAccountId,
        notes: s(values.notes),
        unitCost: money(numberAtLeast(values.unitCost, 'Biaya standar', 0)),
        minimum: units(numberAtLeast(values.minimum, 'Stok minimum', 0))
      },
      undefined,
      current?.id
    )
  }
}

export function inventoryItemRows(state: DemoState): Row[] {
  return records(state, 'inventory-item').map((row) => {
    const quantity = stockOnHand(state, row.id)
    return {
      ...row,
      values: {
        ...row.values,
        itemId: row.id,
        inventoryAccountId: inventoryLedgerAccount(state, row.id),
        quantity,
        status: quantity <= n(row.values.minimum) ? 'Stok minimum' : 'Tersedia'
      }
    }
  })
}

const conversionForm: FormDefinition = {
  fields: [
    {
      ...itemField,
      onChange: (state, value, values) => {
        values.toUnitId = s(findRecord(state, 'inventory-item', s(value))?.values.unitId)
      }
    },
    select('fromUnitId', 'Dari satuan', 'satuan-barang'),
    select('toUnitId', 'Ke satuan', 'satuan-barang'),
    numeric('factor', 'Faktor pengali'),
    { ...quantityField, label: 'Kuantitas contoh' }
  ],
  initial: (_state, row) => row?.values ?? { quantity: 1 },
  submit(state, { values }, row) {
    const itemId = requireRecord(state, 'inventory-item', values.itemId, 'Item persediaan').id
    const fromUnitId = requireRecord(state, 'satuan-barang', values.fromUnitId, 'Satuan asal').id
    const toUnitId = requireRecord(state, 'satuan-barang', values.toUnitId, 'Satuan tujuan').id
    const factor = numberAtLeast(values.factor, 'Faktor pengali', 0.000001)
    const quantity = numberAtLeast(values.quantity, 'Kuantitas contoh', 0.000001)
    if (fromUnitId === toUnitId) throw new Error('Satuan asal dan tujuan harus berbeda.')
    const existing = records(state, 'conversion').filter((entry) => entry.id !== row?.id)
    if (
      existing.some(
        ({ values: entry }) =>
          entry.itemId === itemId &&
          ((entry.fromUnitId === fromUnitId && entry.toUnitId === toUnitId) ||
            (entry.fromUnitId === toUnitId && entry.toUnitId === fromUnitId))
      )
    ) {
      throw new Error('Konversi untuk pasangan satuan tersebut sudah tersedia.')
    }
    const previous = conversionRate(
      { ...state, records: { ...state.records, conversion: existing } },
      itemId,
      fromUnitId,
      toUnitId
    )
    if (previous !== undefined && Math.abs(factor - previous) > 1e-8 * Math.max(factor, previous)) {
      throw new Error('Faktor pengali bertentangan dengan konversi yang sudah tersedia.')
    }
    const result = units(quantity * factor)
    if (!Number.isFinite(result) || result <= 0)
      throw new Error('Hasil konversi harus lebih besar dari nol.')
    saveRecord(
      state,
      'conversion',
      { itemId, fromUnitId, toUnitId, factor, quantity, result },
      undefined,
      row?.id
    )
  }
}

export function stockCardRows(state: DemoState, filters: Values = {}): Row[] {
  const balances = new Map<string, number>()
  const rows: Row[] = []
  for (const movement of [...state.movements].sort((a, b) => a.date.localeCompare(b.date))) {
    const { id, ...values } = movement
    const key = JSON.stringify([values.itemId, values.warehouseId])
    const balance = units((balances.get(key) ?? 0) + values.quantity)
    balances.set(key, balance)
    if (
      dateInRange(values.date, filters) &&
      (!filters.itemId || filters.itemId === values.itemId) &&
      (!filters.warehouseId || filters.warehouseId === values.warehouseId)
    ) {
      rows.push({
        id,
        values: {
          ...values,
          balance,
          incoming: Math.max(0, values.quantity),
          outgoing: Math.max(0, -values.quantity)
        }
      })
    }
  }
  return rows
}

const stockCardColumns: PageDefinition['columns'] = [
  { key: 'date', label: 'Tanggal', format: 'date' },
  { key: 'reference', label: 'Referensi' },
  itemColumn,
  warehouseColumn,
  { key: 'description', label: 'Keterangan' },
  { key: 'incoming', label: 'Masuk', format: 'quantity' },
  { key: 'outgoing', label: 'Keluar', format: 'quantity' },
  { key: 'balance', label: 'Saldo stok', format: 'quantity' }
]

function countStock(
  state: DemoState,
  itemId: string,
  warehouseId: string,
  date: string,
  physicalQuantity: number
) {
  const bookQuantity = stockOnHand(state, itemId, warehouseId, date)
  return { bookQuantity, difference: units(physicalQuantity - bookQuantity) }
}

const countPreviewColumns: PageDefinition['columns'] = [
  unitColumn,
  { key: 'bookQuantity', label: 'Stok buku', format: 'quantity' },
  { key: 'physicalQuantity', label: 'Stok fisik', format: 'quantity' },
  { ...quantityColumn, label: 'Selisih' }
]

function countPreview(state: DemoState, { values }: FormData) {
  const preview = { title: 'Perbandingan stok', columns: countPreviewColumns, rows: [] as Row[] }
  const item = findRecord(state, 'inventory-item', s(values.itemId))
  const warehouse = findRecord(state, 'gudang', s(values.warehouseId))
  if (!item || !warehouse || !values.date) {
    return { ...preview, note: 'Pilih tanggal, item, dan gudang untuk melihat stok buku.' }
  }
  const physical = Number(values.physicalQuantity)
  const counted = values.physicalQuantity !== '' && Number.isFinite(physical) && physical >= 0
  const physicalQuantity = counted ? units(physical) : 0
  const { bookQuantity, difference } = countStock(
    state,
    item.id,
    warehouse.id,
    s(values.date),
    physicalQuantity
  )
  preview.rows.push({
    id: item.id,
    values: {
      unitId: item.values.unitId,
      bookQuantity,
      physicalQuantity: counted ? physicalQuantity : '',
      quantity: counted ? difference : ''
    }
  })
  return preview
}

function submitCount(state: DemoState, { values: input }: FormData) {
  const values = documentValues(state, 'stock-opname', 'OPN', input)
  const itemId = requireRecord(state, 'inventory-item', values.itemId, 'Item persediaan').id
  const warehouseId = requireWarehouse(state, values.warehouseId)
  const date = s(values.date)
  const physicalQuantity = units(numberAtLeast(values.physicalQuantity, 'Stok fisik', 0))
  const { bookQuantity, difference } = countStock(
    state,
    itemId,
    warehouseId,
    date,
    physicalQuantity
  )
  const unitCost = stockUnitCost(state, itemId, warehouseId, date)
  const inventoryAccountId = inventoryLedgerAccount(state, itemId)
  const amount = money(difference * unitCost)
  if (difference < 0)
    requireStock(state, warehouseId, date, [{ itemId, stockQuantity: -difference }])
  if (amount > 0)
    postTrade(state, 'stock-opname', values, 'Penyesuaian opname', [
      debit(inventoryAccountId, amount),
      credit('selisih-stok', amount)
    ])
  if (amount < 0)
    postTrade(state, 'stock-opname', values, 'Penyesuaian opname', [
      debit('selisih-stok', -amount),
      credit(inventoryAccountId, -amount)
    ])
  if (difference) {
    recordStock(
      state,
      { ...values, warehouseId },
      [{ itemId, stockQuantity: Math.abs(difference), unitCost }],
      difference > 0 ? 1 : -1,
      'Penyesuaian opname'
    )
  }
  saveRecord(state, 'stock-opname', {
    ...values,
    warehouseId,
    itemId,
    bookQuantity,
    physicalQuantity,
    quantity: difference,
    amount,
    status: 'Dibukukan'
  })
}

function productionIngredients(state: DemoState, product: Row, quantity: number): Values[] {
  if (!product.lines?.length) throw new Error('Lengkapi komposisi pada master produk.')
  return product.lines.map((line) => {
    const item = requireRecord(state, 'inventory-item', line.itemId, 'Bahan produksi')
    if (item.id === product.values.itemId)
      throw new Error('Barang jadi tidak dapat menjadi bahan untuk produk yang sama.')
    const used = numberAtLeast(line.quantity, 'Kuantitas bahan', 0.000001) * quantity
    const stockQuantity = toStockUnits(state, item, s(line.unitId), used)
    return {
      ...line,
      itemId: item.id,
      quantity: units(used),
      stockQuantity
    }
  })
}

const productionPreviewColumns: PageDefinition['columns'] = [
  { ...itemColumn, label: 'Bahan' },
  { ...unitColumn, label: 'Satuan dasar' },
  { key: 'required', label: 'Dibutuhkan', format: 'quantity' },
  { key: 'available', label: 'Stok gudang', format: 'quantity' },
  statusColumn
]

function productionPreview(state: DemoState, { values }: FormData) {
  const preview = { title: 'Kebutuhan bahan', columns: productionPreviewColumns, rows: [] as Row[] }
  const product = findRecord(state, 'produk', s(values.productId))
  const warehouse = findRecord(state, 'gudang', s(values.warehouseId))
  const quantity = units(n(values.quantity))
  if (!product || !warehouse || !values.date || quantity <= 0) {
    return {
      ...preview,
      note: 'Pilih tanggal, produk, gudang, dan kuantitas untuk menghitung kebutuhan bahan.'
    }
  }
  try {
    for (const [itemId, required] of stockRequirements(
      productionIngredients(state, product, quantity)
    )) {
      const available = stockOnHand(state, itemId, warehouse.id, s(values.date))
      preview.rows.push({
        id: itemId,
        values: {
          itemId,
          unitId: s(findRecord(state, 'inventory-item', itemId)?.values.unitId),
          required,
          available,
          status: available < required ? 'Stok kurang' : 'Cukup'
        }
      })
    }
    return preview
  } catch (error) {
    return {
      ...preview,
      note: error instanceof Error ? error.message : 'Kebutuhan bahan belum dapat dihitung.'
    }
  }
}

function submitProduction(state: DemoState, { values: input }: FormData) {
  const values = documentValues(state, 'production', 'PRD', input)
  const product = requireRecord(state, 'produk', values.productId, 'Produk')
  if (!s(product.values.itemId)) throw new Error('Produksi memerlukan produk dengan item persediaan.')
  const finished = requireRecord(
    state,
    'inventory-item',
    product.values.itemId,
    'Item barang jadi pada master produk'
  )
  const warehouseId = requireWarehouse(state, values.warehouseId)
  const date = s(values.date)
  const quantity = units(numberAtLeast(values.quantity, 'Kuantitas produksi', 0.000001))
  const ingredients: Values[] = productionIngredients(state, product, quantity).map((line) => ({
    ...line,
    unitCost: stockUnitCost(state, s(line.itemId), warehouseId, date)
  }))
  requireStock(state, warehouseId, date, ingredients)
  const totalCost = ingredients.reduce(
    (sum, line) => sum + n(line.stockQuantity) * n(line.unitCost),
    0
  )
  const output = {
    itemId: finished.id,
    stockQuantity: quantity,
    unitCost: totalCost / quantity
  }
  const outputAccount = inventoryLedgerAccount(state, finished.id)
  let accruedCost = 0
  const transfers = ingredients.flatMap(line => {
    const account = inventoryLedgerAccount(state, s(line.itemId))
    const previous = money(accruedCost)
    accruedCost += n(line.stockQuantity) * n(line.unitCost)
    const amount = money(accruedCost) - previous
    return account === outputAccount || !amount ? [] : [credit(account, amount)]
  })
  if (transfers.length) {
    postTrade(state, 'production', values, 'Pemindahan biaya produksi', [
      debit(outputAccount, transfers.reduce((sum, line) => sum + line.credit, 0)),
      ...transfers
    ])
  }
  recordStock(state, { ...values, warehouseId }, ingredients, -1, 'Pemakaian bahan produksi')
  recordStock(state, { ...values, warehouseId }, [output], 1, 'Hasil produksi')
  saveRecord(
    state,
    'production',
    {
      ...values,
      warehouseId,
      itemId: finished.id,
      productId: product.id,
      quantity,
      amount: money(totalCost),
      status: 'Dibukukan'
    },
    ingredients
  )
}

export const inventoryPages: Record<string, PageDefinition> = {
  'inventory-item': {
    description: 'Kelola item persediaan, akun aset, biaya standar, satuan dasar, dan batas stok minimum.',
    note: 'Akun persediaan dipilih di sini dan terkunci setelah mutasi stok pertama.',
    columns: [
      { key: 'code', label: 'Kode' },
      { key: 'name', label: 'Nama item' },
      { key: 'categoryId', label: 'Kategori', lookup: 'kategori-inventory' },
      unitColumn,
      { ...warehouseColumn, label: 'Gudang utama' },
      { ...quantityColumn, label: 'Stok total' },
      { key: 'minimum', label: 'Minimum', format: 'quantity' },
      { key: 'unitCost', label: 'Biaya standar', format: 'money' },
      { key: 'inventoryAccountId', label: 'Akun persediaan', lookup: 'daftar-akun' },
      statusColumn
    ],
    rows: inventoryItemRows,
    create: itemForm,
    edit: itemForm
  },
  conversion: {
    description:
      'Atur faktor pengali untuk pembelian dan komposisi produksi yang memakai satuan berbeda.',
    columns: [
      itemColumn,
      { key: 'fromUnitId', label: 'Dari satuan', lookup: 'satuan-barang' },
      { key: 'toUnitId', label: 'Ke satuan', lookup: 'satuan-barang' },
      { key: 'factor', label: 'Faktor', format: 'quantity' },
      quantityColumn,
      { key: 'result', label: 'Hasil konversi', format: 'quantity' }
    ],
    create: conversionForm,
    edit: conversionForm
  },
  'stock-card': {
    description: 'Telusuri barang masuk, barang keluar, dan saldo berjalan per item dan gudang.',
    columns: stockCardColumns,
    rows: stockCardRows,
    selectRows: stockCardRows,
    filters: stockFilters,
    report: true
  },
  'stock-opname': {
    description:
      'Bandingkan stok fisik dengan saldo buku dan bukukan selisihnya di gudang yang dihitung.',
    columns: [
      ...headerColumns,
      itemColumn,
      warehouseColumn,
      { key: 'bookQuantity', label: 'Stok buku', format: 'quantity' },
      { key: 'physicalQuantity', label: 'Stok fisik', format: 'quantity' },
      { ...quantityColumn, label: 'Selisih' },
      { ...amountColumn, label: 'Nilai selisih' },
      statusColumn
    ],
    create: {
      fields: [
        ...headerFields,
        itemField,
        warehouseField,
        numeric('physicalQuantity', 'Stok fisik'),
        notesField
      ],
      initial: (state) => nextHeader(state, 'stock-opname', 'OPN'),
      preview: countPreview,
      submit: submitCount
    },
    filters: stockFilters
  },
  production: {
    description: 'Gunakan komposisi produk untuk mengeluarkan bahan baku dan menerima barang jadi.',
    columns: [
      ...headerColumns,
      productColumn,
      warehouseColumn,
      quantityColumn,
      { ...amountColumn, label: 'Biaya produksi' },
      statusColumn
    ],
    create: {
      fields: [...headerFields, {
        ...productField,
        options: state => recordOptions(state, 'produk').filter(option =>
          !!s(findRecord(state, 'produk', option.value)?.values.itemId))
      }, warehouseField, quantityField, notesField],
      initial: (state) => nextHeader(state, 'production', 'PRD'),
      preview: productionPreview,
      submit: submitProduction
    }
  }
}
