<template>
  <div class="container-fluid">
    <div class="row">
      <div class="col-lg-12">
        <div class="profile card card-body px-3 pt-3 pb-0">
          <div class="profile-head">
            <div class="photo-content">
              <div class="cover-photo rounded"></div>
            </div>
            <div class="profile-info">
              <div class="profile-photo">
                <img
                  src="../../../assets/images/profile/profile.png"
                  class="img-fluid rounded-circle"
                  alt=""
                />
              </div>
              <div class="profile-details">
                <div class="profile-name px-3 pt-2">
                  <h4 class="text-primary mb-0">Mitchell C. Shay</h4>
                  <p>UX / UI Designer</p>
                </div>
                <div class="profile-email px-2 pt-2">
                  <h4 class="text-muted mb-0">info@example.com</h4>
                  <p>Email</p>
                </div>
                <div class="dropdown ms-auto">
                  <a
                    href="#"
                    class="btn btn-primary light sharp"
                    data-bs-toggle="dropdown"
                    aria-expanded="true"
                    ><svg
                      xmlns="http://www.w3.org/2000/svg"
                      xmlns:xlink="http://www.w3.org/1999/xlink"
                      width="18px"
                      height="18px"
                      viewBox="0 0 24 24"
                      version="1.1"
                    >
                      <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
                        <rect x="0" y="0" width="24" height="24"></rect>
                        <circle fill="#000000" cx="5" cy="12" r="2"></circle>
                        <circle fill="#000000" cx="12" cy="12" r="2"></circle>
                        <circle fill="#000000" cx="19" cy="12" r="2"></circle>
                      </g></svg
                  ></a>
                  <ul class="dropdown-menu dropdown-menu-end">
                    <li class="dropdown-item">
                      <i class="fa fa-user-circle text-primary me-2"></i> View profile
                    </li>
                    <li class="dropdown-item">
                      <i class="fa fa-users text-primary me-2"></i> Add to close friends
                    </li>
                    <li class="dropdown-item">
                      <i class="fa fa-plus text-primary me-2"></i> Add to group
                    </li>
                    <li class="dropdown-item"><i class="fa fa-ban text-primary me-2"></i> Block</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="col-xl-4">
        <div class="row">
          <div class="col-xl-12">
            <div class="card">
              <div class="card-body">
                <div class="profile-statistics">
                  <div class="text-center">
                    <div class="row">
                      <div class="col">
                        <h3 class="m-b-0">150</h3>
                        <span>Follower</span>
                      </div>
                      <div class="col">
                        <h3 class="m-b-0">140</h3>
                        <span>Place Stay</span>
                      </div>
                      <div class="col">
                        <h3 class="m-b-0">45</h3>
                        <span>Reviews</span>
                      </div>
                    </div>
                    <div class="mt-4">
                      <a href="javascript:void(0);" class="btn btn-primary mb-1 me-2">Follow</a>
                      <a
                        href="javascript:void(0);"
                        class="btn btn-primary mb-1"
                        data-bs-toggle="modal"
                        data-bs-target="#sendMessageModal"
                        >Send Message</a
                      >
                    </div>
                  </div>
                  <!-- Modal -->
                  <div class="modal fade" id="sendMessageModal">
                    <div class="modal-dialog modal-dialog-centered" role="document">
                      <div class="modal-content">
                        <div class="modal-header">
                          <h5 class="modal-title">Send Message</h5>
                          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                          <form class="comment-form">
                            <div class="row">
                              <div class="col-lg-6">
                                <div class="mb-3">
                                  <label class="text-black font-w600 form-label"
                                    >Name <span class="required">*</span></label
                                  >
                                  <input
                                    type="text"
                                    class="form-control"
                                    value="Author"
                                    name="Author"
                                    placeholder="Author"
                                  />
                                </div>
                              </div>
                              <div class="col-lg-6">
                                <div class="mb-3">
                                  <label class="text-black font-w600 form-label"
                                    >Email <span class="required">*</span></label
                                  >
                                  <input
                                    type="text"
                                    class="form-control"
                                    value="Email"
                                    placeholder="Email"
                                    name="Email"
                                  />
                                </div>
                              </div>
                              <div class="col-lg-12">
                                <div class="mb-3">
                                  <label class="text-black font-w600 form-label">Comment</label>
                                  <textarea
                                    rows="4"
                                    class="form-control h-50"
                                    name="comment"
                                    placeholder="Comment"
                                  ></textarea>
                                </div>
                              </div>
                              <div class="col-lg-12">
                                <div class="mb-3 mb-0">
                                  <input
                                    type="submit"
                                    value="Post Comment"
                                    class="submit btn btn-primary"
                                    name="submit"
                                  />
                                </div>
                              </div>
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
          <div class="col-xl-12">
            <div class="card">
              <div class="card-body">
                <div class="profile-blog">
                  <h5 class="text-primary d-inline">Today Highlights</h5>
                  <img
                    src="../../../assets/images/profile/1.jpg"
                    alt=""
                    class="img-fluid mt-4 mb-4 w-100 rounded"
                  />
                  <h4>
                    <RouterLink to="/post-details" class="text-black"
                      >Darwin Creative Agency Theme</RouterLink
                    >
                  </h4>
                  <p class="mb-0">
                    A small river named Duden flows by their place and supplies it with the
                    necessary regelialia. It is a paradisematic country, in which roasted parts of
                    sentences fly into your mouth.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-xl-12">
          <div class="card">
            <div class="card-body">
              <div class="profile-interest">
                <h5 class="text-primary d-inline">Interest</h5>
                <Lightgallery class="row mt-4 sp4" :settings="{ speed: 500, plugins: plugins }">
                  <a
                    :href="`${img}`"
                    class="lg-item mb-1 col-lg-4 col-xl-4 col-sm-4 col-6"
                    v-for="({ img }, ind) in gallery"
                    :key="ind"
                  >
                    <img :src="img" alt="" class="img-fluid rounded" />
                  </a>
                </Lightgallery>
              </div>
            </div>
          </div>
        </div>
        <div class="col-xl-12">
          <div class="card">
            <div class="card-body">
              <div class="profile-news">
                <h5 class="text-primary d-inline">Our Latest News</h5>
                <div class="media pt-3 pb-3">
                  <img
                    src="../../../assets/images/profile/5.jpg"
                    alt="image"
                    class="me-3 rounded"
                    width="75"
                  />
                  <div class="media-body">
                    <h5 class="m-b-5">
                      <RouterLink to="/post-details" class="text-black"
                        >Collection of textile samples</RouterLink
                      >
                    </h5>
                    <p class="mb-0">
                      I shared this on my fb wall a few months back, and I thought.
                    </p>
                  </div>
                </div>
                <div class="media pt-3 pb-3">
                  <img
                    src="../../../assets/images/profile/6.jpg"
                    alt="image"
                    class="me-3 rounded"
                    width="75"
                  />
                  <div class="media-body">
                    <h5 class="m-b-5">
                      <RouterLink to="/post-details" class="text-black"
                        >Sales Team Collaboration</RouterLink
                      >
                    </h5>
                    <p class="mb-0">
                      I shared this on my fb wall a few months back, and I thought.
                    </p>
                  </div>
                </div>
                <div class="media pt-3 pb-3">
                  <img
                    src="../../../assets/images/profile/7.jpg"
                    alt="image"
                    class="me-3 rounded"
                    width="75"
                  />
                  <div class="media-body">
                    <h5 class="m-b-5">
                      <RouterLink to="/post-details" class="text-black"
                        >Adapting to Technological Changes</RouterLink
                      >
                    </h5>
                    <p class="mb-0">
                      I shared this on my fb wall a few months back, and I thought.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-xl-8">
        <div class="card h-auto">
          <div class="card-body">
            <div class="profile-tab">
              <div class="custom-tab-1">
                <ul class="nav nav-tabs">
                  <li class="nav-item">
                    <a href="#my-posts" data-bs-toggle="tab" class="nav-link active show">Posts</a>
                  </li>
                  <li class="nav-item">
                    <a href="#about-me" data-bs-toggle="tab" class="nav-link">About Me</a>
                  </li>
                  <li class="nav-item">
                    <a href="#profile-settings" data-bs-toggle="tab" class="nav-link">Setting</a>
                  </li>
                </ul>
                <div class="tab-content">
                  <div id="my-posts" class="tab-pane fade active show">
                    <div class="my-post-content pt-3">
                      <div class="post-input">
                        <textarea
                          name="textarea"
                          id="textarea"
                          cols="30"
                          rows="5"
                          class="form-control bg-transparent"
                          placeholder="Please type what you want...."
                        ></textarea>
                        <a
                          href="javascript:void(0);"
                          class="btn btn-primary light me-2 px-3"
                          data-bs-toggle="modal"
                          data-bs-target="#linkModal"
                          ><i class="fa fa-link m-0"></i>
                        </a>
                        <!-- Modal -->
                        <div class="modal fade" id="linkModal">
                          <div class="modal-dialog modal-dialog-centered" role="document">
                            <div class="modal-content">
                              <div class="modal-header">
                                <h5 class="modal-title">Social Links</h5>
                                <button
                                  type="button"
                                  class="btn-close"
                                  data-bs-dismiss="modal"
                                ></button>
                              </div>
                              <div class="modal-body">
                                <a class="btn-social me-1 facebook" href="javascript:void(0)"
                                  ><i class="fab fa-facebook-f"></i
                                ></a>
                                <a class="btn-social me-1 google-plus" href="javascript:void(0)"
                                  ><i class="fab fa-google-plus-g"></i
                                ></a>
                                <a class="btn-social me-1 linkedin" href="javascript:void(0)"
                                  ><i class="fab fa-linkedin-in"></i
                                ></a>
                                <a class="btn-social me-1 instagram" href="javascript:void(0)"
                                  ><i class="fab fa-instagram"></i
                                ></a>
                                <a class="btn-social me-1 twitter" href="javascript:void(0)"
                                  ><i class="fab fa-twitter"></i
                                ></a>
                                <a class="btn-social me-1 youtube" href="javascript:void(0)"
                                  ><i class="fab fa-youtube"></i
                                ></a>
                                <a class="btn-social whatsapp" href="javascript:void(0)"
                                  ><i class="fab fa-whatsapp"></i
                                ></a>
                              </div>
                            </div>
                          </div>
                        </div>
                        <a
                          href="javascript:void(0);"
                          class="btn btn-primary light me-2 px-3"
                          data-bs-toggle="modal"
                          data-bs-target="#cameraModal"
                          ><i class="fa fa-camera m-0"></i>
                        </a>
                        <!-- Modal -->
                        <div class="modal fade" id="cameraModal">
                          <div class="modal-dialog modal-dialog-centered" role="document">
                            <div class="modal-content">
                              <div class="modal-header">
                                <h5 class="modal-title">Upload images</h5>
                                <button
                                  type="button"
                                  class="btn-close"
                                  data-bs-dismiss="modal"
                                ></button>
                              </div>
                              <div class="modal-body">
                                <div class="input-group custom_file_input mb-3">
                                  <span class="input-group-text border-0">Upload</span>
                                  <div class="form-file">
                                    <input type="file" class="form-file-input form-control" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <a
                          href="javascript:void(0);"
                          class="btn btn-primary"
                          data-bs-toggle="modal"
                          data-bs-target="#postModal"
                          >Post</a
                        >
                        <div class="modal fade" id="postModal">
                          <div class="modal-dialog modal-dialog-centered" role="document">
                            <div class="modal-content">
                              <div class="modal-header">
                                <h5 class="modal-title">Post</h5>
                                <button
                                  type="button"
                                  class="btn-close"
                                  data-bs-dismiss="modal"
                                ></button>
                              </div>
                              <div class="modal-body pt-0">
                                <textarea
                                  name="textarea"
                                  id="textarea2"
                                  cols="30"
                                  rows="5"
                                  class="form-control bg-transparent"
                                  placeholder="Please type what you want...."
                                ></textarea>
                                <a class="btn btn-primary" href="javascript:void(0)">Post</a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div
                        class="profile-uoloaded-post border-bottom-1 pb-5"
                        v-for="({ img }, ind) in post"
                        :key="ind"
                      >
                        <img :src="img" alt="" class="img-fluid w-100 rounded" />
                        <RouterLink class="post-title" to="/post-details"
                          ><h3 class="text-black">
                            Collection of textile samples lay spread
                          </h3></RouterLink
                        >
                        <p>
                          A wonderful serenity has take possession of my entire soul like these
                          sweet morning of spare which enjoy whole heart.A wonderful serenity has
                          take possession of my entire soul like these sweet morning of spare which
                          enjoy whole heart.
                        </p>
                        <button class="btn btn-primary me-2">
                          <span class="me-2"><i class="fa fa-heart"></i></span>Like
                        </button>
                        <button
                          class="btn btn-secondary"
                          data-bs-toggle="modal"
                          data-bs-target="#replyModal"
                        >
                          <span class="me-2"><i class="fa fa-reply"></i></span>Reply
                        </button>
                      </div>
                    </div>
                  </div>
                  <div id="about-me" class="tab-pane fade">
                    <div class="profile-about-me">
                      <div class="pt-4 border-bottom-1 pb-3">
                        <h4 class="text-primary">About Me</h4>
                        <p class="mb-2">
                          A wonderful serenity has taken possession of my entire soul, like these
                          sweet mornings of spring which I enjoy with my whole heart. I am alone,
                          and feel the charm of existence was created for the bliss of souls like
                          mine.I am so happy, my dear friend, so absorbed in the exquisite sense of
                          mere tranquil existence, that I neglect my talents.
                        </p>
                        <p>
                          A collection of textile samples lay spread out on the table - Samsa was a
                          travelling salesman - and above it there hung a picture that he had
                          recently cut out of an illustrated magazine and housed in a nice, gilded
                          frame.
                        </p>
                      </div>
                    </div>
                    <div class="profile-skills mb-5">
                      <h4 class="text-primary mb-2">Skills</h4>
                      <a href="javascript:void(0);" class="btn btn-primary light btn-xs me-2"
                        >Admin</a
                      >
                      <a href="javascript:void(0);" class="btn btn-primary light btn-xs me-2"
                        >Dashboard</a
                      >
                      <a href="javascript:void(0);" class="btn btn-primary light btn-xs me-2"
                        >Photoshop</a
                      >
                      <a href="javascript:void(0);" class="btn btn-primary light btn-xs me-2"
                        >Bootstrap</a
                      >
                      <a href="javascript:void(0);" class="btn btn-primary light btn-xs me-2"
                        >Responsive</a
                      >
                      <a href="javascript:void(0);" class="btn btn-primary light btn-xs me-2"
                        >Crypto</a
                      >
                    </div>
                    <div class="profile-lang mb-5">
                      <h4 class="text-primary mb-2">Language</h4>
                      <a href="javascript:void(0);" class="badge badge-sm light badge-primary me-1"
                        ><i class="flag-icon flag-icon-us"></i> English</a
                      >
                      <a
                        href="javascript:void(0);"
                        class="badge badge-sm light badge-secondary me-1"
                        ><i class="flag-icon flag-icon-fr"></i> French</a
                      >
                      <a href="javascript:void(0);" class="badge badge-sm light badge-success"
                        ><i class="flag-icon flag-icon-bd"></i> Bangla</a
                      >
                    </div>
                    <div class="profile-personal-info">
                      <h4 class="text-primary mb-4">Personal Information</h4>
                      <div class="row mb-2">
                        <div class="col-sm-3 col-5">
                          <h5 class="f-w-500">Name <span class="pull-end">:</span></h5>
                        </div>
                        <div class="col-sm-9 col-7"><span>Mitchell C.Shay</span></div>
                      </div>
                      <div class="row mb-2">
                        <div class="col-sm-3 col-5">
                          <h5 class="f-w-500">Email <span class="pull-end">:</span></h5>
                        </div>
                        <div class="col-sm-9 col-7"><span>example@examplel.com</span></div>
                      </div>
                      <div class="row mb-2">
                        <div class="col-sm-3 col-5">
                          <h5 class="f-w-500">Availability <span class="pull-end">:</span></h5>
                        </div>
                        <div class="col-sm-9 col-7"><span>Full Time (Free Lancer)</span></div>
                      </div>
                      <div class="row mb-2">
                        <div class="col-sm-3 col-5">
                          <h5 class="f-w-500">Age <span class="pull-end">:</span></h5>
                        </div>
                        <div class="col-sm-9 col-7"><span>27</span></div>
                      </div>
                      <div class="row mb-2">
                        <div class="col-sm-3 col-5">
                          <h5 class="f-w-500">Location <span class="pull-end">:</span></h5>
                        </div>
                        <div class="col-sm-9 col-7">
                          <span>Rosemont Avenue Melbourne, Florida</span>
                        </div>
                      </div>
                      <div class="row mb-2">
                        <div class="col-sm-3 col-5">
                          <h5 class="f-w-500">Year Experience <span class="pull-end">:</span></h5>
                        </div>
                        <div class="col-sm-9 col-7"><span>07 Year Experiences</span></div>
                      </div>
                    </div>
                  </div>
                  <div id="profile-settings" class="tab-pane fade">
                    <div class="pt-3">
                      <div class="settings-form">
                        <h4 class="text-primary">Account Setting</h4>
                        <form>
                          <div class="row">
                            <div class="mb-3 col-md-6">
                              <label class="form-label">Email</label>
                              <input type="email" placeholder="Email" class="form-control" />
                            </div>
                            <div class="mb-3 col-md-6">
                              <label class="form-label">Password</label>
                              <input type="password" placeholder="Password" class="form-control" />
                            </div>
                          </div>
                          <div class="mb-3">
                            <label class="form-label">Address</label>
                            <input type="text" placeholder="1234 Main St" class="form-control" />
                          </div>
                          <div class="mb-3">
                            <label class="form-label">Address 2</label>
                            <input
                              type="text"
                              placeholder="Apartment, studio, or floor"
                              class="form-control"
                            />
                          </div>
                          <div class="row">
                            <div class="mb-3 col-md-6">
                              <label class="form-label">City</label>
                              <input type="text" class="form-control" />
                            </div>
                            <div class="mb-3 col-md-4">
                              <label class="form-label">State</label>
                              <v-select
                                class="multi-select"
                                :options="[
                                  { title: 'Alabama' },
                                  { title: 'Wyoming' },
                                  { title: 'dlf' }
                                ]"
                                label="title"
                              />
                            </div>
                            <div class="mb-3 col-md-2">
                              <label class="form-label">Zip</label>
                              <input type="text" class="form-control" />
                            </div>
                          </div>
                          <div class="mb-3">
                            <div class="form-check custom-checkbox">
                              <input type="checkbox" class="form-check-input" id="gridCheck" />
                              <label class="form-check-label form-label" for="gridCheck">
                                Check me out</label
                              >
                            </div>
                          </div>
                          <button class="btn btn-primary" type="submit">Sign in</button>
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="modal fade" id="replyModal">
                <div class="modal-dialog modal-dialog-centered" role="document">
                  <div class="modal-content">
                    <div class="modal-header">
                      <h5 class="modal-title">Post Reply</h5>
                      <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                      <form>
                        <textarea class="form-control h-50" rows="4">Message</textarea>
                      </form>
                    </div>
                    <div class="modal-footer">
                      <button type="button" class="btn btn-danger light" data-bs-dismiss="modal">
                        Close
                      </button>
                      <button type="button" class="btn btn-primary">Reply</button>
                    </div>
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
import IMAGE from '@/constent/Theme'
import { defineComponent } from 'vue'
import Lightgallery from 'lightgallery/vue'
import lgThumbnail from 'lightgallery/plugins/thumbnail'
import lgZoom from 'lightgallery/plugins/zoom'
import { RouterLink } from 'vue-router'
import VueMultiselect from 'vue-multiselect'
export default defineComponent({
  name: 'appProfile_1',
  components: { Lightgallery, RouterLink, VueMultiselect },
  data: () => ({
    plugins: [lgThumbnail, lgZoom]
  }),
  setup() {
    return {
      post: [{ img: IMAGE.profilePic8 }, { img: IMAGE.profilePic9 }, { img: IMAGE.profilePic8 }],
      gallery: [
        { img: IMAGE.profilePic2 },
        { img: IMAGE.profilePic3 },
        { img: IMAGE.profilePic4 },
        { img: IMAGE.profilePic4 },
        { img: IMAGE.profilePic3 },
        { img: IMAGE.profilePic2 }
      ]
    }
  }
})
</script>

<style scoped></style>
