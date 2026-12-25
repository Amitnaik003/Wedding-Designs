"use strict";

(() => {
  const EVENT_START = new Date("2027-02-14T10:12:00+05:30");

  const EVENTS = {
    mehendi: { title: "Mehendi — Ananya & Arjun", start: "20270212T103000Z", end: "20270212T133000Z", location: "Jasmine Terrace, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Greens & pinks · Mehendi celebration." },
    haldi: { title: "Haldi — Ananya & Arjun", start: "20270213T043000Z", end: "20270213T073000Z", location: "Rao Residence Courtyard, Basavanagudi, Bengaluru 560004", details: "Shades of yellow · Morning turmeric blessings." },
    sangeet: { title: "Sangeet — Ananya & Arjun", start: "20270213T133000Z", end: "20270213T173000Z", location: "Mallige Lawns, Palace Road, Bengaluru 560052", details: "Music, dances, and dinner to follow." },
    wedding: { title: "Wedding — Ananya & Arjun", start: "20270214T044200Z", end: "20270214T084200Z", location: "Main Mantap, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Traditional silk · Sacred temple ceremony." }
  };

  const MOMENTS = [
    { src: "assets/moment-rain.jpg", title: "Monsoon Evening · 2021", alt: "Shared umbrella in monsoon rain on Outer Ring Road" },
    { src: "assets/moment-coffee.jpg", title: "Basavanagudi · 2023", alt: "Morning filter coffee in Basavanagudi" },
    { src: "assets/moment-hills.jpg", title: "Nandi Hills · 2026", alt: "Sunrise above Nandi Hills" },
    { src: "assets/haldi-urli.jpg", title: "The Courtyard · 2027", alt: "Brass urli bowl filled with marigolds and turmeric" }
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Hash personalization (#to-Priya-Sharma)
  function parseGuest() {
    const m = (window.location.hash || "").match(/^#to-(.+)$/i);
    if (!m) return "";
    try { return decodeURIComponent(m[1]).replace(/[-_+]+/g, " ").replace(/[^\p{L}\p{N}\s.'&]/gu, "").trim().slice(0, 48); } catch (_) { return ""; }
  }
  function applyGuest() {
    const g = parseGuest();
    const rib = $("#guest-ribbon");
    if (g && rib) { rib.textContent = `Dear ${g}, you are warmly invited`; rib.hidden = false; }
    else if (rib) rib.hidden = true;
  }
  applyGuest();
  window.addEventListener("hashchange", applyGuest);

  // Soft Temple Bell / Drone Web Audio
  let actx = null;
  let audioOn = false;
  let timer = 0;
  function playBell(freq = 528, dur = 3.2) {
    if (!actx) return;
    const now = actx.currentTime;
    [1, 2].forEach((m, i) => {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq * m, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.045 / (i + 1), now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur - i * 0.6);
      o.connect(g); g.connect(actx.destination);
      o.start(now); o.stop(now + dur + 0.05);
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
        const notes = [392, 440, 523.25, 587.33];
        let i = 0;
        playBell(523.25, 3.0);
        timer = window.setInterval(() => { if (audioOn && !document.hidden) playBell(notes[i++ % notes.length], 2.8); }, 2400);
      }
    } else {
      window.clearInterval(timer); timer = 0;
    }
    audioBtn?.setAttribute("aria-pressed", String(on));
    audioBtn?.setAttribute("aria-label", on ? "Pause music" : "Play music");
  }
  audioBtn?.addEventListener("click", () => setAudio(!audioOn));

  // Temple Doors Curtain Reveal
  const overlay = $("#door-overlay");
  const openDoors = () => {
    if (overlay) {
      overlay.classList.add("is-open");
      overlay.setAttribute("inert", "");
    }
    document.body.classList.remove("doors-closed");
    showerPetals(24);
    setTimeout(() => $(".walk-cue")?.focus({ preventScroll: true }), 420);
  };
  $("#open-doors")?.addEventListener("click", openDoors);
  $("#replay-doors")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (overlay) {
      overlay.removeAttribute("inert");
      overlay.classList.remove("is-open");
    }
    document.body.classList.add("doors-closed");
    setTimeout(() => $("#open-doors")?.focus({ preventScroll: true }), 420);
  });

  // Scroll-driven hero zoom & fixed architectural frame reveal
  const hero = $("#top");
  const heroArt = $("#hero-art");
  const scrollFrame = $("#scroll-frame");
  function onScroll() {
    const y = window.scrollY || 0;
    const h = hero ? hero.offsetHeight : 760;
    const p = Math.max(0, Math.min(1, y / h));
    if (heroArt) heroArt.style.transform = `scale(${(1 + p * 0.14).toFixed(3)})`;
    scrollFrame?.classList.toggle("is-visible", y > h * 0.55);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveal sections as they scroll into view
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el) => io.observe(el));

  // Celebratory Petal Confetti Shower
  function showerPetals(count = 34) {
    const layer = $("#confetti-layer");
    if (!layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#f2a124", "#e36c82", "#fffaf0", "#d94f3d", "#f5c85b"];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "petal-drop";
      const size = 9 + Math.random() * 10;
      el.style.width = `${size}px`;
      el.style.height = `${size * 0.65}px`;
      el.style.left = `${Math.random() * 100}%`;
      el.style.background = cols[i % cols.length];
      el.style.animationDuration = `${2.6 + Math.random() * 2.2}s`;
      el.style.animationDelay = `${Math.random() * 0.6}s`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 5500);
    }
  }

  // Interactive Gold-Foil Scratch Card
  const scratch = typeof window.mountScratchCard === "function"
    ? window.mountScratchCard($("#scratch-canvas"), () => {
        const rb = $("#reveal-btn");
        if (rb) rb.hidden = true;
        showerPetals(42);
        if (audioOn) playBell(587.33, 3.2);
      })
    : null;
  $("#reveal-btn")?.addEventListener("click", () => scratch?.reveal());

  // Live Countdown
  function tick() {
    const diff = EVENT_START.getTime() - Date.now();
    if (diff <= 0) {
      $("#c-days").textContent = "00"; $("#c-hours").textContent = "00";
      $("#c-mins").textContent = "00"; $("#c-secs").textContent = "00";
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

  // Google Calendar & .ics Export
  function gcalUrl(ev) {
    const u = new URL("https://calendar.google.com/calendar/render");
    u.searchParams.set("action", "TEMPLATE"); u.searchParams.set("text", ev.title);
    u.searchParams.set("dates", `${ev.start}/${ev.end}`); u.searchParams.set("location", ev.location); u.searchParams.set("details", ev.details);
    return u.toString();
  }
  $$("[data-gcal]").forEach((a) => { if (EVENTS[a.dataset.gcal]) a.href = gcalUrl(EVENTS[a.dataset.gcal]); });

  $("#save-all-ics")?.addEventListener("click", () => {
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mandir//Ananya and Arjun//EN", "CALSCALE:GREGORIAN"];
    Object.values(EVENTS).forEach((ev, i) => lines.push("BEGIN:VEVENT", `UID:mandir-${i}-${ev.start}@aa`, "DTSTAMP:20261224T170000Z", `DTSTART:${ev.start}`, `DTEND:${ev.end}`, `SUMMARY:${ev.title}`, `LOCATION:${ev.location}`, `DESCRIPTION:${ev.details}`, "END:VEVENT"));
    lines.push("END:VCALENDAR");
    const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "ananya-arjun-mandir.ics"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // Polaroid Carousel Dots & Lightbox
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
    let best = 0, dist = Infinity;
    cards.forEach((c, i) => {
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - center);
      if (d < dist) { dist = d; best = i; }
    });
    setDot(best);
  }, { passive: true });

  function wireDlg(d) {
    if (!d) return;
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    d.addEventListener("close", () => { if (!$$("dialog[open]").length) document.body.classList.remove("dialog-open"); });
    $$("[data-close]", d).forEach((b) => b.addEventListener("click", () => d.close()));
  }
  const lb = $("#lightbox");
  wireDlg(lb);
  let lbIdx = 0;
  function showMoment(i) {
    lbIdx = ((i % MOMENTS.length) + MOMENTS.length) % MOMENTS.length;
    const m = MOMENTS[lbIdx];
    $("#lb-img").src = m.src; $("#lb-img").alt = m.alt; $("#lb-title").textContent = m.title;
  }
  cards.forEach((c) => c.addEventListener("click", () => { showMoment(Number(c.dataset.idx) || 0); lb?.showModal?.(); document.body.classList.add("dialog-open"); }));
  $("#lb-prev")?.addEventListener("click", () => showMoment(lbIdx - 1));
  $("#lb-next")?.addEventListener("click", () => showMoment(lbIdx + 1));

  // Share Dialog
  const sd = $("#share-dialog");
  wireDlg(sd);
  function updShare() {
    const clean = ($("#guest-input").value || "Priya Sharma").trim().replace(/\s+/g, "-").replace(/[^\p{L}\p{N}-]/gu, "");
    const hash = clean ? `#to-${clean}` : "#to-Guest";
    $("#share-url").textContent = hash;
    return `${window.location.href.split("#")[0]}${hash}`;
  }
  $("#guest-input")?.addEventListener("input", () => { updShare(); $("#share-status").textContent = ""; });
  $("#open-share")?.addEventListener("click", () => { if (!$("#guest-input").value) $("#guest-input").value = parseGuest() || "Priya Sharma"; updShare(); sd?.showModal?.(); document.body.classList.add("dialog-open"); });
  $("#copy-share-btn")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(updShare()); } catch (_) {}
    $("#share-status").textContent = "Personalized invite link copied.";
  });
})();
