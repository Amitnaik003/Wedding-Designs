"use strict";

/*
 * Interactive Bengaluru Night-Sky Planisphere (12.97° N, 77.59° E)
 * HTML5 Canvas rotating celestial chart with real constellation geometry,
 * Arundhati & Vasistha binary highlight, hover/click inspection readout,
 * time-dial rotation, and localStorage-persisted guest Blessing Stars.
 */
window.mountPlanisphere = function mountPlanisphere(canvas, callbacks = {}) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const CONSTELLATIONS = [
    {
      id: "saptarishi",
      name: "Saptarishi · Ursa Major",
      nakshatra: "Arundhati & Vasistha",
      lore: "The twin stars at the bend of the handle orbit one another around a shared center — shown to Ananya & Arjun right after the vows as a promise of equal partnership.",
      mag: "2.23 / 3.99",
      stars: [
        { x: -0.26, y: -0.34, r: 2.8, label: "Dubhe" },
        { x: -0.18, y: -0.24, r: 2.4 },
        { x: -0.05, y: -0.22, r: 2.2 },
        { x: -0.03, y: -0.35, r: 2.2 },
        { x: 0.08, y: -0.37, r: 2.5 },
        { x: 0.19, y: -0.43, r: 3.1, twin: true, label: "Vasistha & Arundhati" },
        { x: 0.32, y: -0.41, r: 2.6, label: "Alkaid" }
      ],
      edges: [[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]],
      accent: "#f2b5b2"
    },
    {
      id: "mrigashira",
      name: "Mrigashira · Orion",
      nakshatra: "Muhurtham Guiding Star",
      lore: "The radiant hunter rises across the winter Bengaluru sky each February, its three-star belt pointing straight toward Sirius and Rohini.",
      mag: "0.18 (Rigel)",
      stars: [
        { x: -0.44, y: 0.14, r: 3.0, label: "Betelgeuse" },
        { x: -0.28, y: 0.12, r: 2.7 },
        { x: -0.39, y: 0.25, r: 2.3 },
        { x: -0.35, y: 0.26, r: 2.3 },
        { x: -0.31, y: 0.27, r: 2.3 },
        { x: -0.46, y: 0.41, r: 2.6 },
        { x: -0.25, y: 0.40, r: 3.1, label: "Rigel" }
      ],
      edges: [[0,1],[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[5,6]],
      accent: "#9fd6e6"
    },
    {
      id: "rohini",
      name: "Rohini · Taurus",
      nakshatra: "Star of Growth & Blessing",
      lore: "Anchored by warm amber Aldebaran, Rohini is revered in South Indian muhurtham calendars for warmth, abundance, and quiet grace.",
      mag: "0.86 (Aldebaran)",
      stars: [
        { x: -0.58, y: -0.05, r: 3.1, label: "Aldebaran" },
        { x: -0.52, y: -0.02, r: 2.1 },
        { x: -0.47, y: 0.01, r: 2.1 },
        { x: -0.54, y: -0.10, r: 2.1 },
        { x: -0.62, y: -0.15, r: 2.2 },
        { x: -0.42, y: -0.16, r: 2.3 }
      ],
      edges: [[4,3],[3,0],[0,1],[1,2],[2,5],[0,5]],
      accent: "#f5d79b"
    },
    {
      id: "simha",
      name: "Simha · Leo",
      nakshatra: "Magha & Purva Phalguni",
      lore: "Shaped like a soaring brass sickle above the eastern horizon in February, heralding music, courage, and festive gatherings.",
      mag: "1.35 (Regulus)",
      stars: [
        { x: 0.34, y: 0.16, r: 3.0, label: "Regulus" },
        { x: 0.31, y: 0.06, r: 2.2 },
        { x: 0.38, y: -0.02, r: 2.5 },
        { x: 0.45, y: 0.0, r: 2.1 },
        { x: 0.49, y: 0.06, r: 2.0 },
        { x: 0.56, y: 0.14, r: 2.4 },
        { x: 0.61, y: 0.23, r: 2.7, label: "Denebola" }
      ],
      edges: [[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[6,0]],
      accent: "#f5e0ad"
    },
    {
      id: "kasyapi",
      name: "Cassiopeia",
      nakshatra: "Northern Crown",
      lore: "A timeless golden W wheeling steadily around Polaris across the northern horizon — a compass marker visible throughout the wedding weekend.",
      mag: "2.24 (Schedar)",
      stars: [
        { x: -0.20, y: -0.62, r: 2.4 },
        { x: -0.10, y: -0.55, r: 2.6, label: "Schedar" },
        { x: 0.0, y: -0.63, r: 2.5 },
        { x: 0.09, y: -0.54, r: 2.3 },
        { x: 0.18, y: -0.62, r: 2.2 }
      ],
      edges: [[0,1],[1,2],[2,3],[3,4]],
      accent: "#c5e4ee"
    },
    {
      id: "mithuna",
      name: "Mithuna · Gemini",
      nakshatra: "Punarvasu · Twin Lights",
      lore: "Castor and Pollux shine side by side near zenith in February evenings — celebrating companionship, conversation, and joyful travel.",
      mag: "1.14 (Pollux)",
      stars: [
        { x: 0.06, y: 0.16, r: 2.8, label: "Castor" },
        { x: 0.15, y: 0.19, r: 3.0, label: "Pollux" },
        { x: 0.04, y: 0.31, r: 2.2 },
        { x: 0.14, y: 0.35, r: 2.2 },
        { x: 0.0, y: 0.45, r: 2.3 },
        { x: 0.11, y: 0.49, r: 2.4 }
      ],
      edges: [[0,1],[0,2],[2,4],[1,3],[3,5]],
      accent: "#9fd6e6"
    }
  ];

  // Background ambient star coordinates inside the planisphere wheel
  const bgStars = Array.from({ length: 190 }, (_, i) => {
    const a = (i * 2.39996) % (Math.PI * 2);
    const r = Math.sqrt((i + 0.5) / 190) * 0.94;
    return {
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      s: 0.65 + (i % 5) * 0.32,
      p: i * 0.7
    };
  });

  const STORAGE_KEY = "arundhati-wish-stars";
  let wishStars = [];
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) wishStars = saved.slice(0, 24);
  } catch (_) {}

  let hourOffset = 5.5; // 11:30 PM IST (Saptarishi high and luminous)
  let playing = false;
  let showLines = true;
  let showLabels = true;
  let selectedId = "saptarishi";
  let placingWishText = "";
  let w = 0;
  let h = 0;
  let rafId = 0;
  let lastT = performance.now();

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function saveWishes() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(wishStars)); } catch (_) {}
  }

  function formatTime(hrs) {
    const totalMins = Math.round(((18 + hrs) % 24) * 60);
    const hh24 = Math.floor(totalMins / 60);
    const mm = totalMins % 60;
    const suffix = hh24 >= 12 ? "PM" : "AM";
    const hh12 = ((hh24 + 11) % 12) + 1;
    return `${hh12}:${String(mm).padStart(2, "0")} ${suffix} IST`;
  }

  function rotPoint(x, y, ang) {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    return { x: x * c - y * s, y: x * s + y * c };
  }

  function computeAltAz(c) {
    const ang = ((hourOffset - 5.5) / 12) * Math.PI * 0.92;
    const sum = c.stars.reduce((acc, s) => ({ x: acc.x + s.x, y: acc.y + s.y }), { x: 0, y: 0 });
    const cx = sum.x / c.stars.length;
    const cy = sum.y / c.stars.length;
    const p = rotPoint(cx, cy, ang);
    const dist = Math.min(0.95, Math.hypot(p.x, p.y));
    const alt = Math.max(12, Math.round((1 - dist) * 86 + 6));
    const deg = (Math.atan2(p.x, -p.y) * 180 / Math.PI + 360) % 360;
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return { alt, az: dirs[Math.round(deg / 45) % 8], azDeg: Math.round(deg) };
  }

  function emitSelection(id) {
    const c = CONSTELLATIONS.find((x) => x.id === id) || CONSTELLATIONS[0];
    const { alt, az, azDeg } = computeAltAz(c);
    callbacks.onSelect?.({ ...c, alt, az, azDeg, timeText: formatTime(hourOffset) });
  }

  function draw(nowMs) {
    const dt = Math.min((nowMs - lastT) / 1000, 0.05);
    lastT = nowMs;
    if (playing && !reduced.matches) {
      hourOffset = (hourOffset + dt * 0.45) % 12;
      callbacks.onTime?.(hourOffset, formatTime(hourOffset));
      emitSelection(selectedId);
    }

    const size = Math.min(w, h);
    const cx = w / 2;
    const cy = h / 2;
    const rad = size * 0.43;
    const ang = ((hourOffset - 5.5) / 12) * Math.PI * 0.92;
    const t = nowMs / 1000;

    ctx.clearRect(0, 0, w, h);

    // Subtle outer brass astrolabe glow
    const skyGrad = ctx.createRadialGradient(cx, cy - rad * 0.2, rad * 0.1, cx, cy, rad * 1.15);
    skyGrad.addColorStop(0, "#152a52");
    skyGrad.addColorStop(0.62, "#0b1630");
    skyGrad.addColorStop(1, "#050b18");

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fillStyle = skyGrad;
    ctx.fill();
    ctx.clip();

    // Subtle concentric altitude & azimuth reticle grid
    ctx.strokeStyle = "rgba(159, 214, 230, 0.16)";
    ctx.lineWidth = 1;
    [0.33, 0.66].forEach((f) => {
      ctx.beginPath();
      ctx.arc(cx, cy, rad * f, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(cx - rad, cy); ctx.lineTo(cx + rad, cy);
    ctx.moveTo(cx, cy - rad); ctx.lineTo(cx, cy + rad);
    ctx.stroke();

    // Dashed golden ecliptic arc
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang * 0.35 + 0.28);
    ctx.setLineDash([4, 7]);
    ctx.strokeStyle = "rgba(223, 192, 126, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, rad * 0.12, rad * 0.96, rad * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Rotating ambient starfield
    bgStars.forEach((s) => {
      const p = rotPoint(s.x, s.y, ang);
      const twinkle = reduced.matches ? 0.72 : 0.45 + 0.4 * Math.sin(t * 2.1 + s.p);
      ctx.fillStyle = `rgba(218, 240, 250, ${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(cx + p.x * rad, cy + p.y * rad, s.s, 0, Math.PI * 2);
      ctx.fill();
    });

    // Constellations
    CONSTELLATIONS.forEach((c) => {
      const isSel = c.id === selectedId;
      const pts = c.stars.map((s) => {
        const p = rotPoint(s.x, s.y, ang);
        return { sx: cx + p.x * rad, sy: cy + p.y * rad, raw: s };
      });

      if (showLines) {
        ctx.save();
        ctx.strokeStyle = isSel ? c.accent : "rgba(223, 192, 126, 0.44)";
        ctx.lineWidth = isSel ? 1.8 : 1.05;
        ctx.beginPath();
        c.edges.forEach(([a, b]) => {
          ctx.moveTo(pts[a].sx, pts[a].sy);
          ctx.lineTo(pts[b].sx, pts[b].sy);
        });
        ctx.stroke();
        ctx.restore();
      }

      pts.forEach((pt) => {
        const { sx, sy, raw } = pt;
        if (raw.twin) {
          // Highlight Arundhati & Vasistha binary pair
          const pulse = reduced.matches ? 1 : 0.9 + Math.sin(t * 3.2) * 0.16;
          ctx.save();
          ctx.strokeStyle = "#f5e0ad";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(sx, sy, 12 * pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#f2b5b2";
          ctx.beginPath();
          ctx.arc(sx - 3.6, sy + 1.5, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#dff6fc";
          ctx.beginPath();
          ctx.arc(sx + 3.6, sy - 1.5, 3.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = isSel ? "#fff2cd" : "#d8edf5";
          ctx.beginPath();
          ctx.arc(sx, sy, isSel ? raw.r + 0.9 : raw.r, 0, Math.PI * 2);
          ctx.fill();
        }
        if (showLabels && raw.label && (isSel || raw.twin)) {
          ctx.font = "600 10.5px Outfit, system-ui, sans-serif";
          ctx.fillStyle = isSel ? "#f7e3b3" : "rgba(214, 236, 245, 0.85)";
          ctx.fillText(raw.label, sx + (raw.twin ? 15 : 8), sy + 3);
        }
      });

      if (showLabels) {
        const anchor = pts[0];
        ctx.font = isSel ? "700 10.5px Outfit, system-ui, sans-serif" : "600 9.5px Outfit, system-ui, sans-serif";
        ctx.fillStyle = isSel ? "#f5e0ad" : "rgba(159, 214, 230, 0.78)";
        ctx.fillText(c.name.split("·")[0].trim().toUpperCase(), anchor.sx - 10, anchor.sy - 16);
      }
    });

    // Guest Blessing Stars (local browser storage)
    wishStars.forEach((ws, idx) => {
      const p = rotPoint(ws.x, ws.y, ang);
      const sx = cx + p.x * rad;
      const sy = cy + p.y * rad;
      const pulse = reduced.matches ? 1 : 0.85 + Math.sin(t * 2.8 + idx) * 0.25;
      ctx.save();
      ctx.strokeStyle = "rgba(247, 227, 179, 0.8)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx - 6 * pulse, sy); ctx.lineTo(sx + 6 * pulse, sy);
      ctx.moveTo(sx, sy - 6 * pulse); ctx.lineTo(sx, sy + 6 * pulse);
      ctx.stroke();
      ctx.fillStyle = "#ffeab5";
      ctx.beginPath();
      ctx.arc(sx, sy, 2.7, 0, Math.PI * 2);
      ctx.fill();
      if (ws.word) {
        ctx.font = "600 10.5px Outfit, system-ui, sans-serif";
        ctx.fillStyle = "#fae7ba";
        ctx.fillText(ws.word, sx + 9, sy + 3);
      }
      ctx.restore();
    });

    ctx.restore();

    // Outer engraved brass bezel + degree ticks
    ctx.strokeStyle = "#dfc07e";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(223, 192, 126, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, rad + 10, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const major = i % 6 === 0;
      ctx.strokeStyle = major ? "rgba(247, 227, 179, 0.85)" : "rgba(223, 192, 126, 0.36)";
      ctx.lineWidth = major ? 1.5 : 0.9;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      ctx.lineTo(cx + Math.cos(a) * (rad + (major ? 10 : 5)), cy + Math.sin(a) * (rad + (major ? 10 : 5)));
      ctx.stroke();
    }

    // Cardinal brass compass markers
    ctx.fillStyle = "#f5e0ad";
    ctx.font = "700 11px Outfit, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("N", cx, cy - rad - 22);
    ctx.fillText("S", cx, cy + rad + 22);
    ctx.fillText("E", cx + rad + 22, cy);
    ctx.fillText("W", cx - rad - 22, cy);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    if (playing || !reduced.matches) {
      rafId = requestAnimationFrame(draw);
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduced.matches) draw(performance.now());
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const size = Math.min(w, h);
    const cx = w / 2;
    const cy = h / 2;
    const rad = size * 0.43;
    const dx = px - cx;
    const dy = py - cy;
    if (Math.hypot(dx, dy) > rad) return;

    const ang = ((hourOffset - 5.5) / 12) * Math.PI * 0.92;
    const inv = rotPoint(dx / rad, dy / rad, -ang);

    if (placingWishText) {
      wishStars.push({ x: inv.x, y: inv.y, word: placingWishText });
      if (wishStars.length > 24) wishStars.shift();
      saveWishes();
      placingWishText = "";
      callbacks.onWishPlaced?.(wishStars.length);
      if (reduced.matches) draw(performance.now());
      return;
    }

    // Hit-test nearest constellation
    let bestId = selectedId;
    let bestDist = 0.2;
    CONSTELLATIONS.forEach((c) => {
      c.stars.forEach((s) => {
        const d = Math.hypot(s.x - inv.x, s.y - inv.y);
        if (d < bestDist) {
          bestDist = d;
          bestId = c.id;
        }
      });
    });
    if (bestId !== selectedId) {
      selectedId = bestId;
      emitSelection(selectedId);
      if (reduced.matches) draw(performance.now());
    }
  });

  emitSelection(selectedId);
  callbacks.onTime?.(hourOffset, formatTime(hourOffset));
  callbacks.onWishCount?.(wishStars.length);
  if (!rafId) rafId = requestAnimationFrame(draw);

  return {
    setHour(hrs) {
      hourOffset = Math.max(0, Math.min(12, Number(hrs) || 0));
      callbacks.onTime?.(hourOffset, formatTime(hourOffset));
      emitSelection(selectedId);
      if (reduced.matches) draw(performance.now());
    },
    setPlaying(on) {
      playing = Boolean(on);
      if (playing && !rafId) {
        lastT = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    },
    setShowLines(on) { showLines = Boolean(on); if (reduced.matches) draw(performance.now()); },
    setShowLabels(on) { showLabels = Boolean(on); if (reduced.matches) draw(performance.now()); },
    selectConstellation(id) {
      selectedId = id;
      emitSelection(selectedId);
      if (reduced.matches) draw(performance.now());
    },
    armWish(word) {
      placingWishText = String(word || "").trim().slice(0, 16);
    },
    releaseCenterWish(word) {
      const clean = String(word || "").trim().slice(0, 16) || "Joy";
      const a = Math.random() * Math.PI * 2;
      const r = 0.15 + Math.random() * 0.62;
      wishStars.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, word: clean });
      if (wishStars.length > 24) wishStars.shift();
      saveWishes();
      placingWishText = "";
      callbacks.onWishPlaced?.(wishStars.length);
      if (reduced.matches) draw(performance.now());
    },
    clearWishes() {
      wishStars = [];
      saveWishes();
      callbacks.onWishCount?.(0);
      if (reduced.matches) draw(performance.now());
    },
    getWishCount: () => wishStars.length
  };
};
