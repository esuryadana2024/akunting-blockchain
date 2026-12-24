<script setup lang="ts">
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, routerKey } from 'vue-router'
import { groups } from './navigation'
import { currentAccount, pagePermission, refreshActionAccount } from './accountAccess'
import { useDemo } from './store'
import { downloadFile } from './reporting'
import { today, validateSnapshot, type DemoState } from './model'
import './module.css'

const props = defineProps<{ pageKey: string; title: string; enforceAccount?: boolean }>()
const router = inject(routerKey, undefined)
let mounted = true
onBeforeUnmount(() => { mounted = false })
const checking = ref(false)
const { state, restore, warning } = useDemo()
const isBackup = computed(() => props.pageKey === 'cadangkan-data')
const reports = groups.find(group => group.key === 'laporan')?.items.filter(item => item.key !== 'cetak-ekspor') ?? []
const pending = ref<DemoState>()
const fileName = ref('')
const error = ref('')
const message = ref('')
let fileRevision = 0
watch(isBackup, () => {
  ++fileRevision
  pending.value = undefined
  message.value = ''
  error.value = ''
})

async function useBackup(action: () => void) {
  if (checking.value) return
  if (!props.enforceAccount) {
    action()
    return
  }

  const startRoute = router?.currentRoute.value
  const accountId = currentAccount.value?.id
  const stillOnPage = () => mounted && isBackup.value && startRoute === router?.currentRoute.value
  error.value = ''
  checking.value = true
  try {
    const account = await refreshActionAccount(router)
    if (!stillOnPage()) return
    if (account && account.id === accountId && pagePermission(account, props.pageKey) === 'edit') action()
    else error.value = 'Hak akses atau sesi akun berubah. Cadangan tidak diproses.'
  } catch (failure) {
    if (stillOnPage()) error.value = failure instanceof Error ? failure.message : 'Hak akses tidak dapat diperiksa.'
  } finally {
    checking.value = false
  }
}

function downloadBackup() {
  void useBackup(() => {
    downloadFile('sia-umkm-' + today() + '.json', JSON.stringify(state.value, null, 2), 'application/json')
  })
}

async function selectFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  const revision = ++fileRevision
  pending.value = undefined
  message.value = ''
  error.value = ''
  if (!file) return
  input.value = ''
  try {
    if (file.size > 8 * 1024 * 1024) throw new Error('Ukuran cadangan melebihi 8 MB.')
    const snapshot = validateSnapshot(JSON.parse(await file.text()))
    if (revision !== fileRevision) return
    pending.value = snapshot
    fileName.value = file.name
  } catch (failure) {
    if (revision !== fileRevision) return
    error.value = failure instanceof SyntaxError ? 'Berkas bukan JSON yang valid.'
      : failure instanceof Error ? failure.message : 'Berkas gagal dibaca.'
  }
}

function applyBackup() {
  const snapshot = pending.value
  if (!snapshot) return
  void useBackup(() => {
    if (pending.value !== snapshot) return
    try {
      restore(snapshot)
      pending.value = undefined
      error.value = ''
      message.value = 'Cadangan dipulihkan.'
    } catch (failure) {
      error.value = failure instanceof Error ? failure.message : 'Cadangan gagal dipulihkan.'
    }
  })
}
</script>

<template>
  <section class="sia-page">
    <header class="sia-page-heading">
      <div>
        <h1>{{ title }}</h1>
        <p v-if="isBackup">Simpan salinan data demo atau muat kembali cadangan dari perangkat.</p>
        <p v-else>Pilih laporan, atur filternya, lalu cetak atau unduh hasil sebagai CSV.</p>
      </div>
    </header>
    <template v-if="isBackup">
      <p v-if="error" class="sia-notice sia-notice--error" role="alert">{{ error }}</p>
      <p v-if="warning" class="sia-notice" role="status">{{ warning }}</p>
      <p v-if="message" class="sia-notice sia-notice--success" role="status">{{ message }}</p>
      <div class="sia-tools-layout">
        <div class="sia-panel sia-editor">
          <h2>Cadangkan data</h2><p>Unduh transaksi, pengaturan, dan data master dalam satu berkas JSON.</p>
          <div><button type="button" class="sia-button sia-button--primary" :disabled="checking" @click="downloadBackup">
            <i class="las la-download" aria-hidden="true"></i> Unduh cadangan
          </button></div>
        </div>
        <div class="sia-panel sia-editor">
          <h2>Pulihkan data</h2><p>Memulihkan cadangan akan mengganti seluruh data demo di browser ini.</p>
          <div class="sia-field">
            <label for="sia-backup">Pilih cadangan JSON</label>
            <input id="sia-backup" type="file" accept=".json,application/json" :disabled="checking" @change="selectFile" />
          </div>
          <template v-if="pending">
            <p class="sia-notice">Cadangan <strong>{{ fileName }}</strong> siap digunakan.</p>
            <div class="sia-heading-actions">
              <button type="button" class="sia-button sia-button--primary" :disabled="checking" @click="applyBackup">Ganti data dengan cadangan</button>
              <button type="button" class="sia-button sia-button--secondary" :disabled="checking" @click="pending = undefined">Batal</button>
            </div>
          </template>
        </div>
      </div>
    </template>
    <div v-else class="sia-panel sia-editor">
      <h2>Daftar laporan</h2>
      <ul class="sia-report-links">
        <li v-for="report in reports" :key="report.key">
          <RouterLink :to="report.path">{{ report.label }} <i class="las la-angle-right" aria-hidden="true"></i></RouterLink>
        </li>
      </ul>
    </div>
  </section>
</template>
