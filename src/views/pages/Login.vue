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
                  <h4 class="text-center mb-4">Sign up your account</h4>
                  <form action="/">
                    <div class="mb-3">
                      <label class="mb-1 form-label">Username</label>
                      <input type="text" class="form-control" placeholder="username" />
                    </div>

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
                    <div class="form-row d-flex flex-wrap justify-content-between mb-2">
                      <div class="form-group mb-sm-4 mb-1">
                        <div class="form-check custom-checkbox ms-1">
                          <input type="checkbox" class="form-check-input" id="basic_checkbox_1" />
                          <label class="form-check-label" for="basic_checkbox_1"
                            >Remember my preference</label
                          >
                        </div>
                      </div>
                      <div class="form-group ms-2">
                        <RouterLink class="text-hover" to="/page-forgot-password"
                          >Forgot Password?</RouterLink
                        >
                      </div>
                    </div>
                    <div class="text-center">
                      <button type="submit" class="btn btn-primary btn-block">Sign In</button>
                    </div>
                  </form>
                  <div class="new-account mt-3">
                    <p>
                      Already have an account?
                      <RouterLink class="text-primary" to="/page-register">Sign Up</RouterLink>
                    </p>
                  </div>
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
  name: 'login_',
  components: { RouterLink },
  setup() {
    const show = ref(false)

    return { show }
  }
})
</script>

<style scoped></style>
