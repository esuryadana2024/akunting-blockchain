<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import SaleDocumentSheet from './SaleDocumentSheet.vue'
import { saleEmailDraft, saleEmailLink, type SaleDocument, type SaleEmailDraft } from './sale-documents'
import './sale-document.css'

const props = withDefaults(defineProps<{ sale: SaleDocument; allowEmail?: boolean }>(), { allowEmail: true })
defineEmits<{ close: [] }>()
const printing = ref(false)
const printError = ref('')
let titleBeforePrint: string | undefined
const draft = ref<SaleEmailDraft>()
const includeNotes = ref(false)
const emailInput = ref<HTMLInputElement>()
const emailButton = ref<HTMLButtonElement>()
const emailBody = ref<HTMLTextAreaElement>()
const copyStatus = ref('')
const sharedSale = computed(() => ({ ...props.sale, notes: includeNotes.value ? props.sale.notes : '' }))
const draftLink = computed(() => draft.value ? saleEmailLink(draft.value) : '')
const needsCopy = computed(() => !!draft.value?.body.trim() && !!draftLink.value && !draftLink.value.includes('&body='))

async function showDraft() {
  if (!props.allowEmail) return
  draft.value ??= saleEmailDraft(sharedSale.value)
  await nextTick()
  emailInput.value?.focus()
}

function closeDraft() {
  draft.value = undefined
  copyStatus.value = ''
  emailButton.value?.focus()
}

watch(() => props.allowEmail, allowed => {
  if (!allowed) closeDraft()
})

async function copyBody() {
  if (!draft.value) return
  try {
    await navigator.clipboard.writeText(draft.value.body)
    copyStatus.value = 'Isi email disalin.'
  } catch {
    emailBody.value?.focus()
    emailBody.value?.select()
    copyStatus.value = 'Isi dipilih. Gunakan perintah Salin di perangkat Anda.'
  }
}

function resetPrint() {
  window.removeEventListener('afterprint', resetPrint)
  printing.value = false
  document.body.classList.remove('sia-printing-sale')
  if (titleBeforePrint !== undefined) document.title = titleBeforePrint
  titleBeforePrint = undefined
}

onBeforeUnmount(resetPrint)

async function printSale() {
  if (printing.value) return
  printError.value = ''
  printing.value = true
  document.body.classList.add('sia-printing-sale')
  await nextTick()
  if (!printing.value) return
  titleBeforePrint = document.title
  document.title = `${props.sale.title} ${props.sale.number}`
  window.addEventListener('afterprint', resetPrint, { once: true })
  try {
    window.print()
  } catch {
    resetPrint()
    printError.value = 'Dialog cetak gagal dibuka.'
  }
}

defineExpose({ printSale, showDraft })
</script>

<template>
  <section class="sia-panel sia-editor sia-no-print" tabindex="-1" aria-label="Pratinjau dokumen">
    <div class="sia-panel-heading sia-sale-tools">
      <h2>Pratinjau dokumen</h2>
      <div class="sia-heading-actions">
        <button type="button" class="sia-button sia-button--primary" :disabled="printing" @click="printSale">
          <i class="las la-print" aria-hidden="true"></i> Cetak / Simpan PDF
        </button>
        <button v-if="allowEmail" ref="emailButton" type="button" class="sia-button sia-button--secondary" :aria-expanded="!!draft" @click="showDraft">
          <i class="las la-envelope" aria-hidden="true"></i> Kirim Email
        </button>
        <button type="button" class="sia-button sia-button--secondary" @click="$emit('close')">Tutup</button>
      </div>
    </div>
    <p v-if="printError" class="sia-notice sia-notice--error" role="alert">{{ printError }}</p>
    <label v-if="sale.notes && !draft" class="sia-sale-note-option">
      <input v-model="includeNotes" type="checkbox" /> Sertakan catatan dokumen
    </label>
    <section v-if="allowEmail && draft" class="sia-sale-email" aria-label="Draf email">
      <div class="sia-fields">
        <div class="sia-field">
          <label for="sia-sale-recipient">Email penerima</label>
          <input id="sia-sale-recipient" ref="emailInput" v-model.trim="draft.recipient" type="email" maxlength="254"
            placeholder="pelanggan@example.com" />
        </div>
        <div class="sia-field">
          <label for="sia-sale-subject">Subjek</label>
          <input id="sia-sale-subject" v-model="draft.subject" type="text" maxlength="160" />
        </div>
      </div>
      <div class="sia-field">
        <label for="sia-sale-message">Isi email</label>
        <textarea id="sia-sale-message" ref="emailBody" v-model="draft.body" rows="8" />
      </div>
      <p v-if="!draft.recipient">Isi alamat email penerima untuk membuka draf.</p>
      <p v-else-if="!draftLink">Periksa alamat penerima dan subjek.</p>
      <p v-if="needsCopy">Isi terlalu panjang untuk tautan draf. Salin isi email, lalu tempel di aplikasi email Anda.</p>
      <p>Aplikasi email Anda akan membuka draf. Jika diperlukan, gunakan Simpan PDF dan lampirkan berkasnya di aplikasi email.</p>
      <div class="sia-heading-actions">
        <a v-if="draftLink" class="sia-button sia-button--primary" :href="draftLink">Buka draf email</a>
        <button v-else type="button" class="sia-button sia-button--primary" disabled>Buka draf email</button>
        <button v-if="needsCopy" type="button" class="sia-button sia-button--secondary" @click="copyBody">Salin isi email</button>
        <button type="button" class="sia-button sia-button--secondary" @click="closeDraft">Tutup draf</button>
      </div>
      <p v-if="copyStatus" role="status">{{ copyStatus }}</p>
    </section>
    <SaleDocumentSheet :sale="sharedSale" />
    <Teleport to="body">
      <div v-if="printing" class="sia-sale-print-only">
        <SaleDocumentSheet :sale="sharedSale" />
      </div>
    </Teleport>
  </section>
</template>
