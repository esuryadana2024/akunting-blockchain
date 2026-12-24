import { shallowReadonly, shallowRef } from 'vue'
import { migratePaymentMethods, newId, saveRecord, seedDemo, today, validateSnapshot, type DemoState } from './model'
import { seedTrading } from './trading'
import { bookkeepingPages } from './bookkeeping'

const storageKey = 'sia-umkm-demo-v1'
type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>

function clone(state: DemoState): DemoState {
  return JSON.parse(JSON.stringify(state))
}

export function createDemoStore(storage: StorageAccess | undefined, seed: () => DemoState) {
  const warning = shallowRef('')
  let savedSnapshot: string | null = null
  function load(): DemoState {
    try {
      savedSnapshot = storage?.getItem(storageKey) ?? null
      if (savedSnapshot) return migratePaymentMethods(validateSnapshot(JSON.parse(savedSnapshot)))
    } catch {
      warning.value = 'Data demo tersimpan tidak dapat dimuat. Anda dapat memulihkan cadangan yang valid.'
    }
    return seed()
  }
  const current = shallowRef(load())

  function commit(state: DemoState): void {
    validateSnapshot(state)
    if (storage) {
      const serialized = JSON.stringify(state)
      if (storage.getItem(storageKey) !== savedSnapshot) {
        throw new Error('Data sudah berubah di tab lain. Muat ulang halaman sebelum menyimpan.')
      }
      storage.setItem(storageKey, serialized)
      savedSnapshot = serialized
    }
    current.value = state
    warning.value = ''
  }

  return {
    state: shallowReadonly(current),
    warning: shallowReadonly(warning),
    transact(change: (draft: DemoState) => void, description?: string) {
      const draft = clone(current.value)
      change(draft)
      if (description) draft.activity.push({ id: newId(), date: today(), description })
      commit(draft)
    },
    restore(snapshot: unknown) {
      const restored = clone(migratePaymentMethods(validateSnapshot(snapshot)))
      restored.activity.push({ id: newId(), date: today(), description: 'Cadangan data demo dipulihkan' })
      commit(restored)
    }
  }
}

let demo: ReturnType<typeof createDemoStore> | undefined
function browserSeed() {
  const state = seedDemo()
  saveRecord(state, 'conversion', {
    itemId: 'raw-1', fromUnitId: 'unit-g', toUnitId: 'unit-kg', factor: 0.001, quantity: 1000, result: 1
  })
  saveRecord(state, 'pengguna', { name: 'Dewi Lestari', email: 'halo@example.com', role: 'Pemilik', status: 'Aktif' })
  seedTrading(state)
  bookkeepingPages['penambahan-aset'].create?.submit(state, { values: {
    name: 'Mesin Penggiling Kopi', code: 'AST-001', date: today(), cost: 3_600_000, residual: 0,
    usefulMonths: 36, bankId: 'bank-1'
  }, lines: [] })
  return state
}

export function useDemo() {
  if (demo) return demo
  let storage: StorageAccess | undefined
  try {
    if (typeof window !== 'undefined') storage = window.localStorage
  } catch {
    // Keep a working session when the browser disables storage.
  }
  demo = createDemoStore(storage, browserSeed)
  return demo
}
