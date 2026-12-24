<template>
  <div class="container-fluid">
    <div class="row">
      <div class="col-xl-12">
        <div class="card">
          <div class="card-body">
            <div class="row task">
              <div class="col-xl-2 col-sm-4 col-6">
                <div class="task-summary">
                  <div class="d-flex align-items-center">
                    <CountUp
                      as="h2"
                      class="text-primary count"
                      :start-val="0"
                      :end-val="8"
                      :duration="10"
                    />
                    <span>Not Started</span>
                  </div>
                  <p>Tasks assigne</p>
                </div>
              </div>
              <div class="col-xl-2 col-sm-4 col-6">
                <div class="task-summary">
                  <div class="d-flex align-items-center">
                    <CountUp
                      as="h2"
                      class="text-purple count"
                      :start-val="0"
                      :end-val="7"
                      :duration="10"
                    />
                    <span>In Progress</span>
                  </div>
                  <p>Tasks assigne</p>
                </div>
              </div>
              <div class="col-xl-2 col-sm-4 col-6">
                <div class="task-summary">
                  <div class="d-flex align-items-center">
                    <CountUp
                      as="h2"
                      class="text-warning count"
                      :start-val="0"
                      :end-val="13"
                      :duration="10"
                    />
                    <span>Testing</span>
                  </div>
                  <p>Tasks assigne</p>
                </div>
              </div>
              <div class="col-xl-2 col-sm-4 col-6">
                <div class="task-summary">
                  <div class="d-flex align-items-center">
                    <CountUp
                      as="h2"
                      class="text-danger count"
                      :start-val="0"
                      :end-val="11"
                      :duration="10"
                    />
                    <span>Awaiting</span>
                  </div>
                  <p>Tasks assigne</p>
                </div>
              </div>
              <div class="col-xl-2 col-sm-4 col-6">
                <div class="task-summary">
                  <div class="d-flex align-items-center">
                    <CountUp
                      as="h2"
                      class="text-success count"
                      :start-val="0"
                      :end-val="21"
                      :duration="10"
                    />
                    <span>Complete</span>
                  </div>
                  <p>Tasks assigne</p>
                </div>
              </div>
              <div class="col-xl-2 col-sm-4 col-6">
                <div class="task-summary">
                  <div class="d-flex align-items-center">
                    <CountUp
                      as="h2"
                      class="text-danger count"
                      :start-val="0"
                      :end-val="16"
                      :duration="10"
                    />
                    <span>pending</span>
                  </div>
                  <p>Tasks assigne</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-xl-12">
        <div class="card">
          <div class="card-body p-0">
            <div class="table-responsive active-projects task-table">
              <div class="tbl-caption">
                <h4 class="heading mb-0">Task</h4>
              </div>
              <table id="empoloyeestbl2" class="table">
                <thead>
                  <tr>
                    <th>
                      <div class="form-check custom-checkbox">
                        <input
                          type="checkbox"
                          class="form-check-input"
                          id="checkAll"
                          required
                          @click="checkboxes = !checkboxes"
                        />
                        <label class="form-check-label" for="checkAll"></label>
                      </div>
                    </th>
                    <th>#</th>
                    <th @click="sortingArr">Name</th>
                    <th @click="sortingArr">Status</th>
                    <th @click="sortingArr">Start Date</th>
                    <th @click="sortingArr">End Date</th>
                    <th @click="sortingArr">Assigned To</th>
                    <th @click="sortingArr">Tags</th>
                    <th class="text-end" @click="sortingArr">Priority</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="({ name, value }, ind) in paginatedData" :key="ind">
                    <td>
                      <div class="form-check custom-checkbox">
                        <input
                          type="checkbox"
                          class="form-check-input"
                          id="customCheckBox3"
                          required
                          :checked="checkboxes"
                        />
                        <label class="form-check-label" for="customCheckBox3"></label>
                      </div>
                    </td>
                    <td><span>03</span></td>
                    <td>
                      <div class="products">
                        <div>
                          <h6>Create Frontend WordPress</h6>
                          <span>INV-100023456</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <CustomeSelectOptinProject
                        :valueOne="name"
                        valueTwo="Pending"
                        valueThree="Testing"
                        valueFour="Complete"
                      />
                    </td>
                    <td><span>06 Feb 2023</span></td>
                    <td>
                      <span>19 Feb 2023</span>
                    </td>
                    <td>
                      <div class="avatar-list avatar-list-stacked">
                        <img
                          src="../../assets/images/contacts/pic666.jpg"
                          class="avatar rounded-circle"
                          alt=""
                        />
                        <img
                          src="../../assets/images/contacts/pic555.jpg"
                          class="avatar rounded-circle"
                          alt=""
                        />
                        <img
                          src="../../assets/images/contacts/pic666.jpg"
                          class="avatar rounded-circle"
                          alt=""
                        />
                      </div>
                    </td>
                    <td>
                      <span class="badge badge-primary light border-0 me-1">Issue</span>
                      <span class="badge badge-primary light border-0 ms-1">HTML</span>
                    </td>
                    <td class="text-end">
                      <CustomTaskSelectOptin :valueOne="value" valueTwo="High" valueThree="Low" />
                    </td>
                  </tr>
                </tbody>
              </table>
              <div
                class="d-flex align-items-center justify-content-between mb-3 responsive_pagination"
              >
                <div class="dataTables_info pt-0">
                  Showing {{ paginationLength - 9 }} to {{ paginationLength }} of
                  {{ taskTable.length }} entries
                </div>
                <div
                  class="dataTables_paginate paging_simple_numbers"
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
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
import CustomeSelectOptinProject from '@/elements/projectContent/CustomeSelectOptinProject.vue'
import handlePagination from '@/layouts/HandlePaginatin'
import { taskTable } from '@/elements/TableArrayData'
import CustomTaskSelectOptin from '@/elements/CustomTaskSelectOptin.vue'
// @ts-ignore
import CountUp from 'vue-countup-v3'
import { useStore } from '@/stores/Store'
import { storeToRefs } from 'pinia'

export default defineComponent({
  name: 'task_',
  components: { CustomeSelectOptinProject, CustomTaskSelectOptin, CountUp },
  data() {
    return {
      taskTable
    }
  },
  setup() {
    const { paginationLength } = storeToRefs(useStore())
    const checkboxes = ref(false)
    const handlePaginationValue = handlePagination(taskTable, 10)
    return { ...handlePaginationValue, checkboxes, paginationLength }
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

#user-tbl_filter {
  color: #888888;
  border-radius: 1rem;
  margin-bottom: 0.35rem;
  padding-top: 1rem;
}

@media screen and (max-width: 600px) {
  .responsive_pagination {
    flex-direction: column;
  }
  .dataTables_paginate {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>

<style>
.task .count span {
  font-size: 28px;
  margin-bottom: 0;
  font-weight: 600;
  margin-right: 9px;
}
.task .text-primary span {
  color: var(--primary);
}
.task .text-purple span {
  color: #bb6bd9;
}
.task .text-warning span {
  color: #fd9f26;
}
.task .text-danger span {
  color: #fd5c62;
}
.task .text-success span {
  color: #3f9b94;
}
.task .text-danger span {
  color: #fd5c62;
}
</style>
