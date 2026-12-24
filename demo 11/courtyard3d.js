"use strict";

/*
 * Torana 3D — Sunlit Chettinad Courtyard & Carved Lotus Pavilion
 * Three.js r160: procedural Athangudi geometric tile floor, carved terracotta
 * & limewash scalloped colonnade, swaying mango-leaf torana & brass temple bell,
 * jade lotus basin, floating jasmine petals, and 4 real-time sunlight hours.
 */
window.mountCourtyard3D = function mountCourtyard3D(canvas, stage, callbacks = {}) {
  const T = window.THREE;
  if (!T || !canvas || !stage) return null;

  const opts = { alpha: true, antialias: true, depth: true, powerPreference: "low-power" };
  const context = canvas.getContext("webgl2", opts) || canvas.getContext("webgl", opts);
  if (!context) return null;

  const renderer = new T.WebGLRenderer({ canvas, context, ...opts });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 90);

  // Soft sunlit courtyard PMREM reflections for brass bells & glazed tiles
  const envCanvas = document.createElement("canvas");
  envCanvas.width = 512;
  envCanvas.height = 256;
  const ectx = envCanvas.getContext("2d");
  if (ectx) {
    const g = ectx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#f5ead6");
    g.addColorStop(0.5, "#e6c39c");
    g.addColorStop(0.75, "#b86b4a");
    g.addColorStop(1, "#33241d");
    ectx.fillStyle = g;
    ectx.fillRect(0, 0, 512, 256);
    const tex = new T.CanvasTexture(envCanvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.mapping = T.EquirectangularReflectionMapping;
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
    pmrem.dispose();
  }

  // Procedural Athangudi tile floor CanvasTexture
  function makeAthangudiTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    const step = 128;
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        const x = gx * step;
        const y = gy * step;
        const cx = x + step / 2;
        const cy = y + step / 2;
        ctx.fillStyle = (gx + gy) % 2 === 0 ? "#f5ecd9" : "#e9dac1";
        ctx.fillRect(x, y, step, step);
        ctx.strokeStyle = "#b84a32";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, step - 8, step - 8);
        // Inner jade lotus diamond
        ctx.fillStyle = "#1d5a52";
        ctx.beginPath();
        ctx.moveTo(cx, y + 18); ctx.lineTo(x + step - 18, cy);
        ctx.lineTo(cx, y + step - 18); ctx.lineTo(x + 18, cy);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#f5ecd9";
        ctx.beginPath();
        ctx.moveTo(cx, y + 36); ctx.lineTo(x + step - 36, cy);
        ctx.lineTo(cx, y + step - 36); ctx.lineTo(x + 36, cy);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#c69236";
        ctx.beginPath();
        ctx.arc(cx, cy, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.anisotropy = 4;
    return tex;
  }

  // Lighting
  const hemi = new T.HemisphereLight(0xfff4e0, 0x9b6447, 0.92);
  scene.add(hemi);
  const sunLight = new T.DirectionalLight(0xffe7c2, 1.9);
  sunLight.position.set(5, 8, 6);
  scene.add(sunLight);
  const fillLight = new T.DirectionalLight(0xc2dcd7, 0.65);
  fillLight.position.set(-6, 4, -4);
  scene.add(fillLight);

  const lampGlowL = new T.PointLight(0xffb55c, 0, 7, 1.6);
  lampGlowL.position.set(-1.35, 1.05, 0.9);
  scene.add(lampGlowL);
  const lampGlowR = new T.PointLight(0xffb55c, 0, 7, 1.6);
  lampGlowR.position.set(1.35, 1.05, 0.9);
  scene.add(lampGlowR);

  // Materials
  const tileTex = makeAthangudiTexture();
  const floorMat = new T.MeshPhysicalMaterial({ map: tileTex, roughness: 0.24, metalness: 0.04, clearcoat: 0.55, clearcoatRoughness: 0.2 });
  const terracottaMat = new T.MeshStandardMaterial({ color: 0xb94d34, roughness: 0.72, metalness: 0.04 });
  const limeMat = new T.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.78 });
  const jadeMat = new T.MeshStandardMaterial({ color: 0x1d5a52, roughness: 0.52, metalness: 0.08 });
  const teakMat = new T.MeshStandardMaterial({ color: 0x5c3422, roughness: 0.65 });
  const brassMat = new T.MeshPhysicalMaterial({ color: 0xd9a648, metalness: 0.9, roughness: 0.22, clearcoat: 0.35, envMapIntensity: 1.45 });
  const leafMat = new T.MeshStandardMaterial({ color: 0x2e7548, roughness: 0.6 });
  const marigoldMat = new T.MeshStandardMaterial({ color: 0xee9c23, roughness: 0.65 });
  const jasmineMat = new T.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.5 });
  const lotusMat = new T.MeshStandardMaterial({ color: 0xe6989b, roughness: 0.52 });
  const waterMat = new T.MeshPhysicalMaterial({ color: 0x246b63, roughness: 0.08, metalness: 0.12, clearcoat: 1.0, transparent: true, opacity: 0.9 });
  const wickMat = new T.MeshBasicMaterial({ color: 0xffe49a });

  const world = new T.Group();
  scene.add(world);

  // Tiled Courtyard Terrace
  const floor = new T.Mesh(new T.CylinderGeometry(5.6, 5.9, 0.32, 48), floorMat);
  floor.position.y = -0.16;
  world.add(floor);
  const plinthEdge = new T.Mesh(new T.TorusGeometry(5.65, 0.055, 8, 64), terracottaMat);
  plinthEdge.rotation.x = Math.PI / 2;
  plinthEdge.position.y = 0.01;
  world.add(plinthEdge);

  // Carved Chettinad Pavilion Backdrop (3 Fluted Archways + Stepped Cornice)
  const pavGrp = new T.Group();
  pavGrp.position.set(0, 0, -1.65);
  world.add(pavGrp);

  const addBox = (w, h, d, mat, x, y, z, parent = pavGrp) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  // Raised pavilion plinth + back jade sanctuary wall
  addBox(6.2, 0.24, 1.4, terracottaMat, 0, 0.12, 0);
  addBox(6.0, 3.25, 0.22, jadeMat, 0, 1.82, -0.58);
  // Subtle cream arch recess panel inside back wall
  const recess = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 0.12, 32, 1, false, 0, Math.PI), limeMat);
  recess.rotation.z = Math.PI / 2;
  recess.rotation.y = Math.PI / 2;
  recess.position.set(0, 2.08, -0.45);
  pavGrp.add(recess);
  addBox(2.2, 1.9, 0.12, limeMat, 0, 1.13, -0.45);

  // 4 Fluted Pillars with terracotta bases & brass collars
  [-2.5, -1.18, 1.18, 2.5].forEach((px) => {
    addBox(0.42, 0.28, 0.42, terracottaMat, px, 0.36, 0.35);
    const col = new T.Mesh(new T.CylinderGeometry(0.125, 0.155, 2.55, 16), limeMat);
    col.position.set(px, 1.75, 0.35);
    pavGrp.add(col);
    const collar = new T.Mesh(new T.TorusGeometry(0.145, 0.024, 8, 20), brassMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(px, 2.95, 0.35);
    pavGrp.add(collar);
    addBox(0.38, 0.18, 0.38, teakMat, px, 3.06, 0.35);
  });

  // Terracotta top lintel & brass parapet finials
  addBox(6.3, 0.36, 1.55, terracottaMat, 0, 3.3, -0.05);
  addBox(6.5, 0.12, 1.7, brassMat, 0, 3.54, -0.05);
  addBox(5.6, 0.34, 1.15, limeMat, 0, 3.74, -0.05);
  addBox(4.2, 0.24, 0.9, terracottaMat, 0, 4.0, -0.05);
  [-2.1, -0.7, 0.7, 2.1].forEach((fx) => {
    const f = new T.Mesh(new T.ConeGeometry(0.12, 0.36, 12), brassMat);
    f.position.set(fx, 4.3, -0.05);
    pavGrp.add(f);
  });

  // Central Curved Arch Brow
  const brow = new T.Mesh(new T.TorusGeometry(1.18, 0.11, 12, 40, Math.PI), terracottaMat);
  brow.position.set(0, 2.02, 0.35);
  pavGrp.add(brow);
  [-1.84, 1.84].forEach((ax) => {
    const sideArch = new T.Mesh(new T.TorusGeometry(0.66, 0.085, 10, 28, Math.PI), terracottaMat);
    sideArch.position.set(ax, 2.34, 0.35);
    pavGrp.add(sideArch);
  });

  // Swaying Torana Garland & Hanging Brass Temple Bell
  const toranaPivot = new T.Group();
  toranaPivot.position.set(0, 2.98, 0.48);
  pavGrp.add(toranaPivot);

  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const x = -1.1 + u * 2.2;
    const sag = -Math.sin(u * Math.PI) * 0.34;
    const leaf = new T.Mesh(new T.ConeGeometry(0.055, 0.26, 6), i % 2 === 0 ? leafMat : marigoldMat);
    leaf.rotation.x = Math.PI;
    leaf.position.set(x, sag - 0.12, 0);
    toranaPivot.add(leaf);
  }

  const bellPivot = new T.Group();
  bellPivot.position.set(0, 2.95, 0.28);
  pavGrp.add(bellPivot);
  const chain = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.92, 8), brassMat);
  chain.position.y = -0.46;
  bellPivot.add(chain);
  const bellCap = new T.Mesh(new T.SphereGeometry(0.11, 16, 12), brassMat);
  bellCap.position.y = -0.94;
  bellPivot.add(bellCap);
  const bellSkirt = new T.Mesh(new T.CylinderGeometry(0.1, 0.22, 0.32, 24, 1, false), brassMat);
  bellSkirt.position.y = -1.1;
  bellPivot.add(bellSkirt);
  const bellRim = new T.Mesh(new T.TorusGeometry(0.22, 0.025, 10, 28), brassMat);
  bellRim.rotation.x = Math.PI / 2;
  bellRim.position.y = -1.26;
  bellPivot.add(bellRim);

  // Foreground Shallow Brass-Rimmed Lotus Basin
  const basinGrp = new T.Group();
  basinGrp.position.set(0, 0, 0.92);
  world.add(basinGrp);
  const basinWall = new T.Mesh(new T.CylinderGeometry(1.42, 1.24, 0.34, 48), terracottaMat);
  basinWall.position.y = 0.17;
  basinGrp.add(basinWall);
  const basinRim = new T.Mesh(new T.TorusGeometry(1.4, 0.065, 12, 64), brassMat);
  basinRim.rotation.x = Math.PI / 2;
  basinRim.position.y = 0.35;
  basinGrp.add(basinRim);
  const waterDisc = new T.Mesh(new T.CircleGeometry(1.33, 48), waterMat);
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.y = 0.348;
  basinGrp.add(waterDisc);

  // Floating lotus blossoms inside basin
  const floaters = [];
  [[-0.55, 0.2, 0.14], [0.42, -0.35, 0.12], [0.08, 0.42, 0.15], [-0.22, -0.52, 0.11], [0.68, 0.24, 0.1]].forEach(([x, z, s], i) => {
    const fl = new T.Group();
    fl.position.set(x, 0.36, z);
    const pad = new T.Mesh(new T.CircleGeometry(s * 1.4, 16), leafMat);
    pad.rotation.x = -Math.PI / 2;
    fl.add(pad);
    const bloom = new T.Mesh(new T.OctahedronGeometry(s * 0.72), i % 2 === 0 ? lotusMat : jasmineMat);
    bloom.scale.set(1.2, 0.65, 1.2);
    bloom.position.y = 0.04;
    fl.add(bloom);
    basinGrp.add(fl);
    floaters.push({ grp: fl, baseX: x, baseZ: z, p: i * 1.3 });
  });

  // Twin Standing Brass Deepam Pillar Lamps flanking basin
  const flames = [];
  [-1.85, 1.85].forEach((lx, i) => {
    const stand = new T.Group();
    stand.position.set(lx, 0, 0.52);
    const base = new T.Mesh(new T.CylinderGeometry(0.16, 0.26, 0.12, 20), brassMat);
    base.position.y = 0.06;
    stand.add(base);
    const stem = new T.Mesh(new T.CylinderGeometry(0.036, 0.055, 0.92, 12), brassMat);
    stem.position.y = 0.54;
    stand.add(stem);
    const bowl = new T.Mesh(new T.CylinderGeometry(0.18, 0.08, 0.1, 20), brassMat);
    bowl.position.y = 1.02;
    stand.add(bowl);
    const fl = new T.Mesh(new T.SphereGeometry(0.06, 12, 8), wickMat);
    fl.scale.set(0.8, 1.8, 0.8);
    fl.position.y = 1.14;
    fl.visible = false;
    stand.add(fl);
    world.add(stand);
    flames.push({ mesh: fl, phase: i * 2.1 });
  });

  // Drifting Jasmine Petals
  const petalCount = 54;
  const petalInst = new T.InstancedMesh(new T.CircleGeometry(0.065, 6), new T.MeshStandardMaterial({ color: 0xfff8eb, side: T.DoubleSide, roughness: 0.6 }), petalCount);
  const dummy = new T.Object3D();
  const petals = Array.from({ length: petalCount }, () => ({
    x: (Math.random() - 0.5) * 7.5,
    y: Math.random() * 4.5,
    z: (Math.random() - 0.5) * 5.0,
    vy: 0.28 + Math.random() * 0.25,
    vx: 0,
    r: Math.random() * Math.PI * 2
  }));
  scene.add(petalInst);

  // 4 Sunlight Hour Presets
  const HOURS = [
    { sunPos: [-7, 4.2, 5.5], sunCol: 0xffd0b5, sunInt: 1.45, hemiSky: 0xffe4d8, hemiGround: 0x7d4c3b, hemiInt: 0.82, lamp: 0.0, yaw: -0.28, pitch: 0.24, dist: 8.6 },
    { sunPos: [3.2, 8.6, 5.8], sunCol: 0xfff0cc, sunInt: 2.05, hemiSky: 0xfff7e6, hemiGround: 0x9b6447, hemiInt: 0.96, lamp: 0.0, yaw: 0.0, pitch: 0.22, dist: 8.2 },
    { sunPos: [7.8, 3.8, 4.2], sunCol: 0xffbc78, sunInt: 1.75, hemiSky: 0xf6d8b5, hemiGround: 0x6b3e2e, hemiInt: 0.78, lamp: 0.6, yaw: 0.28, pitch: 0.21, dist: 8.4 },
    { sunPos: [-4, 5.5, -5], sunCol: 0x769ec4, sunInt: 0.68, hemiSky: 0x3b5878, hemiGround: 0x261d19, hemiInt: 0.52, lamp: 4.2, yaw: -0.14, pitch: 0.25, dist: 8.3 }
  ];

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let curHour = 1;
  let visible = true;
  let lost = false;
  let rafId = 0;
  let lastNow = performance.now();
  let drag = null;
  let moved = false;
  let bellSwing = 0;
  let bellVel = 0;

  const camCur = { yaw: 0.0, pitch: 0.22, dist: 8.2 };
  const camAim = { yaw: 0.0, pitch: 0.22, dist: 8.2 };
  const sunColGoal = new T.Color(HOURS[1].sunCol);
  const hemiSkyGoal = new T.Color(HOURS[1].hemiSky);
  const hemiGrdGoal = new T.Color(HOURS[1].hemiGround);
  const sunPosGoal = new T.Vector3(...HOURS[1].sunPos);

  function ringBell() {
    bellVel = 2.4;
    petals.forEach((p) => { p.vx = (Math.random() - 0.5) * 1.4; p.vy = 0.65 + Math.random() * 0.4; });
    ensureLoop();
  }

  function setHour(idx) {
    curHour = ((idx % HOURS.length) + HOURS.length) % HOURS.length;
    const h = HOURS[curHour];
    sunPosGoal.set(...h.sunPos);
    sunColGoal.setHex(h.sunCol);
    hemiSkyGoal.setHex(h.hemiSky);
    hemiGrdGoal.setHex(h.hemiGround);
    camAim.yaw = h.yaw;
    camAim.pitch = h.pitch;
    camAim.dist = h.dist;
    ringBell();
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
    camAim.yaw = Math.max(-0.85, Math.min(0.85, drag.yaw - dx * 0.006));
    camAim.pitch = Math.max(0.08, Math.min(0.58, drag.pitch + dy * 0.005));
  });
  const endDrag = () => {
    if (drag && !moved) {
      ringBell();
      callbacks.onBell?.();
    }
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
    const dt = Math.min((nowMs - lastNow) / 1000, 0.05);
    lastNow = nowMs;
    const t = nowMs / 1000;
    const isStill = reduced.matches;
    const h = HOURS[curHour];
    const k = isStill ? 1 : 0.06;

    const isNarrow = camera.aspect < 0.85;
    const narrowBoost = isNarrow ? 3.8 : camera.aspect < 1.15 ? 1.4 : 0;
    camCur.yaw += (camAim.yaw - camCur.yaw) * (isStill ? 1 : drag ? 0.32 : 0.07);
    camCur.pitch += (camAim.pitch - camCur.pitch) * (isStill ? 1 : drag ? 0.32 : 0.07);
    camCur.dist += (camAim.dist + narrowBoost - camCur.dist) * (isStill ? 1 : 0.07);

    const idleYaw = isStill || drag ? 0 : Math.sin(t * 0.22) * 0.06;
    const yw = camCur.yaw + idleYaw;
    const cp = Math.cos(camCur.pitch);
    const lookX = camera.aspect > 1.25 ? -1.4 : 0;
    const lookY = isNarrow ? -0.35 : 1.35;
    camera.position.set(
      lookX + Math.sin(yw) * cp * camCur.dist,
      1.2 + Math.sin(camCur.pitch) * camCur.dist,
      Math.cos(yw) * cp * camCur.dist
    );
    camera.lookAt(lookX, lookY, -0.4);

    // Sun & lighting blend
    sunLight.position.lerp(sunPosGoal, k);
    sunLight.color.lerp(sunColGoal, k);
    sunLight.intensity += (h.sunInt - sunLight.intensity) * k;
    hemi.color.lerp(hemiSkyGoal, k);
    hemi.groundColor.lerp(hemiGrdGoal, k);
    hemi.intensity += (h.hemiInt - hemi.intensity) * k;

    lampGlowL.intensity += (h.lamp - lampGlowL.intensity) * k;
    lampGlowR.intensity += (h.lamp - lampGlowR.intensity) * k;
    const showFlame = lampGlowL.intensity > 0.35;
    flames.forEach((f) => {
      f.mesh.visible = showFlame;
      if (showFlame && !isStill) {
        const s = 0.9 + Math.sin(t * 10 + f.phase) * 0.16;
        f.mesh.scale.set(0.8, 1.8 * s, 0.8);
      }
    });

    // Bell damped pendulum physics + swaying torana
    if (!isStill) {
      const spring = -bellSwing * 18.0;
      bellVel = (bellVel + spring * dt) * Math.pow(0.28, dt);
      bellSwing += bellVel * dt;
      bellPivot.rotation.z = bellSwing;
      toranaPivot.rotation.x = Math.sin(t * 1.4) * 0.05 + bellSwing * 0.18;
    }

    // Floating lotuses gently bob
    floaters.forEach((f) => {
      if (!isStill) {
        f.grp.position.x = f.baseX + Math.sin(t * 0.7 + f.p) * 0.04;
        f.grp.position.z = f.baseZ + Math.cos(t * 0.6 + f.p) * 0.04;
        f.grp.rotation.y = t * 0.15 + f.p;
      }
    });

    // Drifting jasmine petals
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      if (!isStill) {
        p.x += (Math.sin(t + p.r) * 0.18 + p.vx) * dt;
        p.y -= p.vy * dt;
        p.vx *= 0.96;
        p.vy += (0.3 - p.vy) * dt;
        if (p.y < 0.05) {
          p.y = 4.6 + Math.random();
          p.x = (Math.random() - 0.5) * 7.2;
          p.z = (Math.random() - 0.5) * 4.8;
        }
      }
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(isStill ? p.r : t * 1.2 + p.r, p.r, 0);
      dummy.updateMatrix();
      petalInst.setMatrixAt(i, dummy.matrix);
    }
    petalInst.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
  }

  function loop(nowMs) {
    rafId = 0;
    if (!visible || lost || document.hidden) return;
    renderFrame(nowMs);
    if (!reduced.matches || Math.abs(camAim.yaw - camCur.yaw) > 0.002) {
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
    setHour,
    ringBell,
    getHour: () => curHour
  };
};
