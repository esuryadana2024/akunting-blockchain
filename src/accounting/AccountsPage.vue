<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { currentAccount, listAccounts, permissionGroups, saveAccount, type Account, type PagePermission } from './accountAccess'
import './module.css'

type Draft = Omit<Account, 'id' | 'permissions'> & { id?: number; password: string; permissions: Record<string, PagePermission | ''> }

const accounts = ref<Account[]>([])
const draft = ref<Draft>()
const editingSelf = computed(() => draft.value?.id !== undefined && draft.value.id === currentAccount.value?.id)
const initialPermissionGroups = ref<string[]>([])
const editor = ref<HTMLElement>()
const addButton = ref<HTMLButtonElement>()
const loading = ref(false)
const saving = ref(false)
const loadError = ref('')
const saveError = ref('')
const success = ref('')
let editorTrigger: HTMLElement | undefined

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    accounts.value = await listAccounts()
  } catch (failure) {
    loadError.value = failure instanceof Error ? failure.message : 'Daftar akun gagal dimuat.'
  } finally {
    loading.value = false
  }
}

async function openEditor(account?: Account, event?: MouseEvent) {
  editorTrigger = event?.currentTarget as HTMLElement | undefined
  draft.value = account
    ? { ...account, password: '', permissions: { ...account.permissions } }
    : { name: '', email: '', password: '', role: 'member', active: true, permissions: {} }
  initialPermissionGroups.value = permissionGroups
    .filter(group => group.items.some(item => !!account?.permissions[item.key]))
    .map(group => group.key)
  saveError.value = ''
  success.value = ''
  await nextTick()
  editor.value?.focus()
}

async function closeEditor() {
  draft.value = undefined
  saveError.value = ''
  await nextTick()
  if (editorTrigger?.isConnected) editorTrigger.focus()
  else addButton.value?.focus()
}

async function submit() {
  if (saving.value || !draft.value) return
  const { id, name, email, password, role, active, permissions } = draft.value
  saving.value = true
  saveError.value = ''
  try {
    const selected: Account['permissions'] = {}
    if (role === 'member') {
      for (const { key } of permissionGroups.flatMap(group => group.items)) {
        const value = permissions[key]
        if (value) selected[key] = value
      }
    }
    const account = await saveAccount(id, {
      name: name.trim(), email: email.trim(), role, active, permissions: selected,
      ...(password ? { password } : {}),
    })
    if (id === undefined) accounts.value.push(account)
    else accounts.value = accounts.value.map(existing => existing.id === id ? account : existing)
    success.value = id === undefined ? 'Akun berhasil dibuat.' : 'Perubahan akun disimpan.'
    await closeEditor()
  } catch (failure) {
    saveError.value = failure instanceof Error ? failure.message : 'Akun gagal disimpan.'
  } finally {
    saving.value = false
  }
}

onMounted(() => { void load() })
</script>

<template>
  <section class="sia-page" aria-labelledby="sia-accounts-title">
    <header class="sia-page-heading">
      <div>
        <h1 id="sia-accounts-title">Pengguna dan Hak Akses</h1>
        <p>Kelola akun serta tentukan halaman yang boleh dilihat atau diubah setiap pengguna.</p>
      </div>
      <button ref="addButton" class="sia-button sia-button--primary" type="button" :disabled="saving || loading || !!loadError"
        @click="openEditor(undefined, $event)">
        <i class="las la-user-plus" aria-hidden="true"></i> Tambah akun
      </button>
    </header>
    <p v-if="success" class="sia-notice sia-notice--success" role="status">{{ success }}</p>

    <div v-if="draft" ref="editor" class="sia-panel sia-editor" tabindex="-1">
      <h2>{{ draft.id === undefined ? 'Tambah akun' : 'Ubah akun' }}</h2>
      <form :aria-busy="saving" @submit.prevent="submit">
        <fieldset class="sia-account-fields" :disabled="saving">
          <div class="sia-fields">
            <div class="sia-field">
              <label for="sia-account-name">Nama</label>
              <input id="sia-account-name" v-model="draft.name" name="name" maxlength="120" required />
            </div>
            <div class="sia-field">
              <label for="sia-account-email">Email</label>
              <input id="sia-account-email" v-model="draft.email" type="email" name="email" maxlength="255" required />
            </div>
            <div class="sia-field">
              <label for="sia-account-password">{{ draft.id === undefined ? 'Kata sandi' : 'Kata sandi baru' }}</label>
              <input id="sia-account-password" v-model="draft.password" type="password" name="password"
                autocomplete="new-password" minlength="12" maxlength="72" :required="draft.id === undefined" />
              <small v-if="draft.id === undefined">Gunakan minimal 12 karakter.</small>
              <small v-else>Kosongkan untuk mempertahankan kata sandi saat ini. Kata sandi baru minimal 12 karakter.</small>
            </div>
            <div class="sia-field">
              <label for="sia-account-role">Peran</label>
              <select id="sia-account-role" v-model="draft.role" name="role" :disabled="editingSelf">
                <option value="member">Anggota</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div class="sia-field">
              <label for="sia-account-status">Status</label>
              <select id="sia-account-status" v-model="draft.active" name="active" :disabled="editingSelf">
                <option :value="true">Aktif</option>
                <option :value="false">Nonaktif</option>
              </select>
            </div>
          </div>

          <fieldset v-if="draft.role === 'member'" class="sia-lines sia-account-permissions">
            <legend>Hak akses halaman</legend>
            <p>Izin Ubah mencakup izin Lihat dan tindakan pada halaman tersebut.</p>
            <details v-for="group in permissionGroups" :key="group.key" :open="initialPermissionGroups.includes(group.key)">
              <summary>{{ group.label }}</summary>
              <div v-for="item in group.items" :key="item.key" class="sia-field sia-permission-row">
                <label :for="`sia-permission-${item.key}`">{{ item.label }}</label>
                <select :id="`sia-permission-${item.key}`" :value="draft.permissions[item.key] ?? ''"
                  @change="draft.permissions[item.key] = ($event.target as HTMLSelectElement).value as PagePermission | ''">
                  <option value="">Tanpa akses</option>
                  <option value="view">Lihat</option>
                  <option value="edit">Ubah</option>
                </select>
              </div>
            </details>
          </fieldset>
          <p v-else>Administrator memiliki akses ke seluruh halaman dan dapat mengelola akun.</p>
        </fieldset>
        <p v-if="saveError" class="sia-notice sia-notice--error" role="alert">{{ saveError }}</p>
        <div class="sia-heading-actions">
          <button class="sia-button sia-button--primary" type="submit" :disabled="saving">
            {{ saving ? 'Menyimpan…' : 'Simpan akun' }}
          </button>
          <button class="sia-button sia-button--secondary" type="button" :disabled="saving" @click="closeEditor">
            Batal
          </button>
        </div>
      </form>
    </div>

    <div v-if="loading" class="sia-notice" role="status">Memuat daftar akun…</div>
    <div v-else-if="loadError" class="sia-panel sia-editor sia-account-error">
      <p class="sia-notice sia-notice--error" role="alert">{{ loadError }}</p>
      <button class="sia-button sia-button--secondary" type="button" @click="load">Coba lagi</button>
    </div>
    <div v-else class="sia-panel">
      <div class="sia-table-wrap">
        <table class="sia-table" aria-label="Daftar akun">
          <thead>
            <tr>
              <th scope="col">Nama</th>
              <th scope="col">Email</th>
              <th scope="col">Peran</th>
              <th scope="col">Status</th>
              <th scope="col">Tindakan</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="account in accounts" :key="account.id">
              <td><strong>{{ account.name }}</strong><small v-if="account.id === currentAccount?.id">Akun Anda</small></td>
              <td>{{ account.email }}</td>
              <td>{{ account.role === 'admin' ? 'Administrator' : 'Anggota' }}</td>
              <td><span class="sia-status" :class="{ 'sia-status--inactive': !account.active }">{{ account.active ? 'Aktif' : 'Nonaktif' }}</span></td>
              <td>
                <button class="sia-link-button" type="button" :disabled="saving" :aria-label="`Ubah akun ${account.name}`"
                  @click="openEditor(account, $event)">Ubah</button>
              </td>
            </tr>
            <tr v-if="!accounts.length"><td class="sia-empty" colspan="5">Belum ada akun.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<style scoped>
.sia-account-fields { display: grid; min-width: 0; gap: 16px; margin: 0; padding: 0; border: 0; }
.sia-account-permissions > p { margin-bottom: 10px; }
.sia-account-permissions details { margin-bottom: 6px; border: 1px solid var(--sia-line); border-radius: 8px; }
.sia-account-permissions summary { padding: 8px 12px; color: var(--sia-ink); font-weight: 660; cursor: pointer; }

.sia-permission-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(115px, 155px);
  align-items: center;
  gap: 10px;
  padding: 7px 12px;
  border-top: 1px solid var(--sia-line);
}

.sia-permission-row label { margin: 0; }
.sia-account-fields small, .sia-table td small { display: block; margin-top: 3px; color: var(--sia-muted); }
.sia-status--inactive { background: #eef0ef; color: #52655c; }
.sia-account-error { display: grid; justify-items: start; gap: 12px; }
</style>
