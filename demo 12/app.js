"use strict";

(() => {
  const EVENT_START = new Date("2027-02-14T10:12:00+05:30");

  const PRESETS = [
    { tag: "Fold I · Sculpted Bud", title: "Closed Edition", pct: 6 },
    { tag: "Fold II · Opening Dawn", title: "Soft Reveal", pct: 42 },
    { tag: "Fold III · Full Bloom", title: "Kinetic Lotus", pct: 94 },
    { tag: "Fold IV · Museum Teardown", title: "Archive View", pct: 88 }
  ];

  const EVENTS = {
    haldi: { title: "Haldi & Morning Light — Ananya & Arjun", start: "20270212T043000Z", end: "20270212T073000Z", location: "Bride's Residence Courtyard, Bengaluru", details: "Marigold petals, turmeric blessings, and filter coffee." },
    sangeet: { title: "Sangeet & Strings — Ananya & Arjun", start: "20270213T123000Z", end: "20270213T173000Z", location: "Mallige Lawns, Palace Road, Bengaluru 560052", details: "Chamber strings, family dances, and twilight dinner." },
    muhurtham: { title: "Ceremony & Feast — Ananya & Arjun", start: "20270214T044200Z", end: "20270214T074200Z", location: "Mallige Gardens Convention Hall, Palace Road, Bengaluru 560052", details: "Vedic vows, Saptapadi, and banana-leaf sadya." },
    reception: { title: "Black-Tie Reception — Ananya & Arjun", start: "20270214T133000Z", end: "20270214T170000Z", location: "Grand Ballroom, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Toasts, music, and celebratory dinner." }
  };

  const PLATES = [
    { src: "assets/plate-fold-rain.svg", meta: "Fig. 01 · 2021", title: "Monsoon", desc: "One shared umbrella and an Outer Ring Road downpour opened a conversation that never truly paused.", alt: "Faceted folded-paper umbrella with delicate rain lines" },
    { src: "assets/plate-fold-coffee.svg", meta: "Fig. 02 · 2023", title: "Sunday Coffee", desc: "Quiet mornings in Basavanagudi over frothy filter coffee, turning small routines into a shared home.", alt: "Minimalist contour illustration of twin filter coffee tumblers" },
    { src: "assets/plate-fold-hills.svg", meta: "Fig. 03 · 2026", title: "First Light", desc: "Sunrise broke across the misty ridges of Nandi Hills right above a quiet promise for the years ahead.", alt: "Origami mountain silhouettes beneath a gold foil sunrise disc" }
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function parseGuest() {
    const m = (window.location.hash || "").match(/^#to-(.+)$/i);
    if (!m) return "";
    try { return decodeURIComponent(m[1]).replace(/[-_+]+/g, " ").replace(/[^\p{L}\p{N}\s.'&]/gu, "").trim().slice(0, 48); } catch (_) { return ""; }
  }

  let press = null;
  function applyGuest() {
    const g = parseGuest();
    const rib = $("#guest-ribbon");
    const sub = $("#hero-sub");
    const pg = $("#pass-guest");
    const ded = $("#dedication-input");
    if (g) {
      if (rib) { rib.textContent = `Dear ${g}, you are warmly invited`; rib.hidden = false; }
      if (sub) sub.textContent = `Dear ${g}, pressed in cotton ivory, blush silk, and gold foil — unfold our kinetic lotus and join us in Bengaluru for three days of quiet elegance.`;
      if (pg) pg.textContent = `Warmly inviting ${g} & family`;
      if (ded) ded.value = `For ${g} & Family`;
      press?.setGuest(`For ${g} & Family`);
    } else if (rib) rib.hidden = true;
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

  // Soft Harp Arpeggio Web Audio
  let actx = null;
  let audioOn = false;
  let harpTimer = 0;
  function pluck(freq) {
    if (!actx) return;
    const now = actx.currentTime;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.036, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    o.connect(g); g.connect(actx.destination);
    o.start(now); o.stop(now + 2.5);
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
        const seq = [293.66, 369.99, 440, 554.37, 587.33, 440];
        let step = 0;
        pluck(seq[0]);
        harpTimer = window.setInterval(() => {
          if (!audioOn || document.hidden) return;
          pluck(seq[step++ % seq.length]);
        }, 1250);
      }
    } else {
      window.clearInterval(harpTimer);
      harpTimer = 0;
    }
    audioBtn.setAttribute("aria-pressed", String(audioOn));
    if (audioLabel) audioLabel.textContent = audioOn ? "Harp On" : "Harp";
  });

  // Mount 3D Origami Lotus
  const stage = $("#sculpture-stage");
  let orig = null;
  if (typeof window.mountOrigami3D === "function" && stage && $("#origami-canvas")) {
    try {
      orig = window.mountOrigami3D($("#origami-canvas"), stage, {
        ready: () => stage.classList.add("is-live"),
        unavailable: () => stage.classList.remove("is-live"),
        onPulse: () => { if (audioOn) pluck(554.37); }
      });
    } catch (_) { stage.classList.remove("is-live"); }
  }

  const slider = $("#fold-slider");
  slider?.addEventListener("input", () => {
    const val = Number(slider.value);
    orig?.setFold(val / 100);
    $("#fold-tag").textContent = `Custom Fold · ${val}% Open`;
    $$(".fold-presets button").forEach((b) => b.setAttribute("aria-pressed", "false"));
  });
  $$(".fold-presets button").forEach((btn) => btn.addEventListener("click", () => {
    const idx = Number(btn.dataset.preset || 2);
    $$(".fold-presets button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    const p = PRESETS[idx];
    if (p) {
      $("#fold-tag").textContent = p.tag;
      $("#fold-title").textContent = p.title;
      if (slider) slider.value = String(p.pct);
    }
    orig?.setPreset(idx);
    if (audioOn) pluck([293.66, 369.99, 440, 587.33][idx]);
  }));

  // Mount Letterpress Proof Press
  press = typeof window.mountLetterpress === "function" ? window.mountLetterpress($("#press-canvas")) : null;
  applyGuest();
  window.addEventListener("hashchange", applyGuest);

  $$("#stock-group button").forEach((b) => b.addEventListener("click", () => {
    $$("#stock-group button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    press?.setStock(b.dataset.stock);
  }));
  $$("#foil-group button").forEach((b) => b.addEventListener("click", () => {
    $$("#foil-group button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    press?.setFoil(b.dataset.foil);
  }));
  $$("#frame-group button").forEach((b) => b.addEventListener("click", () => {
    $$("#frame-group button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    press?.setFrame(b.dataset.frame);
  }));
  $("#dedication-input")?.addEventListener("input", (e) => press?.setGuest(e.target.value));
  $("#export-print-btn")?.addEventListener("click", () => press?.exportPng());

  // Countdown
  function tick() {
    const diff = EVENT_START.getTime() - Date.now();
    const grid = $("#count-grid");
    const fb = $("#count-fallback");
    if (diff <= 0) {
      if (grid) grid.hidden = true;
      if (fb) { fb.hidden = false; fb.textContent = "Celebrations are underway in Bengaluru."; }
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
    $$(".ledger-row").forEach((row) => { row.hidden = day !== "all" && row.dataset.day !== day; });
  }));

  // Calendar Export
  function gcal(ev) {
    const u = new URL("https://calendar.google.com/calendar/render");
    u.searchParams.set("action", "TEMPLATE"); u.searchParams.set("text", ev.title);
    u.searchParams.set("dates", `${ev.start}/${ev.end}`); u.searchParams.set("location", ev.location); u.searchParams.set("details", ev.details);
    return u.toString();
  }
  function makeIcs(list) {
    const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Patrika//Ananya and Arjun//EN", "CALSCALE:GREGORIAN"];
    list.forEach((ev, i) => out.push("BEGIN:VEVENT", `UID:patrika-${i}-${ev.start}@aa`, "DTSTAMP:20261224T080000Z", `DTSTART:${ev.start}`, `DTEND:${ev.end}`, `SUMMARY:${ev.title}`, `LOCATION:${ev.location}`, `DESCRIPTION:${ev.details}`, "END:VEVENT"));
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
  $("#save-all-ics")?.addEventListener("click", () => dl(makeIcs(Object.values(EVENTS)), "ananya-arjun-weekend.ics"));
  $("#pass-ics-btn")?.addEventListener("click", () => dl(makeIcs([EVENTS.muhurtham]), "ananya-arjun-muhurtham.ics"));

  // Venue Tabs & Copy Address
  $$(".venue-tabs button").forEach((btn) => btn.addEventListener("click", () => {
    const v = btn.dataset.view;
    $$(".venue-tabs button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    $("#view-map").hidden = v !== "map";
    $("#view-arch").hidden = v !== "arch";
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
