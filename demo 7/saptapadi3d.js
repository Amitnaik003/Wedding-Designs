"use strict";

/*
 * Saptapadi 3D — Full-bleed carved granite & hammered brass Havan Kund
 * with custom GLSL volumetric flame shader, 7 glowing lotus vow stones,
 * spiraling gold zari ribbons, swirling embers, and celebratory petal shower.
 */
window.mountSaptapadi3D = function mountSaptapadi3D(canvas, stage, callbacks = {}) {
  const T = window.THREE;
  if (!T || !canvas || !stage) return null;

  const opts = { alpha: true, antialias: true, depth: true, powerPreference: "low-power" };
  const context = canvas.getContext("webgl2", opts) || canvas.getContext("webgl", opts);
  if (!context) return null;

  const renderer = new T.WebGLRenderer({ canvas, context, ...opts });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0x130d0a, 0.042);

  const camera = new T.PerspectiveCamera(38, 1, 0.1, 80);

  // Dark temple chiaroscuro PMREM reflection environment for hammered brass & granite
  const envCanvas = document.createElement("canvas");
  envCanvas.width = 512;
  envCanvas.height = 256;
  const ectx = envCanvas.getContext("2d");
  if (ectx) {
    const g = ectx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#1c1310");
    g.addColorStop(0.5, "#3a2216");
    g.addColorStop(0.75, "#6b331b");
    g.addColorStop(1, "#0d0907");
    ectx.fillStyle = g;
    ectx.fillRect(0, 0, 512, 256);
    const spot = (x, y, rx, ry, col) => {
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
    spot(150, 128, 110, 48, "rgba(255, 212, 130, 0.92)");
    spot(380, 110, 82, 42, "rgba(235, 118, 60, 0.72)");
    spot(260, 62, 120, 28, "rgba(255, 240, 200, 0.45)");
    const tex = new T.CanvasTexture(envCanvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.mapping = T.EquirectangularReflectionMapping;
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
    pmrem.dispose();
  }

  // Lighting
  scene.add(new T.HemisphereLight(0xf6cfa0, 0x1a0e0a, 0.55));
  const rimLight = new T.DirectionalLight(0xffcb82, 1.35);
  rimLight.position.set(-5, 7, -6);
  scene.add(rimLight);
  const coolRim = new T.DirectionalLight(0x88768c, 0.55);
  coolRim.position.set(6, 4, 6);
  scene.add(coolRim);

  const fireLight = new T.PointLight(0xff9b38, 6.2, 18, 1.4);
  fireLight.position.set(0, 1.35, 0);
  scene.add(fireLight);

  // Materials
  const graniteDark = new T.MeshPhysicalMaterial({
    color: 0x1f1916,
    roughness: 0.48,
    metalness: 0.14,
    clearcoat: 0.18,
    envMapIntensity: 0.9
  });
  const graniteRim = new T.MeshStandardMaterial({ color: 0x332721, roughness: 0.62, metalness: 0.12 });
  const brass = new T.MeshPhysicalMaterial({
    color: 0xe6b65a,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.3,
    envMapIntensity: 1.6
  });
  const brassAntique = new T.MeshPhysicalMaterial({
    color: 0xb58139,
    metalness: 0.88,
    roughness: 0.34,
    envMapIntensity: 1.35
  });
  const woodMat = new T.MeshStandardMaterial({ color: 0x3e2216, roughness: 0.88 });
  const coalMat = new T.MeshStandardMaterial({
    color: 0x2a1008,
    emissive: 0xd94311,
    emissiveIntensity: 1.35,
    roughness: 0.9
  });
  const marigoldMat = new T.MeshStandardMaterial({ color: 0xf1981e, roughness: 0.68 });
  const kumkumMat = new T.MeshStandardMaterial({ color: 0xb6271d, roughness: 0.62 });
  const jasmineMat = new T.MeshStandardMaterial({ color: 0xf8eedb, roughness: 0.58 });

  const altarGroup = new T.Group();
  scene.add(altarGroup);

  function add(geo, mat, x = 0, y = 0, z = 0, parent = altarGroup) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  // Polished dark stone circular floor plinth with concentric inlaid brass rangoli rings
  add(new T.CylinderGeometry(5.6, 5.9, 0.24, 64), graniteDark, 0, -0.14, 0);
  [1.95, 2.7, 3.25, 3.9, 4.75].forEach((r, idx) => {
    const ring = add(new T.TorusGeometry(r, idx === 2 ? 0.032 : 0.015, 8, 96), idx % 2 === 0 ? brass : brassAntique, 0, -0.012, 0);
    ring.rotation.x = Math.PI / 2;
  });

  // Rangoli marigold & jasmine petal ring around base of altar
  const rangoliCount = 48;
  const rGeo = new T.SphereGeometry(0.068, 8, 6);
  for (let i = 0; i < rangoliCount; i++) {
    const a = (i / rangoliCount) * Math.PI * 2;
    const mat = i % 3 === 0 ? jasmineMat : i % 3 === 1 ? marigoldMat : kumkumMat;
    const p = add(rGeo, mat, Math.cos(a) * 1.98, 0.03, Math.sin(a) * 1.98);
    p.scale.set(1.3, 0.55, 0.85);
    p.rotation.y = -a;
  }

  // 3-Tier Stepped Havan Kund (Granite & Hammered Brass Molding)
  const tiers = [
    { w: 2.38, h: 0.22, y: 0.11, m: graniteDark },
    { w: 2.02, h: 0.2, y: 0.32, m: graniteRim },
    { w: 1.68, h: 0.24, y: 0.54, m: brassAntique }
  ];
  tiers.forEach((t, idx) => {
    add(new T.BoxGeometry(t.w, t.h, t.w), t.m, 0, t.y, 0);
    add(new T.BoxGeometry(t.w + 0.07, 0.038, t.w + 0.07), idx === 2 ? brass : brassAntique, 0, t.y + t.h / 2 - 0.015, 0);
  });

  // Recessed glowing ember coal bed + crossed samidha logs
  add(new T.BoxGeometry(1.36, 0.08, 1.36), coalMat, 0, 0.655, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI;
    const log = add(new T.CylinderGeometry(0.052, 0.068, 0.96, 8), woodMat, Math.cos(a) * 0.06, 0.72 + (i % 2) * 0.045, Math.sin(a) * 0.06);
    log.rotation.z = Math.PI / 2 - 0.14;
    log.rotation.y = a;
  }

  // 4 Corner Miniature Brass Oil Lamps (Vilakku) on the altar apron
  const wickMat = new T.MeshBasicMaterial({ color: 0xffe49e });
  const lampFlames = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const lx = sx * 1.12;
      const lz = sz * 1.12;
      const lamp = new T.Group();
      lamp.position.set(lx, 0.22, lz);
      add(new T.CylinderGeometry(0.08, 0.13, 0.05, 12), brass, 0, 0.025, 0, lamp);
      add(new T.CylinderGeometry(0.028, 0.048, 0.19, 10), brassAntique, 0, 0.14, 0, lamp);
      add(new T.CylinderGeometry(0.11, 0.06, 0.045, 12), brass, 0, 0.25, 0, lamp);
      const fl = add(new T.SphereGeometry(0.04, 8, 8), wickMat, 0, 0.31, 0, lamp);
      fl.scale.set(0.75, 1.8, 0.75);
      lampFlames.push({ mesh: fl, phase: sx * 1.7 + sz * 2.9 });
      altarGroup.add(lamp);
    }
  }

  // Custom GLSL Volumetric Sacred Fire Shader
  const flameVertex = /* glsl */ `
    uniform float uTime;
    uniform float uSurge;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec3 p = position;
      float h = clamp(uv.y, 0.0, 1.0);
      float swayX = sin(uTime * 3.1 + h * 4.5 + p.z * 2.0) * 0.11 * h * h;
      float swayZ = cos(uTime * 2.6 + h * 3.8 + p.x * 2.0) * 0.09 * h * h;
      float pulse = 1.0 + uSurge * 0.42 + sin(uTime * 5.2 + h * 6.0) * 0.06 * h;
      p.x += swayX;
      p.z += swayZ;
      p.y *= (1.0 + uSurge * 0.32);
      p.xz *= mix(1.0, 0.92 + 0.14 * sin(uTime * 4.0 + h * 5.0), h) * pulse;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `;

  const flameFragment = /* glsl */ `
    uniform float uTime;
    uniform float uOpacity;
    uniform float uInner;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.02;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      float h = vUv.y;
      vec2 flow = vec2(vUv.x * 5.0, h * 3.8 - uTime * 2.15);
      float n = fbm(flow);
      float n2 = fbm(flow * 1.9 + vec2(1.7, -uTime * 1.3));
      float shape = smoothstep(0.0, 0.18, h) * (1.0 - smoothstep(0.45, 0.98, h + n * 0.42));
      float flicker = clamp(shape * (0.65 + n * 0.65 + n2 * 0.35), 0.0, 1.0);

      vec3 coreCol = vec3(1.0, 0.95, 0.7);
      vec3 midCol = vec3(1.0, 0.54, 0.12);
      vec3 tipCol = vec3(0.76, 0.14, 0.07);

      vec3 col = mix(coreCol, midCol, smoothstep(0.08, 0.46, h + (1.0 - uInner) * 0.18));
      col = mix(col, tipCol, smoothstep(0.46, 0.92, h));

      float alpha = flicker * uOpacity;
      if (alpha < 0.015) discard;
      gl_FragColor = vec4(col * (1.05 + uInner * 0.5), alpha);
    }
  `;

  function buildFlameMesh(radiusBottom, radiusTop, height, opacity, inner) {
    const profile = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const r = T.MathUtils.lerp(radiusBottom, radiusTop, Math.pow(t, 1.15)) * (1.0 + Math.sin(t * Math.PI) * 0.45);
      profile.push(new T.Vector2(Math.max(0.01, r), t * height));
    }
    const geo = new T.LatheGeometry(profile, 28);
    const mat = new T.ShaderMaterial({
      vertexShader: flameVertex,
      fragmentShader: flameFragment,
      uniforms: {
        uTime: { value: 0 },
        uSurge: { value: 0 },
        uOpacity: { value: opacity },
        uInner: { value: inner }
      },
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide
    });
    const mesh = new T.Mesh(geo, mat);
    mesh.position.y = 0.68;
    altarGroup.add(mesh);
    return mat;
  }

  const flameMats = [
    buildFlameMesh(0.44, 0.02, 1.65, 0.62, 0.0),
    buildFlameMesh(0.3, 0.015, 1.25, 0.85, 0.55),
    buildFlameMesh(0.18, 0.01, 0.86, 0.95, 1.0)
  ];

  // Seven Sculpted Lotus Vow Stones (Saptapadi Ring)
  const stepRadius = 3.25;
  const stepStones = [];
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + Math.PI * 0.14;
    const sx = Math.sin(angle) * stepRadius;
    const sz = Math.cos(angle) * stepRadius;

    const stoneGroup = new T.Group();
    stoneGroup.position.set(sx, 0, sz);

    const plinthMat = new T.MeshStandardMaterial({
      color: 0x261d18,
      emissive: 0xc96b18,
      emissiveIntensity: i === 0 ? 0.55 : 0.02,
      roughness: 0.46,
      metalness: 0.25
    });
    const lotusGlowMat = new T.MeshStandardMaterial({
      color: 0xf4dca8,
      emissive: 0xffa73d,
      emissiveIntensity: i === 0 ? 1.35 : 0.08,
      roughness: 0.32,
      metalness: 0.4
    });

    add(new T.CylinderGeometry(0.42, 0.48, 0.16, 8), plinthMat, 0, 0.08, 0, stoneGroup);
    const halo = add(new T.TorusGeometry(0.36, 0.02, 8, 32), brass, 0, 0.17, 0, stoneGroup);
    halo.rotation.x = Math.PI / 2;

    // 8 sculpted lotus petals atop each stepping stone
    const petals = [];
    for (let p = 0; p < 8; p++) {
      const pa = (p / 8) * Math.PI * 2;
      const pet = add(new T.SphereGeometry(0.095, 8, 6), lotusGlowMat, Math.cos(pa) * 0.2, 0.2, Math.sin(pa) * 0.2, stoneGroup);
      pet.scale.set(1.25, 0.42, 0.65);
      pet.rotation.y = -pa;
      petals.push(pet);
    }

    const orb = add(new T.OctahedronGeometry(0.08, 0), lotusGlowMat, 0, 0.33, 0, stoneGroup);
    altarGroup.add(stoneGroup);
    stepStones.push({ group: stoneGroup, angle, plinthMat, lotusGlowMat, orb });
  }

  // Twin Spiraling Liquid-Gold Zari Silk Ribbons
  const ribbons = [];
  for (let r = 0; r < 2; r++) {
    const pts = [];
    for (let i = 0; i <= 90; i++) {
      const t = i / 90;
      const a = t * Math.PI * 3.6 + r * Math.PI;
      const rad = 1.65 + Math.sin(t * Math.PI) * 0.72;
      pts.push(new T.Vector3(Math.cos(a) * rad, 0.35 + t * 2.55, Math.sin(a) * rad));
    }
    const geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, 0.017, 8, false);
    const mesh = new T.Mesh(geo, brass);
    altarGroup.add(mesh);
    ribbons.push(mesh);
  }

  // Soft Glowing Ember Sprite Texture
  const spriteCanvas = document.createElement("canvas");
  spriteCanvas.width = spriteCanvas.height = 64;
  const sctx = spriteCanvas.getContext("2d");
  if (sctx) {
    const rg = sctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    rg.addColorStop(0, "rgba(255, 245, 200, 1)");
    rg.addColorStop(0.35, "rgba(255, 168, 60, 0.85)");
    rg.addColorStop(1, "rgba(255, 65, 18, 0)");
    sctx.fillStyle = rg;
    sctx.fillRect(0, 0, 64, 64);
  }
  const emberSprite = new T.CanvasTexture(spriteCanvas);

  const emberCount = window.innerWidth < 680 ? 75 : 130;
  const emberPos = new Float32Array(emberCount * 3);
  const emberMeta = Array.from({ length: emberCount }, () => ({
    r: 0.1 + Math.random() * 1.45,
    a: Math.random() * Math.PI * 2,
    y: Math.random() * 4.5,
    vy: 0.38 + Math.random() * 0.82,
    va: 0.4 + Math.random() * 0.9
  }));
  const emberGeo = new T.BufferGeometry();
  emberGeo.setAttribute("position", new T.BufferAttribute(emberPos, 3));
  const emberMat = new T.PointsMaterial({
    size: 0.11,
    map: emberSprite,
    transparent: true,
    opacity: 0.92,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  scene.add(new T.Points(emberGeo, emberMat));

  // Celebratory Marigold, Kumkum & Jasmine Petal Shower (InstancedMesh)
  const petalCount = window.innerWidth < 680 ? 55 : 95;
  const pShape = new T.Shape();
  pShape.moveTo(0, -0.09);
  pShape.bezierCurveTo(0.09, -0.04, 0.08, 0.08, 0, 0.09);
  pShape.bezierCurveTo(-0.08, 0.08, -0.09, -0.04, 0, -0.09);
  const petalInst = new T.InstancedMesh(
    new T.ShapeGeometry(pShape),
    new T.MeshBasicMaterial({ side: T.DoubleSide }),
    petalCount
  );
  const pCols = [0xf29f24, 0xc22c20, 0xfbf0db, 0xffd06e];
  const petals = Array.from({ length: petalCount }, (_, i) => {
    petalInst.setColorAt(i, new T.Color(pCols[i % pCols.length]));
    return {
      x: (Math.random() - 0.5) * 9.5,
      y: Math.random() * 5.2,
      z: (Math.random() - 0.5) * 9.5,
      vx: 0,
      vy: 0.25 + Math.random() * 0.45,
      vz: 0,
      r: Math.random() * 6.28,
      s: 0.65 + Math.random() * 0.75
    };
  });
  scene.add(petalInst);
  const dummy = new T.Object3D();

  // Interactive Camera & Ceremony State
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let currentStep = 0;
  let surge = 0;
  let drag = null;
  let visible = true;
  let lost = false;
  let rafId = 0;
  let lastNow = performance.now();

  const camCur = { yaw: stepStones[0].angle + 0.35, pitch: 0.34, dist: 8.4 };
  const camAim = { ...camCur };

  function setStep(idx) {
    currentStep = Math.max(0, Math.min(6, idx));
    const targetAngle = stepStones[currentStep].angle;
    // Shortest angular path around the ring
    const diff = ((targetAngle - camAim.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    camAim.yaw += diff;
    camAim.pitch = 0.31 + (currentStep % 2) * 0.06;
    camAim.dist = 8.15;
    surge = 1.0;
    ensureLoop();
  }

  function showerPetals() {
    surge = Math.min(1.3, surge + 0.85);
    petals.forEach((p, i) => {
      if (i % 2 === 0 && !reduced.matches) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1.6 + Math.random() * 2.4;
        p.x = Math.cos(a) * 0.6;
        p.y = 1.1 + Math.random() * 0.5;
        p.z = Math.sin(a) * 0.6;
        p.vx = Math.cos(a) * spd;
        p.vy = -(2.4 + Math.random() * 2.1); // upward burst stored negative since we subtract vy
        p.vz = Math.sin(a) * spd;
      }
    });
    ensureLoop();
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: camAim.yaw, pitch: camAim.pitch, moved: 0 };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("is-grabbing");
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.moved = Math.max(drag.moved, Math.abs(dx), Math.abs(dy));
    camAim.yaw = drag.yaw - dx * 0.0065;
    camAim.pitch = Math.max(0.16, Math.min(0.68, drag.pitch + dy * 0.004));
    ensureLoop();
  });
  function releaseDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    if (e && e.type === "pointerup" && drag.moved < 7) {
      showerPetals();
      callbacks.onBurst?.();
    }
    if (canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id);
    drag = null;
    canvas.classList.remove("is-grabbing");
  }
  canvas.addEventListener("pointerup", releaseDrag);
  canvas.addEventListener("pointercancel", releaseDrag);
  canvas.addEventListener("lostpointercapture", releaseDrag);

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

    surge = Math.max(0, surge - dt * 1.15);

    // Camera swoop + narrow screen zoom adjustment so altar sits beautifully framed
    const isNarrow = camera.aspect < 0.85;
    const narrowBoost = isNarrow ? 2.8 : camera.aspect < 1.1 ? 1.1 : 0;
    camCur.yaw += (camAim.yaw - camCur.yaw) * (isStill ? 1 : (drag ? 0.35 : 0.075));
    camCur.pitch += (camAim.pitch - camCur.pitch) * (isStill ? 1 : (drag ? 0.35 : 0.08));
    camCur.dist += (camAim.dist + narrowBoost - camCur.dist) * (isStill ? 1 : 0.08);

    const idleYaw = isStill || drag ? 0 : Math.sin(t * 0.25) * 0.09;
    const yw = camCur.yaw + idleYaw;
    const cp = Math.cos(camCur.pitch);
    // Slight downward/right shift on wide desktop so altar breathes beside hero typography;
    // lift altar into upper viewport window on narrow portrait phones
    const lookX = camera.aspect > 1.25 ? -0.9 : 0;
    const lookY = isNarrow ? -0.55 : 1.05;
    camera.position.set(
      lookX + Math.sin(yw) * cp * camCur.dist,
      1.0 + Math.sin(camCur.pitch) * camCur.dist,
      Math.cos(yw) * cp * camCur.dist
    );
    camera.lookAt(lookX, lookY, 0);

    // Flame Shader uniforms & flickering firelight
    flameMats.forEach((mat) => {
      mat.uniforms.uTime.value = isStill ? 1.2 : t;
      mat.uniforms.uSurge.value = isStill ? 0 : surge;
    });
    fireLight.intensity = 5.8 + (isStill ? 0 : Math.sin(t * 7.8) * 0.8 + Math.sin(t * 13.3) * 0.35) + surge * 2.8;

    lampFlames.forEach((l) => {
      const fl = isStill ? 1 : 0.9 + Math.sin(t * 9.5 + l.phase) * 0.16;
      l.mesh.scale.set(0.75, 1.8 * fl, 0.75);
    });

    // Update 7 Lotus Stones illumination (walked steps glow warmly!)
    stepStones.forEach((s, idx) => {
      const lit = idx <= currentStep;
      const isCurrent = idx === currentStep;
      const goalPlinth = isCurrent ? 0.82 : lit ? 0.38 : 0.02;
      const goalLotus = isCurrent ? 1.65 : lit ? 0.8 : 0.06;
      s.plinthMat.emissiveIntensity += (goalPlinth - s.plinthMat.emissiveIntensity) * (isStill ? 1 : 0.09);
      s.lotusGlowMat.emissiveIntensity += (goalLotus - s.lotusGlowMat.emissiveIntensity) * (isStill ? 1 : 0.09);
      s.orb.position.y = 0.33 + (isCurrent && !isStill ? Math.sin(t * 2.4) * 0.055 : 0);
      s.orb.rotation.y = isStill ? 0 : t * (isCurrent ? 1.4 : 0.45);
    });

    // Gently revolve gold zari silk ribbons
    if (!isStill) {
      ribbons[0].rotation.y = t * 0.18;
      ribbons[1].rotation.y = -t * 0.14;
    }

    // Swirling embers
    const pos = emberGeo.attributes.position.array;
    for (let i = 0; i < emberMeta.length; i++) {
      const e = emberMeta[i];
      if (!isStill) {
        e.y += (e.vy + surge * 0.7) * dt;
        e.a += e.va * dt;
        if (e.y > 4.6) {
          e.y = 0.65;
          e.r = 0.08 + Math.random() * 0.65;
        }
      }
      const rad = e.r + e.y * 0.28;
      pos[i * 3] = Math.cos(e.a) * rad;
      pos[i * 3 + 1] = e.y;
      pos[i * 3 + 2] = Math.sin(e.a) * rad;
    }
    emberGeo.attributes.position.needsUpdate = true;

    // Petals
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      if (!isStill) {
        p.x += (Math.sin(t * 1.1 + p.r) * 0.18 + p.vx) * dt;
        p.y -= p.vy * dt;
        p.z += p.vz * dt;
        p.vx *= 0.965;
        p.vz *= 0.965;
        p.vy += (0.42 - p.vy) * dt * 1.3;
        if (p.y < -0.1) {
          p.y = 4.9 + Math.random() * 0.8;
          p.x = (Math.random() - 0.5) * 9.0;
          p.z = (Math.random() - 0.5) * 9.0;
          p.vx = 0;
          p.vz = 0;
        }
      }
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(isStill ? p.r : t * 1.2 + p.r, p.r, isStill ? p.r : t * 0.9 + p.r);
      dummy.scale.setScalar(p.s);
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
    setStep,
    showerPetals,
    getStep: () => currentStep
  };
};
