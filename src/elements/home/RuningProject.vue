<script setup lang="ts">
import { reactive } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay } from 'swiper/modules'
import IMAGE from '@/constent/Theme'

const carousel = reactive([
  { title: 'Development planning', img: IMAGE.image_p1, badge_color: 'danger' },
  { title: 'Desinging planning', img: IMAGE.image_p3, badge_color: 'info' },
  { title: 'Frontend Designing', img: IMAGE.image_p, badge_color: 'warning' },
  { title: 'Compete this projects Monday', img: IMAGE.image_p2, badge_color: 'primary' }
])
</script>

<template>
  <div class="card h-auto">
    <div class="card-header border-0 pb-3">
      <h4 class="heading mb-0">Running Projects</h4>
      <a href="javascript:void(0)" class="btn btn-sm btn-primary">View All</a>
    </div>
    <div class="card-body pt-0">
      <Swiper
        class="swiper mySwiper"
        :slides-per-view="3"
        :space-between="30"
        :speed="1200"
        :modules="[Autoplay]"
        :autoplay="{
          delay: 1200
        }"
        :breakpoints="{
          1200: { slidesPerView: 3 },
          420: { slidesPerView: 2 },
          240: { slidesPerView: 1 }
        }"
      >
        <SwiperSlide
          class="swiper-slide"
          v-for="({ img, title, badge_color }, ind) in carousel"
          :key="ind"
        >
          <div class="card">
            <div class="card-body">
              <div class="card-media">
                <img :src="img" alt="" />
              </div>
              <div class="media-data">
                <h4>{{ title }}</h4>
                <div class="d-flex align-items-center">
                  <div class="avatar-list avatar-list-stacked">
                    <img
                      src="../../assets/images/contacts/pic666.jpg"
                      class="avatar avatar-md rounded-circle"
                      alt=""
                    />
                    <img
                      src="../../assets/images/contacts/pic555.jpg"
                      class="avatar avatar-md rounded-circle"
                      alt=""
                    />
                    <img
                      src="../../assets/images/contacts/pic1.jpg"
                      class="avatar avatar-md rounded-circle"
                      alt=""
                    />
                    <img
                      src="../../assets/images/contacts/pic666.jpg"
                      class="avatar avatar-md rounded-circle"
                      alt=""
                    />
                  </div>
                  <span>21+ Team</span>
                </div>
                <div class="dateformat d-flex justify-content-between align-items-end">
                  <div>
                    <p>Due Date</p>
                    <span>4 April 2024</span>
                  </div>
                  <span :class="`badge badge-${badge_color} light border-0`">Inprogress</span>
                </div>
              </div>
            </div>
          </div>
        </SwiperSlide>
      </Swiper>
    </div>
  </div>
</template>

<style scoped></style>
