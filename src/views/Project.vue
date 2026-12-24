<template>
  <div class="container-fluid">
    <div class="row">
      <Counter />
      <div
        class="col-xl-3 col-sm-6"
        v-for="({ title, img, bg, selectValue }, ind) in optionArray"
        :key="ind"
      >
        <div class="card box-hover">
          <div class="card-header">
            <h5 class="mb-0">{{ title }}</h5>
          </div>
          <div class="card-body">
            <div class="products style-1">
              <img :src="img" class="avatar avatar-lg rounded-circle" alt="" />
              <div>
                <h6>Cedric Kelly</h6>
                <span>06 Feb 2023</span>
              </div>
            </div>
            <p class="my-3">
              Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum
              has been the industry's standard dummy text.
            </p>
            <div>
              <p class="text-secondary mb-1 font-w500">Team</p>
              <div class="avatar-list avatar-list-stacked">
                <img
                  src="../assets/images/contacts/pic666.jpg"
                  class="avatar rounded-circle"
                  alt=""
                />{{ ' ' }}
                <img
                  src="../assets/images/contacts/pic555.jpg"
                  class="avatar rounded-circle"
                  alt=""
                />{{ ' ' }}
                <img
                  src="../assets/images/contacts/pic1.jpg"
                  class="avatar rounded-circle"
                  alt=""
                />{{ ' ' }}
                <img
                  src="../assets/images/contacts/pic555.jpg"
                  class="avatar rounded-circle"
                  alt=""
                />{{ ' ' }}
                <img
                  src="../assets/images/contacts/pic666.jpg"
                  class="avatar rounded-circle"
                  alt=""
                />
              </div>
            </div>
            <div class="progress mt-4">
              <div
                :class="`progress-bar bg-${bg}`"
                style="width: 60%; height: 5px; border-radius: 4px"
                role="progressbar"
              ></div>
            </div>
          </div>
          <div class="card-footer d-flex justify-content-between flex-wrap">
            <div class="due-progress">
              <p class="mb-0 text-secondary">Due <span class="text-purple">: 2023-06-02</span></p>
            </div>
            <CustomeSelectOptinProject
              :valueOne="selectValue"
              valueTwo="Pending"
              valueThree="Testing"
              valueFour="Complete"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import IMAGE from '@/constent/Theme'
import Counter from '@/elements/projectContent/Counter.vue'
import CustomeSelectOptinProject from '@/elements/projectContent/CustomeSelectOptinProject.vue'
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'project_',
  components: { Counter, CustomeSelectOptinProject },
  setup() {
    return {
      optionArray: [
        {
          title: '# 1 .Project Hanks',
          img: IMAGE.contactPic2,
          bg: 'purple',
          selectValue: 'Testing'
        },
        { title: '# 2 . Kodiak', img: IMAGE.contactPic2, bg: 'danger', selectValue: 'Pending' },
        {
          title: '# 3 . Code Talkers.',
          img: IMAGE.contactPic1,
          bg: 'purple',
          selectValue: 'In Progress'
        },
        {
          title: '# 4 . Project Blue Book.',
          img: IMAGE.contactPic3,
          bg: 'danger',
          selectValue: 'Pending'
        },
        { title: '# 5 .X Lab.', img: IMAGE.contactPic3, bg: 'danger', selectValue: 'Pending' },
        { title: '# 6 . Durango', img: IMAGE.contactPic2, bg: 'danger', selectValue: 'Pending' },
        { title: '# 7 .Apollo', img: IMAGE.contactPic2, bg: 'purple', selectValue: 'In Progress' },
        { title: '# 8 . Titan', img: IMAGE.contactPic3, bg: 'danger', selectValue: 'Pending' }
      ]
    }
  }
})
</script>

<style scoped></style>
