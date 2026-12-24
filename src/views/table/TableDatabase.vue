<template>
  <div class="container-fluid">
    <div class="element-area">
      <div class="demo-view">
        <div class="container-fluid pt-0 ps-0 pe-lg-4 pe-0">
          <div class="row">
            <BasicDatatable />
          </div>
          <DataTable />
          <ProfileDatatable />
          <FeesCollection />
          <PatientTable />
        </div>
      </div>
      <div class="demo-right">
        <div class="demo-right-inner" id="right-sidebar">
          <h4 class="title">Datatabls</h4>
          <div class="dz-scroll demo-right-tabs" id="rightSidebarScroll">
            <ul class="navbar-nav nav" id="menu-bar">
              <li>
                <a @click="scrollView(0)" href="javascript:void(0)" class="scroll"
                  >Basic Datatable</a
                >
              </li>
              <li>
                <a @click="scrollView(1)" href="javascript:void(0)" class="scroll">Datatable</a>
              </li>
              <li>
                <a @click="scrollView(2)" href="javascript:void(0)e" class="scroll"
                  >Profile Datatable</a
                >
              </li>
              <li>
                <a @click="scrollView(3)" href="javascript:void(0)" class="scroll"
                  >Fees Collection</a
                >
              </li>
              <li>
                <a @click="scrollView(4)" href="javascript:void(0)" class="scroll">Patient</a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from 'vue'
import { RouterLink } from 'vue-router'
import BasicDatatable from '@/elements/tableDataContent/BasicDatatable.vue'
import DataTable from '@/elements/tableDataContent/DataTable.vue'
import ProfileDatatable from './ProfileDatatable.vue'
import FeesCollection from '@/elements/tableDataContent/FeesCollection.vue'
import PatientTable from './PatientTable.vue'

export default defineComponent({
  name: 'tableDatabase',
  components: {
    RouterLink,
    BasicDatatable,
    DataTable,
    ProfileDatatable,
    FeesCollection,
    PatientTable
  },

  setup() {
    return {}
  },
  mounted: function () {
    window.addEventListener('scroll', this.setScrollVal)
  },
  unmounted: function () {
    window.removeEventListener('scroll', this.setScrollVal)
  },
  methods: {
    scrollView(index: number) {
      document
        .querySelectorAll('.scrollAccordian')
        [index].scrollIntoView({ behavior: 'smooth', block: 'start' })
    },
    setScrollVal() {
      let elements = document.querySelectorAll('.scrollAccordian')
      let scroll = document.querySelectorAll('.scroll')

      for (let i = 0; i < elements.length; i++) {
        if (elements[i].getBoundingClientRect().top < 2) {
          scroll[i].parentElement?.classList.add('active')
        } else {
          scroll[i].parentElement?.classList.remove('active')
        }
        if (elements[i].getBoundingClientRect().bottom <= -1) {
          scroll[i].parentElement?.classList.remove('active')
        }
      }
    }
  }
})
</script>
