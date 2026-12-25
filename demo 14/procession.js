"use strict";

/*
 * Rang Mahal — Animated Ceremonial Procession Panorama (HTML5 Canvas)
 * Hand-crafted royal Rajasthani silhouette procession gliding across the
 * sandstone ramparts: caparisoned elephant with howdah & chhatri, musicians,
 * Marwari horse, ornate palki palanquin, drifting marigold petals, and lanterns.
 */
window.mountProcession = function mountProcession(canvas) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  let w = 0;
  let h = 0;
  let scrollX = 0;
  let playing = true;
  let mood = "morning"; // morning | sunset | night
  let rafId = 0;
  let lastT = performance.now();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const petals = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 3 + Math.random() * 4.5,
    vy: 0.03 + Math.random() * 0.04,
    vx: -0.02 + Math.random() * 0.04,
    col: Math.random() < 0.55 ? "#f2a322" : Math.random() < 0.8 ? "#c8463e" : "#fbe6b2",
    rot: Math.random() * Math.PI * 2
  }));

  const lanterns = Array.from({ length: 14 }, (_, i) => ({
    x: (i / 14) + Math.random() * 0.05,
    y: 0.1 + Math.random() * 0.52,
    vy: 0.008 + Math.random() * 0.012,
    s: 0.7 + Math.random() * 0.6,
    p: Math.random() * Math.PI * 2
  }));

  function palette() {
    if (mood === "night") return { body: "#1d0c11", trim: "#f5cf7a", cloth: "#8f2230", glow: "#ffb84d", lantern: true };
    if (mood === "sunset") return { body: "#3d1216", trim: "#f6d488", cloth: "#b83f2f", glow: "#ffcf70", lantern: true };
    return { body: "#4b1219", trim: "#f3d284", cloth: "#174d56", glow: "#ffdf96", lantern: false };
  }

  function drawElephant(x, y, s, t, pal) {
    const bob = Math.sin(t * 4.2) * 3 * s;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(s, s);

    // Legs (alternating gentle stride)
    const swing = Math.sin(t * 4.2) * 6;
    ctx.fillStyle = pal.body;
    ctx.fillRect(-38 + swing * 0.5, -24, 15, 28);
    ctx.fillRect(-16 - swing * 0.5, -24, 15, 28);
    ctx.fillRect(10 + swing * 0.5, -24, 15, 28);
    ctx.fillRect(30 - swing * 0.5, -24, 15, 28);

    // Body + arched back
    ctx.beginPath();
    ctx.ellipse(0, -42, 46, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head + curving trunk
    ctx.beginPath();
    ctx.arc(46, -54, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.body;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(62, -50);
    ctx.quadraticCurveTo(78, -32 + Math.sin(t * 2.5) * 4, 68, -14);
    ctx.stroke();

    // Ivory tusk
    ctx.strokeStyle = "#f9f1e2";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(54, -46);
    ctx.quadraticCurveTo(70, -44, 76, -52);
    ctx.stroke();

    // Scalloped royal jhoole saddle cloth
    ctx.fillStyle = pal.cloth;
    ctx.beginPath();
    ctx.roundRect(-34, -64, 64, 34, [10, 10, 4, 4]);
    ctx.fill();
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Golden howdah canopy & finial
    ctx.fillStyle = pal.trim;
    ctx.fillRect(-20, -88, 36, 24);
    ctx.beginPath();
    ctx.arc(-2, -88, 22, Math.PI, 0, false);
    ctx.fill();
    ctx.fillStyle = pal.cloth;
    ctx.fillRect(-14, -84, 24, 16);
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, -110); ctx.lineTo(-2, -124);
    ctx.stroke();
    ctx.fillStyle = pal.trim;
    ctx.beginPath();
    ctx.arc(-2, -126, 4, 0, Math.PI * 2);
    ctx.fill();

    // Royal ear + painted forehead dot
    ctx.fillStyle = pal.cloth;
    ctx.beginPath();
    ctx.ellipse(34, -54, 9, 13, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.trim;
    ctx.beginPath();
    ctx.arc(54, -60, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHorse(x, y, s, t, pal) {
    const bob = Math.sin(t * 5.2 + 1.1) * 3.5 * s;
    const stride = Math.sin(t * 5.2 + 1.1) * 8;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(s, s);
    ctx.strokeStyle = pal.body;
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    // Legs
    ctx.beginPath();
    ctx.moveTo(-20, -24); ctx.lineTo(-24 - stride, 0);
    ctx.moveTo(-10, -24); ctx.lineTo(-6 + stride, 0);
    ctx.moveTo(16, -24); ctx.lineTo(14 + stride, 0);
    ctx.moveTo(22, -24); ctx.lineTo(28 - stride, 0);
    ctx.stroke();
    // Body, neck & proud head
    ctx.fillStyle = pal.body;
    ctx.beginPath();
    ctx.ellipse(0, -32, 26, 13, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(18, -36); ctx.lineTo(30, -68); ctx.lineTo(42, -62); ctx.lineTo(30, -32);
    ctx.closePath();
    ctx.fill();
    // Tail
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-24, -36); ctx.quadraticCurveTo(-40, -26, -34, -8);
    ctx.stroke();
    // Royal saddle & crimson saafa plume
    ctx.fillStyle = pal.cloth;
    ctx.fillRect(-14, -46, 26, 12);
    ctx.fillStyle = pal.trim;
    ctx.fillRect(-14, -36, 26, 3);
    ctx.beginPath();
    ctx.arc(33, -72, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMusician(x, y, s, t, pal, hasHorn) {
    const bob = Math.abs(Math.sin(t * 4.8 + x * 0.05)) * 3 * s;
    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(s, s);
    ctx.fillStyle = pal.body;
    ctx.fillRect(-7, -34, 6, 34);
    ctx.fillRect(2, -34, 6, 34);
    // Kurta & flaring hem
    ctx.beginPath();
    ctx.moveTo(-12, -22); ctx.lineTo(-9, -56); ctx.lineTo(9, -56); ctx.lineTo(12, -22);
    ctx.closePath();
    ctx.fill();
    // Head + royal saafa turban
    ctx.beginPath();
    ctx.arc(0, -66, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.trim;
    ctx.beginPath();
    ctx.ellipse(0, -73, 10, 5.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    if (hasHorn) {
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(6, -64); ctx.quadraticCurveTo(28, -72, 34, -92);
      ctx.stroke();
      ctx.fillStyle = pal.trim;
      ctx.beginPath();
      ctx.arc(34, -92, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = pal.cloth;
      ctx.fillRect(4, -50, 18, 12);
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(4, -50, 18, 12);
    }
    ctx.restore();
  }

  function drawPalki(x, y, s, t, pal) {
    const sway = Math.sin(t * 3.8) * 3.2 * s;
    ctx.save();
    ctx.translate(x, y + sway);
    ctx.scale(s, s);
    // Horizontal brass carrying pole
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-78, -50); ctx.lineTo(78, -50);
    ctx.stroke();
    // Front & rear bearers
    ctx.fillStyle = pal.body;
    [-64, 64].forEach((bx) => {
      ctx.fillRect(bx - 5, -34, 10, 34 - sway / s);
      ctx.fillRect(bx - 8, -58, 16, 26);
      ctx.beginPath(); ctx.arc(bx, -66, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.trim;
      ctx.beginPath(); ctx.ellipse(bx, -72, 8.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.body;
    });
    // Domed brass palki cabin
    ctx.fillStyle = pal.cloth;
    ctx.beginPath();
    ctx.roundRect(-34, -78, 68, 42, [8, 8, 2, 2]);
    ctx.fill();
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = pal.trim;
    ctx.beginPath();
    ctx.arc(0, -78, 28, Math.PI, 0, false);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -108, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw(nowMs) {
    const dt = Math.min((nowMs - lastT) / 1000, 0.05);
    lastT = nowMs;
    const t = nowMs / 1000;
    if (playing && !reduced.matches) {
      scrollX = (scrollX + dt * 36) % 920;
    }

    ctx.clearRect(0, 0, w, h);
    const pal = palette();

    // Floating sky lanterns (warm evening / sunset glow)
    if (pal.lantern) {
      lanterns.forEach((l) => {
        if (playing && !reduced.matches) {
          l.y -= l.vy * dt;
          if (l.y < -0.06) { l.y = 0.72; l.x = Math.random(); }
        }
        const lx = l.x * w + Math.sin(t * 0.9 + l.p) * 14;
        const ly = l.y * h;
        const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26 * l.s);
        glow.addColorStop(0, "rgba(255, 226, 148, 0.95)");
        glow.addColorStop(0.35, "rgba(245, 166, 70, 0.45)");
        glow.addColorStop(1, "rgba(245, 166, 70, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(lx - 28 * l.s, ly - 28 * l.s, 56 * l.s, 56 * l.s);
        ctx.fillStyle = "#ffe9ad";
        ctx.fillRect(lx - 3.5 * l.s, ly - 5 * l.s, 7 * l.s, 9 * l.s);
      });
    }

    // Rampart procession baseline (~84% down canvas)
    const groundY = h * 0.87;
    const unitScale = Math.max(0.56, Math.min(1.02, w / 1280));
    const period = 920;

    for (let rep = -1; rep <= Math.ceil(w / period) + 1; rep++) {
      const base = rep * period + scrollX;
      drawElephant(base + 140, groundY, unitScale, t, pal);
      drawMusician(base + 295, groundY, unitScale, t, pal, true);
      drawMusician(base + 355, groundY, unitScale, t, pal, false);
      drawHorse(base + 485, groundY, unitScale, t, pal);
      drawMusician(base + 595, groundY, unitScale, t, pal, false);
      drawPalki(base + 760, groundY, unitScale, t, pal);
    }

    // Drifting marigold & rose petals
    petals.forEach((p) => {
      if (!reduced.matches) {
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(t + p.rot) * 0.008) * dt;
        if (p.y > 1.05) { p.y = -0.04; p.x = Math.random(); }
        if (p.x < -0.04) p.x = 1.04;
        if (p.x > 1.04) p.x = -0.04;
      }
      ctx.save();
      ctx.translate(p.x * w, p.y * h);
      ctx.rotate(reduced.matches ? p.rot : t * 1.4 + p.rot);
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    if (!reduced.matches) rafId = requestAnimationFrame(draw);
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    w = r.width;
    h = r.height;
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

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !rafId && !reduced.matches) {
      lastT = performance.now();
      rafId = requestAnimationFrame(draw);
    }
  });

  if (!rafId) rafId = requestAnimationFrame(draw);

  return {
    setMood(m) { mood = m; if (reduced.matches) draw(performance.now()); },
    setPlaying(on) { playing = Boolean(on); },
    shower() {
      petals.forEach((p) => { p.y = Math.random() * 0.4; p.vy = 0.08 + Math.random() * 0.08; });
      if (reduced.matches) draw(performance.now());
    }
  };
};
