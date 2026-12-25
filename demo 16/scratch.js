"use strict";

/*
 * Brushed-Gold Foil Scratch Card (HTML5 Canvas)
 * Redraws once Cinzel font finishes loading if untouched; auto-completes >42% cleared.
 */
window.mountScratchCard = function mountScratchCard(canvas, onReveal) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  let revealed = false;
  let scratching = false;
  let hasScratched = false;
  let lastPt = null;

  function paintFoil() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = "source-over";
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#ead082");
    g.addColorStop(0.28, "#c79e49");
    g.addColorStop(0.52, "#f3e1a5");
    g.addColorStop(0.76, "#b48a34");
    g.addColorStop(1, "#e2c26f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 190; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,252,235,0.44)" : "rgba(79,64,32,0.14)";
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }

    ctx.save();
    ctx.strokeStyle = "rgba(79, 64, 32, 0.34)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.restore();

    ctx.fillStyle = "#3c2e12";
    ctx.font = "600 12px Cinzel, Outfit, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦  SCRATCH TO REVEAL THE DATE  ✦", w / 2, h / 2);
  }

  function reveal() {
    if (revealed) return;
    revealed = true;
    canvas.classList.add("is-done");
    onReveal?.();
  }

  function getPos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height
    };
  }

  function scratchTo(pt) {
    hasScratched = true;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 48;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (lastPt) {
      ctx.moveTo(lastPt.x, lastPt.y);
      ctx.lineTo(pt.x, pt.y);
    } else {
      ctx.arc(pt.x, pt.y, 24, 0, Math.PI * 2);
    }
    ctx.stroke();
    lastPt = pt;
  }

  function checkProgress() {
    if (revealed) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const stride = 64;
    let sampled = 0;
    for (let i = 3; i < data.length; i += 4 * stride) {
      sampled++;
      if (data[i] < 128) cleared++;
    }
    if (sampled > 0 && cleared / sampled > 0.42) reveal();
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (revealed) return;
    scratching = true;
    lastPt = null;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    scratchTo(getPos(e));
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!scratching || revealed) return;
    scratchTo(getPos(e));
  });
  const end = () => {
    if (!scratching) return;
    scratching = false;
    lastPt = null;
    checkProgress();
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);

  paintFoil();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (!revealed && !hasScratched) paintFoil();
    });
  }

  return { reveal };
};
