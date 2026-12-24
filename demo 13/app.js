"use strict";

(() => {
  const EVENT_START = new Date("2027-02-14T10:12:00+05:30");

  const EVENTS = {
    haldi: { title: "Haldi — Ananya & Arjun", start: "20270212T043000Z", end: "20270212T073000Z", location: "Bride's Residence Courtyard, Bengaluru", details: "Turmeric blessings, marigold garlands, and morning filter coffee." },
    mehndi: { title: "Mehndi — Ananya & Arjun", start: "20270212T103000Z", end: "20270212T133000Z", location: "Jasmine Terrace, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Henna artists, chai bar, and folk melodies." },
    sangeet: { title: "Sangeet — Ananya & Arjun", start: "20270213T130000Z", end: "20270213T173000Z", location: "Mallige Lawns, Palace Road, Bengaluru 560052", details: "Royal performances, live percussion, and dinner." },
    wedding: { title: "Wedding Ceremony — Ananya & Arjun", start: "20270214T044200Z", end: "20270214T074200Z", location: "Mallige Gardens Convention Hall, Palace Road, Bengaluru 560052", details: "Barat procession, varmala, sacred pheras, and feast." },
    reception: { title: "Reception — Ananya & Arjun", start: "20270214T133000Z", end: "20270214T170000Z", location: "Grand Ballroom, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Toasts, classical fusion, and dinner." }
  };

  const PLATES = [
    { src: "assets/plate-hawa-rain.svg", meta: "Plate I · 2021", title: "Monsoon at the Pol", desc: "A shared auto and one crimson umbrella during a sudden shower turned strangers into lifelong companions.", alt: "Painted rose archway and umbrella under monsoon rain" },
    { src: "assets/plate-jharokha-tea.svg", meta: "Plate II · 2023", title: "Jharokha Mornings", desc: "Slow Sunday mornings over frothy filter coffee, planning a home warm with laughter, art, and music.", alt: "Carved scalloped jharokha window framing twin brass tumblers" },
    { src: "assets/plate-fort-dawn.svg", meta: "Plate III · 2026", title: "Sunrise at the Ridge", desc: "Beneath golden dawn skies and misty ridge domes came a quiet proposal and the easiest yes of our lives.", alt: "Painted sandstone hills crowned with a fort chhatri at sunrise" }
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function parseGuest() {
    const m = (window.location.hash || "").match(/^#to-(.+)$/i);
    if (!m) return "";
    try { return decodeURIComponent(m[1]).replace(/[-_+]+/g, " ").replace(/[^\p{L}\p{N}\s.'&]/gu, "").trim().slice(0, 48); } catch (_) { return ""; }
  }
  function applyGuest() {
    const g = parseGuest();
    const rib = $("#guest-ribbon");
    const sub = $("#hero-sub");
    const pg = $("#pass-guest");
    if (g) {
      if (rib) { rib.textContent = `Dear ${g}, welcome to Rang Mahal`; rib.hidden = false; }
      if (sub) sub.textContent = `Dear ${g}, step through the carved gates of Rang Mahal for a royal procession, five festive functions, and blessings in Bengaluru.`;
      if (pg) pg.textContent = `Warmly inviting ${g} & family`;
    } else if (rib) rib.hidden = true;
  }
  applyGuest();
  window.addEventListener("hashchange", applyGuest);

  // Procession Canvas
  const proc = typeof window.mountProcession === "function" ? window.mountProcession($("#procession-canvas")) : null;

  // Palace Gate Curtain Reveal
  const gates = $("#palace-gates");
  if (gates) {
    document.body.classList.add("gates-closed");
    const openGates = () => {
      gates.classList.add("is-open");
      document.body.classList.remove("gates-closed");
      proc?.shower();
    };
    $("#enter-gates")?.addEventListener("click", openGates);
    $("#replay-gates")?.addEventListener("click", () => {
      gates.classList.remove("is-open");
      document.body.classList.add("gates-closed");
    });
  }

  // Mobile Menu
  const menuBtn = $(".menu-toggle");
  const mainNav = $("#main-nav");
  if (menuBtn && mainNav) {
    document.body.classList.add("menu-ready");
    const setOpen = (o) => {
      mainNav.classList.toggle("is-open", o);
      menuBtn.setAttribute("aria-expanded", String(o));
      menuBtn.setAttribute("aria-label", o ? "Close menu" : "Open menu");
      menuBtn.querySelector("use")?.setAttribute("href", o ? "#i-close" : "#i-menu");
    };
    menuBtn.addEventListener("click", () => setOpen(!mainNav.classList.contains("is-open")));
    $$("a", mainNav).forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  }

  // Festive Web Audio (soft Rajasthani pentatonic santoor/drone)
  let actx = null;
  let audioOn = false;
  let timer = 0;
  function note(freq) {
    if (!actx) return;
    const now = actx.currentTime;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.036, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    o.connect(g); g.connect(actx.destination);
    o.start(now); o.stop(now + 2.3);
  }
  const audioBtn = $("#audio-btn");
  const audioLabel = $("#audio-label");
  audioBtn?.addEventListener("click", () => {
    audioOn = !audioOn;
    if (audioOn) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        if (!actx) actx = new Ctx();
        if (actx.state === "suspended") actx.resume();
        const raga = [293.66, 329.63, 392, 440, 523.25, 440, 392];
        let i = 0;
        note(raga[0]);
        timer = window.setInterval(() => { if (audioOn && !document.hidden) note(raga[i++ % raga.length]); }, 950);
      }
    } else {
      window.clearInterval(timer); timer = 0;
    }
    audioBtn.setAttribute("aria-pressed", String(audioOn));
    if (audioLabel) audioLabel.textContent = audioOn ? "Music On" : "Music";
  });

  // Mood Tabs & Procession Controls
  const hero = $("#panorama");
  $$(".mood-tabs button").forEach((btn) => btn.addEventListener("click", () => {
    const mood = btn.dataset.mood || "morning";
    $$(".mood-tabs button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    if (hero) hero.dataset.mood = mood;
    proc?.setMood(mood);
  }));

  let procOn = true;
  const procToggle = $("#proc-toggle");
  procToggle?.addEventListener("click", () => {
    procOn = !procOn;
    proc?.setPlaying(procOn);
    procToggle.setAttribute("aria-pressed", String(procOn));
    $("#proc-label").textContent = procOn ? "Pause" : "Play";
    procToggle.querySelector("use")?.setAttribute("href", procOn ? "#i-pause" : "#i-play");
  });
  $("#petal-btn")?.addEventListener("click", () => proc?.shower());

  // Countdown
  function tick() {
    const diff = EVENT_START.getTime() - Date.now();
    const grid = $("#count-grid");
    const fb = $("#count-fallback");
    if (diff <= 0) {
      if (grid) grid.hidden = true;
      if (fb) { fb.hidden = false; fb.textContent = "Royal celebrations are underway!"; }
      return;
    }
    if (grid) grid.hidden = false;
    if (fb) fb.hidden = true;
    const t = Math.floor(diff / 1000);
    $("#days").textContent = String(Math.floor(t / 86400)).padStart(2, "0");
    $("#hours").textContent = String(Math.floor((t % 86400) / 3600)).padStart(2, "0");
    $("#minutes").textContent = String(Math.floor((t % 3600) / 60)).padStart(2, "0");
    $("#seconds").textContent = String(t % 60).padStart(2, "0");
  }
  tick();
  window.setInterval(tick, 1000);

  // Day Filter
  $$(".day-filter button").forEach((btn) => btn.addEventListener("click", () => {
    const day = btn.dataset.day;
    $$(".day-filter button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    $$(".ev-card").forEach((c) => { c.hidden = day !== "all" && c.dataset.day !== day; });
  }));

  // Calendar Export
  function gcal(ev) {
    const u = new URL("https://calendar.google.com/calendar/render");
    u.searchParams.set("action", "TEMPLATE"); u.searchParams.set("text", ev.title);
    u.searchParams.set("dates", `${ev.start}/${ev.end}`); u.searchParams.set("location", ev.location); u.searchParams.set("details", ev.details);
    return u.toString();
  }
  function makeIcs(list) {
    const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//RangMahal//Ananya and Arjun//EN", "CALSCALE:GREGORIAN"];
    list.forEach((ev, i) => out.push("BEGIN:VEVENT", `UID:rangmahal-${i}-${ev.start}@aa`, "DTSTAMP:20261224T100000Z", `DTSTART:${ev.start}`, `DTEND:${ev.end}`, `SUMMARY:${ev.title}`, `LOCATION:${ev.location}`, `DESCRIPTION:${ev.details}`, "END:VEVENT"));
    out.push("END:VCALENDAR");
    return out.join("\r\n");
  }
  function dl(content, name) {
    const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  $$("[data-gcal]").forEach((a) => { if (EVENTS[a.dataset.gcal]) a.href = gcal(EVENTS[a.dataset.gcal]); });
  $$("[data-ics]").forEach((b) => b.addEventListener("click", () => EVENTS[b.dataset.ics] && dl(makeIcs([EVENTS[b.dataset.ics]]), `ananya-arjun-${b.dataset.ics}.ics`)));
  $("#save-all-ics")?.addEventListener("click", () => dl(makeIcs(Object.values(EVENTS)), "ananya-arjun-rang-mahal.ics"));
  $("#pass-ics-btn")?.addEventListener("click", () => dl(makeIcs([EVENTS.wedding]), "ananya-arjun-wedding.ics"));

  // Venue Tabs & Copy Address
  $$(".venue-tabs button").forEach((btn) => btn.addEventListener("click", () => {
    const v = btn.dataset.view;
    $$(".venue-tabs button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    $("#view-map").hidden = v !== "map";
    $("#view-gate").hidden = v !== "gate";
  }));
  $("#copy-address")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText("Mallige Gardens Convention Hall, Palace Road, Vasanth Nagar, Bengaluru, Karnataka 560052"); } catch (_) {}
    const lbl = $("#copy-label");
    if (lbl) { lbl.textContent = "Copied"; setTimeout(() => { lbl.textContent = "Copy address"; }, 2200); }
  });

  // Dialogs
  function wire(d) {
    if (!d) return;
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    d.addEventListener("close", () => { if (!$$("dialog[open]").length) document.body.classList.remove("dialog-open"); });
    $$("[data-close]", d).forEach((b) => b.addEventListener("click", () => d.close()));
  }
  function open(d) { d?.showModal?.(); document.body.classList.add("dialog-open"); }

  const lb = $("#lightbox");
  wire(lb);
  let lbIdx = 0;
  function showPlate(i) {
    lbIdx = ((i % PLATES.length) + PLATES.length) % PLATES.length;
    const p = PLATES[lbIdx];
    $("#lb-img").src = p.src; $("#lb-img").alt = p.alt;
    $("#lb-meta").textContent = p.meta; $("#lb-title").textContent = p.title; $("#lb-desc").textContent = p.desc;
  }
  $$(".plate-btn").forEach((b) => b.addEventListener("click", () => { showPlate(Number(b.dataset.plate) || 0); open(lb); }));
  $("#lb-prev")?.addEventListener("click", () => showPlate(lbIdx - 1));
  $("#lb-next")?.addEventListener("click", () => showPlate(lbIdx + 1));

  wire($("#pass-dialog"));
  $("#open-pass")?.addEventListener("click", () => open($("#pass-dialog")));

  const sd = $("#share-dialog");
  wire(sd);
  function updShare() {
    const clean = ($("#guest-input").value || "Priya Sharma").trim().replace(/\s+/g, "-").replace(/[^\p{L}\p{N}-]/gu, "");
    const hash = clean ? `#to-${clean}` : "#to-Guest";
    $("#share-url").textContent = hash;
    return `${window.location.href.split("#")[0]}${hash}`;
  }
  $("#guest-input")?.addEventListener("input", () => { updShare(); $("#share-status").textContent = ""; });
  $("#open-share")?.addEventListener("click", () => { if (!$("#guest-input").value) $("#guest-input").value = parseGuest() || "Priya Sharma"; updShare(); open(sd); });
  $("#copy-share-btn")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(updShare()); } catch (_) {}
    $("#share-status").textContent = "Personalized invite link copied.";
  });
})();
