<script setup lang="ts">
import { computed } from 'vue'
import { s, type Cell, type DemoState, type Field, type Values } from './model'

const props = defineProps<{ id: string; field: Field; state: DemoState; values: Values; target: Values; placeholder?: string; line?: Values }>()
const emit = defineEmits<{ change: [value: Cell]; 'file-change': [file: File] }>()
const choices = computed(() => typeof props.field.options === 'function'
  ? props.field.options(props.state, props.values, props.line) : props.field.options)

function change(event: Event) {
  const element = event.target as HTMLInputElement
  emit('change', props.field.type === 'number' && element.value !== '' ? element.valueAsNumber : element.value)
}

function changeFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file) emit('file-change', file)
}
</script>

<template>
  <div class="sia-field">
    <label :for="id">{{ field.label }} <span v-if="field.required" class="sia-required" aria-hidden="true">*</span></label>
    <select
      v-if="field.type === 'select'" :id="id" :value="s(target[field.key])" :required="field.required"
      :disabled="field.readOnly" @change="change"
    >
      <option value="">{{ placeholder || field.placeholder || 'Pilih…' }}</option>
      <option v-for="option in choices" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
    <textarea
      v-else-if="field.type === 'textarea'" :id="id" :value="target[field.key] ?? ''" :required="field.required"
      :readonly="field.readOnly" rows="3" @input="change"
    />
    <template v-else-if="field.type === 'file'">
      <input :id="id" type="file" :accept="field.accept" :required="field.required && !target[field.key]"
        :disabled="field.readOnly" @change="changeFile" />
      <img v-if="target[field.key]" class="sia-field-image-preview" :src="s(target[field.key])" alt="Pratinjau gambar produk" />
    </template>
    <input
      v-else :id="id" :type="field.type || 'text'" :value="target[field.key] ?? ''" :required="field.required"
      :readonly="field.readOnly" :min="field.min" :step="field.step" @input="change"
    />
  </div>
</template>
