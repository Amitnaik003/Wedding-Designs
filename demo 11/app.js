"use strict";

(() => {
  const EVENT_START = new Date("2027-02-14T10:12:00+05:30");

  const HOURS_COPY = [
    { tag: "07:00 AM · Suprabhatam", title: "Rose-Gold Dawn", desc: "Soft apricot shafts angle through the colonnade as jasmine garlands open in the cool breeze." },
    { tag: "10:12 AM · Muhurtham", title: "Morning Zenith", desc: "Radiant golden light illuminates the brass lotus basin and mango-leaf garland." },
    { tag: "04:30 PM · High Tea", title: "Amber Shadows", desc: "Long diagonal courtyard shadows sweep over hand-poured Athangudi tiles." },
    { tag: "07:00 PM · Deepam Hour", title: "Twilight Lamps", desc: "Brass pillar lamps flicker alive across the carved jade sanctuary walls." }
  ];

  const EVENTS = {
    haldi: { title: "Haldi & Turmeric — Ananya & Arjun", start: "20270212T043000Z", end: "20270212T073000Z", location: "Bride's Residence Courtyard, Bengaluru", details: "Turmeric blessings, marigold garlands, and morning coffee." },
    sangeet: { title: "Sangeet Evening — Ananya & Arjun", start: "20270213T123000Z", end: "20270213T173000Z", location: "Mallige Lawns, Palace Road, Bengaluru 560052", details: "Lantern-lit lawns, classical strings, and family dances." },
    muhurtham: { title: "Sacred Vows & Sadya — Ananya & Arjun", start: "20270214T044200Z", end: "20270214T074200Z", location: "Mallige Gardens Convention Hall, Palace Road, Bengaluru 560052", details: "Vedic ceremony, Saptapadi, and banana-leaf feast." },
    reception: { title: "Grand Reception — Ananya & Arjun", start: "20270214T133000Z", end: "20270214T170000Z", location: "Grand Ballroom, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Dinner, music, and celebratory toasts." }
  };

  const PLATES = [
    { src: "assets/plate-archway.svg", meta: "Plate I · 2021", title: "Monsoon Verandah", desc: "A shared auto and one jade umbrella during an Outer Ring Road shower sparked a conversation that lasted two hours.", alt: "Shared jade umbrella beneath terracotta arch and monsoon rain" },
    { src: "assets/plate-athangudi.svg", meta: "Plate II · 2023", title: "Sunday Coffee Tile", desc: "Slow mornings in Basavanagudi over frothy filter coffee, planning a warm home filled with plants and laughter.", alt: "Twin brass coffee tumblers inside an Athangudi lotus medallion" },
    { src: "assets/plate-hills-sun.svg", meta: "Plate III · 2026", title: "Golden Ridge", desc: "Above a sea of morning mist at Nandi Hills, sunrise framed a quiet proposal and the easiest yes of our lives.", alt: "Golden sunrise rising behind terracotta and jade Nandi Hills silhouettes" }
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
      if (rib) { rib.textContent = `Dear ${g}, you are warmly invited`; rib.hidden = false; }
      if (sub) sub.textContent = `Dear ${g}, beneath sunlit terracotta arches and swaying mango-leaf toranas, join us in Bengaluru for three days of warmth, music, and blessings.`;
      if (pg) pg.textContent = `Warmly inviting ${g} & family`;
    } else if (rib) rib.hidden = true;
  }
  applyGuest();
  window.addEventListener("hashchange", applyGuest);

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

  // Synthesized Temple Bell Web Audio
  let actx = null;
  let audioOn = false;
  function chimeBell() {
    if (!audioOn) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!actx) actx = new Ctx();
    if (actx.state === "suspended") actx.resume();
    const now = actx.currentTime;
    [528, 1056, 1584].forEach((f, i) => {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.06 / (i + 1), now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (3.2 - i * 0.7));
      o.connect(g); g.connect(actx.destination);
      o.start(now); o.stop(now + 3.4);
    });
  }
  const audioBtn = $("#audio-btn");
  const audioLabel = $("#audio-label");
  audioBtn?.addEventListener("click", () => {
    audioOn = !audioOn;
    audioBtn.setAttribute("aria-pressed", String(audioOn));
    if (audioLabel) audioLabel.textContent = audioOn ? "Bell On" : "Bell";
    if (audioOn) chimeBell();
  });

  // 3D Courtyard
  const stage = $("#courtyard-stage");
  const hero = $("#courtyard");
  let court = null;
  if (typeof window.mountCourtyard3D === "function" && stage && $("#courtyard-canvas")) {
    try {
      court = window.mountCourtyard3D($("#courtyard-canvas"), stage, {
        ready: () => stage.classList.add("is-live"),
        unavailable: () => stage.classList.remove("is-live"),
        onBell: () => chimeBell()
      });
    } catch (_) { stage.classList.remove("is-live"); }
  }

  $$(".sun-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.hour || 1);
      $$(".sun-tabs button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (hero) hero.dataset.hour = String(idx);
      const cp = HOURS_COPY[idx];
      if (cp) {
        $("#sun-tag").textContent = cp.tag;
        $("#sun-title").textContent = cp.title;
        $("#sun-desc").textContent = cp.desc;
      }
      court?.setHour(idx);
      chimeBell();
    });
  });
  $("#ring-bell-btn")?.addEventListener("click", () => { court?.ringBell(); chimeBell(); });

  // Countdown
  function tick() {
    const diff = EVENT_START.getTime() - Date.now();
    const grid = $("#count-grid");
    const fb = $("#count-fallback");
    if (diff <= 0) {
      if (grid) grid.hidden = true;
      if (fb) { fb.hidden = false; fb.textContent = "Celebrations are underway in the courtyard."; }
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

  // Tile Studio
  const studio = typeof window.mountTileStudio === "function" ? window.mountTileStudio($("#tile-canvas")) : null;
  $$("#motif-group button").forEach((b) => b.addEventListener("click", () => {
    $$("#motif-group button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    studio?.setMotif(b.dataset.motif);
  }));
  $$("#pigment-group button").forEach((b) => b.addEventListener("click", () => {
    $$("#pigment-group button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    studio?.setPigment(b.dataset.pigment);
  }));
  $$("#grid-group button").forEach((b) => b.addEventListener("click", () => {
    $$("#grid-group button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    studio?.setGrid(b.dataset.grid);
  }));
  $("#export-tile-btn")?.addEventListener("click", () => studio?.exportPng());

  // Day Filter
  $$(".day-filter button").forEach((btn) => btn.addEventListener("click", () => {
    const day = btn.dataset.day;
    $$(".day-filter button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    $$(".bento-card").forEach((c) => { c.hidden = day !== "all" && c.dataset.day !== day; });
  }));

  // Calendar Export
  function gcal(ev) {
    const u = new URL("https://calendar.google.com/calendar/render");
    u.searchParams.set("action", "TEMPLATE"); u.searchParams.set("text", ev.title);
    u.searchParams.set("dates", `${ev.start}/${ev.end}`); u.searchParams.set("location", ev.location); u.searchParams.set("details", ev.details);
    return u.toString();
  }
  function makeIcs(list) {
    const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Torana//Ananya and Arjun//EN", "CALSCALE:GREGORIAN"];
    list.forEach((ev, i) => out.push("BEGIN:VEVENT", `UID:torana-${i}-${ev.start}@aa`, "DTSTAMP:20261224T080000Z", `DTSTART:${ev.start}`, `DTEND:${ev.end}`, `SUMMARY:${ev.title}`, `LOCATION:${ev.location}`, `DESCRIPTION:${ev.details}`, "END:VEVENT"));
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
    $("#view-elevation").hidden = v !== "elevation";
  }));
  $("#copy-address")?.addEventListener("click", async () => {
    const txt = "Mallige Gardens Convention Hall, Palace Road, Vasanth Nagar, Bengaluru, Karnataka 560052";
    try { await navigator.clipboard.writeText(txt); } catch (_) {}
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
