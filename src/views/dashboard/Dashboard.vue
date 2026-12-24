<template>
  <div class="container-fluid">
    <div class="row">
      <div class="col-xl-9 col-xxl-12">
        <div class="row">
          <div class="col-xl-12">
            <div class="row">
              <CardChart />
            </div>
          </div>
        </div>
      </div>
      <div class="col-xl-3 respo col-xxl-4 col-lg-5">
        <div class="row">
          <div class="col-xl-12">
            <div class="card my-calendar">
              <Calender />
            </div>
          </div>
          <div class="col-xl-12">
            <div class="card same-card chart-chart">
              <div class="card-body d-flex align-items-center py-2" style="position: relative">
                <div id="AllProject" style="min-height: 109.583px">
                  <apexchart
                    height="120px"
                    width="150px"
                    :options="AllProject.chartOptions"
                    :series="AllProject.series"
                  ></apexchart>
                </div>
                <ul class="project-list">
                  <li><h6>All Projects</h6></li>
                  <li>
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 10 10"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect width="10" height="10" rx="3" fill="#3AC977"></rect>
                    </svg>
                    Compete
                  </li>
                  <li>
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 10 10"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect width="10" height="10" rx="3" fill="var(--primary)"></rect>
                    </svg>
                    Pending
                  </li>
                  <li>
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 10 10"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect width="10" height="10" rx="3" fill="var(--secondary)"></rect>
                    </svg>
                    Not Start
                  </li>
                </ul>
                <div class="resize-triggers">
                  <div class="expand-trigger"><div style="width: 414px; height: 127px"></div></div>
                  <div class="contract-trigger"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-xl-6 col-xxl-12">
        <Projects />
      </div>
      <div class="col-xl-6 col-xxl-8 col-lg-7">
        <RuningProject />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watchEffect } from 'vue'
import { SVGImage } from '@/constent/Theme'
import CardChart from '@/elements/CardChart.vue'
import Projects from '@/elements/home/Projects.vue'
import RuningProject from '@/elements/home/RuningProject.vue'
import Calender from '@/elements/home/Calender.vue'
import router from '@/router'
import { AllProject } from '@/layouts/ChartsData'
// @ts-ignore
import VueApexCharts from 'vue3-apexcharts'

export default defineComponent({
  name: 'dashBoard',
  data() {
    return { SVGImage, AllProject }
  },
  setup() {
    const selectOptin = ref('Month')
    watchEffect(() => {
      if (router.currentRoute.value.name == 'dark') {
        document.body.setAttribute('data-theme-version', 'dark')
      } else {
        document.body.setAttribute('data-theme-version', 'light')
      }
    })
    return {
      selectOptin,
      selectBox: [{ title: 'Today' }, { title: 'Week' }, { title: 'Month' }]
    }
  },
  methods: {
    selectOption(option: string) {
      this.selectOptin = option
    }
  },
  components: {
    CardChart,
    Projects,
    RuningProject,
    Calender,
    apexchart: VueApexCharts
  }
})
</script>

<style scoped>
div.dt-buttons {
  position: relative;
  float: unset;
  margin-top: unset;
}
</style>
