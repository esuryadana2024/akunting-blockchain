<script setup lang="ts">
import { computed } from 'vue'
import SaleDocumentSheet from './SaleDocumentSheet.vue'
import { documentTemplates, type DocumentTemplateId } from './document-templates'
import type { SaleDocument } from './sale-documents'
import './sale-document.css'

const props = defineProps<{ selected: string }>()

const sample = (template: DocumentTemplateId): SaleDocument => ({
  type: 'quotation', template, draft: false, title: 'Penawaran Harga', number: 'QT-0001',
  date: '12 Desember 2026', dueDate: '', order: '',
  seller: { name: 'Kedai Rupa', address: 'Makassar, Sulawesi Selatan', email: 'halo@example.com', phone: '0812 0000 0000' },
  customer: { name: 'Pelanggan Contoh', address: 'Makassar', email: 'pelanggan@example.com', phone: '0812 1111 2222' },
  notes: 'Terima kasih atas kepercayaan Anda.', hasProductDiscount: false,
  lines: [{ name: 'Produk contoh', quantity: 2, unit: 'pcs', price: 125000, productDiscount: 0, amount: 250000 }],
  totals: [{ label: 'Total penawaran', amount: 250000, emphasis: true }]
})

const previews = computed(() => documentTemplates.map(template => ({ ...template, sale: sample(template.id) })))
</script>

<template>
  <section class="sia-panel sia-template-gallery" aria-labelledby="template-preview-title">
    <div class="sia-panel-heading">
      <div>
        <h2 id="template-preview-title">Pratinjau template</h2>
        <p>Pilih tampilan pada formulir di atas, lalu gunakan template aktif untuk seluruh dokumen yang dicetak.</p>
      </div>
      <span class="sia-status">Aktif: {{ documentTemplates.find(item => item.id === props.selected)?.label ?? 'Klasik' }}</span>
    </div>
    <div class="sia-template-preview-grid">
      <article v-for="preview in previews" :key="preview.id" class="sia-template-preview" :class="{ 'sia-template-preview--active': preview.id === props.selected }">
        <header>
          <div><h3>{{ preview.label }}</h3><p>{{ preview.description }}</p></div>
          <span v-if="preview.id === props.selected" class="sia-template-current">Aktif</span>
        </header>
        <div class="sia-template-preview-sheet"><SaleDocumentSheet :sale="preview.sale" /></div>
      </article>
    </div>
  </section>
</template>
