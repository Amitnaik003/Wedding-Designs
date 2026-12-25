"use strict";

(() => {
  const EVENT_START = new Date("2027-02-14T10:12:00+05:30");

  const EVENTS = {
    welcome: { title: "Welcome & Mehndi — Ananya & Arjun", start: "20270212T113000Z", end: "20270212T153000Z", location: "The Olive Courtyard, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Dress: Ivory & Sage · Afternoon welcome, henna, and acoustic music." },
    ceremony: { title: "Wedding Ceremony — Ananya & Arjun", start: "20270214T044200Z", end: "20270214T074200Z", location: "The Stone Pavilion, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Dress: Soft Pastels or Traditional Silk · Morning vows and blessings." },
    reception: { title: "Candlelit Reception — Ananya & Arjun", start: "20270214T140000Z", end: "20270214T173000Z", location: "The Garden Terrace, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Dress: Evening Formal · Dinner beneath olive trees." }
  };

  const MOMENTS = [
    { src: "assets/moment-1.jpg", title: "Golden Lakeside", alt: "Couple walking softly by the lake at golden sunset" },
    { src: "assets/moment-2.jpg", title: "Quiet Courtyard", alt: "Couple standing beside a sunlit heritage archway" },
    { src: "assets/moment-3.jpg", title: "Morning Light", alt: "Couple sharing a gentle moment along a columned corridor" },
    { src: "assets/moment-4.jpg", title: "Evening Terrace", alt: "Couple looking across a sunlit stone terrace at dusk" }
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Keep reload centered cleanly at the sealed gate
  if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  if (document.body.classList.contains("gate-locked")) window.scrollTo(0, 0);

  // Hash personalization (#to-Priya-Sharma) preserved across smooth scrolling
  function parseGuest() {
    const m = (window.location.hash || "").match(/^#to-(.+)$/i);
    if (!m) return "";
    try {
      return decodeURIComponent(m[1]).replace(/[-_+]+/g, " ").replace(/[^\p{L}\p{N}\s.'&]/gu, "").trim().slice(0, 48);
    } catch (_) {
      return "";
    }
  }
  function applyGuest() {
    const g = parseGuest();
    const rib = $("#guest-ribbon");
    if (g && rib) {
      rib.textContent = `Dear ${g}, you are warmly invited`;
      rib.hidden = false;
    } else if (rib && !window.location.hash) {
      rib.hidden = true;
    }
  }
  applyGuest();
  window.addEventListener("hashchange", applyGuest);

  $$("#scroll-cue, .skip-link").forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // Soft warm harp/piano chord Web Audio ambience
  let actx = null;
  let audioOn = false;
  let timer = 0;
  function playChord(freqs = [261.63, 329.63, 392.0], dur = 3.8) {
    if (!actx) return;
    const now = actx.currentTime;
    freqs.forEach((f, idx) => {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = idx === 0 ? "triangle" : "sine";
      o.frequency.setValueAtTime(f, now + idx * 0.14);
      g.gain.setValueAtTime(0.0001, now + idx * 0.14);
      g.gain.exponentialRampToValueAtTime(0.024 / (idx + 1), now + idx * 0.14 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.connect(g);
      g.connect(actx.destination);
      o.start(now + idx * 0.14);
      o.stop(now + dur + 0.08);
    });
  }
  const audioBtn = $("#audio-btn");
  function setAudio(on) {
    audioOn = on;
    if (on) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        if (!actx) actx = new Ctx();
        if (actx.state === "suspended") actx.resume();
        const prog = [
          [261.63, 329.63, 392.0],
          [220.0, 261.63, 329.63],
          [174.61, 220.0, 261.63],
          [196.0, 246.94, 293.66]
        ];
        let step = 0;
        playChord(prog[0]);
        timer = window.setInterval(() => {
          if (audioOn && !document.hidden) playChord(prog[++step % prog.length], 3.8);
        }, 3200);
      }
    } else {
      window.clearInterval(timer);
      timer = 0;
    }
    audioBtn?.setAttribute("aria-pressed", String(on));
    audioBtn?.setAttribute("aria-label", on ? "Pause music" : "Play music");
  }
  audioBtn?.addEventListener("click", () => setAudio(!audioOn));

  // Gate Wax Seal Reveal
  const gate = $("#gate-overlay");
  const openSeal = $("#open-seal");
  function unlockGate() {
    if (!gate || gate.classList.contains("is-open")) return;
    gate.classList.add("is-open");
    document.body.classList.remove("gate-locked");
    showerPetals(30);
    setTimeout(() => $("#scroll-cue")?.focus({ preventScroll: true }), 680);
  }
  openSeal?.addEventListener("click", unlockGate);

  $("#replay-seal")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      gate?.classList.remove("is-open");
      document.body.classList.add("gate-locked");
      openSeal?.focus({ preventScroll: true });
    }, 320);
  });

  // Scroll-Driven 3D Chapel Doors Portal
  const doorPortal = $("#doorway");
  const doorScene = $("#door-scene");
  function updateDoors() {
    if (!doorPortal || !doorScene) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      doorScene.style.setProperty("--door-open", "1");
      return;
    }
    const rect = doorPortal.getBoundingClientRect();
    const travel = Math.max(1, doorPortal.offsetHeight - window.innerHeight * 0.85);
    const p = Math.min(1, Math.max(0, (-rect.top + window.innerHeight * 0.15) / travel));
    doorScene.style.setProperty("--door-open", p.toFixed(3));
  }
  window.addEventListener("scroll", updateDoors, { passive: true });
  window.addEventListener("resize", updateDoors, { passive: true });
  updateDoors();

  // Pull-the-Cord Date Reveal (click or drag down)
  const cordDoors = $("#cord-doors");
  const pullBtn = $("#pull-cord");
  const revealHint = $("#reveal-hint");
  const revealFallback = $("#reveal-fallback");
  let dateOpened = false;
  function revealDate() {
    if (dateOpened) return;
    dateOpened = true;
    cordDoors?.classList.add("is-open");
    if (revealHint) revealHint.hidden = true;
    if (revealFallback) revealFallback.hidden = true;
    if (audioOn) playChord([329.63, 392.0, 523.25], 3.2);
    showerPetals(38);
  }
  pullBtn?.addEventListener("click", revealDate);
  revealFallback?.addEventListener("click", revealDate);
  let dragY = null;
  pullBtn?.addEventListener("pointerdown", (e) => { dragY = e.clientY; });
  window.addEventListener("pointermove", (e) => {
    if (dragY === null || dateOpened) return;
    if (e.clientY - dragY > 28) {
      dragY = null;
      revealDate();
    }
  });
  window.addEventListener("pointerup", () => { dragY = null; });

  // Scroll-triggered reveals + instant-jump safeguard
  const reveals = $$(".reveal");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08 });
  reveals.forEach((el) => io.observe(el));
  function catchSkippedReveals() {
    const limit = window.innerHeight * 1.1;
    reveals.forEach((el) => {
      if (!el.classList.contains("is-in") && el.getBoundingClientRect().top < limit) {
        el.classList.add("is-in");
        io.unobserve(el);
      }
    });
  }
  window.addEventListener("scroll", catchSkippedReveals, { passive: true });
  catchSkippedReveals();

  // Soft blush, ivory & antique-gold petal burst
  function showerPetals(count = 32) {
    const layer = $("#petal-layer");
    if (!layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#f4c9ba", "#fbf5ea", "#e5b8a4", "#d6ad5a", "#c9d4be"];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "petal-drop";
      const size = 9 + Math.random() * 10;
      el.style.width = `${size}px`;
      el.style.height = `${size * 0.68}px`;
      el.style.left = `${Math.random() * 100}%`;
      el.style.background = cols[i % cols.length];
      el.style.animationDuration = `${2.8 + Math.random() * 2.2}s`;
      el.style.animationDelay = `${Math.random() * 0.55}s`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 5800);
    }
  }

  // Live Countdown
  function tick() {
    const diff = EVENT_START.getTime() - Date.now();
    if (diff <= 0) {
      ["c-days", "c-hours", "c-mins", "c-secs"].forEach((id) => { $("#" + id).textContent = "00"; });
      return;
    }
    const t = Math.floor(diff / 1000);
    $("#c-days").textContent = String(Math.floor(t / 86400)).padStart(2, "0");
    $("#c-hours").textContent = String(Math.floor((t % 86400) / 3600)).padStart(2, "0");
    $("#c-mins").textContent = String(Math.floor((t % 3600) / 60)).padStart(2, "0");
    $("#c-secs").textContent = String(t % 60).padStart(2, "0");
  }
  tick();
  window.setInterval(tick, 1000);

  // Google Calendar & .ics bundle export
  function gcalUrl(ev) {
    const u = new URL("https://calendar.google.com/calendar/render");
    u.searchParams.set("action", "TEMPLATE");
    u.searchParams.set("text", ev.title);
    u.searchParams.set("dates", `${ev.start}/${ev.end}`);
    u.searchParams.set("location", ev.location);
    u.searchParams.set("details", ev.details);
    return u.toString();
  }
  $$("[data-gcal]").forEach((a) => {
    if (EVENTS[a.dataset.gcal]) a.href = gcalUrl(EVENTS[a.dataset.gcal]);
  });

  $("#save-all-ics")?.addEventListener("click", () => {
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Capela//Ananya and Arjun//EN", "CALSCALE:GREGORIAN"];
    Object.values(EVENTS).forEach((ev, i) => lines.push(
      "BEGIN:VEVENT",
      `UID:capela-${i}-${ev.start}@aa`,
      "DTSTAMP:20261225T103000Z",
      `DTSTART:${ev.start}`,
      `DTEND:${ev.end}`,
      `SUMMARY:${ev.title}`,
      `LOCATION:${ev.location}`,
      `DESCRIPTION:${ev.details}`,
      "END:VEVENT"
    ));
    lines.push("END:VCALENDAR");
    const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "ananya-arjun-capela.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // Polaroid carousel dots & Lightbox
  const track = $("#polaroid-track");
  const dots = $$("#carousel-dots button");
  const cards = $$(".polaroid", track || document);
  function setDot(i) { dots.forEach((d, idx) => d.setAttribute("aria-pressed", String(idx === i))); }
  dots.forEach((d) => d.addEventListener("click", () => {
    const idx = Number(d.dataset.slide) || 0;
    cards[idx]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    setDot(idx);
  }));
  track?.addEventListener("scroll", () => {
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    cards.forEach((c, i) => {
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - center);
      if (d < dist) { dist = d; best = i; }
    });
    setDot(best);
  }, { passive: true });

  function wireDlg(d) {
    if (!d) return;
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    d.addEventListener("close", () => {
      if (!$$("dialog[open]").length) document.body.classList.remove("dialog-open");
    });
    $$("[data-close]", d).forEach((b) => b.addEventListener("click", () => d.close()));
  }

  const lb = $("#lightbox");
  wireDlg(lb);
  let lbIdx = 0;
  function showMoment(i) {
    lbIdx = ((i % MOMENTS.length) + MOMENTS.length) % MOMENTS.length;
    const m = MOMENTS[lbIdx];
    $("#lb-img").src = m.src;
    $("#lb-img").alt = m.alt;
    $("#lb-caption").textContent = `${lbIdx + 1} / ${MOMENTS.length} · ${m.title} · tap outside to close`;
  }
  cards.forEach((c) => c.addEventListener("click", () => {
    showMoment(Number(c.dataset.idx) || 0);
    lb?.showModal?.();
    document.body.classList.add("dialog-open");
  }));
  $("#lb-prev")?.addEventListener("click", () => showMoment(lbIdx - 1));
  $("#lb-next")?.addEventListener("click", () => showMoment(lbIdx + 1));
  window.addEventListener("keydown", (e) => {
    if (!lb?.open) return;
    if (e.key === "ArrowLeft") showMoment(lbIdx - 1);
    if (e.key === "ArrowRight") showMoment(lbIdx + 1);
  });

  // Share dialog
  const sd = $("#share-dialog");
  wireDlg(sd);
  function updShare() {
    const clean = ($("#guest-input").value || "Priya Sharma").trim().replace(/\s+/g, "-").replace(/[^\p{L}\p{N}-]/gu, "");
    const hash = clean ? `#to-${clean}` : "#to-Guest";
    $("#share-url").textContent = hash;
    return `${window.location.href.split("#")[0]}${hash}`;
  }
  $("#guest-input")?.addEventListener("input", () => {
    updShare();
    $("#share-status").textContent = "";
  });
  $("#open-share")?.addEventListener("click", () => {
    if (!$("#guest-input").value) $("#guest-input").value = parseGuest() || "Priya Sharma";
    updShare();
    sd?.showModal?.();
    document.body.classList.add("dialog-open");
  });
  $("#copy-share-btn")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(updShare()); } catch (_) {}
    $("#share-status").textContent = "Personalized invite link copied.";
  });
})();