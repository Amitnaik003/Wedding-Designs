"use strict";

// Procedural 3D kinetic champagne-brass astrolabe & sacred emerald sculpture (Three.js r160).
window.mountAstrolabe = function mountAstrolabe(canvas, stage, callbacks = {}) {
  const T = window.THREE;
  if (!T || !canvas || !stage) return null;

  const opts = { alpha: true, antialias: true, depth: true, powerPreference: "low-power" };
  const context = canvas.getContext("webgl2", opts) || canvas.getContext("webgl", opts);
  if (!context) return null;

  const renderer = new T.WebGLRenderer({ canvas, context, ...opts });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new T.Scene();
  const sculpture = new T.Group();
  scene.add(sculpture);

  const camera = new T.OrthographicCamera(-3.2, 3.2, 2.4, -2.4, 0.1, 30);
  camera.position.set(0, 0, 12);

  // Museum gallery softbox environment for brushed champagne gold & pearl luster
  const envCanvas = document.createElement("canvas");
  envCanvas.width = 512;
  envCanvas.height = 256;
  const ectx = envCanvas.getContext("2d");
  if (ectx) {
    const grad = ectx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#fdf8ee");
    grad.addColorStop(0.35, "#d8cbb4");
    grad.addColorStop(0.65, "#42594f");
    grad.addColorStop(1, "#182922");
    ectx.fillStyle = grad;
    ectx.fillRect(0, 0, 512, 256);
    const addSpot = (x, y, rx, ry, col) => {
      for (const ox of [-512, 0, 512]) {
        ectx.save();
        ectx.translate(x + ox, y);
        ectx.scale(rx, ry);
        const rg = ectx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
        rg.addColorStop(0, col);
        rg.addColorStop(1, "transparent");
        ectx.fillStyle = rg;
        ectx.fillRect(-1, -1, 2, 2);
        ectx.restore();
      }
    };
    addSpot(140, 74, 120, 44, "rgba(255, 250, 232, 0.95)");
    addSpot(370, 110, 90, 50, "rgba(246, 224, 178, 0.85)");
    const tex = new T.CanvasTexture(envCanvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.mapping = T.EquirectangularReflectionMapping;
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
    pmrem.dispose();
  }

  const hemi = new T.HemisphereLight(0xfff9eb, 0x2f4b3e, 1.5);
  scene.add(hemi);
  const keyLight = new T.DirectionalLight(0xffe7b8, 2.3);
  keyLight.position.set(-5, 6, 7);
  scene.add(keyLight);
  const rimLight = new T.DirectionalLight(0xcbe2d5, 1.25);
  rimLight.position.set(6, -3, -5);
  scene.add(rimLight);

  // Materials
  const brass = new T.MeshPhysicalMaterial({ color: 0xe3be7c, metalness: 0.92, roughness: 0.2, clearcoat: 0.3, envMapIntensity: 1.55 });
  const warmGold = new T.MeshPhysicalMaterial({ color: 0xd49a52, metalness: 0.9, roughness: 0.24, clearcoat: 0.25, envMapIntensity: 1.45 });
  const antiqueGold = new T.MeshPhysicalMaterial({ color: 0xb68646, metalness: 0.88, roughness: 0.32, envMapIntensity: 1.35 });
  const pearlMat = new T.MeshPhysicalMaterial({ color: 0xfbf5ea, metalness: 0.08, roughness: 0.18, clearcoat: 0.85, sheen: 0.6, envMapIntensity: 1.2 });
  const emeraldMat = new T.MeshPhysicalMaterial({
    color: 0x1e6b54,
    roughness: 0.1,
    metalness: 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    emissive: 0x0c382b,
    emissiveIntensity: 0.35,
    envMapIntensity: 1.8
  });

  // Concentric kinetic armillary rings
  function buildRing(radius, tube, mat, ticks, pearls) {
    const g = new T.Group();
    const ring = new T.Mesh(new T.TorusGeometry(radius, tube, 16, 128), mat);
    g.add(ring);

    const innerRim = new T.Mesh(new T.TorusGeometry(radius - tube * 1.05, tube * 0.28, 8, 96), warmGold);
    g.add(innerRim);

    if (ticks > 0) {
      const tickGeo = new T.BoxGeometry(0.018, 0.07, 0.025);
      const tickMesh = new T.InstancedMesh(tickGeo, antiqueGold, ticks);
      const d = new T.Object3D();
      for (let i = 0; i < ticks; i++) {
        const a = (i / ticks) * Math.PI * 2;
        d.position.set(Math.cos(a) * (radius + tube * 0.8), Math.sin(a) * (radius + tube * 0.8), 0);
        d.rotation.set(0, 0, a + Math.PI / 2);
        d.updateMatrix();
        tickMesh.setMatrixAt(i, d.matrix);
      }
      g.add(tickMesh);
    }

    if (pearls > 0) {
      const pGeo = new T.SphereGeometry(0.055, 14, 12);
      for (let i = 0; i < pearls; i++) {
        const a = (i / pearls) * Math.PI * 2;
        const p = new T.Mesh(pGeo, pearlMat);
        p.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
        g.add(p);
      }
    }
    sculpture.add(g);
    return g;
  }

  const outerRing = buildRing(1.62, 0.048, brass, 36, 4);
  const midRing = buildRing(1.24, 0.04, warmGold, 24, 6);
  const innerRing = buildRing(0.86, 0.032, brass, 0, 8);

  // Sculptural interwoven golden infinity silk ribbon around core
  const ribbonPoints = [];
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 2;
    const x = (Math.sin(t) + 2 * Math.sin(2 * t)) * 0.25;
    const y = (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.25;
    const z = -Math.sin(3 * t) * 0.24;
    ribbonPoints.push(new T.Vector3(x, y, z));
  }
  const ribbonCurve = new T.CatmullRomCurve3(ribbonPoints, true);
  const ribbonMesh = new T.Mesh(new T.TubeGeometry(ribbonCurve, 120, 0.024, 10, true), warmGold);
  sculpture.add(ribbonMesh);

  // Sacred Faceted Emerald & Pearl Sanctuary Core
  const coreGroup = new T.Group();
  const emeraldCore = new T.Mesh(new T.OctahedronGeometry(0.28, 0), emeraldMat);
  emeraldCore.scale.set(0.95, 1.25, 0.95);
  coreGroup.add(emeraldCore);

  const halo = new T.Mesh(new T.TorusGeometry(0.41, 0.016, 10, 64), brass);
  halo.rotation.x = Math.PI / 2.6;
  coreGroup.add(halo);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const petal = new T.Mesh(new T.SphereGeometry(0.052, 10, 8), pearlMat);
    petal.position.set(Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34);
    coreGroup.add(petal);
  }
  sculpture.add(coreGroup);

  // Orbiting pollen / jasmine motes
  const moteCount = 36;
  const motes = new T.InstancedMesh(new T.SphereGeometry(0.022, 8, 6), pearlMat, moteCount);
  const moteData = Array.from({ length: moteCount }, (_, i) => ({
    r: 1.0 + (i % 5) * 0.24,
    speed: (i % 2 ? 1 : -1) * (0.2 + (i % 4) * 0.08),
    phase: (i / moteCount) * Math.PI * 2,
    tilt: ((i % 7) - 3) * 0.22
  }));
  sculpture.add(motes);
  const dummy = new T.Object3D();

  // Four Harmonic Chapters aligned with the Wedding Weekend
  const chapters = [
    { // 0: Haldi (Sunlit bloom)
      outer: [0.55, 0.3, 0.1],
      mid: [-0.45, 0.65, 0.2],
      inner: [0.35, -0.5, 0.4],
      key: 0xffe09a
    },
    { // 1: Sangeet (Dynamic celebratory tilt)
      outer: [0.82, -0.45, 0.35],
      mid: [0.25, 0.9, -0.3],
      inner: [-0.75, 0.35, 0.6],
      key: 0xffcda8
    },
    { // 2: Muhurtham (Ceremonial Mandala Alignment)
      outer: [0.05, 0.0, 0.0],
      mid: [0.0, 0.05, 0.0],
      inner: [0.0, 0.0, 0.0],
      key: 0xffeab8
    },
    { // 3: Reception (Starlit champagne harmony)
      outer: [-0.38, 0.48, 0.22],
      mid: [0.62, -0.36, -0.18],
      inner: [-0.24, 0.72, 0.3],
      key: 0xe8e5ff
    }
  ];

  let activeChapter = 2; // Start on Muhurtham sacred alignment or Haldi
  let expanded = false;
  const pose = { yaw: 0.18, pitch: 0.08 };
  const targetPose = { ...pose };
  const ringCur = {
    outer: [...chapters[activeChapter].outer],
    mid: [...chapters[activeChapter].mid],
    inner: [...chapters[activeChapter].inner],
    spread: 0
  };

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true;
  let lost = false;
  let rafId = 0;
  let drag = null;
  let lastNow = performance.now();

  function setChapter(idx) {
    if (!chapters[idx]) return;
    activeChapter = idx;
    keyLight.color.setHex(chapters[idx].key);
    ensureLoop();
  }

  function setExpanded(nextExpanded) {
    expanded = Boolean(nextExpanded);
    ensureLoop();
  }

  function spin(dir) {
    targetPose.yaw += dir * 0.45;
    callbacks.rotated?.();
    ensureLoop();
  }

  function reset() {
    targetPose.yaw = 0.18;
    targetPose.pitch = 0.08;
    ensureLoop();
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: targetPose.yaw, pitch: targetPose.pitch, moved: false };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("is-grabbing");
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 4) {
      drag.moved = true;
      callbacks.rotated?.();
    }
    targetPose.yaw = drag.yaw + dx * 0.0085;
    targetPose.pitch = Math.max(-0.7, Math.min(0.7, drag.pitch + dy * 0.006));
    ensureLoop();
  });

  function stopDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    if (canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id);
    drag = null;
    canvas.classList.remove("is-grabbing");
  }
  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);
  canvas.addEventListener("lostpointercapture", stopDrag);

  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      spin(e.key === "ArrowLeft" ? -1 : 1);
    }
  });

  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h || lost) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h, false);
    const aspect = w / h;
    const halfH = Math.max(2.05, 2.2 / aspect);
    Object.assign(camera, { left: -halfH * aspect, right: halfH * aspect, top: halfH, bottom: -halfH });
    camera.updateProjectionMatrix();
    if (reduced.matches) renderFrame(performance.now());
  }
  const resizeObs = new ResizeObserver(resize);
  resizeObs.observe(stage);
  resize();

  const visObs = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible && !lost) {
      lastNow = performance.now();
      ensureLoop();
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }, { threshold: 0.02 });
  visObs.observe(stage);

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    resizeObs.disconnect();
    visObs.disconnect();
    callbacks.unavailable?.();
  });

  function renderFrame(nowMs) {
    lastNow = nowMs;
    const t = nowMs / 1000;
    const isStill = reduced.matches;
    const lerpRate = isStill ? 1 : 0.085;

    pose.yaw += (targetPose.yaw - pose.yaw) * (isStill ? 1 : (drag ? 0.36 : 0.14));
    pose.pitch += (targetPose.pitch - pose.pitch) * (isStill ? 1 : (drag ? 0.36 : 0.14));
    const idleSpin = isStill || drag ? 0 : t * 0.14;
    sculpture.rotation.set(pose.pitch, pose.yaw + idleSpin, 0, "YXZ");

    const goal = chapters[activeChapter];
    ["outer", "mid", "inner"].forEach((key, idx) => {
      for (let a = 0; a < 3; a++) {
        ringCur[key][a] += (goal[key][a] - ringCur[key][a]) * lerpRate;
      }
      const breath = isStill ? 0 : Math.sin(t * (0.45 + idx * 0.15) + idx) * 0.06;
      const obj = key === "outer" ? outerRing : key === "mid" ? midRing : innerRing;
      obj.rotation.set(ringCur[key][0] + breath, ringCur[key][1] + breath * 0.7, ringCur[key][2]);
    });

    const targetSpread = expanded ? 1 : 0;
    ringCur.spread += (targetSpread - ringCur.spread) * lerpRate;
    outerRing.position.z = -ringCur.spread * 0.55;
    midRing.position.z = 0;
    innerRing.position.z = ringCur.spread * 0.55;

    ribbonMesh.rotation.y = isStill ? 0 : -t * 0.25;
    ribbonMesh.rotation.x = isStill ? 0.3 : 0.3 + Math.sin(t * 0.5) * 0.12;
    coreGroup.rotation.y = isStill ? 0.4 : t * 0.38;

    for (let i = 0; i < moteData.length; i++) {
      const m = moteData[i];
      const ang = m.phase + (isStill ? 0 : t * m.speed);
      dummy.position.set(
        Math.cos(ang) * m.r,
        Math.sin(ang * 0.7) * 0.55 + Math.sin(m.tilt) * 0.4,
        Math.sin(ang) * m.r
      );
      dummy.scale.setScalar(0.75 + 0.35 * Math.sin(ang * 2));
      dummy.updateMatrix();
      motes.setMatrixAt(i, dummy.matrix);
    }
    motes.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
  }

  function loop(nowMs) {
    rafId = 0;
    if (!visible || lost || document.hidden) return;
    renderFrame(nowMs);
    const settling = Math.abs(targetPose.yaw - pose.yaw) > 0.002 || Math.abs((expanded ? 1 : 0) - ringCur.spread) > 0.004;
    if (!reduced.matches || settling) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function ensureLoop() {
    if (!rafId && visible && !lost && !document.hidden) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && visible) ensureLoop();
  });

  ensureLoop();
  callbacks.ready?.();

  return {
    setChapter,
    setExpanded,
    spin,
    reset
  };
};
