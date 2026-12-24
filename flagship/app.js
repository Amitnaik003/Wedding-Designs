"use strict";

(function () {
  const cfg = window.WEDDING_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* ------------------------------------------------------------
   * 1. Hydrate text bindings from config.js
   * ------------------------------------------------------------ */
  const bindings = {
    bride: cfg.couple.bride,
    groom: cfg.couple.groom,
    hashtag: cfg.couple.hashtag,
    dateRange: cfg.ceremony.dateRange,
    city: cfg.ceremony.city,
    venueName: cfg.venue.name,
    venueAddress: cfg.venue.address,
    brideParents: cfg.families.brideParents,
    groomParents: cfg.families.groomParents
  };
  document.querySelectorAll("[data-bind]").forEach((node) => {
    const val = bindings[node.dataset.bind];
    if (val) node.textContent = val;
  });
  const heroNoteEl = $("hero-note");
  if (heroNoteEl && cfg.couple.tagline) heroNoteEl.textContent = cfg.couple.tagline;
  const mapsLink = $("maps-link");
  if (mapsLink && cfg.venue.mapsUrl) mapsLink.href = cfg.venue.mapsUrl;

  /* ------------------------------------------------------------
   * 2. Responsive Navigation Menu
   * ------------------------------------------------------------ */
  const menu = $("site-menu");
  const menuToggle = document.querySelector(".nav-toggle");
  const compactNav = matchMedia("(max-width: 720px)");

  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuToggle.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
  }
  function syncMenu() {
    setMenu(false);
    menuToggle.hidden = !compactNav.matches;
  }
  document.documentElement.classList.add("menu-ready");
  syncMenu();
  compactNav.addEventListener("change", syncMenu);
  menuToggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && !menuToggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  /* ------------------------------------------------------------
   * 3. Decorative Marigold & Jasmine Toran
   * ------------------------------------------------------------ */
  function buildToran() {
    const toran = $("toran");
    if (!toran) return;
    toran.textContent = "";
    const count = Math.max(8, Math.floor(window.innerWidth / 38));
    for (let i = 0; i < count; i++) {
      const str = el("div", "toran-string");
      str.style.animationDelay = (-i * 0.35).toFixed(2) + "s";
      const len = 2 + Math.round(Math.abs(Math.sin((i * Math.PI) / 6)) * 2);
      for (let j = 0; j < len; j++) {
        str.append(el("i", j % 3 === 2 ? "jasmine" : ""));
      }
      str.append(el("b"));
      toran.append(str);
    }
  }
  buildToran();
  let toranTimer;
  window.addEventListener("resize", () => {
    clearTimeout(toranTimer);
    toranTimer = setTimeout(buildToran, 150);
  });

  /* ------------------------------------------------------------
   * 4. Web Audio Raga Sanctuary Synthesizer (Zero external audio)
   * ------------------------------------------------------------ */
  const musicBtn = $("music-toggle");
  const musicLabel = $("music-label");
  let audioCtx = null;
  let melodyTimer = null;
  let droneNodes = null;
  let noteStep = 0;
  // Raga Bhupali / Yaman warm pentatonic frequencies (Sa Re Ga Pa Dha Sa')
  const ragaNotes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 392.0, 293.66, 261.63];

  function playPluck(freq, duration, peakGain) {
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const over = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    over.type = "sine";
    over.frequency.setValueAtTime(freq * 2, now);

    const overGain = audioCtx.createGain();
    overGain.gain.setValueAtTime(0.18, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    over.connect(overGain).connect(filter);
    filter.connect(gain).connect(audioCtx.destination);

    osc.start(now);
    over.start(now);
    osc.stop(now + duration + 0.04);
    over.stop(now + duration + 0.04);
  }

  function startDrone() {
    if (!audioCtx || droneNodes) return;
    const now = audioCtx.currentTime;
    const master = audioCtx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.025, now + 1.2);

    const lp = audioCtx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(340, now);

    const oscSa = audioCtx.createOscillator();
    oscSa.type = "sine";
    oscSa.frequency.setValueAtTime(130.81, now);

    const oscPa = audioCtx.createOscillator();
    oscPa.type = "triangle";
    oscPa.frequency.setValueAtTime(196.0, now);

    oscSa.connect(lp);
    oscPa.connect(lp);
    lp.connect(master).connect(audioCtx.destination);
    oscSa.start(now);
    oscPa.start(now);
    droneNodes = { master, oscSa, oscPa };
  }

  function stopAudio() {
    if (melodyTimer) {
      clearInterval(melodyTimer);
      melodyTimer = null;
    }
    if (droneNodes && audioCtx) {
      const { master, oscSa, oscPa } = droneNodes;
      const now = audioCtx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      setTimeout(() => {
        try { oscSa.stop(); oscPa.stop(); } catch {}
      }, 420);
      droneNodes = null;
    }
    musicBtn.setAttribute("aria-pressed", "false");
    musicLabel.textContent = "Raga";
  }

  function startAudio() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    audioCtx = audioCtx || new AudioCtor();
    audioCtx.resume().then(() => {
      startDrone();
      const step = () => {
        const f = ragaNotes[noteStep % ragaNotes.length];
        playPluck(f, 2.0, 0.055);
        noteStep++;
      };
      step();
      melodyTimer = setInterval(step, 740);
      musicBtn.setAttribute("aria-pressed", "true");
      musicLabel.textContent = "Playing";
    }).catch(() => {});
  }

  musicBtn.addEventListener("click", () => {
    if (melodyTimer) stopAudio();
    else startAudio();
  });

  /* ------------------------------------------------------------
   * 5. Countdown Timer
   * ------------------------------------------------------------ */
  const ceremonyDateEl = $("ceremony-time");
  const targetMs = Date.parse(cfg.ceremony.iso || ceremonyDateEl.dateTime);
  const countUnits = $("count-units");
  const countFallback = $("count-fallback");
  const slotEls = ["days", "hours", "minutes", "seconds"].map($);
  let countInterval;

  function updateCountdown() {
    const remaining = Math.ceil((targetMs - Date.now()) / 1000);
    if (remaining <= 0) {
      clearInterval(countInterval);
      countUnits.hidden = true;
      $("count-eyebrow").textContent = cfg.ceremony.displayDate;
      $("count-heading").textContent = "We’re married!";
      countFallback.textContent = "Thank you for celebrating with us.";
      countFallback.hidden = false;
      return false;
    }
    const vals = [
      Math.floor(remaining / 86400),
      Math.floor(remaining / 3600) % 24,
      Math.floor(remaining / 60) % 60,
      remaining % 60
    ];
    slotEls.forEach((slot, idx) => {
      slot.textContent = String(vals[idx]).padStart(2, "0");
    });
    return true;
  }

  if (Number.isFinite(targetMs) && updateCountdown()) {
    countUnits.hidden = false;
    countFallback.hidden = true;
    countInterval = setInterval(updateCountdown, 1000);
  }

  /* ------------------------------------------------------------
   * 6. 3D Gatefold Card (Hero) + Keepsake Dialog (Demo 2)
   * ------------------------------------------------------------ */
  const cardStage = $("card-stage");
  const cardCanvas = $("card-canvas");
  const cardFallback = $("card-fallback");
  const unsealBtn = $("unseal-btn");
  const unsealLabel = $("unseal-label");
  const cardHint = $("card-hint");
  const cardStatus = $("card-status");
  const cardReset = $("card-reset");
  let card3d = null;

  function showCardFallback() {
    card3d = null;
    cardCanvas.hidden = true;
    cardFallback.hidden = false;
    unsealBtn.hidden = true;
    cardReset.hidden = true;
    cardHint.textContent = "Illustrated keepsake · Click to view";
  }

  try {
    card3d = window.mountCard3D?.(cardCanvas, cardStage, {
      ready() {
        cardStage.tabIndex = 0;
        cardStage.setAttribute("role", "group");
        cardStage.setAttribute("aria-label", "Interactive 3D wedding invitation card. Press Space or Enter to open.");
        cardReset.hidden = false;
      },
      onToggle(opened) {
        unsealLabel.textContent = opened ? "Close invitation" : "Unseal invitation";
        cardStatus.textContent = opened ? "Invitation unsealed." : "Invitation closed.";
        if (opened && melodyTimer) {
          playPluck(523.25, 2.2, 0.065);
          setTimeout(() => playPluck(659.25, 1.9, 0.045), 140);
        }
      },
      unavailable: showCardFallback
    });
  } catch {
    card3d = null;
  }

  if (!card3d) showCardFallback();

  unsealBtn.addEventListener("click", () => {
    if (!card3d) return;
    card3d.toggle();
    if (window.innerWidth < 820) cardStage.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
  });
  cardReset.addEventListener("click", () => card3d?.resetRotation());

  // Keepsake modal dialog
  const keepsakeDialog = $("keepsake-dialog");
  let dialogOpener = null;

  if (typeof keepsakeDialog.showModal === "function") {
    document.querySelectorAll("[data-open-keepsake]").forEach((btn) => {
      btn.setAttribute("aria-haspopup", "dialog");
      btn.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
        e.preventDefault();
        dialogOpener = btn;
        keepsakeDialog.showModal();
        document.body.classList.add("dialog-open");
      });
    });
    $("close-keepsake").addEventListener("click", () => keepsakeDialog.close());
    keepsakeDialog.addEventListener("click", (e) => {
      if (e.target === keepsakeDialog) keepsakeDialog.close();
    });
    $("keepsake-almanac").addEventListener("click", () => {
      keepsakeDialog.close("almanac");
    });
    keepsakeDialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");
      if (keepsakeDialog.returnValue === "almanac") {
        const heading = $("almanac-heading");
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      } else {
        dialogOpener?.focus({ preventScroll: true });
      }
      keepsakeDialog.returnValue = "";
      dialogOpener = null;
    });
  }

  /* ------------------------------------------------------------
   * 7. 3D Garden Mandap (Demo 3 Heritage)
   * ------------------------------------------------------------ */
  const viewer = $("garden-model");
  const viewport = $("viewer-viewport");
  const controlBar = $("viewer-controls");
  const poster = $("poster");
  const modelBadgeText = $("model-badge").querySelector("span");
  const modelHelpText = $("model-help").querySelector("span");
  const modelLive = $("model-status");
  const gardenCanvas = $("garden-canvas");
  const viewButtons = [...viewer.querySelectorAll("[data-view]")];
  const mandapStills = {
    garden: "assets/mandap-poster.webp",
    court: "assets/mandap-courtyard.webp",
    night: "assets/mandap-night.webp"
  };
  let gardenModel = null;

  function showGardenStills(announce = false) {
    viewer.classList.remove("is-ready", "is-night");
    controlBar.hidden = false;
    $("spin-left").disabled = true;
    $("spin-right").disabled = true;
    viewport.removeAttribute("tabindex");
    viewport.removeAttribute("role");
    viewport.removeAttribute("aria-label");
    poster.hidden = false;
    $("model-kicker").textContent = "A wedding miniature";
    modelBadgeText.textContent = "Still views";
    modelHelpText.textContent = "Choose a lighting preset below";
    if (announce) modelLive.textContent = "Interactive 3D mandap unavailable. Still views displayed.";
  }

  function selectGardenView(btn) {
    const viewName = btn.dataset.view;
    viewButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    viewer.classList.toggle("is-night", viewName === "night");
    if (gardenModel) gardenModel.show(viewName);
    else poster.src = mandapStills[viewName];
    modelLive.textContent = btn.textContent.trim() + " view selected.";
  }

  viewButtons.forEach((btn) => btn.addEventListener("click", () => selectGardenView(btn)));
  $("spin-left").addEventListener("click", () => gardenModel?.spin(-1));
  $("spin-right").addEventListener("click", () => gardenModel?.spin(1));

  try {
    gardenModel = window.mountGarden?.(gardenCanvas, viewport, {
      unavailable() {
        gardenModel = null;
        showGardenStills(true);
        const current = viewButtons.find((b) => b.getAttribute("aria-pressed") === "true") || viewButtons[0];
        selectGardenView(current);
      }
    });
  } catch {
    gardenModel = null;
  }

  if (gardenModel) {
    viewer.classList.add("is-ready");
    controlBar.hidden = false;
    viewport.tabIndex = 0;
    viewport.setAttribute("role", "group");
    viewport.setAttribute("aria-label", "Interactive 3D garden mandap. Drag or use arrow keys to rotate.");
    requestAnimationFrame(() => requestAnimationFrame(() => { poster.hidden = true; }));
  } else {
    showGardenStills();
  }

  /* ------------------------------------------------------------
   * 8. Wedding Almanac Cards, Day Filter & .ics Export
   * ------------------------------------------------------------ */
  function toIcsTimestamp(isoString) {
    const d = new Date(isoString);
    return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }

  function buildIcs(eventsList) {
    const nowStamp = toIcsTimestamp(new Date().toISOString());
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//AnanyaArjunWedding//Flagship//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH"
    ];
    eventsList.forEach((ev) => {
      lines.push(
        "BEGIN:VEVENT",
        `UID:${ev.id}-${cfg.couple.bride.toLowerCase()}-${cfg.couple.groom.toLowerCase()}@wedding`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${toIcsTimestamp(ev.dateTimeIso)}`,
        `DTEND:${toIcsTimestamp(ev.endIso)}`,
        `SUMMARY:${cfg.couple.bride} & ${cfg.couple.groom}: ${ev.name}`,
        `LOCATION:${ev.locationFull.replace(/,/g, "\\,")}`,
        `DESCRIPTION:${(ev.note + " Attire: " + ev.dress).replace(/,/g, "\\,")}`,
        "END:VEVENT"
      );
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }

  function downloadIcs(eventsList, filename) {
    const blob = new Blob([buildIcs(eventsList)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function buildGoogleCalUrl(ev) {
    const url = new URL("https://calendar.google.com/calendar/render");
    url.searchParams.set("action", "TEMPLATE");
    url.searchParams.set("text", `${cfg.couple.bride} & ${cfg.couple.groom}: ${ev.name}`);
    url.searchParams.set("dates", `${toIcsTimestamp(ev.dateTimeIso)}/${toIcsTimestamp(ev.endIso)}`);
    url.searchParams.set("ctz", "Asia/Kolkata");
    url.searchParams.set("location", ev.locationFull);
    url.searchParams.set("details", `${ev.note} Dress code: ${ev.dress}`);
    return url.href;
  }

  const eventGrid = $("event-grid");
  cfg.events.forEach((ev) => {
    const card = el("article", `event event-${ev.tone}`);
    card.dataset.eventDay = ev.dayKey;

    const top = el("div", "event-top");
    const code = el("span", "", ev.code);
    const iconSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    iconSvg.setAttribute("class", "icon");
    iconSvg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", ev.icon);
    iconSvg.append(use);
    top.append(code, iconSvg);

    const dateP = el("p", "event-date");
    const timeEl = el("time", "", ev.timeText);
    timeEl.dateTime = ev.dateTimeIso;
    dateP.append(timeEl);

    const heading = el("h3", "", ev.name);
    const place = el("p", "event-place", ev.place);
    const dress = el("p", "event-dress", ev.dress);
    const desc = el("p", "event-desc", ev.note);

    const links = el("div", "event-links");
    const gcal = el("a", "text-link", "Google Cal");
    gcal.href = buildGoogleCalUrl(ev);
    gcal.target = "_blank";
    gcal.rel = "noopener noreferrer";
    gcal.setAttribute("aria-label", `Add ${ev.name} to Google Calendar (new tab)`);

    const icsBtn = el("button", "text-link", "Save .ics");
    icsBtn.type = "button";
    icsBtn.setAttribute("aria-label", `Download calendar file for ${ev.name}`);
    icsBtn.addEventListener("click", () => downloadIcs([ev], `ananya-arjun-${ev.id}.ics`));

    links.append(gcal, icsBtn);
    card.append(top, dateP, heading, place, dress, desc, links);

    // Tactile 3D hover tilt from Demo 1 (desktop mouse only, respects reduced-motion)
    card.addEventListener("pointermove", (e) => {
      if (reducedMotion.matches || e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const rx = -((e.clientY - r.top) / r.height - 0.5) * 8;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
      card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });

    // Lunar Glow pulse on click/tap (Demo 1 enhancement)
    card.addEventListener("click", (e) => {
      if (reducedMotion.matches) return;
      const pulse = card.querySelector(".lunar-pulse");
      if (pulse) {
        pulse.remove();
        return;
      }
      const pulse = document.createElement("div");
      pulse.className = "lunar-pulse";
      pulse.style.cssText = `
        position: absolute;
        width: 12px; height: 12px;
        left: calc(50% - 6px);
        top: calc(50% - 6px);
        background: var(--gold);
        border-radius: 50%;
        pointer-events: none;
        z-index: 10;
        animation: lunar-pulse-out 1.2s cubic-bezier(.19,1,.32,1) forwards;
      `;
      card.style.position = "relative";
      card.style.overflow = "hidden";
      card.appendChild(pulse);
      setTimeout(() => pulse.remove(), 1200);
    });

    eventGrid.append(card);
  });

  const filterButtons = [...$("date-filter").querySelectorAll("button")];
  const eventCards = [...eventGrid.querySelectorAll("[data-event-day]")];
  const filterStatus = $("filter-status");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.day;
      filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      let visibleCount = 0;
      eventCards.forEach((card) => {
        const hide = selected !== "all" && card.dataset.eventDay !== selected;
        card.hidden = hide;
        if (!hide) visibleCount++;
      });
      filterStatus.textContent = visibleCount === 1 ? "1 event shown." : `${visibleCount} events shown.`;
    });
  });

  $("download-all-ics").addEventListener("click", () => {
    downloadIcs(cfg.events, "ananya-arjun-wedding-weekend.ics");
  });

  /* ------------------------------------------------------------
   * 9. 3D Celestial Rings (Demo 4 Heritage) + Story Plates Lightbox
   * ------------------------------------------------------------ */
  const ringStage = $("ring-stage");
  const ringModelEl = $("ring-model");
  const ringTools = $("ring-tools");
  const ringPoster = $("ring-poster");
  const ringTurn = $("ring-turn");
  const ringReset = $("ring-reset");
  let ringsModel = null;

  function showRingPoster() {
    ringsModel = null;
    ringStage.classList.remove("is-live");
    ringPoster.hidden = false;
    ringTools.hidden = true;
    ringReset.hidden = true;
    ["tabindex", "role", "aria-label", "aria-describedby"].forEach((attr) => ringModelEl.removeAttribute(attr));
  }

  function startRings() {
    try {
      ringsModel = window.mountRings?.($("rings-canvas"), ringModelEl, {
        ready() {
          if (!ringsModel) return;
          ringStage.classList.add("is-live");
          ringPoster.hidden = true;
          ringTools.hidden = false;
          ringModelEl.tabIndex = 0;
          ringModelEl.setAttribute("role", "group");
          ringModelEl.setAttribute("aria-label", "Interactive 3D gold wedding bands");
          ringModelEl.setAttribute("aria-describedby", "ring-instruction");
        },
        rotated() { ringReset.hidden = false; },
        unavailable: showRingPoster
      });
    } catch {
      showRingPoster();
    }
  }

  const launchRings = () => {
    if ("requestIdleCallback" in window) requestIdleCallback(startRings, { timeout: 650 });
    else requestAnimationFrame(() => setTimeout(startRings, 0));
  };
  if (document.readyState === "complete") launchRings();
  else window.addEventListener("load", launchRings, { once: true });

  ringTurn.addEventListener("click", () => ringsModel?.turn());
  ringReset.addEventListener("click", () => {
    if (!ringsModel) return;
    ringsModel.reset();
    ringTurn.focus();
    ringReset.hidden = true;
  });

  // Render Story Plates & connect Lightbox
  const storyList = $("story-plates");
  const lightbox = $("lightbox-dialog");
  let lightboxOpener = null;

  function openLightbox(plate, opener) {
    if (typeof lightbox.showModal !== "function") return;
    lightboxOpener = opener;
    $("lightbox-img").src = plate.image;
    $("lightbox-img").alt = plate.alt;
    $("lightbox-meta").textContent = `${plate.year} · ${plate.caption}`;
    $("lightbox-title").textContent = plate.title;
    $("lightbox-desc").textContent = plate.description;
    lightbox.showModal();
    document.body.classList.add("dialog-open");
  }

  cfg.story.forEach((chapter, idx) => {
    const li = el("li", "story-plate");
    const btn = el("button", "plate-media");
    btn.type = "button";
    btn.setAttribute("aria-label", `Enlarge illustration: ${chapter.title}`);

    const img = el("img");
    img.src = chapter.image;
    img.alt = chapter.alt;
    img.loading = "lazy";

    const zoomBadge = el("span", "plate-zoom");
    zoomBadge.setAttribute("aria-hidden", "true");
    const zSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    zSvg.setAttribute("class", "icon");
    const zUse = document.createElementNS("http://www.w3.org/2000/svg", "use");
    zUse.setAttribute("href", "#i-zoom");
    zSvg.append(zUse);
    zoomBadge.append(zSvg);

    btn.append(img, zoomBadge);
    btn.addEventListener("click", () => openLightbox(chapter, btn));

    const body = el("div", "plate-body");
    const meta = el("div", "plate-meta");
    meta.append(el("span", "", chapter.year), el("span", "", `Plate 0${idx + 1}`));
    body.append(meta, el("h3", "", chapter.title), el("p", "", chapter.description));
    li.append(btn, body);
    storyList.append(li);
  });

  $("close-lightbox").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    lightboxOpener?.focus({ preventScroll: true });
    lightboxOpener = null;
  });

  /* ------------------------------------------------------------
   * 10. Venue Artwork Switcher & Copy Address
   * ------------------------------------------------------------ */
  const venueCaptions = {
    atlas: "Bengaluru, Karnataka · Illustrated map (not to scale)",
    pavilion: "Mallige Gardens Pavilion · Architectural elevation",
    compass: "Bengaluru · Celestial meridian & lunar compass"
  };
  const venueTabs = [...document.querySelectorAll("[data-venue-art]")];
  const venuePlates = [...document.querySelectorAll("[data-plate]")];
  const venueCaptionText = $("venue-caption").querySelector("span:last-child");

  venueTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.venueArt;
      venueTabs.forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
      venuePlates.forEach((p) => { p.hidden = p.dataset.plate !== target; });
      venueCaptionText.textContent = venueCaptions[target] || "";
    });
  });

  $("copy-address").addEventListener("click", async () => {
    const fullAddr = `${cfg.venue.name}, ${cfg.venue.address}`;
    const label = $("copy-address-label");
    const status = $("address-status");
    try {
      await navigator.clipboard.writeText(fullAddr);
      label.textContent = "Address copied";
      status.textContent = "Venue address copied to clipboard.";
    } catch {
      label.textContent = cfg.venue.address;
      status.textContent = fullAddr;
    }
    setTimeout(() => { label.textContent = "Copy address"; }, 2600);
  });

  /* ------------------------------------------------------------
   * 11. Personalization (#to-Guest-Name) & Invite Link Builder
   * ------------------------------------------------------------ */
  function personalize() {
    const hash = location.hash;
    if (!hash.startsWith("#to-") || hash.length > 600) return;
    try {
      const recipient = decodeURIComponent(hash.slice(4)).replace(/-+/g, " ").trim();
      if (!recipient || recipient.length > 70 || !/^[\p{L}\p{M}\p{N} .’']+$/u.test(recipient)) return;

      const pill = $("guest-pill");
      pill.textContent = `Dear ${recipient}, you are warmly invited`;
      pill.hidden = false;

      $("hero-note").textContent = `Dear ${recipient}, together with our families, we invite you to celebrate three days of colour, music, and vows in Bengaluru.`;
      $("invite-greeting").textContent = `Dear ${recipient}`;
      card3d?.setGuest(recipient);
    } catch {
      // Ignore malformed hash
    }
  }
  personalize();
  window.addEventListener("hashchange", personalize);

  // Share / Personalize Invite Link Dialog
  const shareDialog = $("share-dialog");
  const shareGuestInput = $("share-guest");
  const shareUrlCode = $("share-url");
  const shareStatus = $("share-status");
  let shareOpener = null;

  function buildShareUrl(rawName) {
    const clean = (rawName || "").trim().replace(/\s+/g, "-").replace(/[^A-Za-z0-9\p{L}\p{M}-]/gu, "");
    const base = location.href.split("#")[0];
    return clean ? `${base}#to-${encodeURIComponent(clean)}` : `${base}#to-Priya-Sharma`;
  }

  function updateSharePreview() {
    shareUrlCode.textContent = buildShareUrl(shareGuestInput.value);
    shareStatus.textContent = "";
  }

  if (typeof shareDialog.showModal === "function") {
    $("open-share-dialog").addEventListener("click", (e) => {
      shareOpener = e.currentTarget;
      updateSharePreview();
      shareDialog.showModal();
      document.body.classList.add("dialog-open");
      shareGuestInput.focus();
    });
    $("close-share").addEventListener("click", () => shareDialog.close());
    shareDialog.addEventListener("click", (e) => {
      if (e.target === shareDialog) shareDialog.close();
    });
    shareDialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");
      shareOpener?.focus({ preventScroll: true });
    });
    shareGuestInput.addEventListener("input", updateSharePreview);
    $("copy-share-url").addEventListener("click", async () => {
      const urlText = shareUrlCode.textContent;
      try {
        await navigator.clipboard.writeText(urlText);
        shareStatus.textContent = "Personalized link copied! Share it with your guest.";
      } catch {
        shareStatus.textContent = "Copy the link shown above.";
      }
    });
  }
})();
