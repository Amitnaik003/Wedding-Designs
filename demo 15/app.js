"use strict";

(() => {
  const EVENT_START = new Date("2027-02-14T10:12:00+05:30");

  const EVENTS = {
    ganesh: { title: "Ganesh Puja — Ananya & Arjun", start: "20270212T030000Z", end: "20270212T050000Z", location: "Rao Residence Courtyard, Basavanagudi, Bengaluru 560004", details: "Auspicious beginning with family blessings." },
    mehendi: { title: "Mehendi — Ananya & Arjun", start: "20270212T103000Z", end: "20270212T133000Z", location: "Jasmine Terrace, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Sage green & dusty rose · Afternoon henna and music." },
    haldi: { title: "Haldi — Ananya & Arjun", start: "20270213T043000Z", end: "20270213T073000Z", location: "Courtyard Lawns, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Shades of marigold & ivory · Morning turmeric ritual." },
    sangeet: { title: "Sangeet Sandhya — Ananya & Arjun", start: "20270213T133000Z", end: "20270213T173000Z", location: "Palace Lawns, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Music, dances, and dinner under the lanterns." },
    baraat: { title: "Baraat & Nikasi — Ananya & Arjun", start: "20270214T034500Z", end: "20270214T044200Z", location: "East Gate, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Ceremonial wedding procession with dhol and brass." },
    wedding: { title: "Panigrahan Sanskar — Ananya & Arjun", start: "20270214T044200Z", end: "20270214T084200Z", location: "Main Mantap, Mallige Gardens, Palace Road, Bengaluru 560052", details: "Sacred wedding ceremony followed by lunch." }
  };

  const MOMENTS = [
    { src: "assets/moment-steps.jpg", title: "Courtyard Laughter", alt: "Ananya and Arjun laughing together on sunlit sandstone courtyard steps" },
    { src: "assets/moment-corridor.jpg", title: "Under the Marigolds", alt: "Ananya and Arjun walking hand in hand beneath marigold garlands" },
    { src: "assets/moment-terrace.jpg", title: "Sunset Terrace", alt: "Ananya and Arjun on the carved stone haveli terrace at sunset with diyas" },
    { src: "assets/moment-doorway.jpg", title: "Haveli Evenings", alt: "Ananya and Arjun celebrating together inside the heritage haveli" }
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Hash personalization (#to-Priya-Sharma) — preserve when clicking in-page anchor links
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

  // Smooth scroll cues without clobbering #to-Guest-Name hash
  $$(".scroll-cue, .skip-link").forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // Soft Raga-inspired Web Audio chime & tanpura pulse
  let actx = null;
  let audioOn = false;
  let timer = 0;
  function playChime(freq = 392, dur = 3.4) {
    if (!actx) return;
    const now = actx.currentTime;
    [1, 1.5, 2].forEach((m, i) => {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = i === 0 ? "triangle" : "sine";
      o.frequency.setValueAtTime(freq * m, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.036 / (i + 1), now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur - i * 0.5);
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
        const notes = [293.66, 369.99, 440, 587.33, 440];
        let i = 0;
        playChime(293.66, 3.6);
        timer = window.setInterval(() => {
          if (audioOn && !document.hidden) playChime(notes[i++ % notes.length], 3.1);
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

  // Elephant Procession Gate Reveal
  const gate = $("#gate-overlay");
  const openDoors = () => {
    if (gate) {
      gate.classList.add("is-open");
      gate.setAttribute("inert", "");
    }
    document.body.classList.remove("doors-closed");
    showerPetals(28);
    setTimeout(() => $(".scroll-cue")?.focus({ preventScroll: true }), 420);
  };
  $("#open-doors")?.addEventListener("click", openDoors);
  $("#open-doors-pill")?.addEventListener("click", openDoors);
  $("#replay-doors")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (gate) {
      gate.removeAttribute("inert");
      gate.classList.remove("is-open");
    }
    document.body.classList.add("doors-closed");
    setTimeout(() => $("#open-doors")?.focus({ preventScroll: true }), 420);
  });

  // Scroll-reveal sections
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  $$(".reveal").forEach((el) => io.observe(el));

  // Subtle parallax zoom on hero sketch
  const hero = $("#top");
  const heroArt = $("#hero-art");
  function onScroll() {
    if (!hero || !heroArt) return;
    const p = Math.max(0, Math.min(1, (window.scrollY || 0) / (hero.offsetHeight || 800)));
    heroArt.style.transform = `scale(${(1 + p * 0.08).toFixed(3)})`;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Marigold, jasmine, and pink rose petal confetti
  function showerPetals(count = 36) {
    const layer = $("#confetti-layer");
    if (!layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#f4a522", "#e88da0", "#fffdf6", "#c95b48", "#f6cb5a"];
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

  // Gold-foil scratch card
  const scratch = typeof window.mountScratchCard === "function"
    ? window.mountScratchCard($("#scratch-canvas"), () => {
        const rb = $("#reveal-btn");
        if (rb) rb.hidden = true;
        showerPetals(44);
        if (audioOn) playChime(587.33, 3.2);
      })
    : null;
  $("#reveal-btn")?.addEventListener("click", () => scratch?.reveal());

  // Live countdown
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

  // Google Calendar URLs & .ics export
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
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Haveli//Ananya and Arjun//EN", "CALSCALE:GREGORIAN"];
    Object.values(EVENTS).forEach((ev, i) => lines.push(
      "BEGIN:VEVENT",
      `UID:haveli-${i}-${ev.start}@aa`,
      "DTSTAMP:20261224T170000Z",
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
    a.download = "ananya-arjun-haveli.ics";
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
