<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { accountHome, currentAccount } from './accountAccess'
import './module.css'

const home = computed(() => accountHome(currentAccount.value))
</script>

<template>
  <section class="sia-page">
    <header class="sia-page-heading">
      <div>
        <h1>Akses dibatasi</h1>
        <p v-if="home === '/akses-ditolak'">Belum ada halaman yang dapat Anda akses. Hubungi administrator untuk meminta izin.</p>
        <p v-else>Akun Anda belum memiliki izin untuk membuka halaman yang diminta.</p>
      </div>
      <RouterLink v-if="home !== '/akses-ditolak'" class="sia-button sia-button--primary" :to="home">
        Buka halaman yang tersedia
      </RouterLink>
    </header>
  </section>
</template>
