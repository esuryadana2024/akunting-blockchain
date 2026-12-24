<template>
  <div
    :class="`col-xl-2 col-xxl-3 col-lg-3 email-left-body ${emaiComposeMenuToggle ? 'active' : ''}`"
  >
    <div class="email-left-box dz-scroll pt-3 ps-0" id="email-left">
      <div class="p-0">
        <RouterLink to="/email-compose" class="btn text-white btn-block"
          ><i class="fa-solid fa-plus me-2"></i>Compose Email</RouterLink
        >
      </div>
      <div class="mail-list rounded">
        <RouterLink to="/email-inbox" class="list-group-item active"
          ><i class="fa-regular fa-envelope align-middle"></i>Inbox
          <span class="badge badge-purple badge-sm float-end rounded">2</span>
        </RouterLink>
        <RouterLink to="?" class="list-group-item"
          ><i class="fa-regular fa-paper-plane align-middle"></i>Sent</RouterLink
        >
        <RouterLink to="?" class="list-group-item"
          ><i class="fa-regular fa-star align-middle"></i>Favorite
        </RouterLink>
        <RouterLink to="?" class="list-group-item"
          ><i class="fa-regular fa-file align-middle"></i>Draft</RouterLink
        >
        <RouterLink to="?" class="list-group-item">
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M15.4425 10.0575L10.065 15.435C9.92569 15.5745 9.76026 15.6851 9.57816 15.7606C9.39606 15.8361
													9.20087 15.8749 9.00375 15.8749C8.80663 15.8749 8.61144 15.8361 8.42934 15.7606C8.24724 15.6851 8.08181 15.5745 7.9425 15.435L1.5 9V1.5H9L15.4425
													7.9425C15.7219 8.22354 15.8787 8.60372 15.8787 9C15.8787 9.39628 15.7219 9.77646 15.4425 10.0575Z"
              stroke="#666666"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M5.25 5.25H5.268"
              stroke="#666666"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            /></svg
          >Important</RouterLink
        >
        <RouterLink to="?" class="list-group-item"
          ><i class="fa-regular fa-clock align-middle"></i> Scheduled</RouterLink
        >
        <RouterLink to="?" class="list-group-item">
          <svg
            width="15"
            height="15"
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5.5 8.25L11 13.75L16.5 8.25"
              stroke="#666666"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          Move
        </RouterLink>
      </div>
      <div class="mail-list rounded overflow-hidden mt-4">
        <div class="intro-title d-flex justify-content-between my-0">
          <h5>Categories</h5>
        </div>
        <RouterLink to="/email-inbox" class="list-group-item change">Work </RouterLink>
        <RouterLink to="/email-inbox" class="list-group-item change">Private </RouterLink>
        <RouterLink to="/email-inbox" class="list-group-item change">Support </RouterLink>
        <RouterLink to="/email-inbox" class="list-group-item change">Social </RouterLink>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { RouterLink } from 'vue-router'
import { useStore } from '@/stores/Store'
import { storeToRefs } from 'pinia'

export default defineComponent({
  name: 'emailRightContent',
  setup() {
    const { emaiComposeMenuToggle } = storeToRefs(useStore())
    return { emaiComposeMenuToggle }
  }
})
</script>

<style scoped>
[data-theme-version='dark'] #email-left {
  --iconcolor: #fff;
}
[data-theme-version='light'] #email-left {
  --iconcolor: #000;
}
.list-group-item svg {
  stroke: var(--iconcolor);
}
</style>
