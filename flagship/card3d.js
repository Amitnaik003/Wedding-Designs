"use strict";

// 3D interactive silk-and-zari gatefold wedding invitation using Three.js r160.
window.mountCard3D = function mountCard3D(canvas, stage, callbacks = {}) {
  const T = window.THREE;
  if (!T || !canvas || !stage) return null;

  const opts = { alpha: true, antialias: true, depth: true, powerPreference: "low-power" };
  const context = canvas.getContext("webgl2", opts) || canvas.getContext("webgl", opts);
  if (!context) return null;

  const cfg = window.WEDDING_CONFIG;
  const renderer = new T.WebGLRenderer({ canvas, context, ...opts });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, 0.1, 100);

  // Soft studio environment map so gold foil and wax seal catch authentic highlights.
  const envCanvas = document.createElement("canvas");
  envCanvas.width = 512;
  envCanvas.height = 256;
  const ectx = envCanvas.getContext("2d");
  if (ectx) {
    const bg = ectx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, "#4c2838");
    bg.addColorStop(0.5, "#26121b");
    bg.addColorStop(1, "#442622");
    ectx.fillStyle = bg;
    ectx.fillRect(0, 0, 512, 256);
    const addSpot = (x, y, rx, ry, col) => {
      for (const offset of [-512, 0, 512]) {
        ectx.save();
        ectx.translate(x + offset, y);
        ectx.scale(rx, ry);
        const g = ectx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
        g.addColorStop(0, col);
        g.addColorStop(1, "transparent");
        ectx.fillStyle = g;
        ectx.fillRect(-1, -1, 2, 2);
        ectx.restore();
      }
    };
    addSpot(120, 74, 110, 40, "rgba(255, 238, 198, 0.9)");
    addSpot(360, 115, 90, 52, "rgba(247, 204, 148, 0.72)");
    addSpot(256, 205, 130, 32, "rgba(237, 180, 172, 0.45)");
    const envTex = new T.CanvasTexture(envCanvas);
    envTex.colorSpace = T.SRGBColorSpace;
    envTex.mapping = T.EquirectangularReflectionMapping;
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    envTex.dispose();
    pmrem.dispose();
  }

  scene.add(new T.HemisphereLight(0xfff0dc, 0x3b1826, 1.35));
  const key = new T.DirectionalLight(0xfff1d6, 1.5);
  key.position.set(2.8, 3.6, 5.2);
  scene.add(key);
  const glint = new T.PointLight(0xffcb78, 1.6, 14, 1.6);
  glint.position.set(0, 0, 3);
  scene.add(glint);

  const CW = 1024;
  const CH = 1434;
  const GOLD = "#e5be7d";
  const CREAM = "#fcf1e1";
  const PLUM_DARK = "#2c111d";
  const PLUM_MID = "#582237";
  const DISPLAY = '"Cormorant", Georgia, serif';
  const BODY = '"DM Sans", system-ui, sans-serif';

  let guestGreeting = "";

  function makeCanvasTexture(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  function redrawTexture(tex, draw) {
    const c = tex.image;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    draw(ctx, c.width, c.height);
    tex.needsUpdate = true;
  }

  function drawMandala(ctx, cx, cy, r, col) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.6;
    [[1, 24], [0.72, 16], [0.46, 12]].forEach(([k, n]) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(r * k * 0.54, 0);
        ctx.quadraticCurveTo(r * k * 0.8, r * k * 0.17, r * k, 0);
        ctx.quadraticCurveTo(r * k * 0.8, -r * k * 0.17, r * k * 0.54, 0);
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, r * k * 0.54, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  function drawCuspedArch(ctx, w, h, inset) {
    ctx.beginPath();
    ctx.moveTo(inset, h - inset);
    ctx.lineTo(inset, h * 0.31);
    ctx.bezierCurveTo(inset, h * 0.145, w * 0.32, h * 0.18, w / 2, inset + 22);
    ctx.bezierCurveTo(w * 0.68, h * 0.18, w - inset, h * 0.145, w - inset, h * 0.31);
    ctx.lineTo(w - inset, h - inset);
    ctx.closePath();
    ctx.stroke();
  }

  function drawFrame(ctx, w, h, col) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 46, w - 92, h - 92);
  }

  function drawTextFit(ctx, text, x, y, maxW, size, col, font = DISPLAY, style = "600") {
    ctx.fillStyle = col;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let s = size;
    ctx.font = `${style} ${s}px ${font}`;
    while (ctx.measureText(text).width > maxW && s > 18) {
      s -= 3;
      ctx.font = `${style} ${s}px ${font}`;
    }
    ctx.fillText(text, x, y);
  }

  function drawCover(ctx, w, h) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#682840");
    grad.addColorStop(0.45, "#46182a");
    grad.addColorStop(1, "#2b0f1b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalAlpha = 0.14;
    for (let row = 0; row < 12; row++) {
      for (let col = 0; col < 9; col++) {
        drawMandala(ctx, col * 128 + (row % 2) * 64, row * 128, 28, GOLD);
      }
    }
    ctx.restore();

    drawFrame(ctx, w, h, GOLD);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 5;
    drawCuspedArch(ctx, w, h, 88);

    ctx.save();
    ctx.globalAlpha = 0.85;
    drawMandala(ctx, w / 2, h * 0.49, 315, GOLD);
    ctx.restore();

    drawTextFit(ctx, "॥ श्री गणेशाय नमः ॥", w / 2, 232, w - 240, 38, "#f7dcb0", BODY, "600");
    drawTextFit(ctx, "SHUBH VIVAH", w / 2, 1135, w - 260, 28, "#f2cf97", BODY, "700");
    drawTextFit(ctx, `${cfg.couple.bride} & ${cfg.couple.groom}`, w / 2, 1218, w - 240, 74, "#ffe7bc", DISPLAY, "italic 600");
    drawTextFit(ctx, cfg.ceremony.dateRange.toUpperCase(), w / 2, 1295, w - 260, 24, "#dfb688", BODY, "600");
  }

  function drawInside(ctx, w, h) {
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalAlpha = 0.13;
    drawMandala(ctx, w / 2, h / 2, 500, "#9c6d42");
    ctx.restore();

    drawFrame(ctx, w, h, "#a87948");
    ctx.strokeStyle = "#a87948";
    ctx.lineWidth = 3.5;
    drawCuspedArch(ctx, w, h, 84);

    const topLabel = guestGreeting ? `DEAR ${guestGreeting.toUpperCase()}` : "TOGETHER WITH THEIR FAMILIES";
    drawTextFit(ctx, topLabel, w / 2, 340, w - 240, 28, "#6a3244", BODY, "700");
    drawTextFit(ctx, cfg.couple.bride, w / 2, 485, w - 210, 152, "#542234", DISPLAY, "600");
    drawTextFit(ctx, "weds", w / 2, 622, w - 240, 58, "#9e6a43", DISPLAY, "italic 500");
    drawTextFit(ctx, cfg.couple.groom, w / 2, 760, w - 210, 152, "#542234", DISPLAY, "600");

    ctx.strokeStyle = "#cfa574";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.34, 865);
    ctx.lineTo(w * 0.66, 865);
    ctx.stroke();

    drawTextFit(ctx, "REQUEST THE PLEASURE OF YOUR COMPANY", w / 2, 922, w - 220, 24, "#68444a", BODY, "700");
    drawTextFit(ctx, cfg.ceremony.displayDate, w / 2, 1020, w - 200, 52, PLUM_DARK, DISPLAY, "600");
    drawTextFit(ctx, cfg.ceremony.displayTime, w / 2, 1084, w - 220, 26, "#6a3846", BODY, "700");
    drawTextFit(ctx, cfg.venue.name, w / 2, 1175, w - 200, 34, PLUM_DARK, BODY, "600");
    drawTextFit(ctx, cfg.venue.address, w / 2, 1228, w - 220, 26, "#6e5152", BODY, "400");
  }

  function makeLiningDrawer(side) {
    return (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#f5dec0");
      grad.addColorStop(1, "#eccaa2");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = "#a57249";
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, w - 48, h - 48);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(38, 38, w - 76, h - 76);

      ctx.save();
      ctx.globalAlpha = 0.24;
      drawMandala(ctx, w / 2, h * 0.44, 175, "#743648");
      ctx.restore();

      const label = side === 0 ? "BLESSINGS FROM" : "BLESSINGS FROM";
      const familyText = side === 0 ? cfg.families.brideParents : cfg.families.groomParents;
      const caption = side === 0 ? "Bride’s Parents" : "Groom’s Parents";

      drawTextFit(ctx, label, w / 2, h * 0.71, w - 90, 18, "#7e4b4f", BODY, "700");
      drawTextFit(ctx, familyText, w / 2, h * 0.765, w - 80, 28, "#4c2030", DISPLAY, "600");
      drawTextFit(ctx, caption, w / 2, h * 0.815, w - 90, 22, "#7d5452", DISPLAY, "italic 500");
    };
  }

  function drawBack(ctx, w, h) {
    ctx.fillStyle = PLUM_DARK;
    ctx.fillRect(0, 0, w, h);
    drawFrame(ctx, w, h, GOLD);
    ctx.save();
    ctx.globalAlpha = 0.5;
    drawMandala(ctx, w / 2, 560, 290, GOLD);
    ctx.restore();
    drawTextFit(ctx, "See you in the garden", w / 2, 1055, w - 200, 74, "#fce5b8", DISPLAY, "italic 600");
    drawTextFit(ctx, cfg.couple.hashtag, w / 2, 1168, w - 220, 34, GOLD, BODY, "700");
  }

  const fullCoverTex = makeCanvasTexture(CW, CH, drawCover);
  const insideTex = makeCanvasTexture(CW, CH, drawInside);
  const backTex = makeCanvasTexture(CW, CH, drawBack);

  const paperMat = (map, rough = 0.52) => new T.MeshStandardMaterial({
    map,
    roughness: rough,
    metalness: 0.12,
    envMapIntensity: 0.85
  });
  const foilEdgeMat = new T.MeshPhysicalMaterial({
    color: 0xdab06a,
    metalness: 0.82,
    roughness: 0.28,
    clearcoat: 0.25,
    envMapIntensity: 1.4
  });

  const card = new T.Group();
  scene.add(card);

  const blankPlane = new T.PlaneGeometry(3.0, 4.2);
  const slab = new T.Mesh(new T.BoxGeometry(3.04, 4.24, 0.08), foilEdgeMat);
  slab.position.z = -0.06;
  card.add(slab);

  const insideMesh = new T.Mesh(blankPlane, paperMat(insideTex, 0.58));
  insideMesh.position.z = -0.014;
  card.add(insideMesh);

  const rearMesh = new T.Mesh(blankPlane, paperMat(backTex, 0.48));
  rearMesh.position.z = -0.105;
  rearMesh.rotation.y = Math.PI;
  card.add(rearMesh);

  const doorGeo = new T.PlaneGeometry(1.5, 4.2);
  const doorFrontMeshes = [];
  const doorLiningMeshes = [];
  const doors = [0, 1].map((i) => {
    const dir = i ? -1 : 1;
    const pivot = new T.Group();
    pivot.position.set(-1.5 * dir, 0, 0.014);

    const frontTex = makeCanvasTexture(CW / 2, CH, (ctx) => {
      ctx.drawImage(fullCoverTex.image, i * (CW / 2), 0, CW / 2, CH, 0, 0, CW / 2, CH);
    });
    const front = new T.Mesh(doorGeo, paperMat(frontTex, 0.42));
    front.position.set(0.75 * dir, 0, 0.008);

    const liningTex = makeCanvasTexture(CW / 2, CH, makeLiningDrawer(i));
    const lining = new T.Mesh(doorGeo, paperMat(liningTex, 0.58));
    lining.position.set(0.75 * dir, 0, 0);
    lining.rotation.y = Math.PI;

    pivot.add(front, lining);
    card.add(pivot);
    doorFrontMeshes[i] = front;
    doorLiningMeshes[i] = lining;
    return pivot;
  });

  // Sculpted wax seal resting on the left door seam
  const sealTex = makeCanvasTexture(256, 256, (ctx) => {
    const g = ctx.createRadialGradient(110, 100, 18, 128, 128, 128);
    g.addColorStop(0, "#f2cf8c");
    g.addColorStop(0.55, "#d6a456");
    g.addColorStop(1, "#a67031");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#5b2434";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(128, 128, 106, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(128, 128, 92, 0, Math.PI * 2);
    ctx.stroke();
    drawTextFit(ctx, cfg.couple.monogram, 128, 132, 160, 70, "#501b2c", DISPLAY, "600");
  });

  const sealGroup = new T.Group();
  sealGroup.position.set(1.5, 0, 0.048);
  const sealBase = new T.Mesh(
    new T.CylinderGeometry(0.45, 0.47, 0.036, 48).rotateX(Math.PI / 2),
    foilEdgeMat
  );
  const sealFace = new T.Mesh(
    new T.CircleGeometry(0.435, 48),
    new T.MeshPhysicalMaterial({ map: sealTex, metalness: 0.42, roughness: 0.34, clearcoat: 0.38 })
  );
  sealFace.position.z = 0.02;
  const sealRim = new T.Mesh(new T.TorusGeometry(0.44, 0.024, 12, 48), foilEdgeMat);
  sealRim.position.z = 0.022;
  sealGroup.add(sealBase, sealFace, sealRim);
  doors[0].add(sealGroup);

  function refreshAllCanvasArt() {
    redrawTexture(fullCoverTex, drawCover);
    doorFrontMeshes.forEach((mesh, i) => {
      redrawTexture(mesh.material.map, (ctx) => {
        ctx.drawImage(fullCoverTex.image, i * (CW / 2), 0, CW / 2, CH, 0, 0, CW / 2, CH);
      });
    });
    doorLiningMeshes.forEach((mesh, i) => redrawTexture(mesh.material.map, makeLiningDrawer(i)));
    redrawTexture(insideTex, drawInside);
    redrawTexture(backTex, drawBack);
  }

  if (document.fonts) {
    Promise.all([
      document.fonts.load('600 80px "Cormorant"'),
      document.fonts.load('italic 600 60px "Cormorant"'),
      document.fonts.load('700 32px "DM Sans"')
    ]).then(refreshAllCanvasArt).catch(() => {});
  }

  // Marigold, jasmine, and rose petals floating around the keepsake
  const petalCount = window.innerWidth < 680 ? 55 : 105;
  const petalShape = new T.Shape();
  petalShape.moveTo(0, -0.095);
  petalShape.bezierCurveTo(0.095, -0.045, 0.075, 0.085, 0, 0.095);
  petalShape.bezierCurveTo(-0.075, 0.085, -0.095, -0.045, 0, -0.095);

  const petals = new T.InstancedMesh(
    new T.ShapeGeometry(petalShape),
    new T.MeshBasicMaterial({ side: T.DoubleSide }),
    petalCount
  );
  const palette = [0xf29f2e, 0xffca63, 0xedb4ac, 0xfcf1e1];
  const dummy = new T.Object3D();
  const rnd = (min, max) => min + Math.random() * (max - min);
  const particles = Array.from({ length: petalCount }, (_, i) => {
    petals.setColorAt(i, new T.Color(palette[i % palette.length]));
    return {
      x: rnd(-5.5, 5.5),
      y: rnd(-4.2, 4.2),
      z: rnd(-3.6, 1.8),
      v: rnd(0.22, 0.56),
      r: rnd(0, 6.28),
      s: rnd(0.55, 1.18),
      bx: 0,
      by: 0
    };
  });
  scene.add(petals);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let open = 0;
  let target = 0;
  let rx = 0;
  let ry = 0;
  let drag = null;
  let visible = true;
  let lost = false;
  let rafId = 0;
  let lastTime = performance.now();

  function setOpen(nextOpen) {
    target = nextOpen ? 1 : 0;
    if (target && !reduced.matches) {
      particles.forEach((p, i) => {
        if (i % 2) return;
        p.x = rnd(-0.35, 0.35);
        p.y = rnd(-0.5, 0.5);
        p.z = 0.35;
        p.bx = rnd(-3.6, 3.6);
        p.by = rnd(-0.8, 3.4);
      });
    }
    callbacks.onToggle?.(Boolean(target));
    ensureLoop();
  }

  function toggle() {
    setOpen(target === 0);
  }

  function setGuest(name) {
    guestGreeting = name || "";
    redrawTexture(insideTex, drawInside);
  }

  function resetRotation() {
    rx = 0;
    ry = 0;
    ensureLoop();
  }

  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h || lost) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (reduced.matches) renderFrame(performance.now());
  }

  const resizeObs = new ResizeObserver(resize);
  resizeObs.observe(stage);
  resize();

  const visObs = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible && !lost) {
      lastTime = performance.now();
      ensureLoop();
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }, { threshold: 0.02 });
  visObs.observe(stage);

  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, ry, moved: 0 };
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add("is-grabbing");
  });

  canvas.addEventListener("pointermove", (event) => {
    if (drag && event.pointerId === drag.id) {
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.abs(dx), Math.abs(dy));
      ry = drag.ry + dx * 0.01;
      ensureLoop();
    } else if (event.pointerType === "mouse" && !reduced.matches) {
      const rect = canvas.getBoundingClientRect();
      ry = ((event.clientX - rect.left) / rect.width - 0.5) * 0.45;
      rx = ((event.clientY - rect.top) / rect.height - 0.5) * 0.22;
    }
  });

  function releaseDrag(event) {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    if (event.type === "pointerup" && drag.moved < 8) toggle();
    if (canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id);
    drag = null;
    canvas.classList.remove("is-grabbing");
  }

  canvas.addEventListener("pointerup", releaseDrag);
  canvas.addEventListener("pointercancel", releaseDrag);
  canvas.addEventListener("lostpointercapture", releaseDrag);

  stage.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      toggle();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      ry -= 0.35;
      ensureLoop();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      ry += 0.35;
      ensureLoop();
    }
  });

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    lost = true;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    resizeObs.disconnect();
    visObs.disconnect();
    callbacks.unavailable?.();
  });

  function renderFrame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const t = now / 1000;
    const isStill = reduced.matches;

    open += (target - open) * (isStill ? 1 : Math.min(1, dt * 3.1));
    const narrow = camera.aspect < 1.05;
    const swing = open * (narrow ? 1.98 : 2.52);
    doors[0].rotation.y = -swing;
    doors[1].rotation.y = swing;

    const sealFactor = Math.max(0.001, 1 - open * 2.4);
    sealGroup.scale.setScalar(sealFactor);
    sealGroup.visible = open < 0.42;

    const halfW = 1.72 + open * (narrow ? 0.45 : 1.18);
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    camera.position.z = Math.max(2.55 / tan, halfW / (tan * camera.aspect)) + open * 0.72;

    const idleSway = isStill || drag ? 0 : Math.sin(t * 0.65) * 0.1 * (1 - open);
    card.rotation.y += (ry + idleSway - card.rotation.y) * (isStill ? 1 : 0.12);
    card.rotation.x += (rx - card.rotation.x) * (isStill ? 1 : 0.12);
    card.position.y = isStill ? 0 : Math.sin(t * 1.15) * 0.045;
    glint.position.set(Math.sin(t * 0.75) * 2.8, Math.cos(t * 0.55) * 1.8, 2.5);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!isStill) {
        p.y -= p.v * dt;
        p.x += (Math.sin(t + p.r) * 0.18 + p.bx) * dt;
        p.y += p.by * dt;
        p.bx *= 0.965;
        p.by *= 0.965;
        if (p.y < -4.2) {
          p.y = 4.2;
          p.x = rnd(-5.5, 5.5);
          p.z = rnd(-3.6, 1.8);
        }
      }
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(
        isStill ? p.r : t * p.v * 1.8 + p.r,
        p.r,
        isStill ? p.r : t * p.v + p.r
      );
      dummy.scale.setScalar(p.s);
      dummy.updateMatrix();
      petals.setMatrixAt(i, dummy.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
  }

  function loop(now) {
    rafId = 0;
    if (!visible || lost || document.hidden) return;
    renderFrame(now);
    const settling = Math.abs(target - open) > 0.002 || Math.abs(ry - card.rotation.y) > 0.002;
    if (!reduced.matches || settling) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function ensureLoop() {
    if (!rafId && visible && !lost && !document.hidden) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && visible) ensureLoop();
  });

  ensureLoop();
  callbacks.ready?.();

  return {
    toggle,
    setOpen,
    isOpen: () => target === 1,
    setGuest,
    resetRotation
  };
};
