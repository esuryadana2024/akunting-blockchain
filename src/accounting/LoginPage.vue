<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { accountingDestination, signIn } from './accountAccess'
import '../assets/icons/line-awesome/css/line-awesome.min.css'
import './shell.css'
import './module.css'

const route = useRoute()
const router = useRouter()
const email = ref('')
const password = ref('')
const visible = ref(false)
const busy = ref(false)
const error = ref('')
const notice = computed(() => error.value ||
  (route.query.unavailable === '1' ? 'Layanan akun sementara tidak dapat dihubungi.' : ''))

async function submit() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    const account = await signIn(email.value.trim(), password.value)
    password.value = ''
    await router.replace(accountingDestination(router, account, route.query.redirect))
  } catch (failure) {
    error.value = failure instanceof Error ? failure.message : 'Gagal masuk. Coba lagi.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="sia-app sia-login">
    <section class="sia-login-card" aria-labelledby="sia-login-heading">
      <div class="sia-login-brand">
        <span class="sia-brand">
          <span class="sia-brand-mark" aria-hidden="true"><i class="las la-book-open"></i></span>
          <span><strong>SIA UMKM</strong><small>Sistem Informasi Akuntansi</small></span>
        </span>
      </div>
      <div class="sia-login-content">
        <header class="sia-page-heading">
          <div>
            <h1 id="sia-login-heading">Masuk ke akun</h1>
            <p>Gunakan email dan kata sandi akun SIA UMKM Anda.</p>
          </div>
        </header>
        <form :aria-busy="busy" @submit.prevent="submit">
          <div class="sia-field">
            <label for="sia-login-email">Email</label>
            <input id="sia-login-email" v-model="email" type="email" name="email"
              autocomplete="username" inputmode="email" maxlength="255" required :disabled="busy" />
          </div>
          <div class="sia-field">
            <label for="sia-login-password">Kata sandi</label>
            <div class="sia-login-password">
              <input id="sia-login-password" v-model="password" :type="visible ? 'text' : 'password'"
                name="password" autocomplete="current-password" maxlength="255" required :disabled="busy" />
              <button class="sia-sight-button" type="button" aria-controls="sia-login-password"
                :aria-label="visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
                @click="visible = !visible">
                <i class="las" :class="visible ? 'la-eye-slash' : 'la-eye'" aria-hidden="true"></i>
              </button>
            </div>
          </div>
          <p v-if="notice" class="sia-notice sia-notice--error" role="alert">{{ notice }}</p>
          <button class="sia-button sia-button--primary" type="submit" :disabled="busy">
            {{ busy ? 'Sedang masuk…' : 'Masuk' }}
            <i v-if="!busy" class="las la-arrow-right" aria-hidden="true"></i>
          </button>
        </form>
      </div>
    </section>
  </main>
</template>

<style scoped>
.sia-app.sia-login {
  display: grid;
  min-height: 100vh;
  min-height: 100dvh;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  padding: 24px;
  background: radial-gradient(ellipse at 10% 10%, #dfeee6, transparent 50%), var(--sia-workspace);
}

.sia-login-card {
  width: min(100%, 470px);
  overflow: hidden;
  border: 1px solid var(--sia-line);
  border-radius: 18px;
  background: var(--sia-surface);
  box-shadow: 0 18px 50px rgb(15 56 41 / 12%);
}

.sia-login-brand {
  padding: 25px clamp(22px, 6vw, 38px);
  background:
    repeating-radial-gradient(circle at 100% 155%, transparent 0 16px, rgb(180 250 224 / 10%) 17px 18px, transparent 19px 32px),
    linear-gradient(100deg, #0c2923, #135542);
}

.sia-login-content { display: grid; gap: 23px; padding: clamp(22px, 6vw, 38px); }
.sia-login-content form { display: grid; gap: 16px; }
.sia-login-content input { min-height: 44px; }
.sia-login-content .sia-button { min-height: 44px; }
.sia-login-content p { font-size: 13px; }
.sia-login-password { position: relative; }
.sia-login-password input { padding-inline-end: 48px; }

.sia-sight-button {
  position: absolute;
  inset: 1px 1px 1px auto;
  display: grid;
  width: 42px;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--sia-muted);
  font-size: 20px;
}
</style>
