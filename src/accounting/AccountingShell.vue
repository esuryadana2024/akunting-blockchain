<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import '../assets/icons/line-awesome/css/line-awesome.min.css'
import './shell.css'
import { groups } from './navigation'
import { accountHome, currentAccount, pagePermission, signOut, visibleGroups } from './accountAccess'

const icons: Record<string, string> = {
  dashboard: 'la-home',
  'data-master': 'la-layer-group',
  penjualan: 'la-shopping-bag',
  pembelian: 'la-shopping-cart',
  inventory: 'la-boxes',
  akuntansi: 'la-book',
  'aset-tetap': 'la-building',
  laporan: 'la-chart-bar',
  pengaturan: 'la-cog',
}

const route = useRoute()
const router = useRouter()
const enforceAccount = computed(() => route.meta.enforceAccount === true)
const availableGroups = computed(() => enforceAccount.value ? visibleGroups(currentAccount.value) : groups)
const activeGroup = computed(() => availableGroups.value.find(group => group.items.some(item =>
  route.meta.pageKey ? item.key === route.meta.pageKey : item.path === route.path)))
const home = computed(() => enforceAccount.value ? accountHome(currentAccount.value) : '/')
const mayManageAccounts = computed(() => !enforceAccount.value || pagePermission(currentAccount.value, 'pengguna'))
const mayOpenPage = computed(() => !enforceAccount.value || (currentAccount.value &&
  (!route.meta.pageKey || pagePermission(currentAccount.value, route.meta.pageKey))))
const signingOut = ref(false)
const signOutError = ref('')
const activeItem = computed(() => activeGroup.value?.items.find(item =>
  route.meta.pageKey ? item.key === route.meta.pageKey : item.path === route.path))
const expandedGroup = ref<string>()
const drawerOpen = ref(false)
const menuTrigger = ref<HTMLButtonElement>()
const menuClose = ref<HTMLButtonElement>()
const sidebar = ref<HTMLElement>()
const main = ref<HTMLElement>()

async function openDrawer() {
  drawerOpen.value = true
  await nextTick()
  menuClose.value?.focus()
}

async function closeDrawer(returnFocus = true) {
  if (!drawerOpen.value) return
  drawerOpen.value = false
  await nextTick()
  if (returnFocus) menuTrigger.value?.focus()
  else main.value?.focus({ preventScroll: true })
}

function handleKeydown(event: KeyboardEvent) {
  if (!drawerOpen.value) return
  if (event.key === 'Escape') {
    event.preventDefault()
    void closeDrawer()
  }
  if (event.key !== 'Tab' || !sidebar.value) return
  const focusable = Array.from(sidebar.value.querySelectorAll<HTMLElement>('a[href], button')).filter(
    (element) => element.getClientRects().length > 0,
  )
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
    event.preventDefault()
    const target = event.shiftKey ? last : first
    target?.focus()
  }
}

function handleResize() {
  if (window.innerWidth > 860) void closeDrawer(false)
}

async function logout() {
  if (signingOut.value) return
  signingOut.value = true
  signOutError.value = ''
  try {
    await signOut()
    await router.replace({ name: 'sia-login' })
  } catch (failure) {
    signOutError.value = failure instanceof Error ? failure.message : 'Tidak dapat keluar. Coba lagi.'
  } finally {
    signingOut.value = false
  }
}

watch(() => route.path, () => {
  expandedGroup.value = activeGroup.value?.key
  void closeDrawer(false)
}, { immediate: true })

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', handleResize)
})
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="sia-app" :class="{ 'sia-app--drawer-open': drawerOpen }">
    <a class="sia-skip" href="#sia-main" :inert="drawerOpen">Lewati ke konten</a>
    <div v-if="drawerOpen" class="sia-backdrop" aria-hidden="true" @click="closeDrawer()"></div>
    <aside
      id="sia-navigation"
      ref="sidebar"
      class="sia-sidebar"
      :role="drawerOpen ? 'dialog' : undefined"
      :aria-modal="drawerOpen ? true : undefined"
      :aria-label="drawerOpen ? 'Menu aplikasi' : undefined"
    >
      <div class="sia-brand-row">
        <RouterLink class="sia-brand" :to="home" @click="closeDrawer(false)">
          <span class="sia-brand-mark" aria-hidden="true"><i class="las la-book-open"></i></span>
          <span><strong>SIA UMKM</strong><small>Sistem Informasi Akuntansi</small></span>
        </RouterLink>
        <button ref="menuClose" class="sia-drawer-close" type="button" aria-label="Tutup menu" @click="closeDrawer()">
          <i class="las la-times" aria-hidden="true"></i>
        </button>
      </div>

      <nav class="sia-nav" aria-label="Navigasi utama">
        <ul class="sia-nav-groups">
          <li v-for="group in availableGroups" :key="group.key">
            <RouterLink v-if="group.key === 'dashboard'" to="/" class="sia-nav-group" exact-active-class="sia-nav-group--active" @click="closeDrawer(false)">
              <i class="las" :class="icons[group.key]" aria-hidden="true"></i>
              <span>{{ group.label }}</span>
            </RouterLink>
            <template v-else>
              <button
                type="button"
                class="sia-nav-group"
                :class="{ 'sia-nav-group--active': group.key === activeGroup?.key }"
                :aria-expanded="expandedGroup === group.key"
                :aria-controls="`sia-menu-${group.key}`"
                @click="expandedGroup = expandedGroup === group.key ? undefined : group.key"
              >
                <i class="las" :class="icons[group.key]" aria-hidden="true"></i>
                <span>{{ group.label }}</span>
                <i class="las la-angle-down sia-nav-chevron" aria-hidden="true"></i>
              </button>
              <ul :id="`sia-menu-${group.key}`" v-show="expandedGroup === group.key" class="sia-nav-items">
                <li v-for="item in group.items" :key="item.key">
                  <RouterLink :to="item.path" exact-active-class="sia-nav-item--active" @click="closeDrawer(false)">{{ item.label }}</RouterLink>
                </li>
              </ul>
            </template>
          </li>
        </ul>
      </nav>

      <div class="sia-sidebar-note">
        <i class="las la-database" aria-hidden="true"></i>
        <span><strong>Penyimpanan lokal</strong><small>Data tersimpan di browser ini</small></span>
      </div>
    </aside>

    <div class="sia-workspace" :inert="drawerOpen">
      <header class="sia-topbar">
        <button
          ref="menuTrigger"
          class="sia-menu-trigger"
          type="button"
          aria-label="Buka menu"
          :aria-expanded="drawerOpen"
          aria-controls="sia-navigation"
          @click="openDrawer"
        >
          <i class="las la-bars" aria-hidden="true"></i>
        </button>
        <div class="sia-crumb" aria-label="Halaman saat ini">
          <span v-if="activeGroup && activeGroup.key !== 'dashboard'" class="sia-crumb-group">{{ activeGroup.label }} <i class="las la-angle-right" aria-hidden="true"></i></span>
          <strong>{{ activeItem?.label ?? (route.name === 'sia-access-denied' ? 'Akses dibatasi' : 'SIA UMKM') }}</strong>
        </div>
        <div class="sia-topbar-end">
          <span class="sia-demo-badge"><span aria-hidden="true"></span> Data demo</span>
          <RouterLink v-if="mayManageAccounts" class="sia-settings-link" to="/pengaturan/pengguna" aria-label="Pengguna dan hak akses" title="Pengguna dan hak akses">
            <i class="las la-user" aria-hidden="true"></i>
          </RouterLink>
          <template v-if="currentAccount && enforceAccount">
            <span class="sia-account-name" :title="currentAccount.name">{{ currentAccount.name }}</span>
            <button class="sia-sign-out" type="button" aria-label="Keluar" :disabled="signingOut" @click="logout">
              <i class="las la-sign-out-alt" aria-hidden="true"></i>
              <span>{{ signingOut ? 'Keluar…' : 'Keluar' }}</span>
            </button>
          </template>
        </div>
      </header>
      <main id="sia-main" ref="main" class="sia-content" tabindex="-1">
        <p v-if="signOutError" class="sia-sign-out-error" role="alert">{{ signOutError }}</p>
        <RouterView v-if="mayOpenPage" />
      </main>
    </div>
  </div>
</template>

<style scoped>
.sia-account-name {
  display: block;
  max-width: 155px;
  overflow: hidden;
  color: var(--sia-ink);
  font-weight: 640;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sia-sign-out {
  display: inline-flex;
  min-height: 36px;
  align-items: center;
  gap: 4px;
  padding: 0 9px;
  border: 1px solid var(--sia-line);
  border-radius: 9px;
  background: var(--sia-surface);
  color: var(--sia-ink);
  font-weight: 640;
}

.sia-sign-out .las { font-size: 18px; }
.sia-sign-out:hover { background: #e8f7f0; color: #0b5e4c; }
.sia-sign-out:disabled { opacity: .55; }
.sia-sign-out-error { margin: 0 0 14px; padding: 8px 11px; border-radius: 7px; color: #883a2d; background: #fff3f0; }

@media (max-width: 700px) {
  .sia-account-name { display: none; }
}

@media (max-width: 480px) {
  .sia-sign-out { justify-content: center; width: 36px; padding: 0; }
  .sia-sign-out span { display: none; }
}
</style>
