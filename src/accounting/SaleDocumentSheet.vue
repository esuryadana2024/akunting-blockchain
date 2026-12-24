<script setup lang="ts">
import { quantity, rupiah } from './model'
import type { SaleDocument } from './sale-documents'

defineProps<{ sale: SaleDocument }>()
</script>

<template>
  <article class="sia-sale-sheet" :class="`sia-sale-sheet--${sale.template}`" :aria-label="sale.title + ' ' + sale.number">
    <header class="sia-sale-heading">
      <div>
        <h2>{{ sale.seller.name }}</h2>
        <p v-if="sale.seller.address">{{ sale.seller.address }}</p>
        <p v-if="sale.seller.phone || sale.seller.email">
          {{ [sale.seller.phone, sale.seller.email].filter(Boolean).join(' · ') }}
        </p>
      </div>
      <div class="sia-sale-title">
        <strong v-if="sale.draft" class="sia-sale-draft-label">DRAFT</strong>
        <h3>{{ sale.title }}</h3>
        <p>{{ sale.number }}</p>
      </div>
    </header>
    <div class="sia-sale-meta">
      <div>
        <h4>Kepada</h4>
        <p><strong>{{ sale.customer.name }}</strong></p>
        <p v-if="sale.customer.address">{{ sale.customer.address }}</p>
        <p v-if="sale.customer.email">{{ sale.customer.email }}</p>
        <p v-if="sale.customer.phone">{{ sale.customer.phone }}</p>
      </div>
      <dl>
        <div><dt>Tanggal</dt><dd>{{ sale.date }}</dd></div>
        <div v-if="sale.dueDate"><dt>Jatuh tempo</dt><dd>{{ sale.dueDate }}</dd></div>
        <div v-if="sale.order"><dt>Pesanan</dt><dd>{{ sale.order }}</dd></div>
      </dl>
    </div>
    <div class="sia-sale-table-wrap">
      <table class="sia-sale-lines">
        <thead><tr>
          <th scope="col">Produk / Jasa</th>
          <th scope="col">Kuantitas</th>
          <th scope="col">Harga satuan</th>
          <th v-if="sale.hasProductDiscount" scope="col">Diskon produk</th>
          <th scope="col">Jumlah</th>
        </tr></thead>
        <tbody><tr v-for="(line, index) in sale.lines" :key="index">
          <td>{{ line.name }}</td>
          <td>{{ quantity(line.quantity) }}<template v-if="line.unit"> {{ line.unit }}</template></td>
          <td>{{ rupiah(line.price) }}</td>
          <td v-if="sale.hasProductDiscount">{{ rupiah(line.productDiscount) }}</td>
          <td>{{ rupiah(line.amount) }}</td>
        </tr></tbody>
      </table>
    </div>
    <dl class="sia-sale-totals">
      <div v-for="total in sale.totals" :key="total.label" :class="{ 'sia-sale-emphasis': total.emphasis }">
        <dt>{{ total.label }}</dt><dd>{{ rupiah(total.amount) }}</dd>
      </div>
    </dl>
    <section v-if="sale.notes" class="sia-sale-notes">
      <h4>Catatan</h4>
      <p>{{ sale.notes }}</p>
    </section>
  </article>
</template>
