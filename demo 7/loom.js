"use strict";

/*
 * Interactive Kanchipuram Gold Zari Handloom (HTML5 2D Canvas).
 * Guests move their pointer or drag across stretched warp threads to pluck
 * them with damped spring physics while leaving shimmering woven zari motifs.
 */
window.mountSilkLoom = function mountSilkLoom(canvas, callbacks = {}) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const palettes = {
    kumkum: { bg1: "#581111", bg2: "#8a1e18", warp: "#f3c76c", warpGlow: "#ffebb2", weft: "#6d1414" },
    emerald: { bg1: "#0c2b21", bg2: "#164937", warp: "#ecc169", warpGlow: "#fff0bf", weft: "#10392b" },
    tussar: { bg1: "#dfd0b4", bg2: "#cbb692", warp: "#8c5c20", warpGlow: "#cfa049", weft: "#e9dcc4" }
  };

  let silkKey = "kumkum";
  let pattern = "temple";
  let width = 800;
  let height = 280;
  let dpr = 1;
  let threads = [];
  let shuttle = { active: false, x: -40, speed: 0 };
  let pointer = { x: -999, y: -999, vx: 0, active: false };
  let visible = true;
  let rafId = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function initThreads() {
    const spacing = width < 520 ? 18 : 22;
    const count = Math.max(18, Math.floor(width / spacing));
    threads = Array.from({ length: count }, (_, i) => ({
      baseX: ((i + 0.5) / count) * width,
      offset: 0,
      vel: 0,
      glow: 0,
      phase: i * 0.28
    }));
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initThreads();
    draw();
  }

  function pluckAt(x, strength = 14) {
    threads.forEach((th) => {
      const dist = Math.abs(th.baseX - x);
      if (dist < 42) {
        const force = (1 - dist / 42) * strength;
        th.vel += (th.baseX >= x ? 1 : -1) * force;
        th.glow = Math.min(1, th.glow + (1 - dist / 42) * 0.9);
      }
    });
    ensureLoop();
  }

  function passShuttle() {
    shuttle = { active: true, x: -24, speed: Math.max(680, width * 0.95) };
    callbacks.onShuttle?.();
    ensureLoop();
  }

  function drawTempleMotif(cx, cy, size, col, alpha) {
    ctx.save();
    ctx.strokeStyle = col;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size);
    ctx.lineTo(cx + size * 0.85, cy);
    ctx.lineTo(cx, cy + size);
    ctx.lineTo(cx - size * 0.85, cy);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.45);
    ctx.lineTo(cx + size * 0.4, cy);
    ctx.lineTo(cx, cy + size * 0.45);
    ctx.lineTo(cx - size * 0.4, cy);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function drawLotusMotif(cx, cy, size, col, alpha) {
    ctx.save();
    ctx.strokeStyle = col;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.15;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(size * 0.42, -size * 0.25, size * 0.88, 0);
      ctx.quadraticCurveTo(size * 0.42, size * 0.25, 0, 0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPeacockMotif(cx, cy, size, col, alpha) {
    ctx.save();
    ctx.strokeStyle = col;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, size * 0.72, size * 0.46, Math.PI / 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function draw() {
    const pal = palettes[silkKey] || palettes.kumkum;
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, pal.bg1);
    bg.addColorStop(0.5, pal.bg2);
    bg.addColorStop(1, pal.bg1);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle horizontal silk weft sheen
    ctx.save();
    ctx.strokeStyle = pal.weft;
    ctx.globalAlpha = silkKey === "tussar" ? 0.35 : 0.28;
    ctx.lineWidth = 1;
    for (let y = 8; y < height; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    // Woven Top & Bottom Zari Borders
    ctx.fillStyle = pal.warp;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(0, 0, width, 4);
    ctx.fillRect(0, height - 4, width, 4);
    ctx.globalAlpha = 1;

    // Background Zari Repeating Motifs
    const stepX = 76;
    const rowYs = [height * 0.24, height * 0.5, height * 0.76];
    rowYs.forEach((ry, ri) => {
      for (let x = ri % 2 ? stepX / 2 : 0; x < width + stepX; x += stepX) {
        let boost = 0;
        for (let i = 0; i < threads.length; i++) {
          if (Math.abs(threads[i].baseX - x) < 28) boost = Math.max(boost, threads[i].glow);
        }
        const alpha = (silkKey === "tussar" ? 0.2 : 0.16) + boost * 0.52;
        if (pattern === "temple") drawTempleMotif(x, ry, 18 + boost * 4, pal.warpGlow, alpha);
        else if (pattern === "lotus") drawLotusMotif(x, ry, 17 + boost * 4, pal.warpGlow, alpha);
        else drawPeacockMotif(x, ry, 18 + boost * 4, pal.warpGlow, alpha);
      }
    });

    // Stretched vibrating metallic gold warp threads
    threads.forEach((th) => {
      const grad = ctx.createLinearGradient(th.baseX, 0, th.baseX, height);
      grad.addColorStop(0, pal.warp);
      grad.addColorStop(0.5, th.glow > 0.15 ? pal.warpGlow : pal.warp);
      grad.addColorStop(1, pal.warp);
      ctx.strokeStyle = grad;
      ctx.globalAlpha = 0.28 + th.glow * 0.68;
      ctx.lineWidth = 1 + th.glow * 1.4;
      ctx.beginPath();
      ctx.moveTo(th.baseX, 0);
      ctx.quadraticCurveTo(th.baseX + th.offset, height * 0.5, th.baseX, height);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // Animated Brass Weaving Shuttle
    if (shuttle.active) {
      ctx.save();
      ctx.translate(shuttle.x, height * 0.5);
      const sg = ctx.createLinearGradient(-34, 0, 34, 0);
      sg.addColorStop(0, "transparent");
      sg.addColorStop(0.5, pal.warpGlow);
      sg.addColorStop(1, "transparent");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.quadraticCurveTo(0, -11, 36, 0);
      ctx.quadraticCurveTo(0, 11, -36, 0);
      ctx.fill();
      ctx.restore();
    }
  }

  let lastTs = performance.now();
  function step(ts) {
    rafId = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min((ts - lastTs) / 1000, 0.04);
    lastTs = ts;

    let moving = false;
    if (shuttle.active) {
      const prevX = shuttle.x;
      shuttle.x += shuttle.speed * dt;
      threads.forEach((th) => {
        if (th.baseX >= prevX && th.baseX <= shuttle.x) {
          th.vel += (Math.sin(th.phase) > 0 ? 1 : -1) * 18;
          th.glow = 1.0;
        }
      });
      if (shuttle.x > width + 50) shuttle.active = false;
      moving = true;
    }

    threads.forEach((th) => {
      if (reduced.matches) {
        th.offset = 0;
        th.vel = 0;
        th.glow *= 0.85;
        return;
      }
      // Spring-damper physics
      const spring = -th.offset * 180;
      th.vel += spring * dt;
      th.vel *= Math.pow(0.06, dt);
      th.offset += th.vel * dt * 6;
      th.glow = Math.max(0, th.glow - dt * 0.72);
      if (Math.abs(th.offset) > 0.15 || Math.abs(th.vel) > 0.2 || th.glow > 0.01) {
        moving = true;
      }
    });

    draw();
    if (moving) rafId = requestAnimationFrame(step);
  }

  function ensureLoop() {
    if (!rafId && visible && !document.hidden) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(step);
    }
  }

  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const vx = Math.abs(x - pointer.x);
    pointer = { x, y, vx, active: true };
    pluckAt(x, Math.min(20, 6 + vx * 0.45));
  });
  canvas.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect();
    pluckAt(e.clientX - r.left, 22);
    callbacks.onPluck?.();
  });
  canvas.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const io = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible) ensureLoop();
  }, { threshold: 0.05 });
  io.observe(canvas);

  return {
    setSilk(k) {
      silkKey = palettes[k] ? k : "kumkum";
      draw();
    },
    setPattern(p) {
      pattern = ["temple", "lotus", "peacock"].includes(p) ? p : "temple";
      passShuttle();
    },
    passShuttle
  };
};
