"use strict";

// Both bands, their settings, and the gem are actual geometry. The softbox
// lighting is painted into a small environment texture instead of fetched.
window.mountRings = function mountRings(canvas, viewport, callbacks) {
  const T = window.THREE;
  if (!T) return null;
  const options = { alpha: true, antialias: true, depth: true, powerPreference: "low-power" };
  const context = canvas.getContext("webgl2", options) || canvas.getContext("webgl", options);
  if (!context) return null;

  const renderer = new T.WebGLRenderer({ canvas, context, ...options });
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;

  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-3, 3, 2, -2, .1, 25);
  camera.position.set(0, .13, 11);
  camera.lookAt(0, .13, 0);
  const rings = new T.Group();
  scene.add(rings);
  scene.add(new T.HemisphereLight(0xe4e9ff, 0x775845, 1.8));
  for (const [color, intensity, position] of [
    [0xffdfa9, 3.1, [-6, 5, 5]], [0xccd8ff, 1.8, [5, 3, -4]], [0xffc788, .82, [0, -4, 5]]
  ]) {
    const key = new T.DirectionalLight(color, intensity);
    key.position.set(...position);
    scene.add(key);
  }

  const softboxes = document.createElement("canvas");
  softboxes.width = 768;
  softboxes.height = 384;
  const pen = softboxes.getContext("2d");
  if (pen) {
    const backdrop = pen.createLinearGradient(0, 0, 0, 384);
    backdrop.addColorStop(0, "#8191b8");
    backdrop.addColorStop(.29, "#30394d");
    backdrop.addColorStop(.53, "#1f2436");
    backdrop.addColorStop(.76, "#513a31");
    backdrop.addColorStop(1, "#192033");
    pen.fillStyle = backdrop; pen.fillRect(0, 0, 768, 384);
    function softbox(x, y, w, h, tone, tilt) {
      for (const offset of [-768, 0, 768]) {
        pen.save();
        pen.translate(x + offset, y); pen.rotate(tilt); pen.scale(w, h);
        const glow = pen.createRadialGradient(0, 0, .15, 0, 0, 1);
        glow.addColorStop(0, tone); glow.addColorStop(.62, tone); glow.addColorStop(1, "transparent");
        pen.fillStyle = glow; pen.fillRect(-1, -1, 2, 2);
        pen.restore();
      }
    }
    softbox(145, 104, 145, 44, "#fff6da", -.17);
    softbox(243, 168, 36, 54, "#ffcc78", .38);
    softbox(437, 94, 69, 70, "#ddecff", .07);
    softbox(598, 179, 108, 33, "#f4e1b1", .19);
    softbox(668, 246, 36, 87, "#f7d3a0", -.34);
    softbox(351, 277, 80, 13, "#b99771", .06);
    const sky = new T.CanvasTexture(softboxes);
    sky.colorSpace = T.SRGBColorSpace;
    sky.mapping = T.EquirectangularReflectionMapping;
    const pmrem = new T.PMREMGenerator(renderer);
    const environment = pmrem.fromEquirectangular(sky);
    scene.environment = environment.texture;
    sky.dispose();
    pmrem.dispose();
  }

  const metal = (color, roughness, extra = {}) => new T.MeshPhysicalMaterial({ color, metalness: .94, roughness, envMapIntensity: 1.62, ...extra });
  const warm = metal(0xe7a553, .22, { clearcoat: .28, clearcoatRoughness: .21 });
  const gold = metal(0xf3ba69, .23, { clearcoat: .24 });
  const rim = metal(0xffd18d, .16, { clearcoat: .35, envMapIntensity: 1.75 });
  const seam = metal(0xaa662e, .31);
  const setting = metal(0xf2c78b, .17);
  const tones = [0x99a8eb, 0xd5dbff, 0x7b88c9, 0xbbb7f5, 0xd1e3ff, 0x879cda, 0xe4e0ff, 0x9a97dc];
  const crystal = tones.map((color, i) => new T.MeshPhysicalMaterial({
    color, roughness: .12 + (i % 3) * .022, metalness: .43, clearcoat: .9, clearcoatRoughness: .09,
    envMapIntensity: 1.55, emissive: color, emissiveIntensity: .12 + (i % 2) * .035, side: T.DoubleSide
  }));
  const TAU = Math.PI * 2, up = new T.Vector3(0, 1, 0), forward = new T.Vector3(0, 0, 1);
  const bevel = new T.SphereGeometry(1, 9, 7);

  function solid(geometry, material, parent, x = 0, y = 0, z = 0) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function rail(group, radius, height, thickness, material) {
    const torus = solid(new T.TorusGeometry(radius, thickness, 7, 112), material, group, 0, height, 0);
    torus.rotation.x = Math.PI / 2;
  }

  function band(parent, outside, inside, width, base) {
    const y = width / 2, r = outside, k = inside;
    const profile = [
      [k, -y + .047], [k + .008, -y + .025], [k + .026, -y + .008], [k + .055, -y],
      [r - .048, -y], [r - .021, -y + .012], [r - .007, -y + .033], [r + .004, -y + .071],
      [r + .014, 0], [r + .004, y - .069], [r - .007, y - .032], [r - .023, y - .01], [r - .05, y],
      [k + .053, y], [k + .026, y - .008], [k + .007, y - .024], [k, y - .047],
      [k - .006, 0], [k, -y + .047]
    ];
    solid(new T.LatheGeometry(profile.map(([x, y]) => new T.Vector2(x, y)), 128), base, parent);
    for (const sign of [-1, 1]) {
      rail(parent, r - .010, sign * (y - .034), .017, rim);
      rail(parent, r + .004, sign * (y - .061), .009, seam);
      rail(parent, k + .043, sign * (y -.009), .008, rim);
    }
  }

  function orient(position, normal, tilt = 0) {
    const ring = new T.Group();
    ring.position.set(...position);
    ring.quaternion.setFromUnitVectors(up, new T.Vector3(...normal).normalize());
    ring.rotateY(tilt);
    rings.add(ring);
    return ring;
  }

  const left = orient([-.78, -.10, .04], [-.50, .47, .655]);
  band(left, 1.062, .875, .315, warm);
  const right = orient([.78, .105, -.015], [.51, .41, .75]);
  band(right, 1.058, .893, .248, gold);

  function starStone(parent, radius) {
    const middle = [], crown = [];
    for (let i = 0; i < 8; i++) {
      const angle = Math.PI / 2 + i * TAU / 8;
      const r = radius * (i % 2 ? .65 : 1);
      middle.push([r * Math.cos(angle), r * Math.sin(angle), 0]);
      crown.push([r * .58 * Math.cos(angle), r * .58 * Math.sin(angle), .082]);
    }
    const pos = [], geometry = new T.BufferGeometry();
    function face(a, b, c, tone) {
      geometry.addGroup(pos.length / 3, 3, tone);
      pos.push(...a, ...b, ...c);
    }
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      face(middle[i], middle[j], crown[i], i);
      face(crown[i], middle[j], crown[j], (i + 3) % 8);
      face(crown[i], crown[j], [0, 0, .103], (i + 5) % 8);
      face(middle[j], middle[i], [0, 0, -.14], (i + 1) % 8);
    }
    geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geometry.computeVertexNormals();
    solid(geometry, crystal, parent);
    for (const i of [0, 2, 4, 6]) {
      const [x, y] = middle[i];
      solid(bevel, setting, parent, x, y, -.018).scale.set(.036, .036, .052);
    }
    const seat = solid(new T.CylinderGeometry(radius * .69, radius * .56, .10, 12), setting, parent, 0, 0, -.094);
    seat.rotation.x = Math.PI / 2;
  }

  const gemAngle = -1.12;
  const radial = angle => new T.Vector3(Math.cos(angle), 0, Math.sin(angle));
  const stone = new T.Group();
  stone.position.copy(radial(gemAngle).multiplyScalar(1.151)).addScaledVector(up, .106);
  stone.quaternion.setFromUnitVectors(forward, radial(gemAngle).multiplyScalar(.48).addScaledVector(up, .87).normalize());
  stone.rotateZ(-.17);
  right.add(stone);
  starStone(stone, .249);

  for (const side of [-1, 1]) {
    for (let i = 1; i <= 4; i++) {
      const angle = gemAngle + side * (.208 + i * .123), radialDirection = radial(angle);
      const socket = radialDirection.clone().multiplyScalar(1.064).addScaledVector(up, .069);
      const mount = solid(bevel, setting, right, socket.x, socket.y, socket.z);
      const size = .051 - i * .004;
      mount.scale.set(size * 1.3, size * .79, size * 1.3);
      const seat = radialDirection.clone().multiplyScalar(1.076).addScaledVector(up, .087);
      const stonelet = solid(new T.OctahedronGeometry(size, 0), crystal[i], right, seat.x, seat.y, seat.z);
      stonelet.rotateY(angle);
    }
  }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pose = { yaw: 0, pitch: 0 }, target = { ...pose };
  let frame = 0, w = 0, h = 0, active = true, ready = false, drag;
  function queue() {
    if (!frame && active) frame = requestAnimationFrame(tick);
  }
  function tick() {
    frame = 0;
    if (!active || !w || !h) return;
    let moving = false;
    for (const axis of ["yaw", "pitch"]) {
      const amount = target[axis] - pose[axis];
      if (reduced.matches || Math.abs(amount) < .0014) pose[axis] = target[axis];
      else { pose[axis] += amount * (drag ? .43 : .18); moving = true; }
    }
    rings.rotation.set(pose.pitch, pose.yaw, -.015, "YXZ");
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      callbacks.ready();
    }
    if (moving) queue();
  }
  function resize() {
    const width = viewport.clientWidth, height = viewport.clientHeight;
    if (!width || !height || (width === w && height === h)) return;
    w = width; h = height;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
    renderer.setSize(w, h, false);
    const ratio = w / h, half = Math.max(1.64, 2.24 / ratio);
    Object.assign(camera, { left: -half * ratio, right: half * ratio, top: half, bottom: -half });
    camera.updateProjectionMatrix();
    queue();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(viewport);
  resize();

  function turn(direction = 1) {
    target.yaw += direction * .53;
    callbacks.rotated();
    queue();
  }
  function reset() {
    const base = Math.round(pose.yaw / TAU) * TAU;
    target.yaw = base;
    target.pitch = 0;
    queue();
  }
  function stop(event) {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    const id = drag.id;
    drag = undefined;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    canvas.classList.remove("is-grabbing");
  }
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, id: event.pointerId, ...target, changed: false };
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add("is-grabbing");
  });
  canvas.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId) return;
    const x = event.clientX - drag.x, y = event.clientY - drag.y;
    if (!drag.changed && Math.hypot(x, y) < 4) return;
    if (!drag.changed) { callbacks.rotated(); drag.changed = true; }
    target.yaw = drag.yaw + x * .009;
    target.pitch = Math.max(-.52, Math.min(.52, drag.pitch + y * .005));
    queue();
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(event, stop);
  viewport.addEventListener("keydown", event => {
    if (!active || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    turn(event.key === "ArrowLeft" ? -1 : 1);
  });
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    active = false;
    observer.disconnect();
    if (frame) cancelAnimationFrame(frame);
    stop();
    callbacks.unavailable();
  });
  return { turn, reset };
};
