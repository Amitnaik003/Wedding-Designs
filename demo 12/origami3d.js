"use strict";

/*
 * Patrika 3D — Kinetic Haute Couture Origami Lotus Sculpture
 * Three.js r160: cotton-rag paper texture, 16 articulated origami petal facets
 * with mirror antique gold-foil creases, floating brass stamen core,
 * continuous Fold/Unfold slider (0..100%), and Exploded Archive gallery view.
 */
window.mountOrigami3D = function mountOrigami3D(canvas, stage, callbacks = {}) {
  const T = window.THREE;
  if (!T || !canvas || !stage) return null;

  const opts = { alpha: true, antialias: true, depth: true, powerPreference: "low-power" };
  const context = canvas.getContext("webgl2", opts) || canvas.getContext("webgl", opts);
  if (!context) return null;

  const renderer = new T.WebGLRenderer({ canvas, context, ...opts });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, 0.1, 80);

  // Gallery softbox PMREM reflection map for gold foil edges & stamen
  const envC = document.createElement("canvas");
  envC.width = 512; envC.height = 256;
  const ectx = envC.getContext("2d");
  if (ectx) {
    const g = ectx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.55, "#ece6db");
    g.addColorStop(1, "#a39988");
    ectx.fillStyle = g;
    ectx.fillRect(0, 0, 512, 256);
    const tex = new T.CanvasTexture(envC);
    tex.colorSpace = T.SRGBColorSpace;
    tex.mapping = T.EquirectangularReflectionMapping;
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(tex).texture;
    tex.dispose(); pmrem.dispose();
  }

  // Tactile cotton paper fiber texture
  function makePaperTex(baseHex, fleckHex) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = i % 2 === 0 ? fleckHex : "rgba(255,255,255,0.4)";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 4, 1);
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }

  // Gallery Lighting
  scene.add(new T.HemisphereLight(0xfffdf8, 0xcabfaf, 1.05));
  const key = new T.DirectionalLight(0xfff6e5, 1.5);
  key.position.set(5, 8, 6);
  scene.add(key);
  const rim = new T.DirectionalLight(0xecd496, 1.15);
  rim.position.set(-6, 4, -5);
  scene.add(rim);

  const cottonMat = new T.MeshStandardMaterial({
    map: makePaperTex("#faf6ee", "rgba(180,165,145,0.16)"),
    roughness: 0.88,
    metalness: 0.02,
    side: T.DoubleSide,
    flatShading: true
  });
  const blushMat = new T.MeshStandardMaterial({
    map: makePaperTex("#f2dfd9", "rgba(186,130,124,0.18)"),
    roughness: 0.82,
    metalness: 0.04,
    side: T.DoubleSide,
    flatShading: true
  });
  const goldMat = new T.MeshPhysicalMaterial({
    color: 0xd4aa52,
    metalness: 0.94,
    roughness: 0.2,
    clearcoat: 0.4,
    envMapIntensity: 1.5
  });
  const foilLineMat = new T.LineBasicMaterial({ color: 0xc49a45, transparent: true, opacity: 0.85 });
  const darkCoreMat = new T.MeshPhysicalMaterial({ color: 0x191d1b, metalness: 0.65, roughness: 0.28, clearcoat: 0.6 });

  const sculpture = new T.Group();
  scene.add(sculpture);

  // Build sculpted folded origami petal blade geometry (creased ridge down center!)
  function createPetalGeometry(length, width, arch) {
    const g = new T.BufferGeometry();
    const verts = new Float32Array([
      0, 0, 0,
      -width * 0.52, length * 0.46, arch * 0.35,
      0, length * 0.48, -arch * 0.65,

      0, 0, 0,
      0, length * 0.48, -arch * 0.65,
      width * 0.52, length * 0.46, arch * 0.35,

      -width * 0.52, length * 0.46, arch * 0.35,
      0, length, arch * 0.9,
      0, length * 0.48, -arch * 0.65,

      0, length * 0.48, -arch * 0.65,
      0, length, arch * 0.9,
      width * 0.52, length * 0.46, arch * 0.35
    ]);
    g.setAttribute("position", new T.BufferAttribute(verts, 3));
    g.computeVertexNormals();
    return g;
  }

  // Outer Tier (8 Cotton Ivory Petals)
  const outerGrp = new T.Group();
  sculpture.add(outerGrp);
  const outerGeo = createPetalGeometry(2.35, 1.05, 0.26);
  const outerEdges = new T.EdgesGeometry(outerGeo, 15);
  const outerPivots = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const holder = new T.Group();
    holder.rotation.y = ang;
    const pivot = new T.Group();
    pivot.position.set(0, 0, 0.34);
    const mesh = new T.Mesh(outerGeo, cottonMat);
    const lines = new T.LineSegments(outerEdges, foilLineMat);
    pivot.add(mesh, lines);
    holder.add(pivot);
    outerGrp.add(holder);
    outerPivots.push(pivot);
  }

  // Inner Tier (8 Blush Silk Petals rotated half-phase)
  const innerGrp = new T.Group();
  sculpture.add(innerGrp);
  const innerGeo = createPetalGeometry(1.75, 0.84, 0.22);
  const innerEdges = new T.EdgesGeometry(innerGeo, 15);
  const innerPivots = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const holder = new T.Group();
    holder.rotation.y = ang;
    const pivot = new T.Group();
    pivot.position.set(0, 0.08, 0.22);
    const mesh = new T.Mesh(innerGeo, blushMat);
    const lines = new T.LineSegments(innerEdges, foilLineMat);
    pivot.add(mesh, lines);
    holder.add(pivot);
    innerGrp.add(holder);
    innerPivots.push(pivot);
  }

  // Sculpted Floating Brass Stamen Core & Concentric Rings
  const coreGrp = new T.Group();
  sculpture.add(coreGrp);
  const gem = new T.Mesh(new T.OctahedronGeometry(0.32, 0), goldMat);
  gem.position.y = 0.72;
  coreGrp.add(gem);
  const innerGem = new T.Mesh(new T.IcosahedronGeometry(0.18, 0), darkCoreMat);
  innerGem.position.y = 0.72;
  coreGrp.add(innerGem);
  const halo1 = new T.Mesh(new T.TorusGeometry(0.68, 0.014, 10, 96), goldMat);
  halo1.rotation.x = Math.PI / 2 - 0.35;
  halo1.position.y = 0.72;
  coreGrp.add(halo1);
  const halo2 = new T.Mesh(new T.TorusGeometry(1.1, 0.01, 8, 96), goldMat);
  halo2.rotation.x = Math.PI / 2 + 0.28;
  halo2.position.y = 0.52;
  coreGrp.add(halo2);

  // Subtle Museum Pedestal Shadow Ring below lotus
  const pedRing = new T.Mesh(new T.TorusGeometry(2.15, 0.014, 8, 128), goldMat);
  pedRing.rotation.x = Math.PI / 2;
  pedRing.position.y = -0.35;
  sculpture.add(pedRing);

  // Subtle drifting gold foil specks
  const moteCount = 60;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 6.5;
    motePos[i * 3 + 1] = -0.2 + Math.random() * 4.2;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 6.5;
  }
  const moteGeo = new T.BufferGeometry();
  moteGeo.setAttribute("position", new T.BufferAttribute(motePos, 3));
  const motes = new T.Points(moteGeo, new T.PointsMaterial({ color: 0xc49a45, size: 0.06, transparent: true, opacity: 0.58 }));
  scene.add(motes);

  // State
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let foldTarget = 0.62; // 0 = closed bud, 1 = full bloom
  let foldCur = 0.62;
  let explodeTarget = 0; // 1 = Archive exploded vertical separation
  let explodeCur = 0;
  let breeze = 0;
  let visible = true;
  let lost = false;
  let rafId = 0;
  let lastNow = performance.now();
  let drag = null;
  let moved = false;

  const camCur = { yaw: -0.35, pitch: 0.42, dist: 7.4 };
  const camAim = { yaw: -0.35, pitch: 0.42, dist: 7.4 };

  function setFold(pct) {
    foldTarget = Math.max(0, Math.min(1, pct));
    explodeTarget = 0;
    ensureLoop();
  }

  function setPreset(idx) {
    if (idx === 0) { foldTarget = 0.06; explodeTarget = 0; camAim.pitch = 0.25; camAim.dist = 7.2; }
    else if (idx === 1) { foldTarget = 0.42; explodeTarget = 0; camAim.pitch = 0.38; camAim.dist = 7.4; }
    else if (idx === 2) { foldTarget = 0.94; explodeTarget = 0; camAim.pitch = 0.58; camAim.dist = 7.6; }
    else { foldTarget = 0.88; explodeTarget = 1.0; camAim.pitch = 0.24; camAim.dist = 8.4; }
    breeze = 0.6;
    ensureLoop();
  }

  canvas.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, y: e.clientY, yaw: camAim.yaw, pitch: camAim.pitch };
    moved = false;
    canvas.classList.add("is-grabbing");
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    ensureLoop();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    camAim.yaw = drag.yaw - dx * 0.007;
    camAim.pitch = Math.max(0.06, Math.min(1.05, drag.pitch + dy * 0.006));
  });
  const endDrag = () => {
    if (drag && !moved) { breeze = 1.0; callbacks.onPulse?.(); }
    drag = null;
    canvas.classList.remove("is-grabbing");
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h || lost) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (visible) renderFrame(performance.now());
  }
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();

  const vo = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible && !lost) { lastNow = performance.now(); ensureLoop(); }
    else if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }, { threshold: 0.02 });
  vo.observe(stage);

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault(); lost = true; if (rafId) cancelAnimationFrame(rafId); rafId = 0;
    ro.disconnect(); vo.disconnect(); callbacks.unavailable?.();
  });

  function renderFrame(nowMs) {
    const dt = Math.min((nowMs - lastNow) / 1000, 0.05);
    lastNow = nowMs;
    const t = nowMs / 1000;
    const isStill = reduced.matches;
    const k = isStill ? 1 : 0.085;

    foldCur += (foldTarget - foldCur) * k;
    explodeCur += (explodeTarget - explodeCur) * k;
    breeze = Math.max(0, breeze - dt * 1.1);

    const isNarrow = camera.aspect < 0.85;
    const narrowBoost = isNarrow ? 3.5 : camera.aspect < 1.15 ? 1.2 : 0;
    camCur.yaw += (camAim.yaw - camCur.yaw) * (isStill ? 1 : drag ? 0.35 : 0.07);
    camCur.pitch += (camAim.pitch - camCur.pitch) * (isStill ? 1 : drag ? 0.35 : 0.07);
    camCur.dist += (camAim.dist + narrowBoost - camCur.dist) * (isStill ? 1 : 0.07);

    const idleYaw = isStill || drag ? 0 : t * 0.14;
    const yw = camCur.yaw + idleYaw;
    const cp = Math.cos(camCur.pitch);
    const lookX = camera.aspect > 1.25 ? -1.15 : 0;
    const lookY = isNarrow ? -0.45 : 0.85;
    camera.position.set(
      lookX + Math.sin(yw) * cp * camCur.dist,
      0.8 + Math.sin(camCur.pitch) * camCur.dist,
      Math.cos(yw) * cp * camCur.dist
    );
    camera.lookAt(lookX, lookY, 0);

    // Exploded gallery elevation
    outerGrp.position.y = -explodeCur * 0.62;
    innerGrp.position.y = explodeCur * 0.34;
    coreGrp.position.y = explodeCur * 1.1 + (isStill ? 0 : Math.sin(t * 1.5) * 0.06);
    pedRing.position.y = -0.35 - explodeCur * 0.72;

    // Articulated petal hinges + breeze wave
    outerPivots.forEach((p, i) => {
      const wave = isStill ? 0 : Math.sin(t * 2.1 + i * 0.75) * (0.02 + breeze * 0.14);
      p.rotation.x = 0.22 + foldCur * 1.18 + wave;
    });
    innerPivots.forEach((p, i) => {
      const wave = isStill ? 0 : Math.cos(t * 2.4 + i * 0.75) * (0.018 + breeze * 0.12);
      p.rotation.x = 0.1 + foldCur * 0.88 + wave;
    });

    if (!isStill) {
      gem.rotation.y = t * 0.6;
      innerGem.rotation.x = -t * 0.45;
      halo1.rotation.z = t * 0.32;
      halo2.rotation.z = -t * 0.22;
      motes.rotation.y = t * 0.03;
    }

    renderer.render(scene, camera);
  }

  function loop(nowMs) {
    rafId = 0;
    if (!visible || lost || document.hidden) return;
    renderFrame(nowMs);
    if (!reduced.matches || Math.abs(foldTarget - foldCur) > 0.002) {
      rafId = requestAnimationFrame(loop);
    }
  }
  function ensureLoop() {
    if (!rafId && visible && !lost && !document.hidden) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && visible) ensureLoop(); });

  ensureLoop();
  callbacks.ready?.();

  return { setFold, setPreset, pulse: () => { breeze = 1.0; ensureLoop(); } };
};
