"use strict";

(function () {
  const $ = (id) => document.getElementById(id);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const events = [
    {
      id: "haldi",
      dayKey: "fri",
      dayTag: "Day I · Fri 12 Feb",
      time: "10:00 AM IST",
      isoStart: "2027-02-12T10:00:00+05:30",
      isoEnd: "2027-02-12T13:00:00+05:30",
      name: "Haldi in the Urli Courtyard",
      place: "Bride’s Home · Bengaluru",
      desc: "Hammered brass urlis filled with lotus and marigold, turmeric blessings, and fresh filter coffee on sunlit sandstone steps.",
      image: "assets/haldi-urli.jpg",
      alt: "Brass urli bowls filled with turmeric, pink lotuses, and marigolds on carved sandstone steps.",
      swatches: [
        { name: "Marigold Saffron", hex: "#e69b28" },
        { name: "Sandalwood Ivory", hex: "#f4e6cf" },
        { name: "Mango Leaf", hex: "#4a734f" }
      ]
    },
    {
      id: "sangeet",
      dayKey: "sat",
      dayTag: "Day II · Sat 13 Feb",
      time: "6:00 PM IST",
      isoStart: "2027-02-13T18:00:00+05:30",
      isoEnd: "2027-02-13T23:00:00+05:30",
      name: "Lantern-Lit Sangeet",
      desc: "An evening of sitar strings, family dances, and brass lanterns glowing beneath carved colonnade arches.",
      place: "Mallige Lawns · Palace Road",
      image: "assets/sangeet-terrace.jpg",
      alt: "Lantern-lit evening palace terrace with sitar, brass oil lamps, and jasmine garlands under a twilight sky.",
      swatches: [
        { name: "Monsoon Indigo", hex: "#1b2848" },
        { name: "Burnished Brass", hex: "#d99d49" },
        { name: "Lotus Crimson", hex: "#82273a" }
      ]
    },
    {
      id: "muhurtham",
      dayKey: "sun",
      dayTag: "Day III · Sun 14 Feb",
      time: "10:12 AM & 7:00 PM IST",
      isoStart: "2027-02-14T10:12:00+05:30",
      isoEnd: "2027-02-14T22:30:00+05:30",
      name: "Muhurtham & Evening Reception",
      place: "Main Mantap & Grand Ballroom · Mallige Gardens",
      desc: "Sacred morning vows at 10:12 AM followed by a traditional banana-leaf sadya and starlit evening reception by the lotus pond.",
      image: "assets/palace-dusk.jpg",
      alt: "Sandstone palace courtyard and lotus pond illuminated by floating brass diyas at dusk.",
      featured: true,
      swatches: [
        { name: "Kanjeevaram Crimson", hex: "#7d2334" },
        { name: "Temple Gold", hex: "#e4b25c" },
        { name: "Jasmine Silk", hex: "#f7ecda" }
      ]
    }
  ];

  /* 1. Responsive Nav */
  const nav = $("main-nav");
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

  /* 2. Jal Tarang Water-Bowl Chime Synthesizer */
  const chimeBtn = $("chime-btn");
  const chimeLabel = $("chime-label");
  let audioCtx = null;
  let chimeTimer = null;
  let chimeStep = 0;
  const jalNotes = [392.0, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0];

  function strikeBowl(freq, peak = 0.055) {
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc1.type = "sine";
    osc2.type = "triangle";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2.003, now);

    const g2 = audioCtx.createGain();
    g2.gain.setValueAtTime(0.15, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    osc1.connect(gain);
    osc2.connect(g2).connect(gain);
    gain.connect(audioCtx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.25);
    osc2.stop(now + 2.25);
  }

  chimeBtn.addEventListener("click", () => {
    if (chimeTimer) {
      clearInterval(chimeTimer);
      chimeTimer = null;
      chimeBtn.setAttribute("aria-pressed", "false");
      chimeLabel.textContent = "Jal Tarang";
      return;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    audioCtx = audioCtx || new Ctor();
    audioCtx.resume().then(() => {
      const tick = () => {
        strikeBowl(jalNotes[chimeStep % jalNotes.length], 0.045);
        chimeStep++;
      };
      tick();
      chimeTimer = setInterval(tick, 900);
      chimeBtn.setAttribute("aria-pressed", "true");
      chimeLabel.textContent = "Playing";
    }).catch(() => {});
  });

  /* 3. Countdown Timer */
  const targetMs = Date.parse($("ceremony-time").dateTime);
  const countSlots = $("count-slots");
  const countFallback = $("count-fallback");
  const slotEls = ["days", "hours", "minutes", "seconds"].map($);
  let countTimer;

  function updateCount() {
    const rem = Math.ceil((targetMs - Date.now()) / 1000);
    if (rem <= 0) {
      clearInterval(countTimer);
      countSlots.hidden = true;
      $("count-eyebrow").textContent = "14 February 2027";
      $("count-title").textContent = "We’re married!";
      countFallback.textContent = "Thank you for celebrating with us in Bengaluru.";
      countFallback.hidden = false;
      return false;
    }
    const vals = [Math.floor(rem / 86400), Math.floor(rem / 3600) % 24, Math.floor(rem / 60) % 60, rem % 60];
    slotEls.forEach((el, i) => { el.textContent = String(vals[i]).padStart(2, "0"); });
    return true;
  }
  if (Number.isFinite(targetMs) && updateCount()) {
    countSlots.hidden = false;
    countFallback.hidden = true;
    countTimer = setInterval(updateCount, 1000);
  }

  /* 4. 3D Floating Diya Courtyard Pond */
  const pondStage = $("pond-stage");
  const pondViewport = $("pond-viewport");
  const pondCanvas = $("pond-canvas");
  const pondFallback = $("pond-fallback");
  const diyaCountEl = $("diya-count");
  const pondStatus = $("pond-status");
  const lightButtons = [...document.querySelectorAll("[data-light]")];
  let pondApi = null;

  function updateDiyaBadge(total) {
    diyaCountEl.textContent = String(total);
    pondStatus.textContent = `A new blessing diya is now floating. ${total} diyas lit.`;
    if (chimeTimer) strikeBowl(783.99, 0.06);
  }

  try {
    pondApi = window.mountCourtyardPond?.(pondCanvas, pondViewport, {
      ready(initialCount) {
        pondStage.classList.add("is-live");
        pondFallback.hidden = true;
        pondViewport.tabIndex = 0;
        pondViewport.setAttribute("role", "group");
        pondViewport.setAttribute("aria-label", "Interactive 3D lotus pond courtyard. Tap water to float a diya or drag to rotate.");
        diyaCountEl.textContent = String(initialCount);
      },
      onDiyaLit: updateDiyaBadge,
      unavailable() {
        pondApi = null;
        pondStage.classList.remove("is-live");
        pondFallback.hidden = false;
      }
    });
  } catch {
    pondApi = null;
  }

  $("light-diya-btn").addEventListener("click", () => {
    if (pondApi) {
      const n = pondApi.lightDiya();
      updateDiyaBadge(n);
    } else {
      const next = Number(diyaCountEl.textContent) + 1;
      updateDiyaBadge(next);
    }
    if (window.innerWidth < 960 && !reducedMotion.matches) {
      pondStage.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  lightButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      lightButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      pondApi?.show(btn.dataset.light);
      pondStatus.textContent = `${btn.textContent.trim()} lighting active.`;
    });
  });
  $("pond-left").addEventListener("click", () => pondApi?.spin(-1));
  $("pond-right").addEventListener("click", () => pondApi?.spin(1));

  /* 5. Itinerary Cards + Dress Swatches + .ics Calendar Export */
  function toIcsUtc(iso) {
    return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }
  function downloadIcs(list, filename) {
    const stamp = toIcsUtc(new Date().toISOString());
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AnanyaArjun//Demo5//EN", "CALSCALE:GREGORIAN"];
    list.forEach((ev) => {
      lines.push(
        "BEGIN:VEVENT",
        `UID:${ev.id}@ananya-arjun-demo5`,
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

  const cardsWrap = $("folio-cards");
  events.forEach((ev) => {
    const card = document.createElement("article");
    card.className = "folio-card" + (ev.featured ? " featured" : "");
    card.dataset.eventDay = ev.dayKey;

    const art = document.createElement("div");
    art.className = "folio-art";
    const img = document.createElement("img");
    img.src = ev.image;
    img.alt = ev.alt;
    img.loading = "lazy";
    const tag = document.createElement("span");
    tag.className = "folio-day-tag";
    tag.textContent = ev.dayTag;
    art.append(img, tag);

    const body = document.createElement("div");
    body.className = "folio-body";

    const time = document.createElement("p");
    time.className = "folio-time";
    time.textContent = ev.time;

    const title = document.createElement("h3");
    title.textContent = ev.name;

    const place = document.createElement("p");
    place.className = "folio-place";
    place.textContent = ev.place;

    const desc = document.createElement("p");
    desc.className = "folio-desc";
    desc.textContent = ev.desc;

    const swatchesWrap = document.createElement("div");
    swatchesWrap.className = "swatches-wrap";
    const swTitle = document.createElement("p");
    swTitle.className = "eyebrow";
    swTitle.textContent = "Curated Wardrobe Palette";
    const swatches = document.createElement("div");
    swatches.className = "swatches";
    ev.swatches.forEach((sw) => {
      const chip = document.createElement("span");
      chip.className = "swatch-dot";
      const dot = document.createElement("i");
      dot.style.background = sw.hex;
      chip.append(dot, sw.name);
      swatches.append(chip);
    });
    swatchesWrap.append(swTitle, swatches);

    const actions = document.createElement("div");
    actions.className = "folio-actions";
    const gcal = document.createElement("a");
    gcal.className = "text-link";
    const gUrl = new URL("https://calendar.google.com/calendar/render");
    gUrl.searchParams.set("action", "TEMPLATE");
    gUrl.searchParams.set("text", `Ananya & Arjun: ${ev.name}`);
    gUrl.searchParams.set("dates", `${toIcsUtc(ev.isoStart)}/${toIcsUtc(ev.isoEnd)}`);
    gUrl.searchParams.set("ctz", "Asia/Kolkata");
    gUrl.searchParams.set("location", ev.place);
    gcal.href = gUrl.href;
    gcal.target = "_blank";
    gcal.rel = "noopener noreferrer";
    gcal.textContent = "Google Calendar ↗";

    const ics = document.createElement("button");
    ics.type = "button";
    ics.className = "text-link";
    ics.textContent = "Download .ics";
    ics.addEventListener("click", () => downloadIcs([ev], `ananya-arjun-${ev.id}.ics`));

    actions.append(gcal, ics);
    body.append(time, title, place, desc, swatchesWrap, actions);
    card.append(art, body);
    cardsWrap.append(card);
  });

  const dayTabs = [...$("day-tabs").querySelectorAll("button")];
  const cardEls = [...cardsWrap.querySelectorAll("[data-event-day]")];
  dayTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const chosen = tab.dataset.day;
      dayTabs.forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
      let count = 0;
      cardEls.forEach((c) => {
        const hide = chosen !== "all" && c.dataset.eventDay !== chosen;
        c.hidden = hide;
        if (!hide) count++;
      });
      $("day-status").textContent = `${count} celebration card${count === 1 ? "" : "s"} visible.`;
    });
  });

  $("save-weekend-ics").addEventListener("click", () => downloadIcs(events, "ananya-arjun-weekend.ics"));

  /* 6. Venue Actions & Dialogs */
  $("copy-addr").addEventListener("click", async () => {
    const addr = "Mallige Gardens Convention Hall, Palace Road, Bengaluru 560052";
    const lbl = $("copy-addr-label");
    try {
      await navigator.clipboard.writeText(addr);
      lbl.textContent = "Address copied";
    } catch {
      lbl.textContent = "Palace Road, Bengaluru 560052";
    }
    setTimeout(() => { lbl.textContent = "Copy address"; }, 2400);
  });

  const passDialog = $("pass-dialog");
  if (typeof passDialog.showModal === "function") {
    $("open-folio-card").addEventListener("click", () => {
      passDialog.showModal();
      document.body.classList.add("dialog-open");
    });
    $("close-pass").addEventListener("click", () => passDialog.close());
    $("pass-itinerary").addEventListener("click", () => passDialog.close());
    passDialog.addEventListener("click", (e) => { if (e.target === passDialog) passDialog.close(); });
    passDialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));
  }

  /* 7. Personalize (#to-Guest-Name) & Link Builder */
  function personalize() {
    const hash = location.hash;
    if (!hash.startsWith("#to-") || hash.length > 500) return;
    try {
      const name = decodeURIComponent(hash.slice(4)).replace(/-+/g, " ").trim();
      if (!name || name.length > 70 || !/^[\p{L}\p{M}\p{N} .’']+$/u.test(name)) return;
      const greet = $("guest-greet");
      greet.textContent = `Dear ${name}, you are invited`;
      greet.hidden = false;
      $("hero-lead").textContent = `Dear ${name}, with the blessings of our families, we invite you to three candlelit days of turmeric, music, and sacred vows in Bengaluru.`;
      $("pass-greeting").textContent = `Dear ${name}`;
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
