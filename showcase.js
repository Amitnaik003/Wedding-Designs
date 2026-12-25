"use strict";

(() => {
  const EDITIONS = [
    {
      num: 19, slug: "demo 19", href: "demo%2019/index.html", thumb: "demo%2019/assets/capela-hero.jpg",
      title: "Capela · Hillside Chapel", couple: "Ananya & Arjun", cats: ["heritage", "studio", "editorial"],
      hashOk: true, spotlight: true, badge: "Flagship",
      palette: ["#faf7f2", "#9c5430", "#b88a3e"],
      tags: ["Wax Seal Gate", "3D Arched Doors", "Pull-Cord Reveal", "Hang-Tag Countdown"],
      desc: "Watercolor hillside stone chapel framed by blush peony flaps, braided gold cords, embossed copper wax seals, scroll-driven 3D arched doors, pull-the-tassel date reveal, hanging-tag countdown, and 3 oval watercolor vignettes."
    },
    {
      num: 18, slug: "demo 18", href: "demo%2018/index.html", thumb: "demo%2018/assets/moment-palace.jpg",
      title: "Kankotri · Palace & Diyas", couple: "Ananya & Arjun", cats: ["heritage", "studio"],
      hashOk: true, spotlight: true, badge: "New",
      palette: ["#fbf4e6", "#6e1a2c", "#1f5e46"],
      tags: ["Night→Day Diyas", "3-Part Toran Frame", "Spin Medallion", "5-Event Timeline"],
      desc: "Starlit lakeside palace reveal transitioning from night to daylight inside a zero-distortion mirror-work toran & pink jali frame, spin-to-reveal floral medallion, jharokha countdown, and alternating illustrated timeline."
    },
    {
      num: 17, slug: "demo 17", href: "demo%2017/index.html", thumb: "demo%2017/assets/moment-lakeside.jpg",
      title: "Khat · Wildflower Letter", couple: "Ananya & Arjun", cats: ["heritage", "studio"],
      hashOk: true, spotlight: true, badge: "Featured",
      palette: ["#fbf3ea", "#5b2a3a", "#b2566c"],
      tags: ["Deckle Envelope", "Mauve Wax Seal", "Scratch Card", "Polaroid Gallery"],
      desc: "Botanical watercolor cosmos & rose stationery featuring a tilted deckle-edge envelope with mauve wax seal, arched lakeside hero, champagne-gold scratch card, 3 blush-cream event cards, and Polaroid gallery."
    },
    {
      num: 16, slug: "demo 16", href: "demo%2016/index.html", thumb: "demo%2016/assets/chameli-ledge.jpg",
      title: "Chameli · Jasmine Terrace", couple: "Ananya & Arjun", cats: ["heritage", "studio"],
      hashOk: true, spotlight: true, badge: "Featured",
      palette: ["#f3ece0", "#4f4020", "#b19254"],
      tags: ["Cotton Envelope", "Brass Lantern", "Gold Scratch Card", "Date-Pill Cards"],
      desc: "Handmade cotton stationery with embossed jasmine envelope, glowing hanging brass lantern, misty mountain balustrade, gold-foil scratch reveal, 4 date-pill event cards, and Polaroid gallery."
    },
    {
      num: 15, slug: "demo 15", href: "demo%2015/index.html", thumb: "demo%2015/assets/haveli-gate.jpg",
      title: "Haveli · Royal Jharokha", couple: "Ananya & Arjun", cats: ["heritage", "studio"],
      hashOk: true, spotlight: true, badge: "Featured",
      palette: ["#f8f3e8", "#5a1f2b", "#9c4a3c"],
      tags: ["Jharokha Arch", "Elephant Doors", "Scratch Card", "6 Event Cards"],
      desc: "Three-layer jharokha arch scroll with balcony musicians, symmetrical royal elephant procession doors, sepia courtyard hero, gold scratch card, 6 frosted stationery cards, and Polaroid gallery."
    },
    {
      num: 14, slug: "demo 14", href: "demo%2014/index.html", thumb: "demo%2014/assets/jaipur-sunset.svg",
      title: "Pink City · Golden Hour", couple: "Rhea & Arjun", cats: ["heritage", "editorial"],
      hashOk: true, spotlight: false, badge: "Editorial",
      palette: ["#fff8f1", "#a94f61", "#586a56"],
      tags: ["Jaipur Sunset", "Scratch Date", "Schedule", "Photo Gallery"],
      desc: "A Jaipur wedding weekend set beneath an illustrated golden-hour sunset with scratch-to-reveal date, celebration schedule, and curated photo gallery."
    },
    {
      num: 13, slug: "demo 13", href: "demo%2013/index.html", thumb: "demo%2013/assets/mandir-hero.jpg",
      title: "Mandir · Sunrise Sanctuary", couple: "Ananya & Arjun", cats: ["heritage", "studio"],
      hashOk: true, spotlight: false, badge: "Heirloom",
      palette: ["#f7ebd5", "#9e4b2e", "#b9853f"],
      tags: ["3D Temple Doors", "Sandstone Arches", "Scratch Card", "4 Arch Cards"],
      desc: "Portrait heirloom scroll framed by cusped sandstone arches and chhatris, 3D split temple doors, gold-foil scratch card, live countdown, 4 arched event cards, and Polaroid gallery."
    },
    {
      num: 12, slug: "demo 12", href: "demo%2012/index.html", thumb: "demo%2012/assets/plate-monograph-poster.svg",
      title: "Patrika · Origami Monograph", couple: "Ananya & Arjun", cats: ["3d", "studio"],
      hashOk: true, spotlight: true, badge: "3D Studio",
      palette: ["#faf8f4", "#c49a45", "#2d5446"],
      tags: ["Origami Lotus 3D", "Bloom Slider", "Foil Press", "PNG Export"],
      desc: "Three-dimensional kinetic origami lotus with Bud–Bloom slider and Archive teardown view, paired with a live foil-shimmer letterpress proof studio with PNG export."
    },
    {
      num: 11, slug: "demo 11", href: "demo%2011/index.html", thumb: "demo%2011/assets/plate-courtyard-poster.svg",
      title: "Torana · Sunlit Courtyard", couple: "Ananya & Arjun", cats: ["3d", "studio"],
      hashOk: true, spotlight: true, badge: "3D Studio",
      palette: ["#f4ede1", "#b84a32", "#1d5a52"],
      tags: ["3D Colonnade", "4 Sunlight Hours", "Brass Bell", "Athangudi Studio"],
      desc: "Interactive 3D Chettinad colonnade with four sunlight hours, ringing brass temple bell, jade lotus basin, and customizable Athangudi tile studio with PNG export."
    },
    {
      num: 10, slug: "demo 10", href: "demo%2010/index.html", thumb: "demo%2010/assets/chennai-trans-02-courtyard-to-jasmine.webp",
      title: "Warm Ivory, Wine & Sage", couple: "Mira & Rohan", cats: ["editorial"],
      hashOk: false, spotlight: false, badge: "Editorial",
      palette: ["#f7f2e8", "#7d2f28", "#74806b"],
      tags: ["Envelope Reveal", "Photography", "3-Part Schedule", "Heritage Venue"],
      desc: "Clean photographic editorial invitation featuring an envelope reveal, calm wine-and-sage hierarchy, three-part schedule, and heritage house venue showcase."
    },
    {
      num: 9, slug: "demo 9", href: "demo%209/index.html", thumb: "demo%209/assets/chennai-env-05-jasmine-courtyard.webp",
      title: "Madras Malligai", couple: "Kavya & Arun", cats: ["editorial"],
      hashOk: false, spotlight: false, badge: "Editorial",
      palette: ["#f7efe2", "#7b4a32", "#3e5c45"],
      tags: ["Chennai House", "Envelope Opening", "Gallery", "Muhurtham"],
      desc: "Traditional Chennai heritage house photography with envelope opening reveal, Vratham, Muhurtham, and Reception schedule, plus curated gallery."
    },
    {
      num: 8, slug: "demo 8", href: "demo%208/index.html", thumb: "demo%208/assets/plate-observatory.svg",
      title: "Arundhati · Star Observatory", couple: "Ananya & Arjun", cats: ["3d", "studio"],
      hashOk: true, spotlight: true, badge: "3D Studio",
      palette: ["#070d1b", "#9fd6e6", "#dfc07e"],
      tags: ["Brass Armillary", "Binary Stars", "Planisphere", "Blessing Stars"],
      desc: "3D Jantar Mantar brass armillary sphere with twin binary stars, meteors, and a live rotating Bengaluru planisphere supporting browser-saved blessing stars."
    },
    {
      num: 7, slug: "demo 7", href: "demo%207/index.html", thumb: "demo%207/assets/plate-havan.svg",
      title: "Saptapadi · Sacred Fire & Loom", couple: "Ananya & Arjun", cats: ["3d", "studio"],
      hashOk: true, spotlight: false, badge: "WebGL",
      palette: ["#120c09", "#9b221a", "#e6b759"],
      tags: ["GLSL Fire Altar", "7 Lotus Vows", "Zari Handloom", "Petal Bursts"],
      desc: "Custom GLSL volumetric flame altar, seven interactive lotus vow steps, celebratory petal bursts, and a playable spring-damper Kanchipuram gold zari handloom."
    },
    {
      num: 6, slug: "demo 6", href: "demo%206/index.html", thumb: "demo%206/assets/botanical-jasmine.jpg",
      title: "Sutra & Ivory", couple: "Ananya & Arjun", cats: ["3d"],
      hashOk: true, spotlight: false, badge: "3D Sculpture",
      palette: ["#f7f2ea", "#b9944e", "#4b5748"],
      tags: ["Brass Astrolabe", "Harmonic Dial", "Day Scrubber", "Lightbox"],
      desc: "Kinetic brass botanical astrolabe sculpture with harmonic dial, expand and align modes, exhibition lightbox, and live day rhythm scrubber."
    },
    {
      num: 5, slug: "demo 5", href: "demo%205/index.html", thumb: "demo%205/assets/palace-dusk.jpg",
      title: "Courtyard & Floating Diyas", couple: "Ananya & Arjun", cats: ["3d"],
      hashOk: true, spotlight: false, badge: "3D Pond",
      palette: ["#1c1512", "#e09a45", "#7a2e22"],
      tags: ["Reflection Pond", "Release Diyas", "Lighting Presets", "3D Dusk"],
      desc: "Full-bleed 3D dusk palace reflection pond inviting guests to light and release floating brass diyas with live ambient lighting presets."
    },
    {
      num: 4, slug: "demo 4", href: "demo%204/index.html", thumb: "demo%204/assets/rings.webp",
      title: "Written in the Stars", couple: "Ananya & Arjun", cats: ["3d"],
      hashOk: true, spotlight: false, badge: "Nocturnal",
      palette: ["#111726", "#d9b76d", "#dbe7f0"],
      tags: ["Interlocking Rings", "Moon Compass", "Nocturnal", "Celestial"],
      desc: "Interlocking wedding rings, moon compass illustration, and atmospheric nocturnal celebration styling."
    },
    {
      num: 3, slug: "demo 3", href: "demo%203/index.html", thumb: "demo%203/assets/mandap-courtyard.webp",
      title: "A Wedding in the Garden", couple: "Ananya & Arjun", cats: ["3d"],
      hashOk: true, spotlight: false, badge: "Garden",
      palette: ["#f3ede2", "#2d503c", "#c4944c"],
      tags: ["Garden Mandap", "Newsreader", "Day→Evening", "Botanical"],
      desc: "Sunlit garden mandap backdrop paired with soft editorial serif typography and seamless daytime-to-evening mood transitions."
    },
    {
      num: 2, slug: "demo 2", href: "demo%202/index.html", thumb: "demo%202/assets/courtyard.svg",
      title: "The Folding Card", couple: "Ananya & Arjun", cats: ["3d"],
      hashOk: true, spotlight: false, badge: "Card",
      palette: ["#f8f3ea", "#b98f46", "#5c2c24"],
      tags: ["Folding Card", "Courtyard SVG", "Cormorant", "Classic"],
      desc: "Refined Cormorant Garamond folding wedding invitation card accented with local architectural courtyard diagrams."
    },
    {
      num: 1, slug: "demo 1", href: "demo%201/Ananya%20&%20Arjun%20Wedding.html", thumb: "",
      title: "Original Classic Edition", couple: "Ananya & Arjun", cats: ["editorial"],
      hashOk: false, spotlight: false, badge: "Origin",
      palette: ["#f6efe4", "#a67c37", "#30261e"],
      tags: ["Single-File", "Monograph", "Zero Dependencies", "Foundation"],
      desc: "Standalone single-file HTML wedding invitation — the foundational keepsake that inspired the entire 19-edition showcase collection."
    }
  ];

  const SPOTLIGHTS = EDITIONS.filter((e) => e.spotlight);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const state = {
    cat: "all",
    query: "",
    sort: "newest",
    view: "grid",
    guestSlug: "",
    spotIdx: 0,
    compare: [],
    previewNum: 19
  };

  function pad(n) { return String(n).padStart(2, "0"); }
  function editionUrl(ed) {
    return ed.hashOk && state.guestSlug ? `${ed.href}#to-${state.guestSlug}` : ed.href;
  }
  function byNum(n) { return EDITIONS.find((e) => e.num === Number(n)) || EDITIONS[0]; }

  function thumbMarkup(ed) {
    if (!ed.thumb) {
      return `<div class="mono-plate" aria-hidden="true"><span>A <em>&amp;</em> A</span><small>Single-File Edition</small></div>`;
    }
    return `<img src="${ed.thumb}" alt="Demo ${pad(ed.num)} ${ed.title} preview" loading="lazy">`;
  }

  // Scroll progress bar
  const meter = $("#scroll-meter");
  function updateProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (meter) meter.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  // Populate dynamic mood counts
  ["heritage", "3d", "studio", "editorial"].forEach((cat) => {
    const el = $(`#count-${cat}`);
    if (el) el.textContent = `${EDITIONS.filter((e) => e.cats.includes(cat)).length} Editions`;
  });

  // 1. SPOTLIGHT CAROUSEL
  const spotDots = $("#spot-dots");
  SPOTLIGHTS.forEach((ed, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-pressed", String(idx === 0));
    b.setAttribute("aria-label", `Spotlight ${idx + 1}: Demo ${pad(ed.num)} ${ed.title}`);
    b.addEventListener("click", () => renderSpotlight(idx));
    spotDots?.appendChild(b);
  });

  function renderSpotlight(idx) {
    state.spotIdx = ((idx % SPOTLIGHTS.length) + SPOTLIGHTS.length) % SPOTLIGHTS.length;
    const ed = SPOTLIGHTS[state.spotIdx];
    $("#spot-img").src = ed.thumb;
    $("#spot-img").alt = `Demo ${pad(ed.num)} ${ed.title} preview`;
    $("#spot-badge").textContent = `Demo ${pad(ed.num)} · ${ed.badge}`;
    $("#spot-meta").textContent = `${ed.couple} · ${ed.cats.includes("3d") ? "3D Experience" : "Illustrated Heritage"}`;
    $("#spot-title").textContent = ed.title;
    $("#spot-desc").textContent = ed.desc;
    $("#spot-counter").textContent = `${pad(state.spotIdx + 1)} / ${pad(SPOTLIGHTS.length)}`;
    $("#spot-open-link").href = editionUrl(ed);
    $("#spot-swatches").innerHTML = ed.palette.map((c) => `<span class="swatch-chip"><i style="background:${c}"></i>${c}</span>`).join("");
    $("#spot-tags").innerHTML = ed.tags.map((t) => `<li>${t}</li>`).join("");
    $$("#spot-dots button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === state.spotIdx)));
  }
  $("#spot-prev")?.addEventListener("click", () => renderSpotlight(state.spotIdx - 1));
  $("#spot-next")?.addEventListener("click", () => renderSpotlight(state.spotIdx + 1));
  $("#spot-preview-btn")?.addEventListener("click", () => openPreview(SPOTLIGHTS[state.spotIdx].num));
  $("#spot-media-btn")?.addEventListener("click", () => openPreview(SPOTLIGHTS[state.spotIdx].num));
  renderSpotlight(0);

  // 2. CATALOG RENDERING, SEARCH, SORT & VIEW TOGGLE
  function getFiltered() {
    const q = state.query.trim().toLowerCase();
    const list = EDITIONS.filter((ed) => {
      if (state.cat !== "all" && !ed.cats.includes(state.cat)) return false;
      if (!q) return true;
      const hay = `${ed.num} demo ${ed.num} ${ed.title} ${ed.couple} ${ed.desc} ${ed.badge} ${ed.tags.join(" ")} ${ed.palette.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
    if (state.sort === "oldest") list.sort((a, b) => a.num - b.num);
    else if (state.sort === "az") list.sort((a, b) => a.title.localeCompare(b.title));
    else list.sort((a, b) => b.num - a.num);
    return list;
  }

  function renderCatalog() {
    const grid = $("#catalog-grid");
    const empty = $("#empty-state");
    const status = $("#catalog-status");
    const items = getFiltered();
    grid.classList.toggle("is-list", state.view === "list");
    status.textContent = `Showing ${items.length} of ${EDITIONS.length} editions`;
    empty.hidden = items.length > 0;
    grid.hidden = items.length === 0;

    grid.innerHTML = items.map((ed) => {
      const pinned = state.compare.includes(ed.num);
      const dots = ed.palette.map((c) => `<i class="swatch-dot" style="background:${c}" title="${c}"></i>`).join("");
      const tags = ed.tags.slice(0, 3).map((t) => `<li>${t}</li>`).join("");
      const hashNote = ed.hashOk && state.guestSlug ? `#to-${state.guestSlug}` : "";
      return `
        <article class="edition-card" data-num="${ed.num}">
          <button type="button" class="card-thumb" data-preview="${ed.num}" aria-label="Preview Demo ${pad(ed.num)} ${ed.title}">
            ${thumbMarkup(ed)}
            <span class="card-num">Demo ${pad(ed.num)}</span>
            <span class="card-hover-hint">Live Preview</span>
          </button>
          <div class="card-body">
            <div class="card-meta">
              <span class="card-couple">${ed.couple}</span>
              <span class="card-swatches" aria-label="Palette">${dots}</span>
            </div>
            <h3>${ed.title}</h3>
            <p class="card-desc">${ed.desc}</p>
            <ul class="card-tags">${tags}</ul>
            <div class="card-actions">
              <div class="card-act-left">
                <button type="button" class="act-btn" data-preview="${ed.num}">
                  <svg class="ico" aria-hidden="true"><use href="#i-eye"/></svg> Preview
                </button>
                <a class="act-link" href="${editionUrl(ed)}" target="_blank" rel="noopener" title="Open ${hashNote || ed.title}">
                  Open <svg class="ico" aria-hidden="true"><use href="#i-ext"/></svg>
                </a>
              </div>
              <button type="button" class="compare-toggle" data-compare="${ed.num}" aria-pressed="${pinned}">
                ${pinned ? "Pinned" : "Compare"}
              </button>
            </div>
          </div>
        </article>`;
    }).join("");

    $$("[data-preview]", grid).forEach((b) => b.addEventListener("click", () => openPreview(Number(b.dataset.preview))));
    $$("[data-compare]", grid).forEach((b) => b.addEventListener("click", () => toggleCompare(Number(b.dataset.compare))));
  }

  function setCategory(cat) {
    state.cat = cat;
    $$("#filter-pills button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === cat)));
    renderCatalog();
  }

  $$("#filter-pills button").forEach((b) => b.addEventListener("click", () => setCategory(b.dataset.cat)));
  $$("[data-jump-cat]").forEach((b) => b.addEventListener("click", () => {
    setCategory(b.dataset.jumpCat);
    $("#catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }));
  $("#search-input")?.addEventListener("input", (e) => { state.query = e.target.value; renderCatalog(); });
  $("#sort-select")?.addEventListener("change", (e) => { state.sort = e.target.value; renderCatalog(); });
  $("#view-grid")?.addEventListener("click", () => {
    state.view = "grid";
    $("#view-grid").setAttribute("aria-pressed", "true");
    $("#view-list").setAttribute("aria-pressed", "false");
    renderCatalog();
  });
  $("#view-list")?.addEventListener("click", () => {
    state.view = "list";
    $("#view-grid").setAttribute("aria-pressed", "false");
    $("#view-list").setAttribute("aria-pressed", "true");
    renderCatalog();
  });
  $("#reset-filters-btn")?.addEventListener("click", () => {
    state.query = "";
    $("#search-input").value = "";
    setCategory("all");
  });

  $("#guest-input")?.addEventListener("input", (e) => {
    state.guestSlug = e.target.value.trim().replace(/\s+/g, "-").replace(/[^\p{L}\p{N}-]/gu, "").slice(0, 40);
    $("#spot-open-link").href = editionUrl(SPOTLIGHTS[state.spotIdx]);
    renderCatalog();
  });

  // Hero Fan Cards & Top Studio CTA
  $$(".hero-fan [data-preview]").forEach((b) => b.addEventListener("click", () => openPreview(Number(b.dataset.preview))));
  $("#nav-studio-btn")?.addEventListener("click", () => openPreview(19));
  $("#hero-preview-btn")?.addEventListener("click", () => openPreview(SPOTLIGHTS[state.spotIdx].num));

  // 3. COMPARE TRAY & MATRIX DIALOG
  const tray = $("#compare-tray");
  const cmpDlg = $("#compare-dialog");

  function toggleCompare(num) {
    const idx = state.compare.indexOf(num);
    if (idx >= 0) state.compare.splice(idx, 1);
    else if (state.compare.length < 3) state.compare.push(num);
    else state.compare.shift(), state.compare.push(num);
    renderCompareTray();
    renderCatalog();
  }

  function renderCompareTray() {
    tray.hidden = state.compare.length === 0;
    $("#compare-count").textContent = String(state.compare.length);
    $("#tray-items").innerHTML = state.compare.map((n) => {
      const ed = byNum(n);
      return `<span class="tray-pill">Demo ${pad(ed.num)} · ${ed.title.split(" · ")[0]} <button type="button" data-unpin="${n}" aria-label="Remove Demo ${n}">×</button></span>`;
    }).join("");
    $$("[data-unpin]", tray).forEach((b) => b.addEventListener("click", () => toggleCompare(Number(b.dataset.unpin))));
  }

  function openCompare() {
    const items = state.compare.map(byNum);
    $("#cmp-grid").innerHTML = items.map((ed) => `
      <div class="cmp-col">
        ${thumbMarkup(ed)}
        <div class="cmp-col-body">
          <span class="card-couple">Demo ${pad(ed.num)} · ${ed.badge}</span>
          <h3>${ed.title}</h3>
          <div class="cmp-row"><small>Couple</small><span>${ed.couple}</span></div>
          <div class="cmp-row"><small>Palette</small><span class="pv-swatches">${ed.palette.map((c) => `<span class="swatch-chip"><i style="background:${c}"></i>${c}</span>`).join("")}</span></div>
          <div class="cmp-row"><small>Interactive Highlights</small><span>${ed.tags.join(" · ")}</span></div>
          <div class="cmp-row"><small>Guest Hash Link</small><span>${ed.hashOk ? "Supported (#to-Name)" : "Standard edition"}</span></div>
          <div class="card-act-left" style="padding-top:6px">
            <button type="button" class="act-btn" data-cmp-preview="${ed.num}"><svg class="ico" aria-hidden="true"><use href="#i-eye"/></svg> Preview</button>
            <a class="act-link" href="${editionUrl(ed)}" target="_blank" rel="noopener">Open <svg class="ico" aria-hidden="true"><use href="#i-ext"/></svg></a>
          </div>
        </div>
      </div>`).join("");
    $$("[data-cmp-preview]", cmpDlg).forEach((b) => b.addEventListener("click", () => {
      cmpDlg.close();
      openPreview(Number(b.dataset.cmpPreview));
    }));
    cmpDlg.showModal();
    document.body.classList.add("modal-open");
  }

  $("#open-compare-btn")?.addEventListener("click", openCompare);
  $("#clear-compare-btn")?.addEventListener("click", () => {
    state.compare = [];
    renderCompareTray();
    renderCatalog();
  });
  $("#cmp-close")?.addEventListener("click", () => cmpDlg.close());
  cmpDlg?.addEventListener("click", (e) => { if (e.target === cmpDlg) cmpDlg.close(); });
  cmpDlg?.addEventListener("close", () => { if (!$("#preview-dialog").open) document.body.classList.remove("modal-open"); });

  // 4. LIVE PREVIEW STUDIO DIALOG
  const pvDlg = $("#preview-dialog");
  const pvIframe = $("#pv-iframe");
  const pvBezel = $("#pv-bezel");
  const pvStatus = $("#pv-status");

  function loadPreviewFrame(ed) {
    state.previewNum = ed.num;
    const url = editionUrl(ed);
    $("#pv-num").textContent = `Demo ${pad(ed.num)}`;
    $("#pv-title").textContent = ed.title;
    $("#pv-sub").textContent = `${ed.couple} · ${ed.badge}${ed.hashOk && state.guestSlug ? ` · #to-${state.guestSlug}` : ""}`;
    $("#pv-open").href = url;
    $("#pv-swatches").innerHTML = ed.palette.map((c) => `<span class="swatch-chip"><i style="background:${c}"></i>${c}</span>`).join("");
    pvStatus.textContent = `Loading Demo ${pad(ed.num)}… Use ← / → to browse, Esc to close.`;
    pvIframe.src = url;
  }

  pvIframe?.addEventListener("load", () => {
    const ed = byNum(state.previewNum);
    pvStatus.textContent = `Live: Demo ${pad(ed.num)} — ${ed.title}. Use ← / → to switch, Esc to close.`;
  });

  function openPreview(num) {
    loadPreviewFrame(byNum(num));
    if (!pvDlg.open) pvDlg.showModal();
    document.body.classList.add("modal-open");
  }

  function stepPreview(delta) {
    const idx = EDITIONS.findIndex((e) => e.num === state.previewNum);
    const next = EDITIONS[(idx + delta + EDITIONS.length) % EDITIONS.length];
    loadPreviewFrame(next);
  }

  $("#pv-prev")?.addEventListener("click", () => stepPreview(-1));
  $("#pv-next")?.addEventListener("click", () => stepPreview(1));
  $("#pv-reload")?.addEventListener("click", () => { pvIframe.src = editionUrl(byNum(state.previewNum)); });
  $("#pv-close")?.addEventListener("click", () => pvDlg.close());
  pvDlg?.addEventListener("close", () => {
    pvIframe.src = "about:blank";
    if (!cmpDlg.open) document.body.classList.remove("modal-open");
  });
  pvDlg?.addEventListener("click", (e) => { if (e.target === pvDlg) pvDlg.close(); });
  $("#pv-copy")?.addEventListener("click", async () => {
    const full = new URL(editionUrl(byNum(state.previewNum)), window.location.href).href;
    try { await navigator.clipboard.writeText(full); } catch (_) {}
    pvStatus.textContent = `Copied link: ${full}`;
  });
  $$(".pv-devices button").forEach((b) => b.addEventListener("click", () => {
    pvBezel.dataset.vp = b.dataset.vp;
    $$(".pv-devices button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
  window.addEventListener("keydown", (e) => {
    if (!pvDlg.open) return;
    if (e.key === "ArrowLeft") stepPreview(-1);
    if (e.key === "ArrowRight") stepPreview(1);
  });

  // 5. FOOTER QUICK LAUNCHERS
  function mountFooter(id, min, max) {
    const box = $(id);
    if (!box) return;
    EDITIONS.filter((e) => e.num >= min && e.num <= max).forEach((ed) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = `Demo ${pad(ed.num)} · ${ed.title.split(" · ")[0]}`;
      b.addEventListener("click", () => openPreview(ed.num));
      box.appendChild(b);
    });
  }
  mountFooter("#footer-latest", 15, 19);
  mountFooter("#footer-mid", 8, 14);
  mountFooter("#footer-early", 1, 7);

  renderCatalog();
})();
