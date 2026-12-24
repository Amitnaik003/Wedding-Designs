"use strict";

/*
 * Arundhati 3D — Jantar Mantar Brass Armillary Observatory & Binary Star Pair
 * Three.js r160: engraved CanvasTexture brass meridian/ecliptic rings,
 * custom GLSL Milky Way nebula sky dome, spectral twinkling starfield,
 * twin orbiting Arundhati (rose-gold) & Vasistha (moonlit silver) stars,
 * interactive meteor wish shower, and 4 celestial chapter alignments.
 */
window.mountOrrery3D = function mountOrrery3D(canvas, stage, callbacks = {}) {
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
  const camera = new T.PerspectiveCamera(37, 1, 0.1, 120);

  // Dark indigo & moonlit brass PMREM reflection map
  const envCanvas = document.createElement("canvas");
  envCanvas.width = 512;
  envCanvas.height = 256;
  const ectx = envCanvas.getContext("2d");
  if (ectx) {
    const g = ectx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#0b1730");
    g.addColorStop(0.42, "#1c335e");
    g.addColorStop(0.68, "#4b627c");
    g.addColorStop(1, "#070c18");
    ectx.fillStyle = g;
    ectx.fillRect(0, 0, 512, 256);
    const glow = (x, y, rx, ry, col) => {
      for (const ox of [-512, 0, 512]) {
        ectx.save();
        ectx.translate(x + ox, y);
        ectx.scale(rx, ry);
        const rg = ectx.createRadialGradient(0, 0, 0.08, 0, 0, 1);
        rg.addColorStop(0, col);
        rg.addColorStop(1, "transparent");
        ectx.fillStyle = rg;
        ectx.fillRect(-1, -1, 2, 2);
        ectx.restore();
      }
    };
    glow(140, 112, 120, 48, "rgba(247, 224, 166, 0.92)");
    glow(370, 96, 98, 42, "rgba(159, 214, 230, 0.85)");
    glow(256, 152, 100, 34, "rgba(235, 162, 160, 0.52)");
    const envTex = new T.CanvasTexture(envCanvas);
    envTex.colorSpace = T.SRGBColorSpace;
    envTex.mapping = T.EquirectangularReflectionMapping;
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    envTex.dispose();
    pmrem.dispose();
  }

  // Engraved brass band texture (ticks + subtle Roman hours)
  function makeDegreeTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 64;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#c8a156";
    ctx.fillRect(0, 0, 1024, 64);
    // Brushed metallic striations
    for (let y = 0; y < 64; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? "rgba(255,244,210,0.08)" : "rgba(40,26,10,0.08)";
      ctx.fillRect(0, y, 1024, 1);
    }
    const romans = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
    for (let i = 0; i < 72; i++) {
      const x = (i / 72) * 1024;
      const major = i % 6 === 0;
      ctx.fillStyle = major ? "#3d290c" : "rgba(61,41,12,0.58)";
      ctx.fillRect(x, 0, major ? 2.5 : 1.2, major ? 20 : 11);
      ctx.fillRect(x, major ? 44 : 53, major ? 2.5 : 1.2, major ? 20 : 11);
      if (major) {
        ctx.fillStyle = "#2b1c07";
        ctx.font = "bold 16px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(romans[(i / 6) % 12], x + 42, 32);
      }
    }
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = T.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  // Soft additive star halo sprite texture
  function makeHaloTexture(innerCol, midCol) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const rg = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    rg.addColorStop(0, innerCol);
    rg.addColorStop(0.28, midCol);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 128, 128);
    // Subtle diffraction spikes
    ctx.strokeStyle = innerCol;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(64, 6); ctx.lineTo(64, 122);
    ctx.moveTo(6, 64); ctx.lineTo(122, 64);
    ctx.stroke();
    return new T.CanvasTexture(c);
  }

  // Lighting
  const hemi = new T.HemisphereLight(0xc2e6f5, 0x0c1426, 0.72);
  scene.add(hemi);
  const keyLight = new T.DirectionalLight(0xffe6b3, 1.55);
  keyLight.position.set(-5, 6, 6);
  scene.add(keyLight);
  const coolLight = new T.DirectionalLight(0x88cde6, 1.1);
  coolLight.position.set(6, 4, -5);
  scene.add(coolLight);
  const roseCoreLight = new T.PointLight(0xf2a8a4, 2.8, 12, 1.5);
  scene.add(roseCoreLight);
  const cyanCoreLight = new T.PointLight(0x9fd6e6, 2.8, 12, 1.5);
  scene.add(cyanCoreLight);

  // GLSL Nebula Sky Backdrop Dome
  const skyUniforms = {
    uTime: { value: 0 },
    uTintA: { value: new T.Color(0x0c1a38) },
    uTintB: { value: new T.Color(0x1f4566) },
    uRose: { value: 0.22 }
  };
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uTintA;
      uniform vec3 uTintB;
      uniform float uRose;
      varying vec3 vDir;
      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }
      void main() {
        float band = exp(-pow((vDir.y + vDir.x * 0.42 - 0.08) * 3.1, 2.0));
        float n1 = noise(vDir * 4.5 + vec3(uTime * 0.015, 0.0, 0.0));
        float n2 = noise(vDir * 9.0 - vec3(0.0, uTime * 0.01, 0.0));
        float dust = smoothstep(0.28, 0.85, n1 * 0.65 + n2 * 0.35);
        vec3 col = mix(vec3(0.025, 0.047, 0.098), uTintA, clamp(vDir.y * 0.5 + 0.55, 0.0, 1.0));
        col += uTintB * band * dust * 0.52;
        col += vec3(0.91, 0.61, 0.61) * band * pow(dust, 2.0) * uRose;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  scene.add(new T.Mesh(new T.SphereGeometry(52, 32, 20), skyMat));

  // Twinkling spectral starfield
  const starCount = 650;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const starBase = [];
  const palette = [
    new T.Color(0xf7e3b3),
    new T.Color(0xd9f2fa),
    new T.Color(0xffffff),
    new T.Color(0xf2b5b2),
    new T.Color(0x9fd6e6)
  ];
  for (let i = 0; i < starCount; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = 16 + Math.random() * 24;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const c = palette[i % palette.length];
    starCol[i * 3] = c.r;
    starCol[i * 3 + 1] = c.g;
    starCol[i * 3 + 2] = c.b;
    starBase.push({ phase: Math.random() * Math.PI * 2, speed: 0.7 + Math.random() * 1.4 });
  }
  const starGeo = new T.BufferGeometry();
  starGeo.setAttribute("position", new T.BufferAttribute(starPos, 3));
  starGeo.setAttribute("color", new T.BufferAttribute(starCol, 3));
  const starMat = new T.PointsMaterial({
    size: 0.16,
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const stars = new T.Points(starGeo, starMat);
  scene.add(stars);

  // Brass Jantar Mantar Armillary Assembly
  const armillary = new T.Group();
  scene.add(armillary);

  const degTex = makeDegreeTexture();
  const brassEngraved = new T.MeshPhysicalMaterial({
    map: degTex,
    color: 0xf4dfb0,
    metalness: 0.9,
    roughness: 0.24,
    clearcoat: 0.32,
    envMapIntensity: 1.55
  });
  const brassMat = new T.MeshPhysicalMaterial({
    color: 0xdfc07e,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.28,
    envMapIntensity: 1.6
  });
  const brassDark = new T.MeshPhysicalMaterial({
    color: 0x9b7a3c,
    metalness: 0.88,
    roughness: 0.36,
    envMapIntensity: 1.3
  });
  const silverMat = new T.MeshPhysicalMaterial({
    color: 0xc5e4ee,
    metalness: 0.84,
    roughness: 0.25,
    envMapIntensity: 1.45
  });

  // Ring 1 — Outer Meridian (engraved flat band + rim bevels)
  const meridianGrp = new T.Group();
  armillary.add(meridianGrp);
  const merBand = new T.Mesh(new T.CylinderGeometry(2.55, 2.55, 0.17, 96, 1, true), brassEngraved);
  merBand.material.side = T.DoubleSide;
  meridianGrp.add(merBand);
  [-0.085, 0.085].forEach((y) => {
    const rim = new T.Mesh(new T.TorusGeometry(2.55, 0.026, 10, 128), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = y;
    meridianGrp.add(rim);
  });

  // Ring 2 — Tilted Ecliptic Ring (23.4° tilt) with 4 golden cardinal pearls
  const eclipticGrp = new T.Group();
  armillary.add(eclipticGrp);
  const eclMain = new T.Mesh(new T.TorusGeometry(2.26, 0.045, 16, 128), brassMat);
  eclipticGrp.add(eclMain);
  const eclInner = new T.Mesh(new T.TorusGeometry(2.14, 0.015, 8, 96), silverMat);
  eclipticGrp.add(eclInner);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const major = i % 3 === 0;
    const bead = new T.Mesh(new T.SphereGeometry(major ? 0.075 : 0.036, 12, 10), major ? brassMat : silverMat);
    bead.position.set(Math.cos(a) * 2.26, Math.sin(a) * 2.26, 0);
    eclipticGrp.add(bead);
  }

  // Ring 3 — Equatorial Moonlit Silver Ring
  const eqGrp = new T.Group();
  armillary.add(eqGrp);
  const eqTorus = new T.Mesh(new T.TorusGeometry(1.92, 0.028, 12, 112), silverMat);
  eqTorus.rotation.x = Math.PI / 2;
  eqGrp.add(eqTorus);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const notch = new T.Mesh(new T.OctahedronGeometry(0.065), brassMat);
    notch.position.set(Math.cos(a) * 1.92, 0, Math.sin(a) * 1.92);
    eqGrp.add(notch);
  }

  // Ring 4 — Inner Nakshatra Compass Ring
  const innerGrp = new T.Group();
  armillary.add(innerGrp);
  const innerRing = new T.Mesh(new T.TorusGeometry(1.5, 0.022, 10, 96), brassDark);
  innerGrp.add(innerRing);
  const innerCross = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 5.4, 12), brassMat);
  innerCross.rotation.z = 0.41;
  innerGrp.add(innerCross);
  [-2.74, 2.74].forEach((d) => {
    const finial = new T.Mesh(new T.OctahedronGeometry(0.085), brassMat);
    finial.position.set(-Math.sin(0.41) * d, Math.cos(0.41) * d, 0);
    innerGrp.add(finial);
  });

  // Base Meridian Horizon Cradle (delicate pedestal rim)
  const baseRing = new T.Mesh(new T.TorusGeometry(2.85, 0.014, 8, 128), brassDark);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = -2.25;
  armillary.add(baseRing);

  // Twin Binary Stars — Arundhati (Rose Gold) & Vasistha (Moonlit Silver-Cyan)
  const binaryGrp = new T.Group();
  scene.add(binaryGrp);

  const orbitRingA = new T.Mesh(
    new T.TorusGeometry(0.76, 0.01, 8, 96),
    new T.MeshBasicMaterial({ color: 0xf2b5b2, transparent: true, opacity: 0.58 })
  );
  orbitRingA.rotation.x = Math.PI / 2 + 0.25;
  binaryGrp.add(orbitRingA);

  const orbitRingB = new T.Mesh(
    new T.TorusGeometry(0.76, 0.01, 8, 96),
    new T.MeshBasicMaterial({ color: 0x9fd6e6, transparent: true, opacity: 0.52 })
  );
  orbitRingB.rotation.x = Math.PI / 2 - 0.22;
  binaryGrp.add(orbitRingB);

  const arundhatiStar = new T.Mesh(
    new T.SphereGeometry(0.082, 24, 16),
    new T.MeshBasicMaterial({ color: 0xfff0ec })
  );
  const arundhatiHalo = new T.Sprite(new T.SpriteMaterial({
    map: makeHaloTexture("rgba(255, 224, 219, 1)", "rgba(231, 155, 156, 0.55)"),
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false
  }));
  arundhatiHalo.scale.setScalar(1.52);
  arundhatiStar.add(arundhatiHalo);
  binaryGrp.add(arundhatiStar);

  const vasisthaStar = new T.Mesh(
    new T.SphereGeometry(0.074, 24, 16),
    new T.MeshBasicMaterial({ color: 0xf0fcff })
  );
  const vasisthaHalo = new T.Sprite(new T.SpriteMaterial({
    map: makeHaloTexture("rgba(232, 249, 255, 1)", "rgba(159, 214, 230, 0.55)"),
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false
  }));
  vasisthaHalo.scale.setScalar(1.48);
  vasisthaStar.add(vasisthaHalo);
  binaryGrp.add(vasisthaStar);

  // Subtle gossamer golden bond line linking the twin binary stars
  const bondGeo = new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]);
  const bondLine = new T.Line(bondGeo, new T.LineBasicMaterial({ color: 0xf7e3b3, transparent: true, opacity: 0.58 }));
  binaryGrp.add(bondLine);

  // Shooting Star / Meteor Pool
  const meteors = [];
  const meteorGeo = new T.PlaneGeometry(2.4, 0.045);
  const meteorCanvas = document.createElement("canvas");
  meteorCanvas.width = 128;
  meteorCanvas.height = 16;
  const mctx = meteorCanvas.getContext("2d");
  const mg = mctx.createLinearGradient(0, 0, 128, 0);
  mg.addColorStop(0, "rgba(255, 240, 200, 0)");
  mg.addColorStop(0.75, "rgba(182, 230, 245, 0.65)");
  mg.addColorStop(1, "rgba(255, 248, 224, 1)");
  mctx.fillStyle = mg;
  mctx.fillRect(0, 0, 128, 16);
  const meteorTex = new T.CanvasTexture(meteorCanvas);

  for (let i = 0; i < 8; i++) {
    const mat = new T.MeshBasicMaterial({
      map: meteorTex,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide
    });
    const m = new T.Mesh(meteorGeo, mat);
    scene.add(m);
    meteors.push({ mesh: m, mat, life: 0, maxLife: 1, vx: 0, vy: 0, vz: 0 });
  }

  function launchMeteors(count = 5) {
    if (reduced.matches) return;
    let launched = 0;
    for (const m of meteors) {
      if (m.life <= 0 && launched < count) {
        m.life = 0.001;
        m.maxLife = 0.85 + Math.random() * 0.65;
        m.mesh.position.set(
          -6 + Math.random() * 10,
          4.2 + Math.random() * 3.0,
          -4 - Math.random() * 6
        );
        m.vx = 7.5 + Math.random() * 4.5;
        m.vy = -(3.4 + Math.random() * 2.2);
        m.vz = (Math.random() - 0.5) * 1.4;
        m.mesh.rotation.set(0, 0, Math.atan2(m.vy, m.vx));
        launched++;
      }
    }
    ensureLoop();
  }

  // 4 Celestial Chapters matching wedding schedule
  const CHAPTERS = [
    { yaw: -0.35, pitch: 0.22, dist: 8.6, merX: 0.28, eclZ: 0.42, eqX: 0.14, tintA: 0x16243d, tintB: 0x614b34, rose: 0.26, keyCol: 0xffd796, coolCol: 0x9fd6e6, halo: 1.32 },
    { yaw: 0.42, pitch: 0.16, dist: 8.4, merX: -0.22, eclZ: 0.68, eqX: -0.25, tintA: 0x0c1b3b, tintB: 0x265878, rose: 0.14, keyCol: 0xe6f0ff, coolCol: 0x7fd2ec, halo: 1.38 },
    { yaw: 0.0, pitch: 0.08, dist: 7.7, merX: 0.0, eclZ: 0.0, eqX: 0.0, tintA: 0x142648, tintB: 0x4c5f72, rose: 0.36, keyCol: 0xffe4aa, coolCol: 0xb7e4f2, halo: 1.56 },
    { yaw: -0.18, pitch: 0.28, dist: 6.95, merX: 0.18, eclZ: 0.38, eqX: 0.22, tintA: 0x060b1c, tintB: 0x1e4369, rose: 0.46, keyCol: 0xf7dfc0, coolCol: 0x8fd6f0, halo: 1.72 }
  ];

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let currentChapter = 0;
  let visible = true;
  let lost = false;
  let rafId = 0;
  let lastNow = performance.now();
  let drag = null;
  let moved = false;

  const camCur = { yaw: -0.35, pitch: 0.22, dist: 8.6 };
  const camAim = { yaw: -0.35, pitch: 0.22, dist: 8.6 };
  const ringCur = { merX: 0.28, eclZ: 0.42, eqX: 0.14, halo: 1.32 };
  const colGoalA = new T.Color(CHAPTERS[0].tintA);
  const colGoalB = new T.Color(CHAPTERS[0].tintB);
  const keyGoal = new T.Color(CHAPTERS[0].keyCol);
  const coolGoal = new T.Color(CHAPTERS[0].coolCol);
  let roseGoal = CHAPTERS[0].rose;

  function setChapter(idx) {
    currentChapter = ((idx % CHAPTERS.length) + CHAPTERS.length) % CHAPTERS.length;
    const c = CHAPTERS[currentChapter];
    camAim.yaw = c.yaw;
    camAim.pitch = c.pitch;
    camAim.dist = c.dist;
    colGoalA.setHex(c.tintA);
    colGoalB.setHex(c.tintB);
    keyGoal.setHex(c.keyCol);
    coolGoal.setHex(c.coolCol);
    roseGoal = c.rose;
    if (currentChapter === 3) launchMeteors(4);
    else if (currentChapter === 2) launchMeteors(2);
    ensureLoop();
  }

  // Pointer drag to orbit armillary; tap launches shooting stars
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
    camAim.pitch = Math.max(-0.55, Math.min(0.85, drag.pitch + dy * 0.006));
  });
  const endDrag = () => {
    if (drag && !moved) launchMeteors(3);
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
    const ch = CHAPTERS[currentChapter];
    const k = isStill ? 1 : 0.06;

    // Smooth camera orbit + narrow mobile framing window
    const isNarrow = camera.aspect < 0.85;
    const narrowBoost = isNarrow ? 4.2 : camera.aspect < 1.15 ? 1.35 : 0;
    camCur.yaw += (camAim.yaw - camCur.yaw) * (isStill ? 1 : drag ? 0.35 : 0.07);
    camCur.pitch += (camAim.pitch - camCur.pitch) * (isStill ? 1 : drag ? 0.35 : 0.07);
    camCur.dist += (camAim.dist + narrowBoost - camCur.dist) * (isStill ? 1 : 0.07);

    const idleYaw = isStill || drag ? 0 : Math.sin(t * 0.22) * 0.08;
    const yw = camCur.yaw + idleYaw;
    const cp = Math.cos(camCur.pitch);
    const lookX = camera.aspect > 1.25 ? -1.15 : 0;
    const lookY = isNarrow ? -0.95 : -0.15;

    camera.position.set(
      lookX + Math.sin(yw) * cp * camCur.dist,
      Math.sin(camCur.pitch) * camCur.dist,
      Math.cos(yw) * cp * camCur.dist
    );
    camera.lookAt(lookX, lookY, 0);

    // Blend sky nebula & light colors
    skyUniforms.uTime.value = isStill ? 0 : t;
    skyUniforms.uTintA.value.lerp(colGoalA, k);
    skyUniforms.uTintB.value.lerp(colGoalB, k);
    skyUniforms.uRose.value += (roseGoal - skyUniforms.uRose.value) * k;
    keyLight.color.lerp(keyGoal, k);
    coolLight.color.lerp(coolGoal, k);

    // Animate armillary rings smoothly
    ringCur.merX += (ch.merX - ringCur.merX) * k;
    ringCur.eclZ += (ch.eclZ - ringCur.eclZ) * k;
    ringCur.eqX += (ch.eqX - ringCur.eqX) * k;
    ringCur.halo += (ch.halo - ringCur.halo) * k;

    meridianGrp.rotation.x = ringCur.merX;
    meridianGrp.rotation.y = isStill ? 0.15 : t * 0.08;
    eclipticGrp.rotation.z = ringCur.eclZ;
    eclipticGrp.rotation.y = isStill ? 0.3 : -t * 0.14;
    eqGrp.rotation.x = ringCur.eqX;
    eqGrp.rotation.y = isStill ? 0 : t * 0.22;
    innerGrp.rotation.y = isStill ? 0.2 : -t * 0.3;
    innerGrp.rotation.z = isStill ? 0.12 : Math.sin(t * 0.35) * 0.22;

    // Orbit twin binary stars (Arundhati & Vasistha) around their shared barycenter
    const orbAngle = isStill ? 0.45 : t * 0.65;
    const rad = 0.76;
    const ax = Math.cos(orbAngle) * rad;
    const ay = Math.sin(orbAngle) * 0.22;
    const az = Math.sin(orbAngle) * rad;
    arundhatiStar.position.set(ax, ay, az);
    vasisthaStar.position.set(-ax, -ay, -az);
    roseCoreLight.position.copy(arundhatiStar.position);
    cyanCoreLight.position.copy(vasisthaStar.position);

    const pulse = isStill ? 1 : 0.94 + Math.sin(t * 3.1) * 0.08;
    arundhatiHalo.scale.setScalar(ringCur.halo * pulse);
    vasisthaHalo.scale.setScalar(ringCur.halo * (isStill ? 1 : 0.96 + Math.cos(t * 2.7) * 0.08));

    const bPos = bondGeo.attributes.position.array;
    bPos[0] = ax; bPos[1] = ay; bPos[2] = az;
    bPos[3] = -ax; bPos[4] = -ay; bPos[5] = -az;
    bondGeo.attributes.position.needsUpdate = true;

    // Gentle starfield drift
    if (!isStill) {
      stars.rotation.y = t * 0.012;
      stars.rotation.x = t * 0.005;
    }

    // Update meteors
    for (const m of meteors) {
      if (m.life > 0) {
        m.life += dt;
        m.mesh.position.x += m.vx * dt;
        m.mesh.position.y += m.vy * dt;
        m.mesh.position.z += m.vz * dt;
        const p = m.life / m.maxLife;
        m.mat.opacity = p < 0.2 ? p / 0.2 : Math.max(0, 1 - (p - 0.2) / 0.8);
        if (m.life >= m.maxLife) {
          m.life = 0;
          m.mat.opacity = 0;
        }
      }
    }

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
    setChapter,
    launchMeteors,
    getChapter: () => currentChapter
  };
};
