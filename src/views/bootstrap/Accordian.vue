<template>
  <div class="container-fluid">
    <!-- row -->
    <div class="element-area">
      <div class="demo-view">
        <div class="container-fluid pt-0 ps-0 pe-lg-4 pe-0">
          <!-- Column Starts -->
          <div class="col-xl-12">
            <div class="card dz-card scrollAccordian" id="accordion-one">
              <div class="card-header flex-wrap border-0">
                <div>
                  <h4 class="card-title">Default Accordion</h4>
                  <p class="m-0 subtitle">
                    Default accordion. Add <code>accordion</code> class in root
                  </p>
                </div>
                <ul class="nav nav-tabs dzm-tabs" id="myTab" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link active"
                      id="home-tab"
                      data-bs-toggle="tab"
                      data-bs-target="#Preview"
                      type="button"
                      role="tab"
                      aria-selected="true"
                    >
                      Preview
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab"
                      data-bs-toggle="tab"
                      data-bs-target="#html"
                      type="button"
                      role="tab"
                      aria-selected="false"
                      tabindex="-1"
                    >
                      HTML
                    </button>
                  </li>
                </ul>
              </div>
              <div class="tab-content" id="myTabContent">
                <div
                  class="tab-pane fade show active"
                  id="Preview"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body">
                    <div class="accordion accordion-primary">
                      <div class="accordion-item">
                        <h2 class="accordion-header">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#default-collapseOne"
                            aria-expanded="false"
                            aria-controls="default-collapseOne"
                          >
                            Accordion Header One
                          </button>
                        </h2>
                        <div
                          id="default-collapseOne"
                          class="accordion-collapse collapse"
                          data-bs-parent="#accordion-one"
                          style=""
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#default-collapseTwo"
                            aria-expanded="false"
                            aria-controls="default-collapseTwo"
                          >
                            Accordion Header Two
                          </button>
                        </h2>
                        <div
                          id="default-collapseTwo"
                          class="accordion-collapse collapse"
                          data-bs-parent="#accordion-one"
                          style=""
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#default-collapseThree"
                            aria-expanded="false"
                          >
                            Accordion Header Three
                          </button>
                        </h2>
                        <div
                          id="default-collapseThree"
                          class="accordion-collapse collapse"
                          data-bs-parent="#accordion-one"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <!-- /Default accordion -->
                </div>
                <div class="tab-pane fade" id="html" role="tabpanel" aria-labelledby="home-tab">
                  <div class="card-body pt-0 p-0 code-area">
                    <!-- Default accordion -->
                    <pre
                      class="mb-0"
                    ><code class="language-html hljs language-xml"><span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion accordion-primary"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
	<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#default-collapseOne"</span> <span class="hljs-attr">aria-expanded</span>=<span class="hljs-string">"true"</span> <span class="hljs-attr">aria-controls</span>=<span class="hljs-string">"default-collapseOne"</span>&gt;</span>
		Accordion Header One
	  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
	<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
	<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"default-collapseOne"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse show"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-one"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
		Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
	  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
	<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#default-collapseTwo"</span> <span class="hljs-attr">aria-expanded</span>=<span class="hljs-string">"false"</span> <span class="hljs-attr">aria-controls</span>=<span class="hljs-string">"default-collapseTwo"</span>&gt;</span>
		Accordion Header Two
	  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
	<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
	<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"default-collapseTwo"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-one"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
		 Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
	  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
	<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#default-collapseThree"</span> <span class="hljs-attr">aria-expanded</span>=<span class="hljs-string">"false"</span>&gt;</span>
		Accordion Header Three
	  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
	<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
	<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"default-collapseThree"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-one"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
			Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
		
	  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span></code></pre>
                  </div>
                  <!-- /Default accordion -->
                </div>
              </div>
            </div>
          </div>
          <!-- Column ends -->
          <div class="col-xl-12">
            <div class="card dz-card scrollAccordian" id="accordion-two">
              <div class="card-header flex-wrap d-flex justify-content-between border-0">
                <div>
                  <h4 class="card-title">Accordion bordered</h4>
                  <p class="m-0 subtitle">
                    Accordion with border. Add class <code>accordion-bordered</code> with the class
                    <code> accordion</code>
                  </p>
                </div>
                <ul class="nav nav-tabs dzm-tabs" id="myTab-1" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link active"
                      id="home-tab-1"
                      data-bs-toggle="tab"
                      data-bs-target="#bordered"
                      type="button"
                      role="tab"
                      aria-selected="true"
                    >
                      Preview
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab-1"
                      data-bs-toggle="tab"
                      data-bs-target="#bordered-html"
                      type="button"
                      role="tab"
                      aria-selected="false"
                      tabindex="-1"
                    >
                      HTML
                    </button>
                  </li>
                </ul>
              </div>
              <!-- tab-content -->
              <div class="tab-content" id="myTabContent-1">
                <div
                  class="tab-pane fade show active"
                  id="bordered"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body">
                    <div class="accordion accordion-danger-solid">
                      <div class="accordion-item">
                        <h2 class="accordion-header">
                          <button
                            class="accordion-button"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#bordered_collapseOne"
                          >
                            Accordion Header One
                          </button>
                        </h2>
                        <div
                          id="bordered_collapseOne"
                          class="accordion-collapse collapse show"
                          data-bs-parent="#accordion-two"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#bordered_collapseTwo"
                          >
                            Accordion Header Two
                          </button>
                        </h2>
                        <div
                          id="bordered_collapseTwo"
                          class="accordion-collapse collapse"
                          data-bs-parent="#accordion-two"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#bordered_collapseThree"
                          >
                            Accordion Header Three
                          </button>
                        </h2>
                        <div
                          id="bordered_collapseThree"
                          class="accordion-collapse collapse"
                          data-bs-parent="#accordion-two"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="tab-pane fade"
                  id="bordered-html"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body pt-0 p-0 code-area">
                    <pre class="mb-0"><code class="language-html hljs language-xml">
	<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion accordion-danger-solid"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#bordered_collapseOne"</span>&gt;</span>
	Accordion Header One
  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"bordered_collapseOne"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse show"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-two"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#bordered_collapseTwo"</span>&gt;</span>
	Accordion Header Two
  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"bordered_collapseTwo"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-two"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	 Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#bordered_collapseThree"</span>&gt;</span>
	Accordion Header Three
  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"bordered_collapseThree"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-two"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
		Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
	
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span></code></pre>
                  </div>
                </div>
              </div>
              <!-- /tab-content -->
            </div>
          </div>
          <!-- Column starts -->

          <div class="col-xl-12">
            <div class="card dz-card scrollAccordian" id="accordion-three">
              <div class="card-header flex-wrap d-flex justify-content-between border-0">
                <div>
                  <h4 class="card-title">Accordion without space</h4>
                  <p class="m-0 subtitle">
                    Add <code>accordion-no-gutter</code> class with <code>accordion</code>
                  </p>
                </div>
                <ul class="nav nav-tabs dzm-tabs" id="myTab-2" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link active"
                      id="home-tab-2"
                      data-bs-toggle="tab"
                      data-bs-target="#withoutSpace"
                      type="button"
                      role="tab"
                      aria-selected="true"
                    >
                      Preview
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab-2"
                      data-bs-toggle="tab"
                      data-bs-target="#withoutSpace-html"
                      type="button"
                      role="tab"
                      aria-selected="false"
                      tabindex="-1"
                    >
                      HTML
                    </button>
                  </li>
                </ul>
              </div>

              <!-- /tab-content -->
              <div class="tab-content" id="myTabContent-2">
                <div
                  class="tab-pane fade show active"
                  id="withoutSpace"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body">
                    <div class="accordion accordion-no-gutter accordion-header-bg">
                      <div class="accordion-item">
                        <h2 class="accordion-header">
                          <button
                            class="accordion-button"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#no-gutter-collapseOne"
                          >
                            Accordion Header One
                          </button>
                        </h2>
                        <div
                          id="no-gutter-collapseOne"
                          class="accordion-collapse collapse show"
                          data-bs-parent="#accordion-three"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#no-gutter-collapseTwo"
                          >
                            Accordion Header Two
                          </button>
                        </h2>
                        <div
                          id="no-gutter-collapseTwo"
                          class="accordion-collapse collapse"
                          data-bs-parent="#accordion-three"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#no-gutter-collapseThree"
                          >
                            Accordion Header Three
                          </button>
                        </h2>
                        <div
                          id="no-gutter-collapseThree"
                          class="accordion-collapse collapse"
                          data-bs-parent="#accordion-three"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="tab-pane fade"
                  id="withoutSpace-html"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body pt-0 p-0 code-area">
                    <pre
                      class="mb-0"
                    ><code class="language-html hljs language-xml"><span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion accordion-no-gutter accordion-header-bg"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#no-gutter-collapseOne"</span>&gt;</span>
	Accordion Header One
  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"no-gutter-collapseOne"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse show"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-three"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#no-gutter-collapseTwo"</span>&gt;</span>
	Accordion Header Two
  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"no-gutter-collapseTwo"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-three"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	 Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#no-gutter-collapseThree"</span>&gt;</span>
	Accordion Header Three
  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"no-gutter-collapseThree"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-three"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
		Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
	
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span></code></pre>
                  </div>
                </div>
              </div>
              <!-- /tab-content -->
            </div>
          </div>
          <!-- Column ends -->

          <div class="col-xl-12">
            <div class="card dz-card scrollAccordian" id="accordion-four">
              <div class="card-header flex-wrap d-flex justify-content-between border-0">
                <div>
                  <h4 class="card-title">Accordion without space with border</h4>
                  <p class="m-0 subtitle">
                    Add <code>accordion-no-gutter accordion-bordered</code> class with
                    <code>accordion</code>
                  </p>
                </div>
                <ul class="nav nav-tabs dzm-tabs" id="myTab-3" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link active"
                      id="home-tab-3"
                      data-bs-toggle="tab"
                      data-bs-target="#withoutBorder"
                      type="button"
                      role="tab"
                      aria-selected="true"
                    >
                      Preview
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab-3"
                      data-bs-toggle="tab"
                      data-bs-target="#withoutBorder-html"
                      type="button"
                      role="tab"
                      aria-controls="html"
                      aria-selected="false"
                      tabindex="-1"
                    >
                      HTML
                    </button>
                  </li>
                </ul>
              </div>

              <!-- /tab-content -->
              <div class="tab-content" id="myTabContent-3">
                <div
                  class="tab-pane fade show active"
                  id="withoutBorder"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body">
                    <div class="accordion accordion-no-gutter accordion-bordered">
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingOne8">
                          <button
                            class="accordion-button"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseOne8"
                          >
                            <span class="accordion-header-text">Accordion Header One</span>
                          </button>
                        </h2>
                        <div
                          id="collapseOne8"
                          class="accordion-collapse collapse show"
                          aria-labelledby="headingOne8"
                          data-bs-parent="#accordion-four"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-info" id="headingTwo8">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseTwo8"
                          >
                            <span class="accordion-header-text">Accordion Header Two</span>
                          </button>
                        </h2>
                        <div
                          id="collapseTwo8"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingTwo8"
                          data-bs-parent="#accordion-four"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingThree8">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseThree8"
                          >
                            <span class="accordion-header-text">Accordion Header Three</span>
                          </button>
                        </h2>
                        <div
                          id="collapseThree8"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingThree7"
                          data-bs-parent="#accordion-four"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="tab-pane fade"
                  id="withoutBorder-html"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body pt-0 p-0 code-area">
                    <pre class="mb-0"><code class="language-html hljs language-xml"> 
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion accordion-no-gutter accordion-bordered"</span>&gt;</span>
	   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
		 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingOne8"</span>&gt;</span>
		   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseOne8"</span>&gt;</span>
		  
			 <span class="hljs-tag">&lt;<span class="hljs-name">span</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header-text"</span>&gt;</span>Accordion Header One <span class="hljs-tag">&lt;/<span class="hljs-name">span</span>&gt;</span>
		   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
		 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
		 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseOne8"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse show"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingOne8"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-four"</span>&gt;</span>
		   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
			Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
		   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
		 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
		 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-info"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingTwo8"</span>&gt;</span>
		   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseTwo8"</span> &gt;</span>
			
			 <span class="hljs-tag">&lt;<span class="hljs-name">span</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header-text"</span>&gt;</span>Accordion Header Two <span class="hljs-tag">&lt;/<span class="hljs-name">span</span>&gt;</span>
		   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
		 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
		 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseTwo8"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingTwo8"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-four"</span>&gt;</span>
		   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
			Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
		   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
		 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
		 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingThree8"</span>&gt;</span>
		   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseThree8"</span>&gt;</span>
			
			 <span class="hljs-tag">&lt;<span class="hljs-name">span</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header-text"</span>&gt;</span>Accordion Header Three <span class="hljs-tag">&lt;/<span class="hljs-name">span</span>&gt;</span>
		   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
		 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
		 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseThree8"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingThree7"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-four"</span>&gt;</span>
		   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
			Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
		   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
		 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
</code></pre>
                  </div>
                </div>
              </div>
              <!-- /tab-content -->
            </div>
          </div>
          <!-- Column ends -->
          <div class="col-xl-12">
            <div class="card dz-card scrollAccordian" id="accordion-five">
              <div class="card-header flex-wrap d-flex justify-content-between border-0">
                <div>
                  <h4 class="card-title">Accordion indicator in left position</h4>
                  <p class="m-0 subtitle">
                    Add <code>accordion-start-indicator</code> class with <code>accordion</code>
                  </p>
                </div>
                <ul class="nav nav-tabs dzm-tabs" id="myTab-4" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link active"
                      id="home-tab-4"
                      data-bs-toggle="tab"
                      data-bs-target="#leftPosition"
                      type="button"
                      role="tab"
                      aria-selected="true"
                    >
                      Preview
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab-4"
                      data-bs-toggle="tab"
                      data-bs-target="#leftPosition-html"
                      type="button"
                      role="tab"
                      aria-selected="false"
                      tabindex="-1"
                    >
                      HTML
                    </button>
                  </li>
                </ul>
              </div>
              <!-- tab-content -->
              <div class="tab-content" id="myTabContent-4">
                <div
                  class="tab-pane fade show active"
                  id="leftPosition"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body">
                    <div class="accordion accordion-left-indicator">
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingOne7">
                          <button
                            class="accordion-button"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseOne7"
                          >
                            <span class="accordion-header-text">Accordion Header One</span>
                          </button>
                        </h2>
                        <div
                          id="collapseOne7"
                          class="accordion-collapse collapse show"
                          aria-labelledby="headingOne7"
                          data-bs-parent="#accordion-five"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-info" id="headingTwo7">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseTwo7"
                          >
                            <span class="accordion-header-text">Accordion Header Two</span>
                          </button>
                        </h2>
                        <div
                          id="collapseTwo7"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingTwo7"
                          data-bs-parent="#accordion-five"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingThree7">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseThree7"
                          >
                            <span class="accordion-header-text">Accordion Header Three</span>
                          </button>
                        </h2>
                        <div
                          id="collapseThree7"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingThree7"
                          data-bs-parent="#accordion-five"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  class="tab-pane fade"
                  id="leftPosition-html"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body pt-0 p-0 code-area">
                    <pre class="mb-0"><code class="language-html hljs language-xml">
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion accordion-left-indicator"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingOne7"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseOne7"</span>&gt;</span>
  
	 <span class="hljs-tag">&lt;<span class="hljs-name">span</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header-text"</span>&gt;</span>Accordion Header One <span class="hljs-tag">&lt;/<span class="hljs-name">span</span>&gt;</span>
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseOne7"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse show"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingOne7"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-five"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-info"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingTwo7"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseTwo7"</span> &gt;</span>
	
	 <span class="hljs-tag">&lt;<span class="hljs-name">span</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header-text"</span>&gt;</span>Accordion Header Two <span class="hljs-tag">&lt;/<span class="hljs-name">span</span>&gt;</span>
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseTwo7"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingTwo7"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-five"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingThree7"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseThree7"</span>&gt;</span>
	
	 <span class="hljs-tag">&lt;<span class="hljs-name">span</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header-text"</span>&gt;</span>Accordion Header Three <span class="hljs-tag">&lt;/<span class="hljs-name">span</span>&gt;</span>
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseThree7"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingThree7"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-five"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>

									</code></pre>
                  </div>
                </div>
              </div>
              <!-- /tab-content -->
            </div>
          </div>

          <!-- Column ends -->

          <div class="col-xl-12">
            <div class="card dz-card scrollAccordian" id="accordion-six">
              <div class="card-header flex-wrap d-flex justify-content-between border-0">
                <div>
                  <h4 class="card-title">Accordion with icon</h4>
                  <p class="m-0 subtitle">
                    Add <code>accordion-with-icon</code> class with <code>accordion</code>
                  </p>
                </div>
                <ul class="nav nav-tabs dzm-tabs" id="myTab-5" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link active"
                      id="home-tab-5"
                      data-bs-toggle="tab"
                      data-bs-target="#widthicon"
                      type="button"
                      role="tab"
                      aria-selected="true"
                    >
                      Preview
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab-5"
                      data-bs-toggle="tab"
                      data-bs-target="#widthicon-html"
                      type="button"
                      role="tab"
                      aria-controls="html"
                      aria-selected="false"
                      tabindex="-1"
                    >
                      HTML
                    </button>
                  </li>
                </ul>
              </div>
              <div class="tab-content" id="myTabContent-5">
                <div
                  class="tab-pane fade show active"
                  id="widthicon"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body">
                    <div class="accordion accordion-with-icon">
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingOne6">
                          <button
                            class="accordion-button"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseOne6"
                          >
                            <span class="accordion-header-icon"></span>
                            <span class="accordion-header-text">Accordion Header One</span>
                          </button>
                        </h2>
                        <div
                          id="collapseOne6"
                          class="accordion-collapse collapse show"
                          aria-labelledby="headingOne6"
                          data-bs-parent="#accordion-six"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-info" id="headingTwo6">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseTwo6"
                          >
                            <span class="accordion-header-icon"></span>
                            <span class="accordion-header-text">Accordion Header Two</span>
                          </button>
                        </h2>
                        <div
                          id="collapseTwo6"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingTwo6"
                          data-bs-parent="#accordion-six"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingThree6">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseThree6"
                          >
                            <span class="accordion-header-icon"></span>
                            <span class="accordion-header-text">Accordion Header Three</span>
                          </button>
                        </h2>
                        <div
                          id="collapseThree6"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingThree6"
                          data-bs-parent="#accordion-six"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="tab-pane fade"
                  id="widthicon-html"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body pt-0 p-0 code-area">
                    <pre class="mb-0"><code class="language-html hljs language-xml">
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion accordion-with-icon"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
		<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingOne6"</span>&gt;</span>
		  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseOne6"</span>&gt;</span>
		   <span class="hljs-tag">&lt;<span class="hljs-name">span</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header-icon"</span>&gt;</span><span class="hljs-tag">&lt;/<span class="hljs-name">span</span>&gt;</span>
			<span class="hljs-tag">&lt;<span class="hljs-name">span</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header-text"</span>&gt;</span>Accordion Header One<span class="hljs-tag">&lt;/<span class="hljs-name">span</span>&gt;</span>
		  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
		<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
		<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseOne6"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse show"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingOne6"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-six"</span>&gt;</span>
		  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
			Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
		  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
		<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
		<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-info"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingTwo6"</span>&gt;</span>
		  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseTwo6"</span> &gt;</span>
			<span class="hljs-tag">&lt;<span class="hljs-name">span</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header-icon"</span>&gt;</span><span class="hljs-tag">&lt;/<span class="hljs-name">span</span>&gt;</span>
			<span class="hljs-tag">&lt;<span class="hljs-name">span</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header-text"</span>&gt;</span>Accordion Header Two<span class="hljs-tag">&lt;/<span class="hljs-name">span</span>&gt;</span>
		  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
		<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
		<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseTwo6"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingTwo6"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-six"</span>&gt;</span>
		  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
			Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
		  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
		<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
		<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingThree6"</span>&gt;</span>
		  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseThree6"</span>&gt;</span>
			<span class="hljs-tag">&lt;<span class="hljs-name">span</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header-icon"</span>&gt;</span><span class="hljs-tag">&lt;/<span class="hljs-name">span</span>&gt;</span>
			<span class="hljs-tag">&lt;<span class="hljs-name">span</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header-text"</span>&gt;</span>Accordion Header Three<span class="hljs-tag">&lt;/<span class="hljs-name">span</span>&gt;</span>
		  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
		<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
		<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseThree6"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingThree6"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-six"</span>&gt;</span>
		  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
			Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
		  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
		<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>

</code></pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Column ends -->
          <div class="col-xl-12">
            <div class="card dz-card scrollAccordian" id="accordion-seven">
              <div class="card-header flex-wrap d-flex justify-content-between border-0">
                <div>
                  <h4 class="card-title">Accordion header background</h4>
                  <p class="m-0 subtitle">
                    Add <code>accordion-header-bg</code> class with <code>accrodion</code>
                  </p>
                </div>
                <ul class="nav nav-tabs dzm-tabs" id="myTab-6" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link active"
                      id="home-tab-6"
                      data-bs-toggle="tab"
                      data-bs-target="#headerbackground"
                      type="button"
                      role="tab"
                      aria-selected="true"
                    >
                      Preview
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab-6"
                      data-bs-toggle="tab"
                      data-bs-target="#headerbackground-html"
                      type="button"
                      role="tab"
                      aria-selected="false"
                      tabindex="-1"
                    >
                      HTML
                    </button>
                  </li>
                </ul>
              </div>
              <div class="tab-content" id="myTabContent-6">
                <div
                  class="tab-pane fade show active"
                  id="headerbackground"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body">
                    <div class="accordion accordion-header-bg accordion-bordered">
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingOne1">
                          <button
                            class="accordion-button"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseOne1"
                            aria-expanded="true"
                          >
                            Accordion Header One
                          </button>
                        </h2>
                        <div
                          id="collapseOne1"
                          class="accordion-collapse collapse show"
                          aria-labelledby="headingOne1"
                          data-bs-parent="#accordion-seven"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-info" id="headingTwo1">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseTwo1"
                            aria-expanded="false"
                          >
                            Accordion Header Two
                          </button>
                        </h2>
                        <div
                          id="collapseTwo1"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingTwo1"
                          data-bs-parent="#accordion-seven"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingThree1">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseThree1"
                          >
                            Accordion Header Three
                          </button>
                        </h2>
                        <div
                          id="collapseThree1"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingThree1"
                          data-bs-parent="#accordion-seven"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="tab-pane fade"
                  id="headerbackground-html"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body pt-0 p-0 code-area">
                    <pre
                      class="mb-0"
                    ><code class="language-html hljs language-xml"><span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion accordion-header-bg accordion-bordered"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
	<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingOne1"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseOne1"</span> <span class="hljs-attr">aria-expanded</span>=<span class="hljs-string">"true"</span>&gt;</span>
		Accordion Header One
	  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
	<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
	<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseOne1"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse show"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingOne1"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-seven"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
		Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
	  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
	<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-info"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingTwo1"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseTwo1"</span> <span class="hljs-attr">aria-expanded</span>=<span class="hljs-string">"false"</span>&gt;</span>
		Accordion Header Two
	  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
	<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
	<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseTwo1"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingTwo1"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-seven"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
		Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
	  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
	<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingThree1"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseThree1"</span>&gt;</span>
		Accordion Header Three
	  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
	<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
	<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseThree1"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingThree1"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-seven"</span>&gt;</span>
	  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
		Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
	  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
	<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span></code></pre>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Column ends -->
          <div class="col-xl-12">
            <div class="card dz-card scrollAccordian" id="accordion-eight">
              <div class="card-header flex-wrap d-flex justify-content-between border-0">
                <div>
                  <h4 class="card-title">Accordion solid background</h4>
                  <p class="m-0 subtitle">
                    Add class <code>accordion-solid-bg</code> with <code>accordion</code>
                  </p>
                </div>
                <ul class="nav nav-tabs dzm-tabs" id="myTab-7" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link active"
                      id="home-tab-7"
                      data-bs-toggle="tab"
                      data-bs-target="#solidbackground"
                      type="button"
                      role="tab"
                      aria-selected="true"
                    >
                      Preview
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab-7"
                      data-bs-toggle="tab"
                      data-bs-target="#solidbackground-html"
                      type="button"
                      role="tab"
                      aria-selected="false"
                      tabindex="-1"
                    >
                      HTML
                    </button>
                  </li>
                </ul>
              </div>
              <div class="tab-content" id="myTabContent-7">
                <div
                  class="tab-pane fade show active"
                  id="solidbackground"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body">
                    <div class="accordion accordion-solid-bg">
                      <div class="accordion-item">
                        <h2 class="accordion-header" id="headingOne">
                          <button
                            class="accordion-button"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseOne"
                            aria-expanded="true"
                            aria-controls="collapseOne"
                          >
                            Accordion Header One
                          </button>
                        </h2>
                        <div
                          id="collapseOne"
                          class="accordion-collapse collapse show"
                          aria-labelledby="headingOne"
                          data-bs-parent="#accordion-eight"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header" id="headingTwo">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseTwo"
                            aria-expanded="false"
                            aria-controls="collapseTwo"
                          >
                            Accordion Header Two
                          </button>
                        </h2>
                        <div
                          id="collapseTwo"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingTwo"
                          data-bs-parent="#accordion-eight"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header" id="headingThree">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseThree"
                            aria-expanded="false"
                            aria-controls="collapseThree"
                          >
                            Accordion Header Three
                          </button>
                        </h2>
                        <div
                          id="collapseThree"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingThree"
                          data-bs-parent="#accordion-eight"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="tab-pane fade"
                  id="solidbackground-html"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body pt-0 p-0 code-area">
                    <pre
                      class="mb-0"
                    ><code class="language-html hljs language-xml"> <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion accordion-solid-bg"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingOne"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseOne"</span> <span class="hljs-attr">aria-expanded</span>=<span class="hljs-string">"true"</span> <span class="hljs-attr">aria-controls</span>=<span class="hljs-string">"collapseOne"</span>&gt;</span>
	Accordion Header One
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseOne"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse show"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingOne"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-eight"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingTwo"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseTwo"</span> <span class="hljs-attr">aria-expanded</span>=<span class="hljs-string">"false"</span> <span class="hljs-attr">aria-controls</span>=<span class="hljs-string">"collapseTwo"</span>&gt;</span>
	Accordion Header Two
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseTwo"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingTwo"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-eight"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingThree"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseThree"</span> <span class="hljs-attr">aria-expanded</span>=<span class="hljs-string">"false"</span> <span class="hljs-attr">aria-controls</span>=<span class="hljs-string">"collapseThree"</span>&gt;</span>
	Accordion Header Three
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseThree"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingThree"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-eight"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span></code></pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Column ends -->
          <!-- Column starts -->
          <div class="col-xl-12">
            <div class="card dz-card scrollAccordian" id="accordion-nine">
              <div class="card-header flex-wrap d-flex justify-content-between border-0">
                <div>
                  <h4 class="card-title">Accordion active background</h4>
                  <p class="m-0 subtitle">
                    Add class <code>accordion-active-header</code> with <code>accordion</code>
                  </p>
                </div>
                <ul class="nav nav-tabs dzm-tabs" id="myTab-8" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link active"
                      id="home-tab-8"
                      data-bs-toggle="tab"
                      data-bs-target="#activebackground"
                      type="button"
                      role="tab"
                      aria-selected="true"
                    >
                      Preview
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab-8"
                      data-bs-toggle="tab"
                      data-bs-target="#activebackground-html"
                      type="button"
                      role="tab"
                      aria-selected="false"
                      tabindex="-1"
                    >
                      HTML
                    </button>
                  </li>
                </ul>
              </div>
              <div class="tab-content" id="myTabContent-8">
                <div
                  class="tab-pane fade show active"
                  id="activebackground"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body">
                    <div class="accordion accordion-active-header">
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingOne2">
                          <button
                            class="accordion-button"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseOne2"
                          >
                            Accordion Header One
                          </button>
                        </h2>
                        <div
                          id="collapseOne2"
                          class="accordion-collapse collapse show"
                          aria-labelledby="headingOne2"
                          data-bs-parent="#accordion-nine"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-info" id="headingTwo2">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseTwo2"
                          >
                            Accordion Header Two
                          </button>
                        </h2>
                        <div
                          id="collapseTwo2"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingTwo2"
                          data-bs-parent="#accordion-nine"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingThree2">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseThree2"
                          >
                            Accordion Header Three
                          </button>
                        </h2>
                        <div
                          id="collapseThree2"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingThree2"
                          data-bs-parent="#accordion-nine"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="tab-pane fade"
                  id="activebackground-html"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body pt-0 p-0 code-area">
                    <pre class="mb-0"><code class="language-html hljs language-xml">
	 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion accordion-active-header"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingOne2"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseOne2"</span>&gt;</span>
	Accordion Header One
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseOne2"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse show"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingOne2"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-nine"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-info"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingTwo2"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseTwo2"</span> &gt;</span>
	Accordion Header Two
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseTwo2"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingTwo2"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-nine"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingThree2"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseThree2"</span>&gt;</span>
	Accordion Header Three
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseThree2"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingThree2"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-nine"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
										</code></pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Column ends -->
          <!-- Column starts -->
          <div class="col-xl-12">
            <div class="card dz-card scrollAccordian" id="accordion-ten">
              <div class="card-header flex-wrap d-flex justify-content-between border-0">
                <div>
                  <h4 class="card-title">Accordion header shadow</h4>
                  <p class="m-0 subtitle">
                    Add <code>accordion-header-shadow</code> and
                    <code>accordion-rounded</code> class with <code>accordion</code>
                  </p>
                </div>
                <ul class="nav nav-tabs dzm-tabs" id="myTab-10" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link active"
                      id="home-tab-10"
                      data-bs-toggle="tab"
                      data-bs-target="#headerShadow"
                      type="button"
                      role="tab"
                      aria-selected="true"
                    >
                      Preview
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab-10"
                      data-bs-toggle="tab"
                      data-bs-target="#headerShadow-html"
                      type="button"
                      role="tab"
                      aria-selected="false"
                      tabindex="-1"
                    >
                      HTML
                    </button>
                  </li>
                </ul>
              </div>

              <div class="tab-content" id="myTabContent-10">
                <div
                  class="tab-pane fade show active"
                  id="headerShadow"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body">
                    <div class="accordion accordion-header-shadow accordion-rounded">
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingOne3">
                          <button
                            class="accordion-button"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseOne3"
                          >
                            Accordion Header One
                          </button>
                        </h2>
                        <div
                          id="collapseOne3"
                          class="accordion-collapse collapse show"
                          aria-labelledby="headingOne3"
                          data-bs-parent="#accordion-ten"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-info" id="headingTwo3">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseTwo3"
                          >
                            Accordion Header Two
                          </button>
                        </h2>
                        <div
                          id="collapseTwo3"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingTwo3"
                          data-bs-parent="#accordion-ten"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingThree3">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseThree3"
                          >
                            Accordion Header Three
                          </button>
                        </h2>
                        <div
                          id="collapseThree3"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingThree3"
                          data-bs-parent="#accordion-ten"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="tab-pane fade"
                  id="headerShadow-html"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body pt-0 code-area">
                    <pre
                      class="mb-0"
                    ><code class="language-html hljs language-xml"> <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion accordion-header-shadow accordion-rounded"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingOne3"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseOne3"</span>&gt;</span>
	Accordion Header One
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseOne3"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse show"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingOne3"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-ten"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-info"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingTwo3"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseTwo3"</span> &gt;</span>
	Accordion Header Two
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseTwo3"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingTwo3"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-ten"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingThree3"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseThree3"</span>&gt;</span>
	Accordion Header Three
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseThree3"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingThree3"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-ten"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span></code></pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Column ends -->
          <div class="col-xl-12">
            <div class="card dz-card scrollAccordian" id="accordion-eleven">
              <div class="card-header flex-wrap d-flex justify-content-between border-0">
                <div>
                  <h4 class="card-title">Accordion rounded stylish</h4>
                  <p class="m-0 subtitle">
                    Add <code>accordion-rounded-stylish</code> class with <code>accordion</code>
                  </p>
                </div>
                <ul class="nav nav-tabs dzm-tabs" id="myTab-11" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link active"
                      id="home-tab-11"
                      data-bs-toggle="tab"
                      data-bs-target="#roundedStylish"
                      type="button"
                      role="tab"
                      aria-selected="true"
                    >
                      Preview
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab-11"
                      data-bs-toggle="tab"
                      data-bs-target="#roundedStylish-html"
                      type="button"
                      role="tab"
                      aria-selected="false"
                      tabindex="-1"
                    >
                      HTML
                    </button>
                  </li>
                </ul>
              </div>
              <div class="tab-content" id="myTabContent-11">
                <div
                  class="tab-pane fade show active"
                  id="roundedStylish"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body">
                    <div class="accordion accordion-rounded-stylish accordion-bordered">
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingOne4">
                          <button
                            class="accordion-button"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseOne4"
                          >
                            Accordion Header One
                          </button>
                        </h2>
                        <div
                          id="collapseOne4"
                          class="accordion-collapse collapse show"
                          aria-labelledby="headingOne4"
                          data-bs-parent="#accordion-eleven"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-info" id="headingTwo4">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseTwo4"
                          >
                            Accordion Header Two
                          </button>
                        </h2>
                        <div
                          id="collapseTwo4"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingTwo4"
                          data-bs-parent="#accordion-eleven"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingThree4">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseThree4"
                          >
                            Accordion Header Three
                          </button>
                        </h2>
                        <div
                          id="collapseThree4"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingThree4"
                          data-bs-parent="#accordion-eleven"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="tab-pane fade"
                  id="roundedStylish-html"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body pt-0 p-0 code-area">
                    <pre
                      class="mb-0"
                    ><code class="language-html hljs language-xml">  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion accordion-rounded-stylish accordion-bordered"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingOne4"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseOne4"</span>&gt;</span>
	Accordion Header One
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseOne4"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse show"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingOne4"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-eleven"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-info"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingTwo4"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseTwo4"</span> &gt;</span>
	Accordion Header Two
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseTwo4"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingTwo4"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-eleven"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingThree4"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseThree4"</span>&gt;</span>
	Accordion Header Three
   <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
 <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseThree4"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingThree4"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-eleven"</span>&gt;</span>
   <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
   <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
 <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span></code></pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Column ends -->

          <div class="col-xl-12">
            <div class="card dz-card scrollAccordian" id="accordion-twelve">
              <div class="card-header flex-wrap d-flex justify-content-between border-0">
                <div>
                  <h4 class="card-title">Accordion gradient</h4>
                  <p class="m-0 subtitle">
                    Add <code>accordion-gradient</code> class with <code>accordion</code>
                  </p>
                </div>
                <ul class="nav nav-tabs dzm-tabs" id="myTab-12" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link active"
                      id="home-tab-12"
                      data-bs-toggle="tab"
                      data-bs-target="#gradient"
                      type="button"
                      role="tab"
                      aria-selected="true"
                    >
                      Preview
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab-12"
                      data-bs-toggle="tab"
                      data-bs-target="#gradient-html"
                      type="button"
                      role="tab"
                      aria-selected="false"
                      tabindex="-1"
                    >
                      HTML
                    </button>
                  </li>
                </ul>
              </div>
              <div class="tab-content" id="myTabContent-12">
                <div
                  class="tab-pane fade show active"
                  id="gradient"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body">
                    <div class="accordion accordion-rounded-stylish accordion-gradient">
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingOne5">
                          <button
                            class="accordion-button"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseOne5"
                          >
                            Accordion Header One
                          </button>
                        </h2>
                        <div
                          id="collapseOne5"
                          class="accordion-collapse collapse show"
                          aria-labelledby="headingOne5"
                          data-bs-parent="#accordion-twelve"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-info" id="headingTwo5">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseTwo5"
                          >
                            Accordion Header Two
                          </button>
                        </h2>
                        <div
                          id="collapseTwo5"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingTwo5"
                          data-bs-parent="#accordion-twelve"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                      <div class="accordion-item">
                        <h2 class="accordion-header accordion-header-primary" id="headingThree5">
                          <button
                            class="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseThree5"
                          >
                            Accordion Header Three
                          </button>
                        </h2>
                        <div
                          id="collapseThree5"
                          class="accordion-collapse collapse"
                          aria-labelledby="headingThree5"
                          data-bs-parent="#accordion-twelve"
                        >
                          <div class="accordion-body">
                            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
                            terry richardson ad squid. 3 wolf moon officia aute, non cupidatat
                            skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="tab-pane fade"
                  id="gradient-html"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div class="card-body pt-0 p-0 code-area">
                    <pre
                      class="mb-0"
                    ><code class="language-html hljs language-xml"><span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion accordion-rounded-stylish accordion-gradient"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingOne5"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseOne5"</span>&gt;</span>
	Accordion Header One
  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseOne5"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse show"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingOne5"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-twelve"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-info"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingTwo5"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseTwo5"</span> &gt;</span>
	Accordion Header Two
  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseTwo5"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingTwo5"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-twelve"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-item"</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">h2</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-header accordion-header-primary"</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"headingThree5"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">button</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-button collapsed"</span> <span class="hljs-attr">type</span>=<span class="hljs-string">"button"</span> <span class="hljs-attr">data-bs-toggle</span>=<span class="hljs-string">"collapse"</span> <span class="hljs-attr">data-bs-target</span>=<span class="hljs-string">"#collapseThree5"</span>&gt;</span>
	Accordion Header Three
  <span class="hljs-tag">&lt;/<span class="hljs-name">button</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">h2</span>&gt;</span>
<span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">id</span>=<span class="hljs-string">"collapseThree5"</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-collapse collapse"</span> <span class="hljs-attr">aria-labelledby</span>=<span class="hljs-string">"headingThree5"</span> <span class="hljs-attr">data-bs-parent</span>=<span class="hljs-string">"#accordion-twelve"</span>&gt;</span>
  <span class="hljs-tag">&lt;<span class="hljs-name">div</span> <span class="hljs-attr">class</span>=<span class="hljs-string">"accordion-body"</span>&gt;</span>
	Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus terry richardson ad squid. 3 wolf moon officia aute, non cupidatat skateboard dolor brunch. Food truck quinoa nesciunt laborum eiusmod.
  <span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span>
<span class="hljs-tag">&lt;/<span class="hljs-name">div</span>&gt;</span></code></pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="demo-right">
        <div class="demo-right-inner dlab-scroll navigation navbar" id="right-sidebar">
          <h4 class="title">Accordion</h4>
          <ul class="navbar-nav nav" id="menu-bar">
            <li @click="scrollView(0)">
              <RouterLink to="?" class="scroll">Default Accordion</RouterLink>
            </li>
            <li @click="scrollView(1)" class="">
              <RouterLink to="?" class="scroll">Accordion Bordered</RouterLink>
            </li>
            <li @click="scrollView(2)">
              <RouterLink to="?" class="scroll">Accordion without space</RouterLink>
            </li>
            <li @click="scrollView(3)">
              <RouterLink to="?" class="scroll">Accordion without space with border</RouterLink>
            </li>
            <li @click="scrollView(4)">
              <RouterLink to="?" class="scroll">Accordion indicator in left position</RouterLink>
            </li>
            <li @click="scrollView(5)">
              <RouterLink to="?" class="scroll">Accordion with icon</RouterLink>
            </li>
            <li @click="scrollView(6)">
              <RouterLink to="?" class="scroll">Accordion header background</RouterLink>
            </li>
            <li @click="scrollView(7)">
              <RouterLink to="?" class="scroll">Accordion solid background</RouterLink>
            </li>
            <li @click="scrollView(8)">
              <RouterLink to="?" class="scroll">Accordion active background</RouterLink>
            </li>
            <li @click="scrollView(9)">
              <RouterLink to="?" class="scroll">Accordion header shadow</RouterLink>
            </li>
            <li @click="scrollView(10)">
              <RouterLink to="?" class="scroll">Accordion Rounded Stylish</RouterLink>
            </li>
            <li @click="scrollView(11)">
              <RouterLink to="?" class="scroll">Accordion Gradient</RouterLink>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { RouterLink } from 'vue-router'

export default defineComponent({
  name: 'uiAccordion',
  components: { RouterLink },
  setup() {
    return {}
  },
  mounted: function () {
    window.addEventListener('scroll', this.setScrollVal)
  },
  unmounted: function () {
    window.removeEventListener('scroll', this.setScrollVal)
  },
  methods: {
    scrollView(index: number) {
      document
        .querySelectorAll('.scrollAccordian')
        [index].scrollIntoView({ behavior: 'smooth', block: 'start' })
    },
    setScrollVal() {
      let elements = document.querySelectorAll('.scrollAccordian')
      let scroll = document.querySelectorAll('.scroll')

      for (let i = 0; i < elements.length; i++) {
        if (elements[i].getBoundingClientRect().top < 2) {
          scroll[i].parentElement?.classList.add('active')
        } else {
          scroll[i].parentElement?.classList.remove('active')
        }
        if (elements[i].getBoundingClientRect().bottom <= -1) {
          scroll[i].parentElement?.classList.remove('active')
        }
      }
    }
  }
})
</script>
