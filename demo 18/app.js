"use strict";

(() => {
  const EVENT_START = new Date("2027-02-14T10:12:00+05:30");

  const EVENTS = {
    mehndi: { title: "Mehndi — Ananya & Arjun", start: "20270212T053000Z", end: "20270212T083000Z", location: "The Courtyard, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Shades of green · Henna, music and lunch." },
    pithi: { title: "Pithi & Haldi — Ananya & Arjun", start: "20270212T103000Z", end: "20270212T130000Z", location: "The Poolside Lawns, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Yellow and white · Turmeric blessings." },
    garba: { title: "Garba Night — Ananya & Arjun", start: "20270213T140000Z", end: "20270213T173000Z", location: "The Lake Terrace, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Festive colours · Bring your dandiya." },
    wedding: { title: "Wedding — Ananya & Arjun", start: "20270214T044200Z", end: "20270214T084200Z", location: "The Palace Courtyard, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Hast Melap at the auspicious hour." },
    reception: { title: "Reception — Ananya & Arjun", start: "20270214T143000Z", end: "20270214T180000Z", location: "The Grand Durbar Hall, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Black tie, Indian · Dinner and toast." }
  };

  const MOMENTS = [
    { src: "assets/moment-palace.jpg", title: "By the Lake", alt: "Heritage sandstone palace glowing beside reflecting water at dusk" },
    { src: "assets/moment-sangeet.jpg", title: "Lantern Evenings", alt: "Festive lantern-lit palace terrace prepared for Sangeet evening" },
    { src: "assets/moment-haldi.jpg", title: "Marigold Morning", alt: "Brass urli bowl filled with golden marigolds and turmeric" },
    { src: "assets/moment-hills.jpg", title: "Dawn Promise", alt: "Soft pastel sunrise above misty hills" }
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Hash personalization (#to-Priya-Sharma) preserved on smooth scroll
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

  $$(".scroll-cue, .skip-link").forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // Gentle shehnai/tanpura chime Web Audio loop
  let actx = null;
  let audioOn = false;
  let timer = 0;
  function playNote(freq = 293.66, dur = 3.4) {
    if (!actx) return;
    const now = actx.currentTime;
    [1, 1.5, 2].forEach((m, i) => {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = i === 0 ? "triangle" : "sine";
      o.frequency.setValueAtTime(freq * m, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.032 / (i + 1), now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur - i * 0.4);
      o.connect(g);
      g.connect(actx.destination);
      o.start(now);
      o.stop(now + dur + 0.06);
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
        const notes = [293.66, 369.99, 440, 587.33];
        let i = 0;
        playNote(293.66, 3.6);
        timer = window.setInterval(() => {
          if (audioOn && !document.hidden) playNote(notes[i++ % notes.length], 3.2);
        }, 2600);
      }
    } else {
      window.clearInterval(timer);
      timer = 0;
    }
    audioBtn?.setAttribute("aria-pressed", String(on));
    audioBtn?.setAttribute("aria-label", on ? "Pause music" : "Play music");
  }
  audioBtn?.addEventListener("click", () => setAudio(!audioOn));

  // Starlit Night -> Twilight -> Sunlit Daylight Diya Reveal
  const lightBtn = $("#light-diyas");
  const scrollCue = $("#scroll-cue");
  lightBtn?.addEventListener("click", () => {
    document.body.classList.add("is-lit");
    document.body.classList.remove("gate-locked");
    lightBtn.hidden = true;
    if (scrollCue) scrollCue.hidden = false;
    showerPetals(32);
    setTimeout(() => scrollCue?.focus({ preventScroll: true }), 420);
  });
  $("#replay-night")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.body.classList.remove("is-lit");
    document.body.classList.add("gate-locked");
    if (scrollCue) scrollCue.hidden = true;
    if (lightBtn) lightBtn.hidden = false;
    setTimeout(() => lightBtn?.focus({ preventScroll: true }), 420);
  });

  // Spin-to-Reveal Floral Marble Medallion
  const spinBtn = $("#spin-btn");
  const spinRev = $("#spin-revealed");
  const spinLabel = $("#spin-label");
  const revFallback = $("#reveal-fallback");
  let spun = false;
  function revealDate() {
    if (spun) return;
    spun = true;
    spinBtn?.classList.add("is-spinning");
    if (audioOn) playNote(587.33, 3.4);
    showerPetals(42);
    setTimeout(() => {
      if (spinBtn) spinBtn.hidden = true;
      if (spinLabel) spinLabel.hidden = true;
      if (revFallback) revFallback.hidden = true;
      if (spinRev) {
        const dayEl = spinRev.querySelector(".rev-day");
        if (dayEl) dayEl.textContent = "SUNDAY";
        spinRev.hidden = false;
      }
    }, 640);
  }
  spinBtn?.addEventListener("click", revealDate);
  revFallback?.addEventListener("click", revealDate);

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

  // Golden marigold, crimson & ivory petal burst
  function showerPetals(count = 36) {
    const layer = $("#confetti-layer");
    if (!layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#ffd15c", "#ff8a1f", "#e99aa8", "#fffbe0", "#a8812f", "#c9733a"];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "petal-drop";
      const size = 9 + Math.random() * 11;
      el.style.width = `${size}px`;
      el.style.height = `${size * 0.65}px`;
      el.style.left = `${Math.random() * 100}%`;
      el.style.background = cols[i % cols.length];
      el.style.animationDuration = `${2.6 + Math.random() * 2.4}s`;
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
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kankotri//Ananya and Arjun//EN", "CALSCALE:GREGORIAN"];
    Object.values(EVENTS).forEach((ev, i) => lines.push(
      "BEGIN:VEVENT",
      `UID:kankotri-${i}-${ev.start}@aa`,
      "DTSTAMP:20261225T094500Z",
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
    a.download = "ananya-arjun-kankotri.ics";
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
    $("#lb-caption").textContent = `${lbIdx + 1} / ${MOMENTS.length} · ${m.title}`;
  }
  cards.forEach((c) => c.addEventListener("click", () => {
    showMoment(Number(c.dataset.idx) || 0);
    lb?.showModal?.();
    document.body.classList.add("dialog-open");
  }));
  $("#lb-prev")?.addEventListener("click", () => showMoment(lbIdx - 1));
  $("#lb-next")?.addEventListener("click", () => showMoment(lbIdx + 1));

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
