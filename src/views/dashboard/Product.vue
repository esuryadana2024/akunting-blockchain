<template>
  <div class="container-fluid">
    <div class="row">
      <div class="col-xl-12">
        <div class="row">
          <div class="col-xl-3 col-sm-6">
            <div class="card box-hover">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="icon-box icon-box-lg bg-success-light rounded">
                    <i class="fa-solid fa-briefcase text-success"></i>
                  </div>
                  <div class="total-projects ms-3">
                    <h3 class="text-success count">200+</h3>
                    <span>Total Projects</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-xl-3 col-sm-6">
            <div class="card box-hover">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="icon-box icon-box-lg bg-primary-light rounded">
                    <i class="fa-solid fa-cart-shopping text-primary"></i>
                  </div>
                  <div class="total-projects ms-3">
                    <h3 class="text-primary count">1560</h3>
                    <span>Total Orders</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-xl-3 col-sm-6">
            <div class="card box-hover">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="icon-box icon-box-lg bg-warning-light rounded">
                    <i class="fa-solid fa-users text-warning"></i>
                  </div>
                  <div class="total-projects ms-3">
                    <h3 class="text-warning count">400</h3>
                    <span>Total User</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-xl-3 col-sm-6">
            <div class="card box-hover">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="icon-box icon-box-lg bg-danger-light rounded">
                    <i class="fa-solid fa-hand-holding-dollar text-danger"></i>
                  </div>
                  <div class="total-projects ms-3">
                    <h3 class="text-danger count">$1500</h3>
                    <span>Total Sales</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-xl-6">
            <div class="card">
              <div class="card-body p-0">
                <div class="table-responsive active-projects">
                  <div class="tbl-caption">
                    <h4 class="heading mb-0">Best Seller</h4>
                  </div>
                  <table id="projects-tbl" class="table">
                    <thead>
                      <tr>
                        <th @click="sortingArr">SELLER NAME</th>
                        <th @click="sortingArr">PRODUCT</th>
                        <th @click="sortingArr">COMPANY</th>
                        <th @click="sortingArr">REVENUE</th>
                        <th @click="sortingArr">STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="(
                          { img, name, product, company, revenue, status, status_color }, ind
                        ) in paginatedData"
                        :key="ind"
                      >
                        <td>
                          <div class="d-flex align-items-center">
                            <img :src="img" class="avatar avatar-md rounded-circle" alt="" />
                            <p class="mb-0 ms-2">{{ name }}</p>
                          </div>
                        </td>
                        <td>{{ product }}</td>
                        <td>{{ company }}</td>
                        <td>{{ revenue }}</td>
                        <td>
                          <span :class="`badge badge-${status_color} light border-0`">{{
                            status
                          }}</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <div
                    class="align-items-center justify-content-between responsive_pagination"
                    style="margin-bottom: 15px"
                  >
                    <div class="dataTables_info pt-0">
                      Showing {{ paginationLength - 4 }} to {{ paginationLength }} of
                      {{ product.length }} entries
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
          <div class="col-xl-6">
            <div class="card">
              <div class="card-header border-0">
                <h4 class="heading mb-0">Source Of Revenue Generate</h4>
              </div>
              <div class="card-body p-0">
                <div class="table-responsive active-projects">
                  <table id="projects-tbl3" class="table">
                    <thead>
                      <tr class="sort-icon">
                        <th>SOURCE</th>
                        <th>VISITORS</th>
                        <th>PAGE VIEW</th>
                        <th>REVENUE</th>
                        <th>TRENDING</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <div class="d-flex align-items-center">
                            <div class="icon-box icon-box-sm bg-primary">
                              <i class="fa-brands fa-facebook-f text-white"></i>
                            </div>
                            <p class="mb-0 ms-2 font-w500">Facebook</p>
                            sort-icon
                          </div>
                        </td>
                        <td>25,255</td>
                        <td>1,205</td>
                        <td>$955</td>
                        <td>
                          <div class="progress">
                            <div
                              class="progress-bar bg-primary"
                              style="width: 50%; height: 5px; border-radius: 4px"
                              role="progressbar"
                            ></div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="d-flex align-items-center">
                            <div class="icon-box icon-box-sm bg-secondary">
                              <i class="fa-brands fa-google text-white"></i>
                            </div>
                            <p class="mb-0 ms-2 font-w500">Google</p>
                          </div>
                        </td>
                        <td>25,655</td>
                        <td>1,255</td>
                        <td>$9555</td>
                        <td>
                          <div class="progress">
                            <div
                              class="progress-bar bg-secondary"
                              style="width: 60%; height: 5px; border-radius: 4px"
                              role="progressbar"
                            ></div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="d-flex align-items-center">
                            <div class="icon-box icon-box-sm bg-info">
                              <i class="fa-brands fa-linkedin-in text-white"></i>
                            </div>
                            <p class="mb-0 ms-2">Linkedin</p>
                          </div>
                        </td>
                        <td>55,655</td>
                        <td>2,255</td>
                        <td>$8855</td>
                        <td>
                          <div class="progress">
                            <div
                              class="progress-bar bg-info"
                              style="width: 30%; height: 5px; border-radius: 4px"
                              role="progressbar"
                            ></div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="d-flex align-items-center">
                            <div class="icon-box icon-box-sm bg-warning">
                              <i class="fa-brands fa-instagram text-white"></i>
                            </div>
                            <p class="mb-0 ms-2">Daniel Arran</p>
                          </div>
                        </td>
                        <td>42,655</td>
                        <td>9,255</td>
                        <td>$9855</td>
                        <td>
                          <div class="progress">
                            <div
                              class="progress-bar bg-warning"
                              style="width: 80%; height: 5px; border-radius: 4px"
                              role="progressbar"
                            ></div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="d-flex align-items-center">
                            <div class="icon-box icon-box-sm bg-secondary">
                              <i class="fa-brands fa-google text-white"></i>
                            </div>
                            <p class="mb-0 ms-2 font-w500">Google</p>
                          </div>
                        </td>
                        <td>25,655</td>
                        <td>1,255</td>
                        <td>$9555</td>
                        <td>
                          <div class="progress">
                            <div
                              class="progress-bar bg-secondary"
                              style="width: 60%; height: 5px; border-radius: 4px"
                              role="progressbar"
                            ></div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td class="border-0">
                          <div class="d-flex align-items-center">
                            <div class="icon-box icon-box-sm bg-info">
                              <i class="fa-brands fa-linkedin-in text-white"></i>
                            </div>
                            <p class="mb-0 ms-2">Linkedin</p>
                          </div>
                        </td>
                        <td class="border-0">55,655</td>
                        <td class="borer-0">2,255</td>
                        <td class="border-0">$8855</td>
                        <td class="border-0">
                          <div class="progress">
                            <div
                              class="progress-bar bg-info"
                              style="width: 30%; height: 5px; border-radius: 4px"
                              role="progressbar"
                            ></div>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
          <div class="col-xl-4">
            <div class="card">
              <div class="card-header border-0">
                <h4 class="heading mb-0">New Product</h4>
              </div>
              <div class="card-body p-0">
                <div class="table-responsive active-projects">
                  <table id="projects-tbl4" class="table">
                    <thead>
                      <tr class="sort-icon">
                        <th>PRDUCTS NAME</th>
                        <th>PRICE</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <div class="products">
                            <img
                              src="../../assets/images/contacts/d14.jpg"
                              class="avatar avatar-sm"
                              alt=""
                            />
                            <div>
                              <h6><a href="javascript:void(0)">Air Conditioner</a></h6>
                              <span>24 Apr 2021</span>
                            </div>
                          </div>
                        </td>
                        <td>$655</td>
                      </tr>
                      <tr>
                        <td>
                          <div class="products">
                            <img
                              src="../../assets/images/contacts/d10.jpg"
                              class="avatar avatar-sm"
                              alt=""
                            />
                            <div>
                              <h6><a href="javascript:void(0)">Air Conditioner</a></h6>
                              <span>24 Apr 2021</span>
                            </div>
                          </div>
                        </td>
                        <td>$655</td>
                      </tr>
                      <tr>
                        <td>
                          <div class="products">
                            <img
                              src="../../assets/images/contacts/d11.jpg"
                              class="avatar avatar-sm"
                              alt=""
                            />
                            <div>
                              <h6><a href="javascript:void(0)">Bag Pack</a></h6>
                              <span>24 Apr 2021</span>
                            </div>
                          </div>
                        </td>
                        <td>$699</td>
                      </tr>
                      <tr>
                        <td>
                          <div class="products">
                            <img
                              src="../../assets/images/contacts/d12.jpg"
                              class="avatar avatar-sm"
                              alt=""
                            />
                            <div>
                              <h6><a href="javascript:void(0)">Black Dress</a></h6>
                              <span>24 Apr 2021</span>
                            </div>
                          </div>
                        </td>
                        <td>$955</td>
                      </tr>
                      <tr>
                        <td class="border-0">
                          <div class="products">
                            <img
                              src="../../assets/images/contacts/d14.jpg"
                              class="avatar avatar-sm"
                              alt=""
                            />
                            <div>
                              <h6><a href="javascript:void(0)">Air Conditioner</a></h6>
                              <span>24 Apr 2021</span>
                            </div>
                          </div>
                        </td>
                        <td class="border-0">$655</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
          <div class="col-xl-8">
            <div class="card">
              <div class="card-header border-0">
                <h4 class="heading mb-0">Top Selling Products</h4>
              </div>
              <div class="card-body p-0">
                <div class="table-responsive active-projects">
                  <table id="projects-tbl2" class="table">
                    <thead>
                      <tr class="sort-icon">
                        <th>PRDUCTS NAME</th>
                        <th>PRICE</th>
                        <th>SOLD</th>
                        <th>REVENUE</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <div class="products">
                            <img
                              src="../../assets/images/contacts/d1.jpg"
                              class="avatar avatar-sm"
                              alt=""
                            />
                            <div>
                              <h6><a href="javascript:void(0)">Air Conditioner</a></h6>
                              <span>24 Apr 2021</span>
                            </div>
                          </div>
                        </td>
                        <td>$655</td>
                        <td>55</td>
                        <td>$5,956</td>
                      </tr>
                      <tr>
                        <td>
                          <div class="products">
                            <img
                              src="../../assets/images/contacts/d10.jpg"
                              class="avatar avatar-sm"
                              alt=""
                            />
                            <div>
                              <h6><a href="javascript:void(0)">Bag Pack</a></h6>
                              <span>24 Apr 2021</span>
                            </div>
                          </div>
                        </td>
                        <td>$585</td>
                        <td>485</td>
                        <td>$9,956</td>
                      </tr>
                      <tr>
                        <td>
                          <div class="products">
                            <img
                              src="../../assets/images/contacts/d11.jpg"
                              class="avatar avatar-sm"
                              alt=""
                            />
                            <div>
                              <h6><a href="javascript:void(0)">Bag Pack</a></h6>
                              <span>24 Apr 2021</span>
                            </div>
                          </div>
                        </td>
                        <td>$852</td>
                        <td>5525</td>
                        <td>$8,525</td>
                      </tr>
                      <tr>
                        <td>
                          <div class="products">
                            <img
                              src="../../assets/images/contacts/d12.jpg"
                              class="avatar avatar-sm"
                              alt=""
                            />
                            <div>
                              <h6><a href="javascript:void(0)">Black Dress</a></h6>
                              <span>24 Apr 2021</span>
                            </div>
                          </div>
                        </td>
                        <td>$852</td>
                        <td>5985</td>
                        <td>$8,525</td>
                      </tr>
                      <tr>
                        <td class="border-0">
                          <div class="products">
                            <img
                              src="../../assets/images/contacts/d14.jpg"
                              class="avatar avatar-sm"
                              alt=""
                            />
                            <div>
                              <h6><a href="javascript:void(0)">Air Conditioner</a></h6>
                              <span>24 Apr 2021</span>
                            </div>
                          </div>
                        </td>
                        <td class="border-0">$182</td>
                        <td class="border-0">525</td>
                        <td class="border-0">$6,525</td>
                      </tr>
                    </tbody>
                  </table>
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
import { product } from '@/elements/TableArrayData'
import handlePagination from '@/layouts/HandlePaginatin'
import { defineComponent } from 'vue'
import { useStore } from '../../stores/Store'
import { storeToRefs } from 'pinia'

export default defineComponent({
  name: 'product_',
  data() {
    return {
      product
    }
  },
  setup() {
    const { paginationLength } = storeToRefs(useStore())
    const handlePaginationValue = handlePagination(product, 5)
    return { ...handlePaginationValue, paginationLength }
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
.sort-icon th::after {
  display: none;
}

.responsive_pagination {
  display: flex;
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


