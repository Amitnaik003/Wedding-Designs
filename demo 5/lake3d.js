"use strict";

// Procedural 3D Udaipur-inspired sandstone palace courtyard & live rippling lotus pond (Three.js r160).
window.mountCourtyardPond = function mountCourtyardPond(canvas, viewport, callbacks = {}) {
  const T = window.THREE;
  if (!T || !canvas || !viewport) return null;

  const opts = { alpha: true, antialias: true, depth: true, powerPreference: "low-power" };
  const context = canvas.getContext("webgl2", opts) || canvas.getContext("webgl", opts);
  if (!context) return null;

  const renderer = new T.WebGLRenderer({ canvas, context, ...opts });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene();
  const root = new T.Group();
  scene.add(root);

  const camera = new T.PerspectiveCamera(36, 1, 0.1, 80);

  // Studio + twilight sky reflection map for water & burnished brass
  const envCanvas = document.createElement("canvas");
  envCanvas.width = 512;
  envCanvas.height = 256;
  const ectx = envCanvas.getContext("2d");
  if (ectx) {
    const g = ectx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#3b3e6b");
    g.addColorStop(0.45, "#a66468");
    g.addColorStop(0.55, "#f0b47a");
    g.addColorStop(1, "#182436");
    ectx.fillStyle = g;
    ectx.fillRect(0, 0, 512, 256);
    const addGlow = (x, y, rx, ry, col) => {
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
    addGlow(130, 118, 95, 36, "rgba(255, 224, 168, 0.9)");
    addGlow(390, 92, 70, 50, "rgba(218, 226, 255, 0.6)");
    const tex = new T.CanvasTexture(envCanvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.mapping = T.EquirectangularReflectionMapping;
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
    pmrem.dispose();
  }

  // Lighting rig shifted smoothly across presets
  const hemi = new T.HemisphereLight(0xf6d4be, 0x2f2538, 1.35);
  scene.add(hemi);

  const keyLight = new T.DirectionalLight(0xffcb8c, 2.4);
  keyLight.position.set(-7, 10, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  Object.assign(keyLight.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  keyLight.shadow.bias = -0.0004;
  scene.add(keyLight);

  const fillLight = new T.DirectionalLight(0x8aa2df, 0.75);
  fillLight.position.set(6, 5, -6);
  scene.add(fillLight);

  const diyaClusterLight = new T.PointLight(0xffa74d, 1.8, 12, 1.6);
  diyaClusterLight.position.set(0, 1.1, 1.4);
  scene.add(diyaClusterLight);

  // Materials
  const sandstone = new T.MeshStandardMaterial({ color: 0xe6bf9e, roughness: 0.78, metalness: 0.04 });
  const sandstoneDeep = new T.MeshStandardMaterial({ color: 0xc58d6b, roughness: 0.8, metalness: 0.05 });
  const marble = new T.MeshStandardMaterial({ color: 0xf7ecde, roughness: 0.42, metalness: 0.06 });
  const brass = new T.MeshPhysicalMaterial({ color: 0xe3b15e, metalness: 0.88, roughness: 0.24, clearcoat: 0.25, envMapIntensity: 1.4 });
  const terracotta = new T.MeshStandardMaterial({ color: 0xb95f44, roughness: 0.72 });
  const marigoldMat = new T.MeshStandardMaterial({ color: 0xf29f27, roughness: 0.65 });
  const jasmineMat = new T.MeshStandardMaterial({ color: 0xfaf2e4, roughness: 0.6 });
  const lotusMat = new T.MeshStandardMaterial({ color: 0xe38896, roughness: 0.55 });
  const padMat = new T.MeshStandardMaterial({ color: 0x3b6c55, roughness: 0.68 });
  const flameMat = new T.MeshBasicMaterial({ color: 0xffdf88 });
  const lanternGlassMat = new T.MeshStandardMaterial({ color: 0xffd28a, emissive: 0xff9b3d, emissiveIntensity: 0.9, roughness: 0.3 });

  function addMesh(geo, mat, x = 0, y = 0, z = 0, parent = root, cast = true, receive = true) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    return m;
  }

  // Courtyard stone basin & stepped marble ghats
  addMesh(new T.BoxGeometry(10.6, 0.42, 8.2), sandstoneDeep, 0, -0.45, 0);
  addMesh(new T.BoxGeometry(10.1, 0.2, 7.7), marble, 0, -0.15, 0);

  // Raised back terrace & ghat steps into the pond
  addMesh(new T.BoxGeometry(9.8, 0.65, 2.5), sandstone, 0, 0.25, -2.55);
  addMesh(new T.BoxGeometry(9.6, 0.14, 2.4), marble, 0, 0.64, -2.55);
  for (let i = 0; i < 3; i++) {
    addMesh(new T.BoxGeometry(8.9, 0.18, 0.42), marble, 0, 0.42 - i * 0.17, -1.2 + i * 0.36);
  }
  // Side colonnade ledges framing the pond
  for (const side of [-1, 1]) {
    addMesh(new T.BoxGeometry(0.92, 0.56, 5.2), sandstone, side * 4.42, 0.2, 1.15);
    addMesh(new T.BoxGeometry(0.84, 0.12, 5.1), marble, side * 4.42, 0.53, 1.15);
  }
  // Front marble balustrade rim
  addMesh(new T.BoxGeometry(9.8, 0.32, 0.55), marble, 0, 0.08, 3.6);

  // Live Animated Rippling Water Pond
  const pondGeo = new T.PlaneGeometry(8.2, 4.7, 52, 32);
  pondGeo.rotateX(-Math.PI / 2);
  const waterBasePos = new Float32Array(pondGeo.attributes.position.array);
  const waterMat = new T.MeshPhysicalMaterial({
    color: 0x225163,
    roughness: 0.13,
    metalness: 0.38,
    clearcoat: 0.95,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.65
  });
  const waterMesh = addMesh(pondGeo, waterMat, 0, 0.05, 1.15, root, false, true);

  // Carved Sandstone 3-Bay Chhatri Pavilion on the back terrace
  const pavGroup = new T.Group();
  pavGroup.position.set(0, 0.71, -2.55);
  root.add(pavGroup);

  const colXs = [-3.3, -1.1, 1.1, 3.3];
  for (const x of colXs) {
    for (const z of [-0.72, 0.72]) {
      addMesh(new T.BoxGeometry(0.36, 0.14, 0.36), sandstoneDeep, x, 0.07, z, pavGroup);
      addMesh(new T.CylinderGeometry(0.11, 0.135, 1.92, 12), marble, x, 1.09, z, pavGroup);
      addMesh(new T.CylinderGeometry(0.16, 0.12, 0.16, 12), sandstone, x, 2.1, z, pavGroup);
    }
  }

  // Cusped arch bays across the front & back of the pavilion
  function createArchBay(width, xOffset, zOffset) {
    const half = width / 2;
    const h = 0.85;
    const outer = [
      [-half, 0], [-half, h], [half, h], [half, 0]
    ];
    const s = new T.Shape();
    s.moveTo(-half, 0);
    s.lineTo(-half, h);
    s.lineTo(half, h);
    s.lineTo(half, 0);
    const hole = new T.Path();
    hole.moveTo(-half + 0.14, 0);
    hole.lineTo(-half + 0.14, h * 0.42);
    hole.quadraticCurveTo(-half * 0.62, h * 0.56, -half * 0.38, h * 0.72);
    hole.quadraticCurveTo(-half * 0.14, h * 0.76, 0, h * 0.9);
    hole.quadraticCurveTo(half * 0.14, h * 0.76, half * 0.38, h * 0.72);
    hole.quadraticCurveTo(half * 0.62, h * 0.56, half - 0.14, h * 0.42);
    hole.lineTo(half - 0.14, 0);
    hole.closePath();
    s.holes.push(hole);
    const geo = new T.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
    const mesh = addMesh(geo, sandstone, xOffset, 1.32, zOffset - 0.07, pavGroup);
    void outer;
    return mesh;
  }
  for (const cx of [-2.2, 0, 2.2]) {
    createArchBay(2.14, cx, 0.72);
    createArchBay(2.14, cx, -0.72);
  }

  // Marigold & jasmine garlands draped along the front arches
  for (const cx of [-2.2, 0, 2.2]) {
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const gx = cx - 0.88 + t * 1.76;
      const gy = 1.98 - Math.sin(t * Math.PI) * 0.28;
      const mat = i % 3 === 0 ? jasmineMat : marigoldMat;
      addMesh(new T.SphereGeometry(i % 2 ? 0.055 : 0.042, 8, 6), mat, gx, gy, 0.84, pavGroup, false);
    }
  }

  // Cornice, ribbed central sandstone dome & side chhatri cupolas
  addMesh(new T.BoxGeometry(7.2, 0.18, 1.92), sandstoneDeep, 0, 2.24, 0, pavGroup);
  addMesh(new T.BoxGeometry(7.45, 0.1, 2.15), sandstone, 0, 2.38, 0, pavGroup);

  const domePoints = [
    [1.06, 0], [1.14, 0.2], [1.08, 0.48], [0.85, 0.82], [0.46, 1.15], [0.15, 1.38], [0, 1.46]
  ].map(([r, y]) => new T.Vector2(r, y));
  const domeGeo = new T.LatheGeometry(new T.SplineCurve(domePoints).getPoints(24), 36);
  addMesh(domeGeo, marble, 0, 2.43, 0, pavGroup);
  addMesh(new T.CylinderGeometry(0.06, 0.11, 0.24, 12), brass, 0, 3.96, 0, pavGroup);
  addMesh(new T.SphereGeometry(0.075, 12, 10), brass, 0, 4.14, 0, pavGroup);

  const sideDomeGeo = new T.LatheGeometry(domePoints.map(p => new T.Vector2(p.x * 0.56, p.y * 0.58)), 24);
  for (const sx of [-2.45, 2.45]) {
    addMesh(sideDomeGeo, sandstone, sx, 2.43, 0, pavGroup);
    addMesh(new T.SphereGeometry(0.05, 10, 8), brass, sx, 3.32, 0, pavGroup);
  }

  // Hanging brass courtyard lanterns inside the arches + pillar brass lamps
  const lanternMeshes = [];
  function buildLantern(x, y, z, scale = 1, parent = pavGroup) {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    parent.add(g);
    addMesh(new T.CylinderGeometry(0.01, 0.01, 0.28, 6), brass, 0, 0.24, 0, g, false);
    addMesh(new T.CylinderGeometry(0.04, 0.14, 0.1, 8), brass, 0, 0.08, 0, g);
    const bulb = addMesh(new T.CylinderGeometry(0.085, 0.085, 0.18, 8), lanternGlassMat, 0, -0.05, 0, g, false);
    addMesh(new T.CylinderGeometry(0.11, 0.07, 0.06, 8), brass, 0, -0.17, 0, g);
    lanternMeshes.push(bulb);
  }
  for (const cx of [-2.2, 0, 2.2]) buildLantern(cx, 1.92, 0.48, 0.95);
  for (const sx of [-4.4, 4.4]) {
    for (const sz of [-0.6, 2.6]) {
      addMesh(new T.CylinderGeometry(0.14, 0.19, 0.22, 10), sandstoneDeep, sx, 0.68, sz);
      buildLantern(sx, 1.02, sz, 1.05, root);
    }
  }

  // Floating Lotuses
  const lotuses = [];
  function addLotus(x, z, scale) {
    const g = new T.Group();
    g.position.set(x, 0.06, z);
    addMesh(new T.CylinderGeometry(0.24 * scale, 0.24 * scale, 0.016, 14), padMat, 0, 0, 0, g, false);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p = addMesh(new T.SphereGeometry(0.085 * scale, 8, 6), lotusMat, Math.cos(a) * 0.07 * scale, 0.035 * scale, Math.sin(a) * 0.07 * scale, g, false);
      p.scale.set(1.2, 0.55, 0.75);
      p.rotation.y = -a;
    }
    addMesh(new T.SphereGeometry(0.045 * scale, 8, 6), marigoldMat, 0, 0.05 * scale, 0, g, false);
    root.add(g);
    lotuses.push({ group: g, baseX: x, baseZ: z, phase: Math.random() * 6.28 });
  }
  [[-2.8, 0.2, 1.05], [-2.1, 2.35, 0.9], [2.5, 0.35, 1.1], [2.95, 2.15, 0.85], [-0.85, 2.65, 0.95], [1.25, 2.55, 0.9]].forEach((l) => addLotus(...l));

  // Floating Brass & Terracotta Oil Diyas
  const diyaBowlGeo = new T.CylinderGeometry(0.11, 0.06, 0.055, 14);
  const diyaRimGeo = new T.TorusGeometry(0.105, 0.012, 8, 16).rotateX(Math.PI / 2);
  const flameGeo = new T.SphereGeometry(0.034, 8, 8).scale(0.85, 1.75, 0.85);
  const diyas = [];
  const ripples = []; // expanding rings when a guest lights a diya

  function createDiya(x, z, fresh = false) {
    if (diyas.length >= 24) {
      const oldest = diyas.shift();
      root.remove(oldest.group);
    }
    const g = new T.Group();
    g.position.set(x, 0.06, z);
    addMesh(diyaBowlGeo, terracotta, 0, 0.025, 0, g, false);
    addMesh(diyaRimGeo, brass, 0, 0.052, 0, g, false);
    const flame = addMesh(flameGeo, flameMat, 0, 0.095, 0, g, false);
    root.add(g);
    diyas.push({
      group: g,
      flame,
      baseX: x,
      baseZ: z,
      phase: Math.random() * 6.28,
      drift: (Math.random() - 0.5) * 0.14,
      birth: fresh ? performance.now() : 0
    });
    if (fresh) {
      ripples.push({ x, z, start: performance.now() });
    }
  }

  [
    [-1.7, 1.1], [-1.1, 0.5], [-0.4, 1.75], [0.25, 0.85], [0.95, 1.55], [1.85, 0.95],
    [-2.45, 1.5], [2.2, 1.75], [-0.2, 0.1], [0.65, 2.2], [-1.55, 2.0], [1.4, 0.15]
  ].forEach(([dx, dz]) => createDiya(dx, dz, false));

  // Rising golden sparks when user lights a blessing diya
  const sparkCount = 42;
  const sparkGeo = new T.SphereGeometry(0.022, 6, 6);
  const sparkInst = new T.InstancedMesh(sparkGeo, new T.MeshBasicMaterial({ color: 0xffe49c }), sparkCount);
  const sparks = Array.from({ length: sparkCount }, () => ({ x: 0, y: -5, z: 0, vy: 0, life: 0 }));
  const dummy = new T.Object3D();
  scene.add(sparkInst);

  function triggerSparks(x, z) {
    let spawned = 0;
    for (let i = 0; i < sparks.length && spawned < 10; i++) {
      if (sparks[i].life <= 0) {
        sparks[i].x = x + (Math.random() - 0.5) * 0.25;
        sparks[i].y = 0.16;
        sparks[i].z = z + (Math.random() - 0.5) * 0.25;
        sparks[i].vy = 0.55 + Math.random() * 0.5;
        sparks[i].life = 1.0;
        spawned++;
      }
    }
  }

  // Atmospheric Presets
  const presets = {
    golden: {
      yaw: 0.42,
      pitch: 0.36,
      dist: 12.6,
      hemiSky: new T.Color(0xffe1c2),
      hemiGround: new T.Color(0x4a2a33),
      hemiInt: 1.5,
      keyCol: new T.Color(0xffc57a),
      keyInt: 2.55,
      fillCol: new T.Color(0xb8a3d8),
      fillInt: 0.75,
      waterCol: new T.Color(0x286778),
      lanternEmissive: 0.75,
      diyaInt: 1.35
    },
    dusk: {
      yaw: -0.35,
      pitch: 0.32,
      dist: 12.2,
      hemiSky: new T.Color(0x949ed6),
      hemiGround: new T.Color(0x2e1f2d),
      hemiInt: 1.05,
      keyCol: new T.Color(0xf29f85),
      keyInt: 1.55,
      fillCol: new T.Color(0x768fd4),
      fillInt: 0.9,
      waterCol: new T.Color(0x1b4059),
      lanternEmissive: 1.5,
      diyaInt: 2.2
    },
    night: {
      yaw: 0.08,
      pitch: 0.42,
      dist: 12.4,
      hemiSky: new T.Color(0x5d72a6),
      hemiGround: new T.Color(0x1a1524),
      hemiInt: 0.72,
      keyCol: new T.Color(0x88a2e6),
      keyInt: 0.95,
      fillCol: new T.Color(0xffb46b),
      fillInt: 0.55,
      waterCol: new T.Color(0x10273d),
      lanternEmissive: 2.4,
      diyaInt: 3.1
    }
  };

  let activePreset = "dusk";
  const cur = { yaw: presets.dusk.yaw, pitch: presets.dusk.pitch, dist: presets.dusk.dist };
  const aim = { ...cur };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  let visible = true;
  let lost = false;
  let rafId = 0;
  let drag = null;
  let lastNow = performance.now();

  function applyThemeColors(p) {
    hemi.color.copy(p.hemiSky);
    hemi.groundColor.copy(p.hemiGround);
    hemi.intensity = p.hemiInt;
    keyLight.color.copy(p.keyCol);
    keyLight.intensity = p.keyInt;
    fillLight.color.copy(p.fillCol);
    fillLight.intensity = p.fillInt;
    waterMat.color.copy(p.waterCol);
    lanternGlassMat.emissiveIntensity = p.lanternEmissive;
    diyaClusterLight.intensity = p.diyaInt + Math.min(1.5, (diyas.length - 12) * 0.12);
  }
  applyThemeColors(presets[activePreset]);

  function show(name) {
    const p = presets[name];
    if (!p) return;
    activePreset = name;
    aim.yaw = p.yaw;
    aim.pitch = p.pitch;
    aim.dist = p.dist;
    applyThemeColors(p);
    ensureLoop();
  }

  function spin(dir) {
    aim.yaw += dir * 0.35;
    ensureLoop();
  }

  function lightDiya(x, z) {
    const lx = x !== undefined ? Math.max(-3.6, Math.min(3.6, x)) : (Math.random() - 0.5) * 5.6;
    const lz = z !== undefined ? Math.max(-0.5, Math.min(2.8, z)) : 0.2 + Math.random() * 2.2;
    createDiya(lx, lz, true);
    triggerSparks(lx, lz);
    applyThemeColors(presets[activePreset]);
    ensureLoop();
    return diyas.length;
  }

  const raycaster = new T.Raycaster();
  const pointerNdc = new T.Vector2();

  canvas.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: aim.yaw, pitch: aim.pitch, moved: 0 };
    canvas.setPointerCapture(e.pointerId);
    viewport.classList.add("dragging");
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.moved = Math.max(drag.moved, Math.abs(dx), Math.abs(dy));
    aim.yaw = drag.yaw - dx * 0.0068;
    aim.pitch = Math.max(0.18, Math.min(0.75, drag.pitch + dy * 0.0042));
    ensureLoop();
  });

  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const wasClick = e && e.type === "pointerup" && drag.moved < 7;
    if (canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id);
    drag = null;
    viewport.classList.remove("dragging");

    if (wasClick) {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(waterMesh, false);
      if (hits.length > 0) {
        const pt = hits[0].point;
        const count = lightDiya(pt.x, pt.z);
        callbacks.onDiyaLit?.(count);
      }
    }
  }

  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("lostpointercapture", endDrag);

  viewport.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      spin(e.key === "ArrowLeft" ? -1 : 1);
    }
  });

  function resize() {
    const w = viewport.clientWidth;
    const h = viewport.clientHeight;
    if (!w || !h || lost) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (reduced.matches) renderFrame(performance.now());
  }
  const resizeObs = new ResizeObserver(resize);
  resizeObs.observe(viewport);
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
  visObs.observe(viewport);

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    resizeObs.disconnect();
    visObs.disconnect();
    callbacks.unavailable?.();
  });

  function waveHeight(wx, wz, tSec, nowMs) {
    let h = Math.sin(wx * 1.6 + tSec * 1.25) * Math.cos(wz * 1.4 - tSec * 0.95) * 0.022;
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      const age = (nowMs - rp.start) / 1000;
      if (age > 3.2) {
        ripples.splice(i, 1);
        continue;
      }
      const dist = Math.hypot(wx - rp.x, wz - (rp.z - 1.15));
      const waveRadius = age * 1.8;
      const band = Math.exp(-Math.pow((dist - waveRadius) * 2.4, 2));
      h += Math.sin((dist - waveRadius) * 9.5) * band * 0.042 * (1 - age / 3.2);
    }
    return h;
  }

  function renderFrame(nowMs) {
    const dt = Math.min((nowMs - lastNow) / 1000, 0.05);
    lastNow = nowMs;
    const t = nowMs / 1000;
    const isStill = reduced.matches;

    cur.yaw += (aim.yaw - cur.yaw) * (isStill ? 1 : (drag ? 0.35 : 0.14));
    cur.pitch += (aim.pitch - cur.pitch) * (isStill ? 1 : (drag ? 0.35 : 0.14));
    cur.dist += (aim.dist - cur.dist) * (isStill ? 1 : 0.14);

    const cosP = Math.cos(cur.pitch);
    camera.position.set(
      Math.sin(cur.yaw) * cosP * cur.dist,
      0.8 + Math.sin(cur.pitch) * cur.dist,
      Math.cos(cur.yaw) * cosP * cur.dist
    );
    camera.lookAt(0, 0.92, -0.2);

    // Animate water plane ripples
    if (!isStill) {
      const posAttr = pondGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = waterBasePos[i * 3];
        const bz = waterBasePos[i * 3 + 2];
        posAttr.setY(i, waveHeight(bx, bz, t, nowMs));
      }
      posAttr.needsUpdate = true;
      pondGeo.computeVertexNormals();
    }

    // Bob lotuses & diyas
    for (const l of lotuses) {
      const bob = isStill ? 0 : Math.sin(t * 1.4 + l.phase) * 0.018;
      l.group.position.y = 0.065 + bob;
      l.group.rotation.z = isStill ? 0 : Math.sin(t * 1.1 + l.phase) * 0.04;
    }
    for (const d of diyas) {
      const bob = isStill ? 0 : Math.sin(t * 1.9 + d.phase) * 0.02;
      d.group.position.y = 0.065 + bob;
      if (!isStill) {
        d.group.position.x = d.baseX + Math.sin(t * 0.45 + d.phase) * 0.08;
        const flicker = 0.88 + Math.sin(t * 11 + d.phase * 3) * 0.18;
        d.flame.scale.set(0.85, 1.75 * flicker, 0.85);
      }
    }

    // Animate golden blessing sparks
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      if (s.life > 0 && !isStill) {
        s.y += s.vy * dt;
        s.life -= dt * 0.55;
        dummy.position.set(s.x, s.y, s.z);
        dummy.scale.setScalar(Math.max(0.01, s.life));
      } else {
        dummy.position.set(0, -10, 0);
        dummy.scale.setScalar(0.001);
      }
      dummy.updateMatrix();
      sparkInst.setMatrixAt(i, dummy.matrix);
    }
    sparkInst.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
  }

  function loop(nowMs) {
    rafId = 0;
    if (!visible || lost || document.hidden) return;
    renderFrame(nowMs);
    const settling = Math.abs(aim.yaw - cur.yaw) > 0.002 || Math.abs(aim.pitch - cur.pitch) > 0.002;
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
  callbacks.ready?.(diyas.length);

  return {
    show,
    spin,
    lightDiya,
    getDiyaCount: () => diyas.length
  };
};
