import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import router from '@/router'
import { groups } from './navigation'
import { useDemo } from './store'

function testRouter() {
  return createRouter({ history: createMemoryHistory(), routes: router.options.routes })
}

describe('integrasi halaman SIA UMKM', () => {
  it('menyimpan perubahan formulir dan menampilkan nama baru di dashboard', async () => {
    const navigation = testRouter()
    await navigation.push('/data-master/profil-usaha')
    const original = useDemo().state.value
    const app = mount(RouterView, { global: { plugins: [navigation] } })
    try {
      const edit = app.findAll('button').find(button => button.text() === 'Ubah')
      expect(edit).toBeDefined()
      await edit!.trigger('click')
      await flushPromises()
      await app.get('#form-name').setValue('Ruang Kopi Uji')
      await app.get('form').trigger('submit')
      expect(app.get('[role="status"]').text()).toContain('Perubahan disimpan')
      expect(app.get('table').text()).toContain('Ruang Kopi Uji')
      expect(useDemo().state.value.records['profil-usaha'][0].values.name).toBe('Ruang Kopi Uji')
      await navigation.push('/')
      await flushPromises()
      expect(app.get('main').text()).toContain('Ruang Kopi Uji')
    } finally {
      app.unmount()
      useDemo().restore(original)
    }
  })

  it('membuka semua halaman melalui rute aplikasi', async () => {
    const navigation = testRouter()
    await navigation.push('/')
    const app = mount(RouterView, { global: { plugins: [navigation] } })
    try {
      for (const { key, label, path } of groups.flatMap(group => group.items)) {
        await navigation.push(path)
        await flushPromises()
        expect(navigation.currentRoute.value.name, path).toBe('sia-' + key)
        expect(app.get('main h1').text(), path).not.toBe('')
        if (key !== 'dashboard') expect(app.get('main h1').text(), path).toBe(label)
      }
    } finally {
      app.unmount()
    }
  }, 25_000)
})
