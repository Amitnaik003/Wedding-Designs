"use strict";

(function () {
  const $ = (id) => document.getElementById(id);

  const chapterData = [
    {
      caption: "Haldi · Sunlit open bloom with golden saffron warmth.",
      tone: 523.25
    },
    {
      caption: "Sangeet · Dynamic tilted rings echoing evening rhythm.",
      tone: 587.33
    },
    {
      caption: "Muhurtham · All concentric rings lock into ceremonial mandala alignment.",
      tone: 659.25
    },
    {
      caption: "Reception · Champagne pearl orbit under twilight spotlight.",
      tone: 783.99
    }
  ];

  const movements = [
    {
      id: "haldi",
      code: "Movement 01 · Fri",
      time: "12 Feb · 10:00 AM IST",
      isoStart: "2027-02-12T10:00:00+05:30",
      isoEnd: "2027-02-12T13:00:00+05:30",
      name: "Haldi",
      place: "Bride’s Home",
      attire: "Wear yellow or saffron cotton"
    },
    {
      id: "sangeet",
      code: "Movement 02 · Sat",
      time: "13 Feb · 6:00 PM IST",
      isoStart: "2027-02-13T18:00:00+05:30",
      isoEnd: "2027-02-13T23:00:00+05:30",
      name: "Sangeet",
      place: "Mallige Lawns",
      attire: "Festive attire & dancing shoes"
    },
    {
      id: "muhurtham",
      code: "Movement 03 · Sun",
      time: "14 Feb · 10:12 AM IST",
      isoStart: "2027-02-14T10:12:00+05:30",
      isoEnd: "2027-02-14T13:00:00+05:30",
      name: "Muhurtham",
      place: "Main Mantap",
      attire: "Silk sarees & traditional wear",
      featured: true
    },
    {
      id: "reception",
      code: "Movement 04 · Sun",
      time: "14 Feb · 7:00 PM IST",
      isoStart: "2027-02-14T19:00:00+05:30",
      isoEnd: "2027-02-14T22:30:00+05:30",
      name: "Reception",
      place: "Grand Ballroom",
      attire: "Formal or Indo-western"
    }
  ];

  const stillObjects = [
    {
      objectTag: "Object 01 · Monsoon 2021",
      year: "2021",
      title: "A shared auto in the rain.",
      desc: "Two strangers, one umbrella, and a long evening jam on Outer Ring Road. By the time the rain cleared, they had made plans to meet again.",
      image: "assets/botanical-turmeric.jpg",
      alt: "Antique brushed-brass temple bell, sliced turmeric roots, marigolds, and river stones on ivory silk linen."
    },
    {
      objectTag: "Object 02 · Basavanagudi 2023",
      year: "2023",
      title: "Sunday filter coffee.",
      desc: "Braided white jasmine and aromatic cardamom — a Sunday morning coffee ritual in Basavanagudi neither of them ever wanted to miss.",
      image: "assets/botanical-jasmine.jpg",
      alt: "Braided white South Indian jasmine garland intertwined with antique gold thread, cardamom pods, and eucalyptus on travertine."
    },
    {
      objectTag: "Object 03 · Nandi Hills 2026",
      year: "2026",
      title: "A sunrise yes.",
      desc: "He asked as morning sunlight broke across the misty Nandi Hills ridge. She answered before he had finished the question.",
      image: "assets/botanical-silk.jpg",
      alt: "Champagne gold Kanjeevaram silk pleated beside an emerald stone, brass oil lamps, and white tuberose blossoms."
    }
  ];

  const dayRhythm = [
    {
      time: "08:30 AM",
      short: "Coffee & Arrivals",
      title: "Morning Filter Coffee & Welcome Garlands",
      desc: "Guests gather beneath the jasmine arcade for fresh South Indian filter coffee, warm mysore pak, and classical nadaswaram prelude.",
      location: "East Courtyard Arcade",
      attire: "Morning Kanjeevaram & Veshti"
    },
    {
      time: "10:12 AM",
      short: "Muhurtham Vows",
      title: "The Sacred Muhurtham inside Main Mantap",
      desc: "Vedic chants, kanyadaan, jeerige-bella, and the tying of the sacred mangalsutra as marigold and jasmine petals shower the mandap.",
      location: "Main Garden Mantap",
      attire: "Traditional Silk"
    },
    {
      time: "12:30 PM",
      short: "Banana-Leaf Sadya",
      title: "Traditional Festive Feast on Plantain Leaf",
      desc: "Over twenty seasonal Karnataka and South Indian delicacies served seated in the sunlit dining pavilion with fresh payasam.",
      location: "Sandstone Dining Hall",
      attire: "Comfortable Silk"
    },
    {
      time: "07:00 PM",
      short: "Starlit Reception",
      title: "Lantern-Lit Toasts & Acoustic Strings",
      desc: "Evening cocktails, live acoustic string quartet, family toasts, and celebratory dinner overlooking the illuminated gardens.",
      location: "Grand Ballroom & Terrace",
      attire: "Formal or Indo-western"
    }
  ];

  /* 1. Responsive Menu */
  const nav = $("gallery-nav");
  const menuBtn = document.querySelector(".menu-toggle");
  const smallQuery = matchMedia("(max-width: 720px)");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
  }
  function syncMenu() {
    menuBtn.hidden = !smallQuery.matches;
    setMenu(false);
  }
  document.documentElement.classList.add("menu-ready");
  syncMenu();
  smallQuery.addEventListener("change", syncMenu);
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });

  /* 2. Harmonic Singing Bowl Synthesizer */
  const bowlBtn = $("bowl-btn");
  const bowlLabel = $("bowl-label");
  let audioCtx = null;
  let droneGroup = null;

  function playBowlChime(freq, peak = 0.05) {
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    const o1 = audioCtx.createOscillator();
    const o2 = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o1.type = "sine";
    o2.type = "sine";
    o1.frequency.setValueAtTime(freq, now);
    o2.frequency.setValueAtTime(freq * 2.756, now); // Singing bowl overtone ratio
    const g2 = audioCtx.createGain();
    g2.gain.setValueAtTime(0.08, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
    o1.connect(g);
    o2.connect(g2).connect(g);
    g.connect(audioCtx.destination);
    o1.start(now);
    o2.start(now);
    o1.stop(now + 2.85);
    o2.stop(now + 2.85);
  }

  function stopBowl() {
    if (droneGroup && audioCtx) {
      const { g, o1, o2 } = droneGroup;
      const now = audioCtx.currentTime;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(g.gain.value, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      setTimeout(() => { try { o1.stop(); o2.stop(); } catch {} }, 500);
      droneGroup = null;
    }
    bowlBtn.setAttribute("aria-pressed", "false");
    bowlLabel.textContent = "Resonance";
  }

  bowlBtn.addEventListener("click", () => {
    if (droneGroup) {
      stopBowl();
      return;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    audioCtx = audioCtx || new Ctor();
    audioCtx.resume().then(() => {
      const now = audioCtx.currentTime;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.025, now + 1.1);
      const o1 = audioCtx.createOscillator();
      const o2 = audioCtx.createOscillator();
      o1.type = "sine";
      o2.type = "sine";
      o1.frequency.setValueAtTime(196.0, now);
      o2.frequency.setValueAtTime(293.66, now);
      o1.connect(g);
      o2.connect(g);
      g.connect(audioCtx.destination);
      o1.start(now);
      o2.start(now);
      droneGroup = { g, o1, o2 };
      playBowlChime(587.33, 0.045);
      bowlBtn.setAttribute("aria-pressed", "true");
      bowlLabel.textContent = "Resonating";
    }).catch(() => {});
  });

  /* 3. Countdown */
  const ceremonyMs = Date.parse("2027-02-14T10:12:00+05:30");
  const countSlots = $("count-slots");
  const countFallback = $("count-fallback");
  const slots = ["days", "hours", "minutes", "seconds"].map($);
  let countTimer;

  function tickCount() {
    const rem = Math.ceil((ceremonyMs - Date.now()) / 1000);
    if (rem <= 0) {
      clearInterval(countTimer);
      countSlots.hidden = true;
      $("count-eyebrow").textContent = "14 February 2027";
      $("count-title").textContent = "We’re married!";
      countFallback.textContent = "Thank you for celebrating with us.";
      countFallback.hidden = false;
      return false;
    }
    const vals = [Math.floor(rem / 86400), Math.floor(rem / 3600) % 24, Math.floor(rem / 60) % 60, rem % 60];
    slots.forEach((s, i) => { s.textContent = String(vals[i]).padStart(2, "0"); });
    return true;
  }
  if (Number.isFinite(ceremonyMs) && tickCount()) {
    countSlots.hidden = false;
    countFallback.hidden = true;
    countTimer = setInterval(tickCount, 1000);
  }

  /* 4. 3D Astrolabe Sculpture + Chapter Dial */
  const astroFrame = $("astrolabe-frame");
  const astroViewport = $("astrolabe-viewport");
  const astroCanvas = $("astrolabe-canvas");
  const astroFallback = $("astrolabe-fallback");
  const astroReset = $("astro-reset");
  const astroStatus = $("astro-status");
  let astroApi = null;

  function showAstrolabeFallback() {
    astroApi = null;
    astroFrame.classList.remove("is-live");
    astroFallback.hidden = false;
    $("sculpture-badge").textContent = "Still View";
  }

  try {
    astroApi = window.mountAstrolabe?.(astroCanvas, astroViewport, {
      ready() {
        astroFrame.classList.add("is-live");
        astroFallback.hidden = true;
        astroViewport.tabIndex = 0;
        astroViewport.setAttribute("role", "group");
        astroViewport.setAttribute("aria-label", "Interactive 3D brass astrolabe sculpture. Drag or use arrow keys.");
      },
      rotated() { astroReset.hidden = false; },
      unavailable: showAstrolabeFallback
    });
  } catch {
    showAstrolabeFallback();
  }

  const dialButtons = [...$("dial-buttons").querySelectorAll("button")];
  dialButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.chapter);
      dialButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      $("chapter-caption").textContent = chapterData[idx]?.caption || "";
      astroApi?.setChapter(idx);
      astroStatus.textContent = `Sculpture aligned to ${btn.textContent.trim()}.`;
      if (droneGroup) playBowlChime(chapterData[idx]?.tone || 587.33, 0.045);
    });
  });

  const expandBtn = $("expand-btn");
  let isExpanded = false;
  expandBtn.addEventListener("click", () => {
    isExpanded = !isExpanded;
    expandBtn.setAttribute("aria-pressed", String(isExpanded));
    $("expand-label").textContent = isExpanded ? "Align rings" : "Expand rings";
    astroApi?.setExpanded(isExpanded);
    astroStatus.textContent = isExpanded ? "Astrolabe rings expanded." : "Astrolabe rings aligned.";
  });

  $("astro-left").addEventListener("click", () => astroApi?.spin(-1));
  $("astro-right").addEventListener("click", () => astroApi?.spin(1));
  astroReset.addEventListener("click", () => {
    astroApi?.reset();
    astroReset.hidden = true;
  });

  /* 5. Four Movements Cards + .ics Export */
  function toIcsUtc(iso) {
    return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }
  function downloadIcs(list, filename) {
    const stamp = toIcsUtc(new Date().toISOString());
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AnanyaArjun//Demo6//EN", "CALSCALE:GREGORIAN"];
    list.forEach((m) => {
      lines.push(
        "BEGIN:VEVENT",
        `UID:${m.id}@ananya-arjun-demo6`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${toIcsUtc(m.isoStart)}`,
        `DTEND:${toIcsUtc(m.isoEnd)}`,
        `SUMMARY:Ananya & Arjun: ${m.name}`,
        `LOCATION:${m.place.replace(/,/g, "\\,")}`,
        `DESCRIPTION:${m.attire.replace(/,/g, "\\,")}`,
        "END:VEVENT"
      );
    });
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 900);
  }

  const movementGrid = $("movement-grid");
  movements.forEach((m) => {
    const card = document.createElement("article");
    card.className = "movement-card" + (m.featured ? " featured" : "");

    const top = document.createElement("div");
    top.className = "movement-num";
    top.textContent = m.code;

    const time = document.createElement("p");
    time.className = "movement-time";
    time.textContent = m.time;

    const title = document.createElement("h3");
    title.textContent = m.name;

    const place = document.createElement("p");
    place.className = "movement-place";
    place.textContent = m.place;

    const attire = document.createElement("p");
    attire.className = "movement-attire";
    attire.textContent = m.attire;

    const links = document.createElement("div");
    links.className = "movement-links";

    const gcal = document.createElement("a");
    gcal.className = "text-link";
    const url = new URL("https://calendar.google.com/calendar/render");
    url.searchParams.set("action", "TEMPLATE");
    url.searchParams.set("text", `Ananya & Arjun: ${m.name}`);
    url.searchParams.set("dates", `${toIcsUtc(m.isoStart)}/${toIcsUtc(m.isoEnd)}`);
    url.searchParams.set("ctz", "Asia/Kolkata");
    url.searchParams.set("location", `${m.place}, Bengaluru`);
    gcal.href = url.href;
    gcal.target = "_blank";
    gcal.rel = "noopener noreferrer";
    gcal.textContent = "Google Cal ↗";

    const ics = document.createElement("button");
    ics.type = "button";
    ics.className = "text-link";
    ics.textContent = "Save .ics";
    ics.addEventListener("click", () => downloadIcs([m], `ananya-arjun-${m.id}.ics`));

    links.append(gcal, ics);
    card.append(top, time, title, place, attire, links);
    movementGrid.append(card);
  });

  $("download-all-ics").addEventListener("click", () => downloadIcs(movements, "ananya-arjun-four-movements.ics"));

  /* 6. Botanical Still-Life Exhibition + Lightbox */
  const stillGrid = $("still-grid");
  const exhibitDialog = $("exhibit-dialog");
  let exhibitOpener = null;

  function openExhibit(item, trigger) {
    if (typeof exhibitDialog.showModal !== "function") return;
    exhibitOpener = trigger;
    $("exhibit-img").src = item.image;
    $("exhibit-img").alt = item.alt;
    $("exhibit-meta").textContent = item.objectTag;
    $("exhibit-title").textContent = item.title;
    $("exhibit-desc").textContent = item.desc;
    exhibitDialog.showModal();
    document.body.classList.add("dialog-open");
  }

  stillObjects.forEach((item) => {
    const li = document.createElement("li");
    li.className = "still-card";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "still-media";
    btn.setAttribute("aria-label", `Inspect ${item.title}`);

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.alt;
    img.loading = "lazy";

    const zoom = document.createElement("span");
    zoom.className = "still-zoom";
    zoom.setAttribute("aria-hidden", "true");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#i-zoom");
    svg.append(use);
    zoom.append(svg);

    btn.append(img, zoom);
    btn.addEventListener("click", () => openExhibit(item, btn));

    const body = document.createElement("div");
    body.className = "still-body";
    const meta = document.createElement("div");
    meta.className = "still-meta";
    meta.append(Object.assign(document.createElement("span"), { textContent: item.year }), Object.assign(document.createElement("span"), { textContent: item.objectTag }));
    const h3 = document.createElement("h3");
    h3.textContent = item.title;
    const p = document.createElement("p");
    p.textContent = item.desc;

    body.append(meta, h3, p);
    li.append(btn, body);
    stillGrid.append(li);
  });

  $("close-exhibit").addEventListener("click", () => exhibitDialog.close());
  exhibitDialog.addEventListener("click", (e) => { if (e.target === exhibitDialog) exhibitDialog.close(); });
  exhibitDialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    exhibitOpener?.focus({ preventScroll: true });
  });

  /* 7. Interactive Wedding Day Rhythm Scrubber */
  const rhythmSteps = $("rhythm-steps");
  const rhythmDetail = $("rhythm-detail");

  function renderRhythmDetail(item) {
    rhythmDetail.textContent = "";
    const left = document.createElement("div");
    const h3 = document.createElement("h3");
    h3.textContent = `${item.time} — ${item.title}`;
    const p = document.createElement("p");
    p.textContent = item.desc;
    left.append(h3, p);

    const meta = document.createElement("div");
    meta.className = "rhythm-meta";
    [["Location", item.location], ["Dress Code", item.attire]].forEach(([k, v]) => {
      const box = document.createElement("div");
      const sp = document.createElement("span");
      sp.textContent = k;
      const st = document.createElement("strong");
      st.textContent = v;
      box.append(sp, st);
      meta.append(box);
    });
    rhythmDetail.append(left, meta);
  }

  dayRhythm.forEach((slot, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rhythm-step";
    btn.setAttribute("aria-pressed", String(idx === 1));
    const sp = document.createElement("span");
    sp.textContent = slot.time;
    const st = document.createElement("strong");
    st.textContent = slot.short;
    btn.append(sp, st);
    btn.addEventListener("click", () => {
      [...rhythmSteps.children].forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderRhythmDetail(slot);
    });
    rhythmSteps.append(btn);
  });
  renderRhythmDetail(dayRhythm[1]); // Highlight 10:12 AM Muhurtham by default

  /* 8. Venue Switcher & Copy Address */
  const plateBtns = [...document.querySelectorAll("[data-plate]")];
  const plateViews = [...document.querySelectorAll("[data-view-plate]")];
  plateBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.plate;
      plateBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      plateViews.forEach((v) => { v.hidden = v.dataset.viewPlate !== target; });
    });
  });

  $("copy-address").addEventListener("click", async () => {
    const lbl = $("copy-address-label");
    try {
      await navigator.clipboard.writeText("Mallige Gardens Convention Hall, Palace Road, Bengaluru 560052");
      lbl.textContent = "Address copied";
    } catch {
      lbl.textContent = "Palace Road, Bengaluru 560052";
    }
    setTimeout(() => { lbl.textContent = "Copy address"; }, 2400);
  });

  /* 9. Personalize (#to-Guest-Name) & Link Builder */
  function personalize() {
    const hash = location.hash;
    if (!hash.startsWith("#to-") || hash.length > 500) return;
    try {
      const name = decodeURIComponent(hash.slice(4)).replace(/-+/g, " ").trim();
      if (!name || name.length > 70 || !/^[\p{L}\p{M}\p{N} .’']+$/u.test(name)) return;
      const rib = $("guest-ribbon");
      rib.textContent = `Dear ${name}, you are warmly invited`;
      rib.hidden = false;
      $("hero-lead").textContent = `Dear ${name}, Ananya and Arjun invite you to celebrate three days of ceremony, botanical art, and music at Mallige Gardens, Bengaluru.`;
    } catch {}
  }
  personalize();
  window.addEventListener("hashchange", personalize);

  const shareDialog = $("share-dialog");
  const shareInput = $("share-name");
  const shareCode = $("share-preview");
  const shareStatus = $("share-status");
  function syncShareUrl() {
    const slug = (shareInput.value || "").trim().replace(/\s+/g, "-").replace(/[^A-Za-z0-9\p{L}\p{M}-]/gu, "");
    const base = location.href.split("#")[0];
    shareCode.textContent = slug ? `${base}#to-${encodeURIComponent(slug)}` : `${base}#to-Priya-Sharma`;
    shareStatus.textContent = "";
  }
  if (typeof shareDialog.showModal === "function") {
    $("open-share").addEventListener("click", () => {
      syncShareUrl();
      shareDialog.showModal();
      document.body.classList.add("dialog-open");
      shareInput.focus();
    });
    $("close-share").addEventListener("click", () => shareDialog.close());
    shareDialog.addEventListener("click", (e) => { if (e.target === shareDialog) shareDialog.close(); });
    shareDialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));
    shareInput.addEventListener("input", syncShareUrl);
    $("copy-share").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(shareCode.textContent);
        shareStatus.textContent = "Personalized invite link copied.";
      } catch {
        shareStatus.textContent = "Copy the link shown above.";
      }
    });
  }
})();
