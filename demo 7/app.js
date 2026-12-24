"use strict";

(function () {
  const $ = (id) => document.getElementById(id);

  /* ------------------------------------------------------------
   * Data
   * ------------------------------------------------------------ */
  const vows = [
    { roman: "I", name: "Isham", title: "Nourishment & Shared Table", desc: "With our first step together, we promise to nurture our home with kindness, warmth, and an open table." },
    { roman: "II", name: "Urjam", title: "Strength in Every Season", desc: "With our second step, we walk as quiet anchors for one another through bright mornings and sudden monsoons." },
    { roman: "III", name: "Rayasposham", title: "Prosperity & Generosity", desc: "With our third step, we share abundance graciously with family, friends, and the communities around us." },
    { roman: "IV", name: "Mayo Bhavyaya", title: "Harmony, Laughter & Family", desc: "With our fourth step, we treasure Sunday filter coffees, unhurried conversations, and both families as one." },
    { roman: "V", name: "Prajabhyah", title: "Grace for Generations", desc: "With our fifth step, we honour the blessings of Smt. Lakshmi & Sri Ramesh Rao and Smt. Meera & Sri Suresh Sharma." },
    { roman: "VI", name: "Rtubhyah", title: "Health Through Every Solstice", desc: "With our sixth step, we celebrate patience, wellness, and wonder across every season yet to unfold." },
    { roman: "VII", name: "Sakha", title: "Eternal Friendship", desc: "With our seventh step, we are lifelong companions — Ananya & Arjun, bound in friendship and light." }
  ];

  const events = [
    {
      id: "haldi",
      dayKey: "fri",
      badge: "Act 01 · Fri 12 Feb",
      time: "10:00 AM IST",
      isoStart: "2027-02-12T10:00:00+05:30",
      isoEnd: "2027-02-12T13:00:00+05:30",
      name: "Haldi",
      place: "Bride’s Home · Bengaluru",
      desc: "Turmeric blessings, marigold urlis, sandalwood, and morning filter coffee in the sunlit courtyard.",
      swatches: [
        { name: "Marigold", hex: "#e59a24" },
        { name: "Raw Ivory", hex: "#f4ead4" }
      ],
      cls: "compact"
    },
    {
      id: "muhurtham",
      dayKey: "sun",
      badge: "Act 03 · Sun 14 Feb · Featured",
      time: "10:12 AM IST",
      isoStart: "2027-02-14T10:12:00+05:30",
      isoEnd: "2027-02-14T13:00:00+05:30",
      name: "Muhurtham & Saptapadi",
      place: "Main Mantap · Mallige Gardens",
      desc: "Nadaswaram dawn prelude, sacred jeerige-bella, the seven steps around the brass Havan Kund, and a traditional plantain-leaf sadya.",
      swatches: [
        { name: "Kanchipuram Red", hex: "#9b221a" },
        { name: "Molten Zari", hex: "#e6b759" },
        { name: "Jasmine Silk", hex: "#f8eedb" }
      ],
      cls: "featured"
    },
    {
      id: "sangeet",
      dayKey: "sat",
      badge: "Act 02 · Sat 13 Feb",
      time: "6:00 PM IST",
      isoStart: "2027-02-13T18:00:00+05:30",
      isoEnd: "2027-02-13T23:00:00+05:30",
      name: "Sangeet Under Lanterns",
      place: "Mallige Lawns · Palace Road",
      desc: "An evening of music, family choreography, and glowing oil lamps across the garden lawns.",
      swatches: [
        { name: "Temple Emerald", hex: "#194d3b" },
        { name: "Antique Brass", hex: "#d6a149" }
      ],
      cls: "day-alt"
    },
    {
      id: "reception",
      dayKey: "sun",
      badge: "Act 04 · Sun 14 Feb",
      time: "7:00 PM IST",
      isoStart: "2027-02-14T19:00:00+05:30",
      isoEnd: "2027-02-14T22:30:00+05:30",
      name: "Grand Reception",
      place: "Grand Ballroom · Mallige Gardens",
      desc: "Champagne toasts, live acoustic strings, and candlelit dinner celebrating both families.",
      swatches: [
        { name: "Obsidian Silk", hex: "#1e1613" },
        { name: "Champagne Gold", hex: "#ebd093" }
      ],
      cls: ""
    }
  ];

  const plates = [
    {
      year: "2021",
      tag: "Plate I · Outer Ring Road",
      title: "A shared auto in the rain.",
      desc: "Two strangers, one umbrella, and a very long evening jam during a Bengaluru downpour. By the time the rain slowed, plans to meet again had already been woven.",
      image: "assets/plate-weave.svg",
      alt: "Engraved Kanchipuram crimson and gold zari temple border tapestry."
    },
    {
      year: "2023",
      tag: "Plate II · Basavanagudi",
      title: "Sunday filter coffee.",
      desc: "A quiet brass tumbler in Basavanagudi turned into an unbroken Sunday ritual — drawn as a geometric kolam of warmth and habit.",
      image: "assets/plate-kolam.svg",
      alt: "Sacred sikku kolam mandala and brass lotus engraved in molten gold on obsidian lacquer."
    },
    {
      year: "2026",
      tag: "Plate III · Nandi Hills",
      title: "A sunrise yes.",
      desc: "He asked as morning mist cleared above the hills. She answered before he had finished the sentence.",
      image: "assets/plate-gopuram.svg",
      alt: "Illustrated South Indian temple gopuram archway flanked by brass vilakku lamps."
    }
  ];

  /* ------------------------------------------------------------
   * 1. Responsive Nav
   * ------------------------------------------------------------ */
  const nav = $("main-nav");
  const menuBtn = document.querySelector(".menu-toggle");
  const smallQuery = matchMedia("(max-width: 760px)");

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

  /* ------------------------------------------------------------
   * 2. Raga Hamsadhwani + Temple Bell (Ghanta) Web Audio Suite
   * ------------------------------------------------------------ */
  const audioBtn = $("audio-btn");
  const audioLabel = $("audio-label");
  let audioCtx = null;
  let melodyTimer = null;
  let droneNodes = null;
  let stepIdx = 0;
  // Raga Hamsadhwani pentatonic: Sa (C) Re (D) Ga (E) Pa (G) Ni (B) Sa' (C5)
  const hamsaNotes = [261.63, 293.66, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63, 293.66];

  function playNote(freq, dur = 2.0, peak = 0.048) {
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    const o1 = audioCtx.createOscillator();
    const o2 = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o1.type = "triangle";
    o2.type = "sine";
    o1.frequency.setValueAtTime(freq, now);
    o2.frequency.setValueAtTime(freq * 2.0, now);
    const og = audioCtx.createGain();
    og.gain.setValueAtTime(0.14, now);
    const lp = audioCtx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1400, now);
    lp.frequency.exponentialRampToValueAtTime(380, now + dur);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    o1.connect(lp);
    o2.connect(og).connect(lp);
    lp.connect(g).connect(audioCtx.destination);
    o1.start(now); o2.start(now);
    o1.stop(now + dur + 0.05); o2.stop(now + dur + 0.05);
  }

  function ringBell() {
    if (!audioCtx || audioCtx.state !== "running") return;
    playNote(523.25, 2.8, 0.055);
    playNote(1046.5, 1.9, 0.022);
  }

  function stopAudio() {
    if (melodyTimer) { clearInterval(melodyTimer); melodyTimer = null; }
    if (droneNodes && audioCtx) {
      const { g, s, p } = droneNodes;
      const now = audioCtx.currentTime;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(g.gain.value, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      setTimeout(() => { try { s.stop(); p.stop(); } catch {} }, 400);
      droneNodes = null;
    }
    audioBtn.setAttribute("aria-pressed", "false");
    audioLabel.textContent = "Raga";
  }

  audioBtn.addEventListener("click", () => {
    if (melodyTimer) { stopAudio(); return; }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    audioCtx = audioCtx || new Ctor();
    audioCtx.resume().then(() => {
      const now = audioCtx.currentTime;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.022, now + 1.0);
      const s = audioCtx.createOscillator();
      const p = audioCtx.createOscillator();
      s.type = "sine"; p.type = "triangle";
      s.frequency.setValueAtTime(130.81, now);
      p.frequency.setValueAtTime(196.0, now);
      const lp = audioCtx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.setValueAtTime(320, now);
      s.connect(lp); p.connect(lp); lp.connect(g).connect(audioCtx.destination);
      s.start(now); p.start(now);
      droneNodes = { g, s, p };

      const tick = () => {
        playNote(hamsaNotes[stepIdx % hamsaNotes.length], 2.1, 0.044);
        stepIdx++;
      };
      tick();
      melodyTimer = setInterval(tick, 780);
      audioBtn.setAttribute("aria-pressed", "true");
      audioLabel.textContent = "Playing";
    }).catch(() => {});
  });

  /* ------------------------------------------------------------
   * 3. 3D Saptapadi Sacred Fire + Vow Console
   * ------------------------------------------------------------ */
  const fireStage = $("fire-stage");
  const fireCanvas = $("saptapadi-canvas");
  const fireFallback = $("fire-fallback");
  const dotsWrap = $("step-dots");
  let saptapadi = null;
  let currentStep = 0;
  let autoTimer = null;

  try {
    saptapadi = window.mountSaptapadi3D?.(fireCanvas, fireStage, {
      ready() {
        fireStage.classList.add("is-live");
        fireFallback.hidden = true;
      },
      onBurst() {
        if (melodyTimer) ringBell();
      },
      unavailable() {
        saptapadi = null;
        fireStage.classList.remove("is-live");
        fireFallback.hidden = false;
      }
    });
  } catch {
    saptapadi = null;
  }

  function renderVow(idx) {
    currentStep = (idx + vows.length) % vows.length;
    const v = vows[currentStep];
    $("vow-tag").textContent = `Step ${v.roman} / VII · ${v.name}`;
    $("vow-title").textContent = v.title;
    $("vow-desc").textContent = v.desc;
    $("vow-status").textContent = `Step ${v.roman} of 7: ${v.title}.`;
    [...dotsWrap.children].forEach((dot, i) => {
      dot.setAttribute("aria-pressed", String(i === currentStep));
      dot.classList.toggle("walked", i < currentStep);
    });
    saptapadi?.setStep(currentStep);
    if (melodyTimer) ringBell();
  }

  vows.forEach((v, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "step-dot";
    b.textContent = String(i + 1);
    b.setAttribute("aria-label", `Step ${v.roman}: ${v.name}`);
    b.setAttribute("aria-pressed", String(i === 0));
    b.addEventListener("click", () => { stopAuto(); renderVow(i); });
    dotsWrap.append(b);
  });

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
      $("vow-auto").setAttribute("aria-pressed", "false");
      $("auto-label").textContent = "Auto-walk";
      $("vow-auto").querySelector("use").setAttribute("href", "#i-play");
    }
  }

  $("vow-prev").addEventListener("click", () => { stopAuto(); renderVow(currentStep - 1); });
  $("vow-next").addEventListener("click", () => { stopAuto(); renderVow(currentStep + 1); });
  $("petal-btn").addEventListener("click", () => {
    saptapadi?.showerPetals();
    if (melodyTimer) ringBell();
  });
  $("vow-auto").addEventListener("click", () => {
    if (autoTimer) { stopAuto(); return; }
    $("vow-auto").setAttribute("aria-pressed", "true");
    $("auto-label").textContent = "Walking";
    $("vow-auto").querySelector("use").setAttribute("href", "#i-pause");
    renderVow(currentStep + 1);
    autoTimer = setInterval(() => renderVow(currentStep + 1), 4200);
  });

  /* ------------------------------------------------------------
   * 4. Countdown
   * ------------------------------------------------------------ */
  const ceremonyMs = Date.parse($("ceremony-time").dateTime);
  const countGrid = $("count-grid");
  const countFallback = $("count-fallback");
  const slots = ["days", "hours", "minutes", "seconds"].map($);
  let countTimer;

  function tickCount() {
    const rem = Math.ceil((ceremonyMs - Date.now()) / 1000);
    if (rem <= 0) {
      clearInterval(countTimer);
      countGrid.hidden = true;
      $("count-eyebrow").textContent = "14 February 2027";
      $("count-heading").textContent = "We’re married!";
      countFallback.textContent = "Thank you for walking with us.";
      countFallback.hidden = false;
      return false;
    }
    const vals = [Math.floor(rem / 86400), Math.floor(rem / 3600) % 24, Math.floor(rem / 60) % 60, rem % 60];
    slots.forEach((s, i) => { s.textContent = String(vals[i]).padStart(2, "0"); });
    return true;
  }
  if (Number.isFinite(ceremonyMs) && tickCount()) {
    countGrid.hidden = false;
    countFallback.hidden = true;
    countTimer = setInterval(tickCount, 1000);
  }

  /* ------------------------------------------------------------
   * 5. Interactive Kanchipuram Silk & Zari Loom
   * ------------------------------------------------------------ */
  const loomApi = window.mountSilkLoom?.($("loom-canvas"), {
    onPluck() {
      if (melodyTimer) playNote(hamsaNotes[Math.floor(Math.random() * hamsaNotes.length)], 1.2, 0.032);
    },
    onShuttle() {
      if (melodyTimer) {
        [0, 2, 3, 4, 5].forEach((n, idx) => {
          setTimeout(() => playNote(hamsaNotes[n], 1.3, 0.032), idx * 90);
        });
      }
    }
  });

  $("shuttle-btn").addEventListener("click", () => loomApi?.passShuttle());
  document.querySelectorAll("[data-silk]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-silk]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      loomApi?.setSilk(btn.dataset.silk);
    });
  });
  document.querySelectorAll("[data-pattern]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-pattern]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      loomApi?.setPattern(btn.dataset.pattern);
    });
  });

  /* ------------------------------------------------------------
   * 6. Bento Celebrations Grid, Day Filter & .ics Export
   * ------------------------------------------------------------ */
  function toIcsUtc(iso) {
    return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }
  function downloadIcs(list, filename) {
    const stamp = toIcsUtc(new Date().toISOString());
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AnanyaArjun//Demo7//EN", "CALSCALE:GREGORIAN"];
    list.forEach((ev) => {
      lines.push(
        "BEGIN:VEVENT",
        `UID:${ev.id}@ananya-arjun-demo7`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${toIcsUtc(ev.isoStart)}`,
        `DTEND:${toIcsUtc(ev.isoEnd)}`,
        `SUMMARY:Ananya & Arjun: ${ev.name}`,
        `LOCATION:${ev.place.replace(/,/g, "\\,")}`,
        `DESCRIPTION:${ev.desc.replace(/,/g, "\\,")}`,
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

  const bentoGrid = $("bento-grid");
  events.forEach((ev) => {
    const card = document.createElement("article");
    card.className = "bento-card" + (ev.cls ? ` ${ev.cls}` : "");
    card.dataset.eventDay = ev.dayKey;

    const top = document.createElement("div");
    top.className = "bento-top";
    top.textContent = ev.badge;

    const time = document.createElement("p");
    time.className = "bento-time";
    time.textContent = ev.time;

    const h3 = document.createElement("h3");
    h3.textContent = ev.name;

    const place = document.createElement("p");
    place.className = "bento-place";
    place.textContent = ev.place;

    const desc = document.createElement("p");
    desc.className = "bento-desc";
    desc.textContent = ev.desc;

    const swRow = document.createElement("div");
    swRow.className = "swatch-row";
    ev.swatches.forEach((sw) => {
      const chip = document.createElement("span");
      chip.className = "swatch-chip";
      const i = document.createElement("i");
      i.style.background = sw.hex;
      chip.append(i, sw.name);
      swRow.append(chip);
    });

    const links = document.createElement("div");
    links.className = "bento-links";
    const gcal = document.createElement("a");
    gcal.className = "text-link";
    const url = new URL("https://calendar.google.com/calendar/render");
    url.searchParams.set("action", "TEMPLATE");
    url.searchParams.set("text", `Ananya & Arjun: ${ev.name}`);
    url.searchParams.set("dates", `${toIcsUtc(ev.isoStart)}/${toIcsUtc(ev.isoEnd)}`);
    url.searchParams.set("ctz", "Asia/Kolkata");
    url.searchParams.set("location", ev.place);
    gcal.href = url.href;
    gcal.target = "_blank";
    gcal.rel = "noopener noreferrer";
    gcal.textContent = "Google Calendar ↗";

    const ics = document.createElement("button");
    ics.type = "button";
    ics.className = "text-link";
    ics.textContent = "Save .ics";
    ics.addEventListener("click", () => downloadIcs([ev], `ananya-arjun-${ev.id}.ics`));

    links.append(gcal, ics);
    card.append(top, time, h3, place, desc, swRow, links);
    bentoGrid.append(card);
  });

  const filterBtns = [...$("day-filter").querySelectorAll("button")];
  const bentoCards = [...bentoGrid.querySelectorAll("[data-event-day]")];
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosen = btn.dataset.day;
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      let count = 0;
      bentoCards.forEach((c) => {
        const hide = chosen !== "all" && c.dataset.eventDay !== chosen;
        c.hidden = hide;
        if (!hide) count++;
      });
      $("filter-status").textContent = `${count} celebration${count === 1 ? "" : "s"} shown.`;
    });
  });

  $("save-all-ics").addEventListener("click", () => downloadIcs(events, "ananya-arjun-saptapadi.ics"));

  /* ------------------------------------------------------------
   * 7. Heritage Plates Gallery & Lightbox (with Arrow Keys)
   * ------------------------------------------------------------ */
  const platesGrid = $("plates-grid");
  const lightbox = $("lightbox");
  let lbIdx = 0;
  let lbOpener = null;

  function renderLightbox(idx) {
    lbIdx = (idx + plates.length) % plates.length;
    const p = plates[lbIdx];
    $("lb-img").src = p.image;
    $("lb-img").alt = p.alt;
    $("lb-meta").textContent = `${p.year} · ${p.tag}`;
    $("lb-title").textContent = p.title;
    $("lb-desc").textContent = p.desc;
  }

  plates.forEach((p, idx) => {
    const li = document.createElement("li");
    li.className = "plate-card";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "plate-btn";
    btn.setAttribute("aria-label", `Inspect ${p.title}`);
    const img = document.createElement("img");
    img.src = p.image;
    img.alt = p.alt;
    img.loading = "lazy";
    const z = document.createElement("span");
    z.className = "plate-zoom";
    z.setAttribute("aria-hidden", "true");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#i-zoom");
    svg.append(use);
    z.append(svg);
    btn.append(img, z);
    btn.addEventListener("click", () => {
      if (typeof lightbox.showModal !== "function") return;
      lbOpener = btn;
      renderLightbox(idx);
      lightbox.showModal();
      document.body.classList.add("dialog-open");
    });

    const body = document.createElement("div");
    body.className = "plate-body";
    const meta = document.createElement("div");
    meta.className = "plate-meta";
    meta.append(Object.assign(document.createElement("span"), { textContent: p.year }), Object.assign(document.createElement("span"), { textContent: p.tag }));
    const h3 = document.createElement("h3");
    h3.textContent = p.title;
    const desc = document.createElement("p");
    desc.textContent = p.desc;
    body.append(meta, h3, desc);
    li.append(btn, body);
    platesGrid.append(li);
  });

  $("lb-close").addEventListener("click", () => lightbox.close());
  $("lb-prev").addEventListener("click", () => renderLightbox(lbIdx - 1));
  $("lb-next").addEventListener("click", () => renderLightbox(lbIdx + 1));
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });
  lightbox.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") renderLightbox(lbIdx - 1);
    else if (e.key === "ArrowRight") renderLightbox(lbIdx + 1);
  });
  lightbox.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    lbOpener?.focus({ preventScroll: true });
  });

  /* ------------------------------------------------------------
   * 8. Venue Switcher, Copy Address, Keepsake Pass & Personalize Link
   * ------------------------------------------------------------ */
  const venueBtns = [...document.querySelectorAll("[data-venue]")];
  const venueViews = [...document.querySelectorAll("[data-view]")];
  venueBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.venue;
      venueBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      venueViews.forEach((v) => { v.hidden = v.dataset.view !== target; });
    });
  });

  $("copy-addr").addEventListener("click", async () => {
    const lbl = $("copy-addr-label");
    try {
      await navigator.clipboard.writeText("Mallige Gardens Convention Hall, Palace Road, Bengaluru 560052");
      lbl.textContent = "Address copied";
    } catch {
      lbl.textContent = "Palace Road, Bengaluru 560052";
    }
    setTimeout(() => { lbl.textContent = "Copy address"; }, 2400);
  });

  const passDialog = $("pass-dialog");
  if (typeof passDialog.showModal === "function") {
    $("open-pass").addEventListener("click", () => {
      passDialog.showModal();
      document.body.classList.add("dialog-open");
    });
    $("pass-close").addEventListener("click", () => passDialog.close());
    $("pass-cta").addEventListener("click", () => passDialog.close());
    passDialog.addEventListener("click", (e) => { if (e.target === passDialog) passDialog.close(); });
    passDialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));
  }

  function personalize() {
    const hash = location.hash;
    if (!hash.startsWith("#to-") || hash.length > 500) return;
    try {
      const name = decodeURIComponent(hash.slice(4)).replace(/-+/g, " ").trim();
      if (!name || name.length > 70 || !/^[\p{L}\p{M}\p{N} .’']+$/u.test(name)) return;
      const rib = $("guest-ribbon");
      rib.textContent = `Dear ${name}, you are warmly invited`;
      rib.hidden = false;
      $("hero-sub").textContent = `Dear ${name}, walk the seven sacred steps around the brass Havan Kund and celebrate three days with Ananya and Arjun in Bengaluru.`;
      $("pass-greeting").textContent = `Dear ${name}`;
    } catch {}
  }
  personalize();
  window.addEventListener("hashchange", personalize);

  const shareDialog = $("share-dialog");
  const shareInput = $("share-name");
  const shareCode = $("share-preview");
  const shareStatus = $("share-status");
  function syncShare() {
    const slug = (shareInput.value || "").trim().replace(/\s+/g, "-").replace(/[^A-Za-z0-9\p{L}\p{M}-]/gu, "");
    const base = location.href.split("#")[0];
    shareCode.textContent = slug ? `${base}#to-${encodeURIComponent(slug)}` : `${base}#to-Priya-Sharma`;
    shareStatus.textContent = "";
  }
  if (typeof shareDialog.showModal === "function") {
    $("open-share").addEventListener("click", () => {
      syncShare();
      shareDialog.showModal();
      document.body.classList.add("dialog-open");
      shareInput.focus();
    });
    $("share-close").addEventListener("click", () => shareDialog.close());
    shareDialog.addEventListener("click", (e) => { if (e.target === shareDialog) shareDialog.close(); });
    shareDialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));
    shareInput.addEventListener("input", syncShare);
    $("copy-share").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(shareCode.textContent);
        shareStatus.textContent = "Personalized link copied.";
      } catch {
        shareStatus.textContent = "Copy the link shown above.";
      }
    });
  }
})();
