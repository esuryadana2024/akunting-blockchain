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
                  <h4 class="text-center mb-4">Forgot Password</h4>
                  <form action="/">
                    <div class="mb-3">
                      <label class="mb-1 form-label">Email</label>
                      <input type="email" class="form-control" placeholder="hello@example.com" />
                    </div>

                    <div class="text-center">
                      <button type="submit" class="btn btn-primary btn-block">Submit</button>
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
import { defineComponent } from 'vue'
import { RouterLink } from 'vue-router'

export default defineComponent({
  name: 'forgetPassword',
  components: { RouterLink },
  setup() {
    return {}
  }
})
</script>

<style scoped></style>
