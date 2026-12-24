<template>
  <div class="container-fluid">
    <div class="row">
      <div class="col-xl-6">
        <div class="row">
          <div class="col-xl-12">
            <div class="card">
              <div class="card-header border-0">
                <div>
                  <h4 class="heading mb-0">Active Projects</h4>
                  <span>In last 30 days revenue from subscription.</span>
                </div>
              </div>
              <div class="card-body pb-0 pe-2 pt-0 custome-tooltip">
                <div class="d-flex align-items-center justify-content-between flex-wrap">
                  <div>
                    <h4>15,369.59</h4>
                    <span class="text-danger">
                      <i class="fa-solid fa-arrow-down"></i>
                      % 52.36 <small class="text-black">This Week</small>
                    </span>
                  </div>
                  <div>
                    <h4>3,269.89</h4>
                    <span class="text-success">
                      <i class="fa-solid fa-arrow-up"></i>
                      % 15.36 <small class="text-black">This month</small>
                    </span>
                  </div>
                  <div id="chartBar" class="sales-chart">
                    <apexchart
                      height="120px"
                      :options="salesBarChart.chartOptions"
                      :series="salesBarChart.series"
                    ></apexchart>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-xl-6 col-sm-6">
            <div class="card overflow-hidden">
              <div class="card-header border-0">
                <h4 class="heading mb-0">Avg Subscriptions</h4>
              </div>
              <div class="card-body d-flex justify-content-between pb-0 pe-0 pt-0">
                <div>
                  <h4>15,369.59</h4>
                  <span class="text-primary">
                    <i class="fa-solid fa-arrow-down"></i>
                    % 52.36 <small class="text-black">since last month</small>
                  </span>
                </div>
                <div id="NewCustomers">
                  <apexchart
                    height="100px"
                    :options="salesNewCustomers.chartOptions"
                    :series="salesNewCustomers.series"
                  ></apexchart>
                </div>
              </div>
            </div>
          </div>
          <div class="col-xl-6 col-sm-6">
            <div class="card">
              <div class="card-header border-0">
                <h4 class="heading mb-0">Active Subscriptions</h4>
              </div>
              <div class="card-body d-flex justify-content-between pb-0 pe-0 pt-0">
                <div>
                  <h4>15,369.59</h4>
                  <span class="text-secondary">
                    <i class="fa-solid fa-arrow-down"></i>
                    % 52.36 <small class="text-black">since last Week</small>
                  </span>
                </div>
                <div id="Active">
                  <apexchart
                    height="100px"
                    :options="salesActive.chartOptions"
                    :series="salesActive.series"
                  ></apexchart>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-xl-6">
        <div class="card">
          <div class="card-header border-0">
            <div>
              <h4 class="heading mb-0">Sales Overview</h4>
              <span
                >In 30 days sales of product subscription.
                <a href="#" class="text-primary">See Details</a>
              </span>
            </div>
          </div>
          <div class="card-body pt-0 custome-tooltip">
            <div class="d-flex align-items-center justify-content-between">
              <h4>$55,5252</h4>
              <span>500 Followers</span>
            </div>
            <div id="activityChart" class="activityChart">
              <apexchart
                height="230px"
                :options="activityChart.chartOptions"
                :series="activityChart.series"
              ></apexchart>
            </div>
          </div>
        </div>
      </div>
      <div class="col-xl-8">
        <div class="card">
          <div class="card-body p-0">
            <div class="table-responsive active-projects">
              <div class="tbl-caption">
                <h4 class="heading mb-0">Transaction</h4>
              </div>
              <table id="projects-tbl" class="table">
                <thead>
                  <tr>
                    <th @click="sortingArr">Order No.</th>
                    <th @click="sortingArr">Customer</th>
                    <th @click="sortingArr">Date</th>
                    <th @click="sortingArr">Ref</th>
                    <th @click="sortingArr">Amount</th>
                    <th @click="sortingArr">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="({ order_no, name, img, status_color, status }, ind) in paginatedData"
                    :key="ind"
                  >
                    <td class="text-primary">{{ order_no }}</td>
                    <td>
                      <div class="d-flex align-items-center">
                        <img :src="img" class="avatar avatar-md rounded-circle" alt="" />
                        <p class="mb-0 ms-2">{{ name }}</p>
                      </div>
                    </td>
                    <td>2 Feb 2023</td>
                    <td class="text-primary">HA-22533</td>
                    <td>$5,5225</td>
                    <td>
                      <span :class="`badge badge-${status_color} light border-0`">{{
                        status
                      }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div
                class="d-flex align-items-center justify-content-between"
                style="margin-bottom: 15px"
              >
                <div class="dataTables_info pt-0">
                  Showing {{ paginatedData.length }} to 11 of {{ salesTable.length }} entries
                </div>
                <div
                  class="dataTables_paginate paging_simple_numbers d-flex"
                  id="empoloyees-tblwrapper_paginate"
                >
                  <a
                    class="paginate_button previous"
                    id="empoloyees-tblwrapper_previous"
                    @click="backPage"
                    ><i class="fa-solid fa-angle-left"></i></a
                  ><span>
                    <a
                      class="paginate_button"
                      v-for="item in Math.ceil(data.length / perPage)"
                      :key="item"
                      :style="`background-color:${addActive == item ? 'var(--primary);' : ''};color:${addActive == item ? '#fff !important' : ''}`"
                      @click="() => goToPage(item)"
                      >{{ item }}</a
                    >
                  </span>
                  <a
                    class="paginate_button next"
                    @click="nextPage"
                    aria-controls="empoloyees-tblwrapper"
                    data-dt-idx="3"
                    tabindex="0"
                    id="empoloyees-tblwrapper_next"
                    ><i class="fa-solid fa-angle-right"></i
                  ></a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-xl-4">
        <div class="card">
          <div class="card-header border-0">
            <h4 class="heading mb-0">Recent Activities</h4>
          </div>
          <div class="card-body pt-0 px-0">
            <ul class="recent-app">
              <li>
                <img
                  src="../../assets/images/contacts/pic1.jpg"
                  class="avatar avatar-md rounded-circle"
                  alt=""
                />
                <div>
                  <h5>Blanca Schultz requested to Widthdrawl.</h5>
                  <span>2 Hourse Ago</span>
                </div>
              </li>
              <li>
                <img
                  src="../../assets/images/contacts/pic2.jpg"
                  class="avatar avatar-md rounded-circle"
                  alt=""
                />
                <div>
                  <h5>Hanuman transfer to Money.</h5>
                  <span>4 Hourse Ago</span>
                </div>
              </li>
              <li>
                <img
                  src="../../assets/images/contacts/pic3.jpg"
                  class="avatar avatar-md rounded-circle"
                  alt=""
                />
                <div>
                  <h5>Subham Place Order.</h5>
                  <span>4 Hourse Ago</span>
                </div>
              </li>
              <li>
                <img
                  src="../../assets/images/contacts/pic1.jpg"
                  class="avatar avatar-md rounded-circle"
                  alt=""
                />
                <div>
                  <h5>Blanca Schultz requested to Widthdrawl.</h5>
                  <span>2 Hourse Ago</span>
                </div>
              </li>
              <li>
                <img
                  src="../../assets/images/contacts/pic2.jpg"
                  class="avatar avatar-md rounded-circle"
                  alt=""
                />
                <div>
                  <h5>Hanuman transfer to Money.</h5>
                  <span>4 Hourse Ago</span>
                </div>
              </li>
              <li>
                <img
                  src="../../assets/images/contacts/pic3.jpg"
                  class="avatar avatar-md rounded-circle"
                  alt=""
                />
                <div>
                  <h5>Subham Place Order.</h5>
                  <span>4 Hourse Ago</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { salesBarChart, activityChart, salesNewCustomers, salesActive } from '@/layouts/ChartsData'
import handlePagination from '@/layouts/HandlePaginatin'
import { defineComponent, ref } from 'vue'
// @ts-ignore
import VueApexCharts from 'vue3-apexcharts'
import { salesTable } from '../../elements/TableArrayData'

export default defineComponent({
  name: 'sales_',
  components: {
    apexchart: VueApexCharts
  },
  data() {
    return {
      salesBarChart,
      activityChart,
      salesNewCustomers,
      salesActive,
      salesTable
    }
  },
  setup() {
    const checkboxes = ref(false)
    const handlePaginationValue = handlePagination(salesTable, 5)
    return { ...handlePaginationValue, checkboxes }
  }
})
</script>

<style scoped>
.paginate_button {
  height: 24px;
  width: 24px;
  padding: 0;
  margin-left: 0rem;
  margin: 0 0.125rem;
  line-height: 25px;
  text-align: center;
  font-size: 13px;
  border-radius: 0.375rem;
  border: 0;
  color: var(--primary);
  cursor: pointer;
  box-shadow: none;
  box-sizing: border-box;
  display: inline-block;
}

.paginate_button:hover {
  color: var(--primary);
  background: var(--rgba-primary-1);
}
</style>
