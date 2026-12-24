"use strict";

// A small, fully modeled garden, built from geometry rather than a flat image.
window.mountGarden = function mountGarden(canvas, viewport, callbacks) {
  const T = window.THREE;
  if (!T) return null;
  const attributes = { alpha: true, antialias: true, depth: true, powerPreference: "low-power" };
  const context = canvas.getContext("webgl2", attributes) || canvas.getContext("webgl", attributes);
  if (!context) return null;

  const renderer = new T.WebGLRenderer({ canvas, context, ...attributes });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new T.Scene();
  const island = new T.Group();
  scene.add(island);
  const camera = new T.OrthographicCamera(-7, 7, 5, -5, .1, 65);
  const focus = new T.Vector3();
  const hemi = new T.HemisphereLight(0xe8f9ff, 0x9b8e73, 2.05);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xffefd0, 3);
  sun.position.set(-6, 11, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -7.3, right: 7.3, top: 7.3, bottom: -7.3, near: .5, far: 32 });
  sun.shadow.bias = -.00024;
  sun.shadow.normalBias = .038;
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun);
  const fill = new T.DirectionalLight(0xbbdcff, .85);
  fill.position.set(5, 7, -7);
  scene.add(fill);

  const matte = (color, extras = {}) => new T.MeshStandardMaterial({ color, roughness: .79, ...extras });
  const color = {
    base: matte(0x4d7e6d), band: matte(0x95ae91), gold: matte(0xcba465, { roughness: .46, metalness: .29 }),
    grass: matte(0x78a77b), grassSoft: matte(0x91b890), stone: matte(0xe2d2af), edge: matte(0xefd9ab),
    chalk: matte(0xf5e7c5), joint: matte(0xb39d78), porch: matte(0xd4b78d),
    jade: matte(0x28745f, { roughness: .44, metalness: .13 }),
    jadeLight: matte(0x7caf89), jadeDeep: matte(0x2d6352), roofAlt: matte(0x37846d, { roughness: .46 }),
    wicker: matte(0xa2785d), leaf1: matte(0x4c8865), leaf2: matte(0x659d69), leaf3: matte(0x30745b), leaf4: matte(0x8eb379),
    soil: matte(0x648465), stem: matte(0x4e7454), lilac: matte(0xa391d0), lilacDark: matte(0x7665a6), lilacLight: matte(0xcab8e2),
    blush: matte(0xe0a6b5), petal: matte(0xf7e8c9), peach: matte(0xe7be83), yellow: matte(0xe4a74b),
    pool: matte(0x4d9c9b, { roughness: .31, metalness: .13 }),
    waterLight: matte(0x80c7bf, { roughness: .43 }), waterShade: matte(0x397f82, { roughness: .48 }),
    light: matte(0xffdda4, { emissive: 0xffa74e, emissiveIntensity: .12, roughness: .39 })
  };

  function mesh(geo, material, x, y, z, parent = island, cast = true, receive = true) {
    const item = new T.Mesh(geo, material);
    item.position.set(x, y, z);
    item.castShadow = cast;
    item.receiveShadow = receive;
    parent.add(item);
    return item;
  }

  const cache = new Map();
  function reuse(key, make) {
    if (!cache.has(key)) cache.set(key, make());
    return cache.get(key);
  }

  function square(w, d, h, m, x, y, z, parent, cast = true, receive = true) {
    return mesh(reuse("box/" + [w, d, h], () => new T.BoxGeometry(w, h, d)), m, x, y, z, parent, cast, receive);
  }

  function rounded(w, d, radius, depth, m, x, y, z, parent) {
    const bevel = Math.min(.068, depth * .29);
    const geometry = reuse("round/" + [w, d, radius, depth], () => {
      const shape = new T.Shape();
      const a = w / 2 - bevel, b = d / 2 - bevel, r = radius - bevel;
      shape.moveTo(-a + r, -b);
      shape.lineTo(a - r, -b); shape.quadraticCurveTo(a, -b, a, -b + r);
      shape.lineTo(a, b - r); shape.quadraticCurveTo(a, b, a - r, b);
      shape.lineTo(-a + r, b); shape.quadraticCurveTo(-a, b, -a, b - r);
      shape.lineTo(-a, -b + r); shape.quadraticCurveTo(-a, -b, -a + r, -b);
      return new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 2, bevelSize: bevel, bevelThickness: bevel, curveSegments: 6 }).rotateX(-Math.PI / 2);
    });
    return mesh(geometry, m, x, y, z, parent);
  }

  function cylinder(rt, rb, h, m, x, y, z, parent, radial = 12, cast = true) {
    return mesh(reuse("cyl/" + [rt, rb, h, radial], () => new T.CylinderGeometry(rt, rb, h, radial)), m, x, y, z, parent, cast);
  }

  function ellipsoid(m, x, y, z, sx, sy, sz, parent, detail = 0, cast = true) {
    const geo = reuse("ico/" + detail, () => new T.IcosahedronGeometry(1, detail));
    const shape = mesh(geo, m, x, y, z, parent, cast);
    shape.scale.set(sx, sy, sz);
    return shape;
  }

  function tube(points, radius, m, parent, segments = 24, cast = true) {
    const path = new T.CatmullRomCurve3(points);
    return mesh(new T.TubeGeometry(path, segments, radius, 5, false), m, 0, 0, 0, parent, cast);
  }

  function segment(from, to, radius, m, parent, taper = .72) {
    const a = new T.Vector3(...from), b = new T.Vector3(...to), mid = a.clone().add(b).multiplyScalar(.5);
    const piece = cylinder(radius * taper, radius, a.distanceTo(b), m, mid.x, mid.y, mid.z, parent, 6);
    piece.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize());
    return piece;
  }

  let seed = 596851;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = (items) => items[Math.floor(rnd() * items.length)];
  const turn = 2 * Math.PI;

  rounded(10.8, 8.1, 1, .34, color.base, 0, -.30, 0);
  rounded(10.82, 8.12, .99, .055, color.band, 0, .02, 0);
  rounded(10.65, 7.96, .96, .17, color.base, 0, .078, 0);
  rounded(10.38, 7.7, .88, .062, color.grass, 0, .254, 0);
  rounded(7.38, 6.49, .59, .06, color.stone, 0, .312, -.02);
  rounded(7.2, 6.32, .52, .024, color.chalk, 0, .368, -.02);
  rounded(5.03, 4.06, .32, .17, color.porch, 0, .389, -.91);
  rounded(4.9, 3.96, .29, .076, color.edge, 0, .548, -.91);
  rounded(4.71, 3.81, .24, .034, color.chalk, 0, .618, -.91);
  for (let i = 0; i < 3; i++) {
    rounded(2.55 + i * .15, .44, .12, .13 - i * .035, color.stone, 0, .41, 1.11 + i * .207);
    square(2.46 + i * .15, .038, .016, color.edge, 0, .552 - i * .035, 1.296 + i * .207);
  }
  for (let i = 0; i < 5; i++) {
    for (const direction of [-1, 1]) {
      const z = .58 + .49 * i;
      rounded(.66, .38, .07, .021, i % 2 ? color.edge : color.stone, direction * (2.87 + .038 * i), .396, z);
      square(.028, .32, .013, color.chalk, direction * (2.87 + .038 * i), .419, z, island, false);
    }
  }
  for (const sign of [-1, 1]) {
    rounded(1.36, 5.94, .61, .045, color.grassSoft, sign * 4.15, .301, -.19);
    rounded(.70, 5.8, .32, .045, color.soil, sign * 4.29, .335, -.1);
    rounded(1.2, .56, .19, .04, color.stone, sign * 3.4, .356, 3.21);
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * .91;
      square(.015, .4, .012, color.stone, x, .398, 3.05, island, false);
      square(.014, .31, .012, color.stone, x, .396, -3.02, island, false);
    }
  }

  // The shallow reflecting pool sits at the foot of the front steps.
  rounded(4.61, 1.46, .34, .086, color.porch, 0, .392, 2.321);
  rounded(4.46, 1.34, .28, .045, color.chalk, 0, .466, 2.321);
  rounded(4.13, 1.156, .247, .029, color.waterShade, 0, .490, 2.321);
  rounded(3.97, 1.057, .211, .019, color.pool, 0, .507, 2.321).castShadow = false;
  for (let i = 0; i < 17; i++) {
    const x = (rnd() - .5) * 3.53, z = 1.93 + rnd() * .78, length = .09 + rnd() * .56;
    ellipsoid(i % 3 ? color.waterLight : color.waterShade, x, .531, z, length, .0028, .009 + .009 * rnd(), island, 0, false);
  }
  function bloom(x, y, z, s, petal, core, parent = island, upright = false) {
    for (let i = 0; i < 5; i++) {
      const angle = i * turn / 5;
      const flower = ellipsoid(petal, x + Math.cos(angle) * s * .57, y + (upright ? Math.sin(angle) * s * .57 : 0), z + (upright ? 0 : Math.sin(angle) * s * .57), s * .54, s * (upright ? .405 : .24), s * (upright ? .27 : .37), parent, 0, false);
      if (upright) flower.rotation.z = angle;
      else flower.rotation.y = -angle;
    }
    ellipsoid(core, x, y + s * .16, z, s * .34, s * .29, s * .34, parent, 0, false);
  }
  for (const [x, z, size] of [[-1.58, 2.54, .17], [-1.28, 2.39, .13], [1.42, 2.14, .16], [1.64, 2.29, .12], [1.45, 2.49, .10]]) {
    ellipsoid(color.jadeLight, x, .54, z, size, .017, size * .75, island, 1, false);
    if (size > .12) bloom(x, .57, z, size * .51, color.petal, color.peach);
  }
  for (let i = 0; i < 9; i++) {
    const a = i * turn / 9;
    const d = i % 2 ? .18 : .27;
    const ripple = [];
    for (let j = 0; j < 7; j++) {
      const angle = a + .36 * j / 6;
      ripple.push(new T.Vector3(Math.cos(angle) * d * 1.29, .534, 2.3 + Math.sin(angle) * d * .65));
    }
    tube(ripple, .006, color.waterLight, island, 6, false);
  }
  cylinder(.095, .125, .025, color.edge, 0, .536, 2.3, island, 10, false);
  bloom(0, .566, 2.30, .060, color.lilacLight, color.peach);

  const pavilion = new T.Group();
  pavilion.position.z = -.93;
  island.add(pavilion);
  for (const x of [-1.88, 1.88]) {
    for (const z of [-1.43, 1.43]) {
      square(.69, .69, .12, color.porch, x, .715, z, pavilion);
      square(.60, .60, .08, color.chalk, x, .81, z, pavilion);
      cylinder(.25, .28, .17, color.edge, x, .92, z, pavilion, 12);
      cylinder(.188, .222, 1.97, color.chalk, x, 1.97, z, pavilion, 12);
      for (let i = 0; i < 10; i++) {
        const angle = i * turn / 10;
        const cx = Math.cos(angle), sz = Math.sin(angle);
        segment([x + cx * .212, 1.09, z + sz * .212], [x + cx * .179, 2.88, z + sz * .179], .021, color.edge, pavilion, .92);
      }
      for (const [y, radius, tone] of [[1.015, .241, color.gold], [1.089, .232, color.edge], [2.79, .208, color.jadeLight], [2.875, .23, color.gold], [2.925, .262, color.edge]]) {
        cylinder(radius, radius, .04, tone, x, y, z, pavilion, 14);
      }
      square(.65, .65, .124, color.chalk, x, 3.031, z, pavilion);
      for (let a = 0; a < 5; a++) {
        const phi = a * turn / 5;
        ellipsoid(a % 2 ? color.lilacDark : color.lilacLight, x + Math.cos(phi) * .221, 1.22 + .12 * a, z + Math.sin(phi) * .221, .079, .067, .077, pavilion, 1, false);
      }
    }
  }

  function archSilhouette(w, h, base) {
    const r = w / 2;
    const s = new T.Shape();
    s.moveTo(-r, base);
    s.lineTo(-r, base + h * .20);
    s.bezierCurveTo(-r, base + h * .35, -.91 * r, base + h * .43, -.77 * r, base + h * .46);
    s.quadraticCurveTo(-.83 * r, base + h * .66, -.53 * r, base + h * .69);
    s.quadraticCurveTo(-.53 * r, base + h * .85, -.27 * r, base + h * .85);
    s.quadraticCurveTo(-.09 * r, base + h * .89, 0, base + h);
    s.quadraticCurveTo(.09 * r, base + h * .89, .27 * r, base + h * .85);
    s.quadraticCurveTo(.53 * r, base + h * .85, .53 * r, base + h * .69);
    s.quadraticCurveTo(.83 * r, base + h * .66, .77 * r, base + h * .46);
    s.bezierCurveTo(.91 * r, base + h * .43, r, base + h * .35, r, base + h * .20);
    s.lineTo(r, base);
    return s.getPoints(7);
  }

  function makeArch(w, z, angle, t) {
    const side = new T.Group(); side.rotation.y = angle;
    if (angle) side.position.x = z;
    else side.position.z = z;
    side.position.y = 1.84;
    pavilion.add(side);
    const h = 1.27, outer = archSilhouette(w, h, 0), inner = archSilhouette(w - .35, h - .24, 0);
    const shape = new T.Shape([...outer, ...inner.reverse()]);
    shape.closePath();
    const arch = new T.ExtrudeGeometry(shape, { steps: 1, depth: .136, bevelEnabled: true, bevelThickness: .022, bevelSize: .026, bevelSegments: 2 });
    mesh(arch, color.chalk, 0, 0, -.07, side);
    const center = archSilhouette(w - .14, h - .105, .012).map(p => new T.Vector3(p.x, p.y, t * .101));
    tube(center, .017, color.gold, side, 62, false);
    const garland = [], base = .67;
    for (let i = 0; i <= 28; i++) {
      const fraction = i / 28, theta = fraction * Math.PI * 2;
      const y = base + .435 * Math.sin(theta + Math.PI / 2) ** 2 + .056 * Math.cos(theta) ** 2 - .16 * Math.sin(Math.PI * fraction) ** 2;
      const x = (fraction - .5) * (w + .02);
      const zOffset = t * .208;
      garland.push(new T.Vector3(x, y, zOffset));
      const size = (i % 3 === 1 ? .107 : .077) * (.9 + .25 * rnd());
      ellipsoid(pick([color.lilac, color.lilacLight, color.lilacDark, color.petal, color.petal]), x, y + .012, zOffset + t * .01, size, size * .91, size * .67, side, 1, false);
      if (i % 2 === 0) {
        const leaf = ellipsoid(color.jadeLight, x - .017, y - .065, zOffset + t * .025, .05, .033, .063, side, 0, false);
        leaf.rotation.z = -.54;
      }
    }
    tube(garland, .018, color.stem, side, 34, false);
  }
  makeArch(3.44, 1.436, 0, 1);
  makeArch(3.44, -1.436, 0, -1);
  makeArch(2.59, 1.886, Math.PI / 2, 1);
  makeArch(2.59, -1.886, Math.PI / 2, -1);

  rounded(4.42, 3.61, .30, .115, color.chalk, 0, 3.105, 0, pavilion);
  rounded(4.55, 3.74, .31, .081, color.jadeDeep, 0, 3.23, 0, pavilion);
  rounded(4.6, 3.79, .32, .043, color.gold, 0, 3.319, 0, pavilion);
  rounded(4.34, 3.56, .36, .086, color.jade, 0, 3.379, 0, pavilion);
  rounded(3.97, 3.33, .49, .095, color.jadeLight, 0, 3.452, 0, pavilion);

  const profile = [
    [1.62, -.14], [1.654, -.093], [1.69, -.018], [1.65, .065], [1.573, .15], [1.49, .23],
    [1.41, .355], [1.33, .51], [1.23, .66], [1.115, .80], [.97, .94], [.763, 1.068],
    [.553, 1.176], [.345, 1.282], [.186, 1.407], [.119, 1.522], [0, 1.545]
  ];
  const dome = new T.SplineCurve(profile.map(p => new T.Vector2(p[0], p[1]))).getPoints(34);
  mesh(new T.LatheGeometry(dome, 64), color.jade, 0, 3.657, 0, pavilion);
  for (let i = 0; i < 16; i++) {
    const angle = i * turn / 16;
    if (i % 2 === 0) {
      const segmentGeo = new T.LatheGeometry(dome.map(p => new T.Vector2(p.x + .002, p.y)), 4, angle, turn / 16);
      mesh(segmentGeo, color.roofAlt, 0, 3.657, 0, pavilion).castShadow = false;
    }
    const rib = profile.slice(1, -1).map(([r, y]) => new T.Vector3(Math.sin(angle) * (r + .011), y + 3.658, Math.cos(angle) * (r + .011)));
    tube(rib, i % 2 ? .013 : .020, i % 2 ? color.jadeLight : color.gold, pavilion, 24, false);
  }
  for (const [r, y, thickness, m] of [[1.64, 3.595, .029, color.gold], [1.675, 3.702, .026, color.chalk], [1.604, 3.771, .023, color.jadeLight], [1.525, 3.868, .019, color.gold]]) {
    mesh(new T.TorusGeometry(r, thickness, 6, 72).rotateX(Math.PI / 2), m, 0, y, 0, pavilion, false);
  }
  cylinder(.103, .163, .10, color.gold, 0, 5.205, 0, pavilion, 12);
  ellipsoid(color.gold, 0, 5.333, 0, .127, .123, .127, pavilion, 1);
  cylinder(0, .09, .23, color.gold, 0, 5.51, 0, pavilion, 12);
  for (const x of [-1.87, 1.87]) {
    for (const z of [-1.40, 1.40]) {
      cylinder(.152, .19, .11, color.edge, x, 3.55, z, pavilion);
      const finial = [new T.Vector2(.17, 0), new T.Vector2(.19, .07), new T.Vector2(.119, .15), new T.Vector2(.047, .245), new T.Vector2(0, .29)];
      mesh(new T.LatheGeometry(finial, 16), color.jade, x, 3.61, z, pavilion);
      ellipsoid(color.gold, x, 3.895, z, .044, .070, .044, pavilion, 1);
    }
  }
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * .38;
    for (const z of [-1.76, 1.76]) {
      ellipsoid(i % 2 ? color.peach : color.gold, x, 3.139, z, .049, .05, .049, pavilion, 1, false);
    }
  }

  // A proper interior, revealed by the lower courtyard camera.
  rounded(2.6, 2.29, .23, .023, color.lilacDark, 0, .656, .027, pavilion);
  rounded(2.46, 2.16, .20, .012, color.lilac, 0, .684, .027, pavilion);
  for (const z of [-.91, 1.0]) {
    square(2.17, .025, .013, color.lilacLight, 0, .703, z, pavilion, false);
    for (let i = 0; i < 10; i++) {
      ellipsoid(color.petal, -.99 + .22 * i, .71, z * 1.044, .029, .008, .021, pavilion, 0, false);
    }
  }
  for (const x of [-.70, .70]) {
    rounded(.77, .69, .15, .115, color.wicker, x, .708, -.28, pavilion);
    rounded(.72, .63, .16, .10, color.peach, x, .837, -.28, pavilion);
    const pillow = ellipsoid(color.lilacLight, x, 1.016, -.54, .33, .113, .115, pavilion, 1);
    pillow.rotation.x = -.27;
  }
  cylinder(.18, .22, .135, color.gold, 0, .79, .47, pavilion, 10);
  ellipsoid(color.light, 0, .896, .47, .052, .079, .052, pavilion, 1);

  function lamp(x, ground, z, size, parent = island, suspended = false) {
    const m = new T.Group();
    parent.add(m); m.position.set(x, ground, z); m.scale.setScalar(size);
    if (suspended) cylinder(.014, .014, .35, color.gold, 0, .63, 0, m, 6, false);
    else {
      cylinder(.20, .22, .065, color.porch, 0, .03, 0, m, 8);
      cylinder(.071, .104, .20, color.gold, 0, .146, 0, m, 8);
    }
    cylinder(.15, .13, .061, color.gold, 0, .253, 0, m, 8);
    cylinder(.109, .109, .21, color.light, 0, .384, 0, m, 8, false);
    cylinder(.036, .168, .096, color.gold, 0, .526, 0, m, 8);
    for (let i = 0; i < 4; i++) {
      const a = (i + .5) * turn / 4;
      cylinder(.014, .014, .25, color.gold, Math.cos(a) * .129, .381, Math.sin(a) * .129, m, 6, false);
    }
  }
  lamp(0, 2.32, .16, 1.03, pavilion, true);
  lamp(-1.23, 2.55, .01, .73, pavilion, true);
  lamp(1.23, 2.55, .01, .73, pavilion, true);
  for (const x of [-2.42, 2.42]) {
    lamp(x, .39, 1.46, .94);
    lamp(x, .39, 2.954, .74);
  }
  const warmLights = [];
  function glow(x, y, z, distance) {
    const bulb = new T.PointLight(0xffb975, 0, distance, 2);
    bulb.position.set(x, y, z);
    warmLights.push(bulb); scene.add(bulb);
  }
  glow(0, 2.65, -.58, 6.0);
  glow(-2.36, .82, 1.53, 2.9);
  glow(2.36, .82, 1.53, 2.9);

  function gardenTree(x, z, height, radius, accent = false) {
    const g = new T.Group();
    g.position.set(x, .345, z);
    island.add(g);
    const bend = (rnd() - .5) * .32;
    segment([0, 0, 0], [bend * .55, height * .38, 0], .103, color.wicker, g);
    segment([bend * .55, height * .31, 0], [bend, height * .73, -.045], .075, color.wicker, g, .47);
    for (let i = 0; i < 4; i++) {
      const angle = turn * i / 4 + .19;
      const ex = bend + Math.cos(angle) * radius * .46, ez = Math.sin(angle) * radius * .48;
      segment([bend * .45, height * .40, 0], [ex, height * .67, ez], .047, color.wicker, g, .35);
    }
    const greens = accent ? [color.lilac, color.lilacLight, color.lilacDark, color.leaf2] : [color.leaf1, color.leaf2, color.leaf3, color.leaf4];
    ellipsoid(greens[1], bend, .839 * height, -.06, radius * .68, height * .255, radius * .70, g, 2).rotation.y = rnd() * turn;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * turn + rnd() * .2;
      const x = bend + Math.cos(a) * radius * (.42 + .23 * rnd());
      const z = Math.sin(a) * radius * (.42 + .19 * rnd());
      const y = (.58 + rnd() * .15) * height;
      const k = radius * (.36 + rnd() * .16);
      ellipsoid(greens[i % greens.length], x, y, z, k, k * (1.07 + rnd() * .43), k, g, 1).rotation.y = a;
    }
  }
  const trees = [
    [-4.05, -2.84, 2.62, .96], [3.98, -2.92, 2.86, .94],
    [-4.28, -.83, 1.67, .65, true], [4.36, -.72, 1.89, .61, true],
    [-3.25, -2.99, 1.71, .53], [3.14, -3.02, 1.58, .49]
  ];
  for (const tree of trees) gardenTree(...tree);

  function lavender(x, z, h, purple) {
    const swatches = purple ? [color.lilacDark, color.lilac, color.lilacLight] : [color.petal, color.peach, color.blush];
    for (let i = 0; i < 4; i++) {
      const a = rnd() * turn, r = .08 + rnd() * .16;
      const dx = Math.cos(a) * r, dz = Math.sin(a) * r, tall = h * (.54 + rnd() * .64);
      const y = .357;
      const bx = x + dx * .38, bz = z + dz * .38;
      if (i < 3) segment([bx, y, bz], [x + dx, y + tall, z + dz], .013, color.stem, island, .7);
      ellipsoid(color.leaf2, bx, y + .064, bz, .065, .082, .044, island, 0, false).rotation.z = a;
      if (purple) {
        for (let j = 0; j < 3; j++) {
          const s = .046 - .005 * j;
          const v = y + tall * (.68 + .16 * j);
          ellipsoid(swatches[(i + j) % 3], x + dx * (.74 + .13 * j), v, z + dz * (.74 + .13 * j), s, s * 1.17, s, island, 1, false);
        }
      } else if (i < 3) bloom(x + dx, y + tall, z + dz, .065 + .02 * rnd(), swatches[i % 3], color.yellow);
    }
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 17; i++) {
      const x = sign * (3.65 + .98 * rnd()), z = -2.75 + i * .34 + .16 * rnd();
      lavender(x, z, .28 + .27 * rnd(), i % 3 !== 0);
    }
    for (let i = 0; i < 7; i++) {
      lavender(sign * (3.0 + .32 * i), 3.23 + .25 * rnd(), .31 + .14 * rnd(), i % 2 === 0);
    }
    for (let i = 0; i < 5; i++) {
      const x = sign * (3.87 + rnd() * .69), z = -.08 + 2.5 * rnd();
      ellipsoid(i % 2 ? color.leaf2 : color.leaf1, x, .42, z, .28, .15, .23, island, 1).rotation.y = rnd() * turn;
    }
    for (const z of [1.03, -2.15]) {
      const x = sign * 2.65;
      cylinder(.227, .143, .265, color.stone, x, .53, z, island, 10);
      cylinder(.231, .216, .048, color.edge, x, .667, z, island, 10);
      ellipsoid(color.leaf3, x, .708, z, .17, .12, .18, island, 1);
      for (let i = 0; i < 5; i++) {
        const a = i * turn / 5, dx = .13 * Math.cos(a), dz = .13 * Math.sin(a);
        segment([x, .69, z], [x + dx, .86 + .083 * rnd(), z + dz], .014, color.stem, island);
        bloom(x + dx, .92 + .08 * rnd(), z + dz, .072, i % 2 ? color.lilacLight : color.petal, color.yellow);
      }
    }
  }

  // Batch the static geometry by material so it is cheap to rotate on a phone.
  function bake(group) {
    group.updateMatrixWorld(true);
    const buckets = new Map(), geometries = new Set();
    group.traverse((object) => {
      if (!object.isMesh) return;
      const { geometry, material, castShadow, receiveShadow } = object;
      geometries.add(geometry);
      const key = [material.id, castShadow, receiveShadow].join("/");
      if (!buckets.has(key)) buckets.set(key, { material, castShadow, receiveShadow, meshes: [], size: 0 });
      const slot = buckets.get(key);
      slot.meshes.push(object);
      slot.size += geometry.index ? geometry.index.count : geometry.attributes.position.count;
    });
    const next = new T.Group(), position = new T.Vector3(), normal = new T.Vector3(), normalMatrix = new T.Matrix3();
    for (const slot of buckets.values()) {
      const positions = new Float32Array(slot.size * 3), normals = new Float32Array(slot.size * 3);
      let offset = 0;
      for (const item of slot.meshes) {
        const geometry = item.geometry, xyz = geometry.attributes.position, nor = geometry.attributes.normal, indices = geometry.index;
        const size = indices ? indices.count : xyz.count;
        normalMatrix.getNormalMatrix(item.matrixWorld);
        for (let i = 0; i < size; i++) {
          const j = indices ? indices.getX(i) : i;
          position.fromBufferAttribute(xyz, j).applyMatrix4(item.matrixWorld).toArray(positions, offset);
          normal.fromBufferAttribute(nor, j).applyNormalMatrix(normalMatrix).toArray(normals, offset);
          offset += 3;
        }
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
      geometry.setAttribute("normal", new T.BufferAttribute(normals, 3));
      const item = new T.Mesh(geometry, slot.material);
      item.castShadow = slot.castShadow; item.receiveShadow = slot.receiveShadow;
      next.add(item);
    }
    scene.remove(group);
    group.clear();
    geometries.forEach(geometry => geometry.dispose());
    cache.clear();
    scene.add(next);
  }
  bake(island);

  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 64;
  const pen = shadowCanvas.getContext("2d");
  if (pen) {
    const gradient = pen.createRadialGradient(32, 32, 8, 32, 32, 31);
    gradient.addColorStop(0, "rgba(19,63,60,.52)");
    gradient.addColorStop(.62, "rgba(19,63,60,.27)");
    gradient.addColorStop(1, "rgba(19,63,60,0)");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, 64, 64);
    const texture = new T.CanvasTexture(shadowCanvas);
    texture.colorSpace = T.SRGBColorSpace;
    const shadow = new T.Mesh(new T.PlaneGeometry(14.7, 11.7), new T.MeshBasicMaterial({ map: texture, transparent: true, opacity: .77, depthWrite: false, toneMapped: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.set(.35, -.42, .20); scene.add(shadow);
  }

  const presets = {
    garden: { yaw: .63, elevation: .475, darkness: 0 },
    court: { yaw: .025, elevation: .215, darkness: 0 },
    night: { yaw: -.51, elevation: .396, darkness: 1 }
  };
  const current = { ...presets.garden }, target = { ...current };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const daySky = new T.Color(0xe8f9ff), nightSky = new T.Color(0x82a0cf);
  const daySun = new T.Color(0xffefd0), nightSun = new T.Color(0x93a8e8);
  const right = new T.Vector3(), up = new T.Vector3();
  const outline = [];
  for (const sy of [-.38, .34]) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      for (let i = 0; i <= 8; i++) {
        const a = i * Math.PI / 16;
        outline.push([sx * (4.5 + .92 * Math.cos(a)), sy, sz * (3.14 + .93 * Math.sin(a))]);
      }
    }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    outline.push([sx * 2.27, 3.46, -.93 + sz * 1.87], [sx * 1.87, 3.98, -.93 + sz * 1.40]);
  }
  for (let i = 0; i < 18; i++) {
    const a = i * turn / 18;
    for (const [r, y] of profile) outline.push([Math.sin(a) * r, 3.657 + y, -.93 + Math.cos(a) * r]);
  }
  outline.push([0, 5.63, -.93]);
  for (const [tx, tz, treeHeight, radius] of trees) {
    for (let i = 0; i < 12; i++) {
      const a = i * turn / 12;
      outline.push([tx + radius * Math.cos(a), .345 + treeHeight * .78, tz + radius * Math.sin(a)]);
    }
    outline.push([tx, .345 + treeHeight * 1.12, tz]);
  }
  let frame = 0, lost = false, drag, width = 0, height = 0;

  function paint() {
    const n = current.darkness, sine = Math.sin(current.yaw), cosine = Math.cos(current.yaw);
    const sinTilt = Math.sin(current.elevation), cosTilt = Math.cos(current.elevation);
    right.set(cosine, 0, -sine);
    up.set(-sine * sinTilt, cosTilt, -cosine * sinTilt);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, y, z] of outline) {
      const horizontal = x * right.x + z * right.z;
      const vertical = x * up.x + y * up.y + z * up.z;
      minX = Math.min(minX, horizontal); maxX = Math.max(maxX, horizontal);
      minY = Math.min(minY, vertical); maxY = Math.max(maxY, vertical);
    }
    const aspect = width / height;
    const halfHeight = Math.max((maxY - minY) / 1.79, (maxX - minX) / (1.84 * aspect));
    Object.assign(camera, { left: -halfHeight * aspect, right: halfHeight * aspect, top: halfHeight, bottom: -halfHeight });
    focus.copy(right).multiplyScalar((minX + maxX) * .5).addScaledVector(up, (minY + maxY) * .5);
    const depth = 24, orbit = cosTilt * depth;
    camera.position.set(focus.x + orbit * sine, focus.y + sinTilt * depth, focus.z + orbit * cosine);
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
    hemi.color.copy(daySky).lerp(nightSky, n);
    hemi.intensity = 2.05 - n * 1.30;
    sun.color.copy(daySun).lerp(nightSun, n);
    sun.intensity = 3 - n * 2.28;
    fill.intensity = .85 - n * .16;
    color.light.emissiveIntensity = .12 + n * 3.1;
    warmLights[0].intensity = n * 15;
    warmLights[1].intensity = warmLights[2].intensity = n * 4.9;
    renderer.render(scene, camera);
  }

  function tick() {
    frame = 0;
    if (lost || width < 1) return;
    let moving = false;
    for (const key of Object.keys(target)) {
      const distance = target[key] - current[key];
      if (reduced.matches || Math.abs(distance) < .0017) current[key] = target[key];
      else { current[key] += distance * (drag ? .42 : .19); moving = true; }
    }
    paint();
    if (moving) frame = requestAnimationFrame(tick);
  }
  function requestPaint() {
    if (!frame && !lost) frame = requestAnimationFrame(tick);
  }
  function resize() {
    const w = viewport.clientWidth, h = viewport.clientHeight;
    if (!w || !h || (w === width && h === height) || lost) return;
    width = w; height = h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 520 ? 1.55 : 1.7));
    renderer.setSize(width, height, false);
    requestPaint();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(viewport);
  resize();

  function show(name) {
    if (!presets[name]) return;
    const aim = presets[name];
    Object.assign(target, aim, { yaw: aim.yaw + Math.round((current.yaw - aim.yaw) / turn) * turn });
    requestPaint();
  }
  function spin(direction) {
    target.yaw += direction * .36;
    requestPaint();
  }
  function endDrag() {
    if (!drag) return;
    if (canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id);
    drag = undefined;
    viewport.classList.remove("dragging");
  }
  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: target.yaw, pitch: target.elevation };
    canvas.setPointerCapture(event.pointerId);
    viewport.classList.add("dragging");
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    target.yaw = drag.yaw - (event.clientX - drag.x) * .0072;
    target.elevation = Math.max(.17, Math.min(.78, drag.pitch + (event.clientY - drag.y) * .0043));
    requestPaint();
  });
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("lostpointercapture", endDrag);
  viewport.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    spin(event.key === "ArrowLeft" ? -1 : 1);
  });
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    lost = true;
    if (frame) cancelAnimationFrame(frame);
    observer.disconnect();
    callbacks.unavailable();
  });

  return { show, spin };
};
