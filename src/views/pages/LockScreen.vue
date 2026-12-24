<template>
  <div class="authincation fix-wrapper">
    <div class="container h-100">
      <div class="row justify-content-center h-100 align-items-center">
        <div class="col-md-6">
          <div class="authincation-content">
            <div class="row no-gutters">
              <div class="col-xl-12">
                <div class="auth-form">
                  <div class="text-center mb-3">
                    <RouterLink to="/"
                      ><img src="../../assets/images/logo/logo-full.png" alt=""
                    /></RouterLink>
                  </div>
                  <h4 class="text-center mb-4">Account Locked</h4>
                  <form action="/">
                    <div class="mb-3 position-relative">
                      <label class="form-label" for="dz-password">Password</label>
                      <input
                        :type="!show ? 'password' : ''"
                        id="dz-password"
                        class="form-control"
                        value="123456"
                      />
                      <span :class="`show-pass eye ${show ? 'active' : ''}`" @click="show = !show">
                        <i class="fa fa-eye-slash"></i>
                        <i class="fa fa-eye"></i>
                      </span>
                    </div>
                    <div class="text-center">
                      <button type="submit" class="btn btn-primary btn-block">Unlock</button>
                    </div>
                  </form>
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
import { RouterLink } from 'vue-router'

export default defineComponent({
  name: 'lockScreen',
  components: { RouterLink },
  setup() {
    const show = ref(false)
    return { show }
  }
})
</script>

<style scoped></style>
