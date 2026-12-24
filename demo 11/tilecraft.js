"use strict";

/*
 * Athangudi Heritage Tile Studio (HTML5 Canvas)
 * Guests compose their own handmade South Indian glazed courtyard tile
 * keepsake across 3 motifs, 4 mineral pigments, and 3 grid symmetries,
 * with live glossy enamel sheen and instant PNG export.
 */
window.mountTileStudio = function mountTileStudio(canvas) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const PALETTES = {
    terracotta: { base: "#f6eddc", primary: "#b84a32", secondary: "#1d5a52", gold: "#c69236", grout: "#d8c4a6" },
    jade: { base: "#eef3ef", primary: "#1d5a52", secondary: "#c69236", gold: "#b84a32", grout: "#c3d2cc" },
    saffron: { base: "#faf3e0", primary: "#c47d1e", secondary: "#913221", gold: "#1d5a52", grout: "#dfd0ad" },
    indigo: { base: "#eef2f6", primary: "#1b3a63", secondary: "#b84a32", gold: "#c69236", grout: "#c3cdd9" }
  };

  let motif = "lotus";
  let pigment = "terracotta";
  let gridCount = 2; // 1, 2, or 4
  let sheenX = 0.35;
  let sheenY = 0.28;

  function drawSingleTile(x, y, s, p) {
    const cx = x + s / 2;
    const cy = y + s / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 1.5, y + 1.5, s - 3, s - 3);
    ctx.clip();

    ctx.fillStyle = p.base;
    ctx.fillRect(x, y, s, s);

    // Subtle hairline double border
    ctx.strokeStyle = p.primary;
    ctx.lineWidth = Math.max(1.5, s * 0.02);
    ctx.strokeRect(x + s * 0.045, y + s * 0.045, s * 0.91, s * 0.91);

    if (motif === "lotus") {
      // Corner quarter-petals so 2x2 / 4x4 grids interlock into full blooms!
      ctx.fillStyle = p.secondary;
      [[x, y], [x + s, y], [x + s, y + s], [x, y + s]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, s * 0.26, 0, Math.PI * 2);
        ctx.fill();
      });
      // 8-petal Athangudi lotus
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((i * Math.PI) / 4);
        ctx.fillStyle = i % 2 === 0 ? p.primary : p.secondary;
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.06);
        ctx.quadraticCurveTo(s * 0.14, -s * 0.24, 0, -s * 0.4);
        ctx.quadraticCurveTo(-s * 0.14, -s * 0.24, 0, -s * 0.06);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = p.gold;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.095, 0, Math.PI * 2);
      ctx.fill();
    } else if (motif === "mayura") {
      // Geometric peacock chevron star
      ctx.fillStyle = p.primary;
      ctx.beginPath();
      ctx.moveTo(cx, y + s * 0.08);
      ctx.lineTo(x + s * 0.92, cy);
      ctx.lineTo(cx, y + s * 0.92);
      ctx.lineTo(x + s * 0.08, cy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = p.base;
      ctx.beginPath();
      ctx.moveTo(cx, y + s * 0.22);
      ctx.lineTo(x + s * 0.78, cy);
      ctx.lineTo(cx, y + s * 0.78);
      ctx.lineTo(x + s * 0.22, cy);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = p.secondary;
      ctx.lineWidth = Math.max(1.6, s * 0.032);
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.19, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = p.gold;
      [[cx, y + s * 0.08], [x + s * 0.92, cy], [cx, y + s * 0.92], [x + s * 0.08, cy], [cx, cy]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, s * 0.055, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // Heritage 8-point kolam star
      ctx.fillStyle = p.secondary;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const r = i % 2 === 0 ? s * 0.43 : s * 0.18;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = p.primary;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.17, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = p.gold;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.075, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function render() {
    const w = canvas.width;
    const h = canvas.height;
    const p = PALETTES[pigment] || PALETTES.terracotta;
    ctx.fillStyle = p.grout;
    ctx.fillRect(0, 0, w, h);

    const s = w / gridCount;
    for (let gy = 0; gy < gridCount; gy++) {
      for (let gx = 0; gx < gridCount; gx++) {
        drawSingleTile(gx * s, gy * s, s, p);
      }
    }

    // Handmade wet-enamel glaze highlight following cursor
    const sheen = ctx.createRadialGradient(w * sheenX, h * sheenY, w * 0.04, w * sheenX, h * sheenY, w * 0.65);
    sheen.addColorStop(0, "rgba(255, 252, 240, 0.24)");
    sheen.addColorStop(1, "rgba(255, 252, 240, 0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
  }

  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    sheenX = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    sheenY = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    render();
  });

  render();

  return {
    setMotif(m) { motif = m; render(); },
    setPigment(pg) { pigment = pg; render(); },
    setGrid(g) { gridCount = Number(g) || 2; render(); },
    exportPng() {
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `ananya-arjun-athangudi-${motif}-${pigment}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };
};
