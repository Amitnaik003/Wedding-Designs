"use strict";

/*
 * Patrika Letterpress Foil Proof Press (HTML5 Canvas)
 * Live cursor-reactive specular metallic foil shimmer across a blind-debossed
 * wedding monograph keepsake edition card with PNG export.
 */
window.mountLetterpress = function mountLetterpress(canvas) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const STOCKS = {
    cotton: { bg: "#faf6ee", edge: "#dfd6c7", ink: "#1b1d1c", sub: "#66625b" },
    blush: { bg: "#f4e5e1", edge: "#dfc5bf", ink: "#2d1d1c", sub: "#755b58" },
    obsidian: { bg: "#171a18", edge: "#2e3330", ink: "#f2ece1", sub: "#a7a197" },
    sage: { bg: "#e4ebe6", edge: "#c3d0c7", ink: "#1b2922", sub: "#4f6257" }
  };

  const FOILS = {
    gold: ["#9e762c", "#e8cc84", "#f8ecc2", "#b38736"],
    rose: ["#9e5f59", "#e5b0a9", "#f8ded9", "#b36f68"],
    silver: ["#7d858c", "#d3dce3", "#f7fafc", "#8f99a1"]
  };

  let stock = "cotton";
  let foil = "gold";
  let frame = "arch";
  let guestLine = "For Priya Sharma & Family";
  let sheenX = 0.35;

  function render() {
    const w = canvas.width;
    const h = canvas.height;
    const st = STOCKS[stock] || STOCKS.cotton;
    const fl = FOILS[foil] || FOILS.gold;

    // Soft studio mat backdrop
    ctx.fillStyle = stock === "obsidian" ? "#0d0f0e" : "#e8e1d5";
    ctx.fillRect(0, 0, w, h);

    // Card drop shadow + cotton card body
    const pad = 34;
    const cw = w - pad * 2;
    const ch = h - pad * 2;
    ctx.save();
    ctx.shadowColor = "rgba(20, 18, 15, 0.24)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = st.bg;
    ctx.fillRect(pad, pad, cw, ch);
    ctx.restore();

    // Subtle paper grain flecks
    ctx.fillStyle = stock === "obsidian" ? "rgba(255,255,255,0.025)" : "rgba(40,30,20,0.028)";
    for (let i = 0; i < 240; i++) {
      const gx = pad + ((i * 73) % cw);
      const gy = pad + ((i * 137) % ch);
      ctx.fillRect(gx, gy, 3, 1);
    }

    // Metallic foil gradient sweeping smoothly with cursor X
    const grad = ctx.createLinearGradient(pad + cw * (sheenX - 0.5), pad, pad + cw * (sheenX + 0.5), h - pad);
    grad.addColorStop(0, fl[0]);
    grad.addColorStop(0.36, fl[1]);
    grad.addColorStop(0.52, fl[2]);
    grad.addColorStop(0.76, fl[3]);
    grad.addColorStop(1, fl[0]);

    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.strokeRect(pad + 18, pad + 18, cw - 36, ch - 36);

    // Ornamental frame motif
    ctx.save();
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.6;
    if (frame === "arch") {
      ctx.beginPath();
      ctx.moveTo(w / 2 - 110, pad + 338);
      ctx.lineTo(w / 2 - 110, pad + 172);
      ctx.arc(w / 2, pad + 172, 110, Math.PI, 0, false);
      ctx.lineTo(w / 2 + 110, pad + 338);
      ctx.stroke();
    } else if (frame === "diamond") {
      ctx.beginPath();
      ctx.moveTo(w / 2, pad + 72);
      ctx.lineTo(w / 2 + 132, pad + 206);
      ctx.lineTo(w / 2, pad + 340);
      ctx.lineTo(w / 2 - 132, pad + 206);
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(w / 2 - 90, pad + 92);
      ctx.lineTo(w / 2 + 90, pad + 92);
      ctx.moveTo(w / 2 - 90, pad + 324);
      ctx.lineTo(w / 2 + 90, pad + 324);
      ctx.stroke();
    }
    ctx.restore();

    // Foil-stamped Monogram
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = grad;
    ctx.font = "italic 600 108px Cormorant, Georgia, serif";
    ctx.fillText("A", w / 2 - 52, pad + 202);
    ctx.fillText("A", w / 2 + 52, pad + 216);
    ctx.font = "400 44px Cormorant, Georgia, serif";
    ctx.fillText("&", w / 2, pad + 208);

    // Letterpress Typography
    ctx.fillStyle = st.sub;
    ctx.font = "600 12px Manrope, system-ui, sans-serif";
    ctx.fillText("EDITION XII  ·  BENGALURU", w / 2, pad + 50);

    ctx.fillStyle = st.ink;
    ctx.font = "500 34px Cormorant, Georgia, serif";
    ctx.fillText("Ananya & Arjun", w / 2, pad + 392);

    ctx.fillStyle = st.sub;
    ctx.font = "600 13px Manrope, system-ui, sans-serif";
    ctx.fillText("14 FEBRUARY 2027  ·  10:12 AM IST", w / 2, pad + 432);

    ctx.fillStyle = grad;
    ctx.font = "italic 500 22px Cormorant, Georgia, serif";
    ctx.fillText(guestLine || "With warm regards", w / 2, pad + 478);

    ctx.fillStyle = st.sub;
    ctx.font = "500 11px Manrope, system-ui, sans-serif";
    ctx.fillText("MALLIGE GARDENS CONVENTION HALL  ·  PALACE ROAD", w / 2, pad + 518);
  }

  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    sheenX = Math.max(0.05, Math.min(0.95, (e.clientX - r.left) / r.width));
    render();
  });

  render();

  return {
    setStock(s) { stock = s; render(); },
    setFoil(f) { foil = f; render(); },
    setFrame(fr) { frame = fr; render(); },
    setGuest(txt) { guestLine = String(txt || "").trim().slice(0, 42); render(); },
    exportPng() {
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `ananya-arjun-patrika-${stock}-${foil}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };
};
