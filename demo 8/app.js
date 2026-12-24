"use strict";

(() => {
  const EVENT_START = new Date("2027-02-14T10:12:00+05:30");

  const CHAPTERS = [
    {
      num: "I",
      tag: "Chapter I / IV · Fri 12 Feb",
      title: "Haldi Zenith",
      desc: "Morning light warms the meridian rings as turmeric, jasmine, and marigold open the celebration."
    },
    {
      num: "II",
      tag: "Chapter II / IV · Sat 13 Feb",
      title: "Sangeet Moonrise",
      desc: "Sapphire twilight gathers over Mallige Lawns for family songs, strings, and dancing beneath silver stars."
    },
    {
      num: "III",
      tag: "Chapter III / IV · Sun 14 Feb · 10:12 AM",
      title: "Muhurtham Transit",
      desc: "The brass rings align along the zenith axis as Ananya & Arjun exchange vows and walk the seven sacred steps."
    },
    {
      num: "IV",
      tag: "Chapter IV / IV · Sun 14 Feb · Midnight",
      title: "Arundhati Darshanam",
      desc: "Rose-gold Arundhati and moonlit Vasistha orbit in equal harmony — a timeless sky blessing for a shared life."
    }
  ];

  const EVENTS = {
    haldi: {
      title: "Haldi & Morning Sun — Ananya & Arjun",
      start: "20270212T043000Z",
      end: "20270212T073000Z",
      location: "Bride's Residence Courtyard, Bengaluru",
      details: "Turmeric blessings, marigold garlands, and filter coffee."
    },
    sangeet: {
      title: "Sangeet & Moonrise — Ananya & Arjun",
      start: "20270213T123000Z",
      end: "20270213T173000Z",
      location: "Mallige Lawns, Palace Road, Bengaluru 560052",
      details: "Live strings, family performances, and moonlit dinner."
    },
    muhurtham: {
      title: "Muhurtham & Arundhati — Ananya & Arjun",
      start: "20270214T044200Z",
      end: "20270214T074200Z",
      location: "Mallige Gardens Convention Hall, Palace Road, Bengaluru 560052",
      details: "Vedic ceremony, Saptapadi vows, and banana-leaf feast."
    },
    reception: {
      title: "Starlight Reception — Ananya & Arjun",
      start: "20270214T133000Z",
      end: "20270214T170000Z",
      location: "Grand Ballroom, Mallige Gardens, Palace Road, Bengaluru 560052",
      details: "Evening toasts, music, photography, and celebratory dinner."
    }
  };

  const PLATES = [
    {
      src: "assets/plate-monsoon-star.svg",
      meta: "Plate I · 2021",
      title: "Monsoon Transit",
      desc: "A shared auto and one brass-ribbed umbrella along Outer Ring Road turned a stalled Bengaluru downpour into a two-hour conversation.",
      alt: "Engraved brass umbrella and monsoon rain under Orion constellation"
    },
    {
      src: "assets/plate-coffee-orbit.svg",
      meta: "Plate II · 2023",
      title: "Basavanagudi Orbit",
      desc: "Quiet Sunday mornings, twin steaming davara-tumblers of filter coffee, and the gentle ritual of planning a life side by side.",
      alt: "Twin brass filter coffee tumblers framed by concentric astrolabe rings"
    },
    {
      src: "assets/plate-nandi-zenith.svg",
      meta: "Plate III · 2026",
      title: "Nandi Hills Zenith",
      desc: "Before the clouds cleared over the ridge, the last morning stars shone above a quiet sunrise proposal and a joyful yes.",
      alt: "Misty Nandi Hills ridges meeting dawn rays beneath a crescent moon and twin star"
    }
  ];

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Safe hash personalization (#to-Priya-Sharma)
  function parseGuestFromHash() {
    const raw = window.location.hash || "";
    const match = raw.match(/^#to-(.+)$/i);
    if (!match) return "";
    try {
      const cleaned = decodeURIComponent(match[1]).replace(/[-_+]+/g, " ").replace(/[^\p{L}\p{N}\s.'&]/gu, "").trim();
      return cleaned.slice(0, 48);
    } catch (_) {
      return "";
    }
  }

  function applyGuestGreeting() {
    const guest = parseGuestFromHash();
    const ribbon = $("#guest-ribbon");
    const heroSub = $("#hero-sub");
    const passGuest = $("#pass-guest");
    if (guest) {
      if (ribbon) {
        ribbon.textContent = `Dear ${guest}, you are warmly invited`;
        ribbon.hidden = false;
      }
      if (heroSub) {
        heroSub.textContent = `Dear ${guest}, like Arundhati and Vasistha — twin stars orbiting in equal balance — join us under the February sky of Bengaluru for three days of light, song, and vows.`;
      }
      if (passGuest) passGuest.textContent = `Warmly inviting ${guest} & family`;
    } else if (ribbon) {
      ribbon.hidden = true;
    }
  }
  applyGuestGreeting();
  window.addEventListener("hashchange", applyGuestGreeting);

  // Mobile Menu Toggle
  const menuBtn = $(".menu-toggle");
  const mainNav = $("#main-nav");
  if (menuBtn && mainNav) {
    document.body.classList.add("menu-ready");
    menuBtn.hidden = false;
    const setMenu = (open) => {
      mainNav.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      const use = menuBtn.querySelector("use");
      if (use) use.setAttribute("href", open ? "#i-close" : "#i-menu");
    };
    menuBtn.addEventListener("click", () => setMenu(!mainNav.classList.contains("is-open")));
    $$("a", mainNav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  }

  // Synthesized Celestial Glass Harmonica / Chime (Web Audio API)
  const audioBtn = $("#audio-btn");
  const audioLabel = $("#audio-label");
  let audioCtx = null;
  let chimeGain = null;
  let chimeTimer = 0;
  let audioOn = false;

  function playChimeNote(freq, dur = 3.2, vol = 0.04) {
    if (!audioCtx || !chimeGain) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sine";
    osc2.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    osc2.connect(g);
    g.connect(chimeGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
  }

  function startChime() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    if (!audioCtx) {
      audioCtx = new Ctx();
      chimeGain = audioCtx.createGain();
      chimeGain.gain.value = 0.42;
      chimeGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    // Pentatonic Lydian celestial notes (sparkling night sky mood)
    const notes = [261.63, 329.63, 392.0, 493.88, 523.25, 587.33, 739.99];
    let step = 0;
    playChimeNote(261.63, 4.0, 0.045);
    chimeTimer = window.setInterval(() => {
      if (!audioOn || document.hidden) return;
      const n = notes[(step * 3 + Math.floor(Math.random() * 2)) % notes.length];
      playChimeNote(n, 3.6, 0.032);
      step++;
    }, 1850);
    return true;
  }

  function stopChime() {
    window.clearInterval(chimeTimer);
    chimeTimer = 0;
  }

  if (audioBtn) {
    audioBtn.addEventListener("click", () => {
      audioOn = !audioOn;
      if (audioOn) {
        if (!startChime()) audioOn = false;
      } else {
        stopChime();
      }
      audioBtn.setAttribute("aria-pressed", String(audioOn));
      if (audioLabel) audioLabel.textContent = audioOn ? "Chime On" : "Chime";
    });
  }

  // Mount 3D Armillary Observatory
  const stage = $("#sky-stage");
  const orreryCanvas = $("#orrery-canvas");
  let orrery = null;
  if (typeof window.mountOrrery3D === "function" && stage && orreryCanvas) {
    try {
      orrery = window.mountOrrery3D(orreryCanvas, stage, {
        ready: () => stage.classList.add("is-live"),
        unavailable: () => stage.classList.remove("is-live")
      });
    } catch (_) {
      stage.classList.remove("is-live");
    }
  }

  // Chapter Console Controls
  const pillsWrap = $("#chapter-pills");
  const chTag = $("#chapter-tag");
  const chTitle = $("#chapter-title");
  const chDesc = $("#chapter-desc");
  const chStatus = $("#chapter-status");
  const chPrev = $("#ch-prev");
  const chNext = $("#ch-next");
  const chAuto = $("#ch-auto");
  const autoLabel = $("#auto-label");
  const meteorBtn = $("#meteor-btn");

  let activeCh = 0;
  let autoTimer = 0;

  if (pillsWrap) {
    CHAPTERS.forEach((ch, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chapter-pill";
      btn.textContent = ch.num;
      btn.setAttribute("aria-label", `Chapter ${ch.num}: ${ch.title}`);
      btn.setAttribute("aria-pressed", String(idx === 0));
      btn.addEventListener("click", () => goChapter(idx));
      pillsWrap.appendChild(btn);
    });
  }

  function goChapter(idx) {
    activeCh = ((idx % CHAPTERS.length) + CHAPTERS.length) % CHAPTERS.length;
    const ch = CHAPTERS[activeCh];
    if (chTag) chTag.textContent = ch.tag;
    if (chTitle) chTitle.textContent = ch.title;
    if (chDesc) chDesc.textContent = ch.desc;
    if (chStatus) chStatus.textContent = `${ch.tag}: ${ch.title}`;
    $$(".chapter-pill", pillsWrap || document).forEach((b, i) => {
      b.setAttribute("aria-pressed", String(i === activeCh));
    });
    orrery?.setChapter(activeCh);
    if (audioOn) playChimeNote([261.63, 329.63, 493.88, 587.33][activeCh], 2.8, 0.04);
  }

  chPrev?.addEventListener("click", () => goChapter(activeCh - 1));
  chNext?.addEventListener("click", () => goChapter(activeCh + 1));
  meteorBtn?.addEventListener("click", () => {
    orrery?.launchMeteors(6);
    if (audioOn) {
      playChimeNote(739.99, 1.8, 0.032);
      setTimeout(() => playChimeNote(987.77, 2.2, 0.025), 140);
    }
  });

  function stopAuto() {
    window.clearInterval(autoTimer);
    autoTimer = 0;
    if (chAuto) {
      chAuto.setAttribute("aria-pressed", "false");
      const use = chAuto.querySelector("use");
      if (use) use.setAttribute("href", "#i-play");
    }
    if (autoLabel) autoLabel.textContent = "Auto-align";
  }

  chAuto?.addEventListener("click", () => {
    if (autoTimer) {
      stopAuto();
    } else {
      chAuto.setAttribute("aria-pressed", "true");
      const use = chAuto.querySelector("use");
      if (use) use.setAttribute("href", "#i-pause");
      if (autoLabel) autoLabel.textContent = "Pause";
      goChapter(activeCh + 1);
      autoTimer = window.setInterval(() => goChapter(activeCh + 1), 4600);
    }
  });

  // Countdown Timer
  const countGrid = $("#count-grid");
  const countFallback = $("#count-fallback");
  const dEl = $("#days");
  const hEl = $("#hours");
  const mEl = $("#minutes");
  const sEl = $("#seconds");
  const countHeading = $("#count-heading");

  function tickCountdown() {
    const diff = EVENT_START.getTime() - Date.now();
    if (!Number.isFinite(diff)) return;
    if (diff <= 0) {
      if (countGrid) countGrid.hidden = true;
      if (countFallback) {
        countFallback.hidden = false;
        countFallback.textContent = "Celebrations are underway beneath the Bengaluru sky.";
      }
      if (countHeading) countHeading.textContent = "The stars have aligned.";
      return;
    }
    if (countGrid) countGrid.hidden = false;
    if (countFallback) countFallback.hidden = true;
    const total = Math.floor(diff / 1000);
    const days = Math.floor(total / 86400);
    const hrs = Math.floor((total % 86400) / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    if (dEl) dEl.textContent = String(days).padStart(2, "0");
    if (hEl) hEl.textContent = String(hrs).padStart(2, "0");
    if (mEl) mEl.textContent = String(mins).padStart(2, "0");
    if (sEl) sEl.textContent = String(secs).padStart(2, "0");
  }
  tickCountdown();
  window.setInterval(tickCountdown, 1000);

  // Mount Interactive Bengaluru Planisphere
  const planiCanvas = $("#planisphere-canvas");
  const timeReadout = $("#sky-time-readout");
  const hourSlider = $("#sky-hour-slider");
  const skyPlayBtn = $("#sky-play-btn");
  const skyPlayLabel = $("#sky-play-label");
  const linesBtn = $("#toggle-lines-btn");
  const labelsBtn = $("#toggle-labels-btn");
  const selNak = $("#sel-nakshatra");
  const selName = $("#sel-name");
  const selLore = $("#sel-lore");
  const selAlt = $("#sel-alt");
  const selAz = $("#sel-az");
  const selMag = $("#sel-mag");
  const wishCount = $("#wish-count");
  const wishInput = $("#wish-input");
  const wishPlaceBtn = $("#wish-place-btn");
  const wishClearBtn = $("#wish-clear-btn");
  const wishStatus = $("#wish-status");

  let plani = null;
  let skyPlaying = false;
  let linesOn = true;
  let labelsOn = true;

  function updateWishLabel(n) {
    if (wishCount) wishCount.textContent = `${n} placed`;
  }

  if (typeof window.mountPlanisphere === "function" && planiCanvas) {
    plani = window.mountPlanisphere(planiCanvas, {
      onTime: (hrs, text) => {
        if (timeReadout) timeReadout.textContent = text;
        if (hourSlider && Math.abs(Number(hourSlider.value) - hrs) > 0.08) {
          hourSlider.value = String(hrs.toFixed(1));
        }
      },
      onSelect: (c) => {
        if (selNak) selNak.textContent = c.nakshatra;
        if (selName) selName.textContent = c.name;
        if (selLore) selLore.textContent = c.lore;
        if (selAlt) selAlt.textContent = `${c.alt}°`;
        if (selAz) selAz.textContent = `${c.az} (${c.azDeg}°)`;
        if (selMag) selMag.textContent = c.mag;
        $$(".const-jump button").forEach((b) => {
          b.setAttribute("aria-pressed", String(b.dataset.const === c.id));
        });
      },
      onWishCount: updateWishLabel,
      onWishPlaced: (n) => {
        updateWishLabel(n);
        if (wishStatus) wishStatus.textContent = "Blessing star placed on your sky chart.";
        if (audioOn) playChimeNote(659.25, 2.2, 0.036);
      }
    });
  }

  hourSlider?.addEventListener("input", () => {
    plani?.setHour(Number(hourSlider.value));
    $$(".epoch-row button").forEach((b) => b.classList.remove("is-active"));
  });

  skyPlayBtn?.addEventListener("click", () => {
    skyPlaying = !skyPlaying;
    plani?.setPlaying(skyPlaying);
    skyPlayBtn.setAttribute("aria-pressed", String(skyPlaying));
    const use = skyPlayBtn.querySelector("use");
    if (use) use.setAttribute("href", skyPlaying ? "#i-pause" : "#i-play");
    if (skyPlayLabel) skyPlayLabel.textContent = skyPlaying ? "Pause sky" : "Play sky";
  });

  linesBtn?.addEventListener("click", () => {
    linesOn = !linesOn;
    linesBtn.setAttribute("aria-pressed", String(linesOn));
    plani?.setShowLines(linesOn);
  });

  labelsBtn?.addEventListener("click", () => {
    labelsOn = !labelsOn;
    labelsBtn.setAttribute("aria-pressed", String(labelsOn));
    plani?.setShowLabels(labelsOn);
  });

  $$(".epoch-row button").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".epoch-row button").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const hrs = Number(btn.dataset.hour || 5.5);
      if (hourSlider) hourSlider.value = String(hrs);
      plani?.setHour(hrs);
    });
  });

  $$(".const-jump button").forEach((btn) => {
    btn.addEventListener("click", () => {
      plani?.selectConstellation(btn.dataset.const);
    });
  });

  wishPlaceBtn?.addEventListener("click", () => {
    const word = (wishInput?.value || "").trim().slice(0, 16) || "Joy";
    plani?.releaseCenterWish(word);
    if (wishInput) wishInput.value = "";
  });

  wishInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      wishPlaceBtn?.click();
    }
  });

  wishClearBtn?.addEventListener("click", () => {
    plani?.clearWishes();
    if (wishStatus) wishStatus.textContent = "Cleared local blessing stars.";
  });

  // Day Filter Tabs
  $$(".day-filter button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const day = btn.dataset.day;
      $$(".day-filter button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      $$(".event-card").forEach((card) => {
        card.hidden = day !== "all" && card.dataset.day !== day;
      });
    });
  });

  // Google Calendar links & .ics file generator
  function gcalUrl(ev) {
    const u = new URL("https://calendar.google.com/calendar/render");
    u.searchParams.set("action", "TEMPLATE");
    u.searchParams.set("text", ev.title);
    u.searchParams.set("dates", `${ev.start}/${ev.end}`);
    u.searchParams.set("location", ev.location);
    u.searchParams.set("details", ev.details);
    return u.toString();
  }

  function makeIcs(list) {
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Arundhati//Ananya and Arjun//EN", "CALSCALE:GREGORIAN"];
    list.forEach((ev, i) => {
      lines.push(
        "BEGIN:VEVENT",
        `UID:ananya-arjun-${i}-${ev.start}@arundhati`,
        `DTSTAMP:20261221T120000Z`,
        `DTSTART:${ev.start}`,
        `DTEND:${ev.end}`,
        `SUMMARY:${ev.title}`,
        `LOCATION:${ev.location}`,
        `DESCRIPTION:${ev.details}`,
        "END:VEVENT"
      );
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }

  function downloadFile(content, filename, type = "text/calendar;charset=utf-8") {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  $$("[data-gcal]").forEach((a) => {
    const ev = EVENTS[a.dataset.gcal];
    if (ev) a.href = gcalUrl(ev);
  });
  $$("[data-ics]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ev = EVENTS[btn.dataset.ics];
      if (ev) downloadFile(makeIcs([ev]), `ananya-arjun-${btn.dataset.ics}.ics`);
    });
  });
  $("#save-all-ics")?.addEventListener("click", () => {
    downloadFile(makeIcs(Object.values(EVENTS)), "ananya-arjun-weekend.ics");
  });
  $("#pass-ics-btn")?.addEventListener("click", () => {
    downloadFile(makeIcs([EVENTS.muhurtham]), "ananya-arjun-muhurtham.ics");
  });

  // Venue Tabs & Copy Address
  $$(".venue-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.dataset.view;
      $$(".venue-tabs button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      const compass = $("#view-compass");
      const elevation = $("#view-elevation");
      if (compass) compass.hidden = view !== "compass";
      if (elevation) elevation.hidden = view !== "elevation";
    });
  });

  const copyAddrBtn = $("#copy-address");
  const copyLabel = $("#copy-label");
  copyAddrBtn?.addEventListener("click", async () => {
    const text = "Mallige Gardens Convention Hall, Palace Road, Vasanth Nagar, Bengaluru, Karnataka 560052";
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (__) {}
      ta.remove();
    }
    if (copyLabel) {
      copyLabel.textContent = "Copied";
      setTimeout(() => { copyLabel.textContent = "Copy address"; }, 2200);
    }
  });

  // Dialog Helpers
  function wireDialog(dlg) {
    if (!dlg) return;
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => {
      if (!$$("dialog[open]").length) document.body.classList.remove("dialog-open");
    });
    $$("[data-close]", dlg).forEach((b) => b.addEventListener("click", () => dlg.close()));
  }
  function openDlg(dlg) {
    if (!dlg || typeof dlg.showModal !== "function") return;
    dlg.showModal();
    document.body.classList.add("dialog-open");
  }

  // Lightbox Gallery
  const lightbox = $("#lightbox");
  const lbImg = $("#lb-img");
  const lbMeta = $("#lb-meta");
  const lbTitle = $("#lb-title");
  const lbDesc = $("#lb-desc");
  let lbIndex = 0;
  wireDialog(lightbox);

  function showPlate(idx) {
    lbIndex = ((idx % PLATES.length) + PLATES.length) % PLATES.length;
    const p = PLATES[lbIndex];
    if (lbImg) { lbImg.src = p.src; lbImg.alt = p.alt; }
    if (lbMeta) lbMeta.textContent = p.meta;
    if (lbTitle) lbTitle.textContent = p.title;
    if (lbDesc) lbDesc.textContent = p.desc;
  }

  $$(".plate-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      showPlate(Number(btn.dataset.plate) || 0);
      openDlg(lightbox);
    });
  });
  $("#lb-prev")?.addEventListener("click", () => showPlate(lbIndex - 1));
  $("#lb-next")?.addEventListener("click", () => showPlate(lbIndex + 1));
  lightbox?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") showPlate(lbIndex - 1);
    if (e.key === "ArrowRight") showPlate(lbIndex + 1);
  });

  // Keepsake Pass Dialog
  const passDlg = $("#pass-dialog");
  wireDialog(passDlg);
  $("#open-pass")?.addEventListener("click", () => openDlg(passDlg));

  // Share / Personalize Link Dialog
  const shareDlg = $("#share-dialog");
  const guestInput = $("#guest-input");
  const shareUrl = $("#share-url");
  const shareStatus = $("#share-status");
  wireDialog(shareDlg);

  function buildShareHash() {
    const clean = (guestInput?.value || "Priya Sharma").trim().replace(/\s+/g, "-").replace(/[^\p{L}\p{N}-]/gu, "");
    const hash = clean ? `#to-${clean}` : "#to-Guest";
    if (shareUrl) shareUrl.textContent = hash;
    return `${window.location.href.split("#")[0]}${hash}`;
  }
  guestInput?.addEventListener("input", () => {
    buildShareHash();
    if (shareStatus) shareStatus.textContent = "";
  });
  $("#open-share")?.addEventListener("click", () => {
    if (guestInput && !guestInput.value) guestInput.value = parseGuestFromHash() || "Priya Sharma";
    buildShareHash();
    if (shareStatus) shareStatus.textContent = "";
    openDlg(shareDlg);
  });
  $("#copy-share-btn")?.addEventListener("click", async () => {
    const url = buildShareHash();
    try {
      await navigator.clipboard.writeText(url);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (__) {}
      ta.remove();
    }
    if (shareStatus) shareStatus.textContent = "Personalized invite link copied.";
  });
})();
