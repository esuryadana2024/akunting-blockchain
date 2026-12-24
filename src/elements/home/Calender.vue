<template>
  <div class="card-body schedules-cal p-2">
    <VueDatePicker class="date-picker" v-model="date" inline auto-apply />
    <div class="events">
      <h6>events</h6>
      <div class="dz-scroll event-scroll">
        <div class="event-media">
          <div class="d-flex align-items-center">
            <div class="event-box">
              <h5 class="mb-0">20</h5>
              <span>Mon</span>
            </div>
            <div class="event-data ms-2">
              <h5 class="mb-0"><a href="javascript:void(0)">Development planning</a></h5>
              <span>w3it Technologies</span>
            </div>
          </div>
          <span class="text-secondary">12:05 PM</span>
        </div>
        <div class="event-media">
          <div class="d-flex align-items-center">
            <div class="event-box">
              <h5 class="mb-0">20</h5>
              <span>Mon</span>
            </div>
            <div class="event-data ms-2">
              <h5 class="mb-0"><a href="javascript:void(0)">Development planning</a></h5>
              <span>w3it Technologies</span>
            </div>
          </div>
          <span class="text-secondary">12:05 PM</span>
        </div>
        <div class="event-media">
          <div class="d-flex align-items-center">
            <div class="event-box">
              <h5 class="mb-0">20</h5>
              <span>Mon</span>
            </div>
            <div class="event-data ms-2">
              <h5 class="mb-0"><a href="javascript:void(0)">Development planning</a></h5>
              <span>w3it Technologies</span>
            </div>
          </div>
          <span class="text-secondary">12:05 PM</span>
        </div>
        <div class="event-media">
          <div class="d-flex align-items-center">
            <div class="event-box">
              <h5 class="mb-0">20</h5>
              <span>Mon</span>
            </div>
            <div class="event-data ms-2">
              <h5 class="mb-0"><a href="javascript:void(0)">Development planning</a></h5>
              <span>w3it Technologies</span>
            </div>
          </div>
          <span class="text-secondary">12:05 PM</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import VueDatePicker from '@vuepic/vue-datepicker'

export default defineComponent({
  name: 'calender_',
  components: { VueDatePicker },
  data() {
    return {
      date: null
    }
  },
  setup() {
    return {}
  }
})
</script>

<style>
.card-body .dp__instance_calendar {
  background-color: #222b40 !important;
}
.date-picker > div:nth-child(2) {
  width: 100%;
}
.date-picker .dp__calendar .dp__calendar_row {
  justify-content: space-between;
}
.date-picker .dp__menu_inner {
  padding: 5px 20px;
}
.date-picker .dp__menu_inner .dp__month_year_row {
  justify-content: space-between;
  margin-bottom: 5px;
}
.dp__month_year_select {
  color: #ffffff;
  margin-left: 5px;
  font-weight: bolder;
}

.date-picker .dp__month_year_row .dp--arrow-btn-nav .dp__inner_nav {
  height: 32px;
  width: 32px;
  border-radius: 0.375rem;
  background: var(--rgba-primary-1);
  color: #fff;
  line-height: 32px;
}
.date-picker .dp__month_year_row .dp--arrow-btn-nav .dp__inner_nav .dp__icon {
  width: 16px;
}
.date-picker .dp__calendar .dp__calendar_header .dp__calendar_header_item {
  font-weight: 400;
  color: #787a7d;
  background-color: #222b40;
  border-radius: 0;
}
.date-picker .dp__calendar .dp__calendar_header_separator {
  background-color: transparent;
}
.date-picker .dp__calendar .dp__calendar .dp__calendar_item {
  flex-grow: 0;
  width: 39px;
  height: 39px;
  display: flex;
  color: #fff;
  justify-content: center;
  align-content: center;
}
.date-picker .dp__calendar .dp__calendar .dp__calendar_item .dp__cell_inner {
  width: 40px;
  height: 40px;
  border-radius: 100%;
}
.date-picker .dp__calendar .dp__calendar .dp__calendar_item .dp__active_date,
.date-picker .dp__calendar .dp__calendar .dp__calendar_item .dp__today {
  background-color: var(--secondary);
  border: 0;
}

.date-picker .dp__menu {
  border: 0;
}
.date-picker .dp__month_year_row .dp__month_year_wrap {
  width: unset;
  justify-self: space-beetwwn;
}

.date-picker .dp--tp-wrap {
  display: none;
}
.dp__date_hover:hover {
  background-color: #1e1e1e !important;
  color: #fff;
}
.dp__month_year_select:hover {
  background-color: transparent !important;
}
.card-body .dp__cell_offset {
  color: #787a7d;
}
</style>
