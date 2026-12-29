"use strict";
// What the finely made vehicles share: richer materials, reflections that follow the map, dirt, lamp glow and smooth body surfaces.

// height above the road, so dust and mud sit low on the paint
const dirt = { color: { value: new T.Color("#8a7a5c") }, amount: { value: .2 } };
CAR.paint.onBeforeCompile = s => {
  s.uniforms.dirtColor = dirt.color; s.uniforms.dirtAmount = dirt.amount;
  s.vertexShader = "attribute float high; varying vec3 vBody;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vBody=vec3(position.x,high,position.z);");
  s.fragmentShader = "uniform vec3 dirtColor; uniform float dirtAmount; varying vec3 vBody;\nfloat grain(vec3 p){return fract(sin(dot(floor(p),vec3(12.9898,78.233,37.719)))*43758.5453);}\n" + s.fragmentShader
    // fine metal flake under the clear coat, then the dirt of the land on the lower body
    .replace("#include <color_fragment>", "#include <color_fragment>\n float near=1.-smoothstep(4.,14.,length(vViewPosition)); diffuseColor.rgb*=1.+(grain(vBody*260.)-.5)*.12*near;\n float muck=dirtAmount*smoothstep(.62,.18,vBody.y)*(.45+.55*grain(vBody*38.)); diffuseColor.rgb=mix(diffuseColor.rgb,dirtColor,muck);")
    .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.85,muck);");
};
Object.assign(CAR, {
  rubber: std({ roughness: .93, metalness: 0 }),
  leather: std({ roughness: .55, metalness: 0 }),
  alloy: std({ roughness: .36, metalness: .9 }),
  lens: new T.MeshStandardMaterial({ color: "#cfe0ea", roughness: .02, metalness: .4, transparent: true, opacity: .2, depthWrite: false }),
  brake: std({ roughness: .15, metalness: .1, emissive: "#ff1408", emissiveIntensity: .25 }),
  indL: std({ roughness: .2, metalness: .1, emissive: "#ff9a12", emissiveIntensity: .12 }),
  indR: std({ roughness: .2, metalness: .1, emissive: "#ff9a12", emissiveIntensity: .12 })
});
const SEE_THROUGH = ["glass", "lens"], OWN_LIGHT = ["brake", "indL", "indR"];

// the sky, the light and the ground of each map, as the paint mirrors them: [sky top, horizon, ground, dirt, how much]
const AROUND = {
  mountain: ["#3f79c4", "#eef4f4", "#6d6a45", "#8a7a5c", .22], desert: ["#4f8fd0", "#f2ddb4", "#b98f55", "#c9a46a", .55], forest: ["#5d86a8", "#cfdccb", "#2f3d22", "#5c4a30", .5],
  beach: ["#2f86d8", "#eaf6f8", "#cdb581", "#d8c295", .35], snow: ["#7f9fc0", "#eef2f6", "#d7e0e8", "#e9eef2", .45], city: ["#4a84c8", "#e6e4dc", "#63615c", "#77716a", .18], rice: ["#4b8fd0", "#eef2dc", "#64742c", "#7a5432", .65]
};
let shineWith = null; const skies = {};
function reflect(map) {
  const [top, rim, land, muck, much] = AROUND[map] || AROUND.mountain; dirt.color.value.set(muck); dirt.amount.value = much;
  if (!shineWith) return;
  if (!skies[map]) {
    const sky = new T.Scene(), ball = new T.SphereGeometry(50, 48, 32), p = ball.attributes.position, col = [], c = new T.Color(), a = new T.Color(top), b = new T.Color(rim), g = new T.Color(land), deep = g.clone().multiplyScalar(.45);
    for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 50; h > 0 ? c.copy(b).lerp(a, Math.min(1, h * 1.8)) : c.copy(b).lerp(g, smooth(0, .06, -h)).lerp(deep, Math.min(1, -h * 1.6)); col.push(c.r, c.g, c.b); }
    ball.setAttribute("color", new T.Float32BufferAttribute(col, 3)); sky.add(new T.Mesh(ball, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    // the sun and two long soft lights: they draw the bright lines that show the curve of a panel
    const lamp = (geo, k, x, y, z, ry = 0) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide })); m.material.color.setRGB(k, k * .93, k * .8); m.position.set(x, y, z); m.rotation.y = ry; sky.add(m); };
    lamp(new T.SphereGeometry(4, 12, 8), 9, 20, 32, 18); for (const s of [-1, 1]) lamp(new T.PlaneGeometry(34, 3), 2.2, s * 40, 14, 0, Math.PI / 2);
    skies[map] = shineWith.fromScene(sky, .015).texture;
  }
  for (const m of Object.values(CAR)) { m.envMap = skies[map]; m.envMapIntensity = .8; m.needsUpdate = true; } CAR.glass.envMapIntensity = 1.6; CAR.lens.envMapIntensity = 1.8;
}

let glowTex = null;
function glow(color, size, x, y, z) {
  if (!glowTex) { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.25, "rgba(255,255,255,.45)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); glowTex = new T.CanvasTexture(c); }
  const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: .75, fog: false })); // the game's fog shader does not fit sprites
  s.scale.setScalar(size); s.position.set(x, y, z); return s;
}

// a smooth line through points [z, value], for the side view and the plan view of a body
function curve(pts) {
  const n = pts.length, slope = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); };
  return z => {
    z = clamp(z, pts[0][0], pts[n - 1][0]); let i = 0; while (i < n - 2 && z > pts[i + 1][0]) i++;
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h = x1 - x0, t = (z - x0) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * slope(i) + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * slope(i + 1);
  };
}
// a smooth line through the points [x, y] of one cross section; u counts the points, so 2.5 is half way from the third to the fourth
function across(P, u) {
  const i = Math.min(P.length - 2, Math.max(0, Math.floor(u))), t = u - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
  return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t));
}
// Part of the surface S(z, u) = [x, y], on the side s (1 or -1), lifted a little along its normal. zs and us are lists of lines;
// us may also be a function of z, which gives a shape with a smooth outline.
function patch(S, zs, us, s = 1, lift = 0, keep) {
  const at = (z, u) => {
    const [x, y] = S(z, u), a = S(z + .004, u), b = S(z - .004, u), c = S(z, u + .02), d = S(z, u - .02);
    const du = [c[0] - d[0], c[1] - d[1], 0], dz = [a[0] - b[0], a[1] - b[1], .008];
    let nx = du[1] * dz[2] - du[2] * dz[1], ny = du[2] * dz[0] - du[0] * dz[2], nz = du[0] * dz[1] - du[1] * dz[0]; const l = Math.hypot(nx, ny, nz) || 1;
    return [s * (x + nx / l * lift), y + ny / l * lift, z + nz / l * lift];
  };
  const pos = [], U = zs.map(z => typeof us === "function" ? us(z) : us), grid = zs.map((z, i) => U[i].map(u => at(z, u)));
  for (let i = 0; i < zs.length - 1; i++) for (let j = 0; j < U[i].length - 1; j++) {
    if (keep && !keep((zs[i] + zs[i + 1]) / 2, (U[i][j] + U[i][j + 1]) / 2)) continue;
    const a = grid[i][j], b = grid[i][j + 1], c = grid[i + 1][j + 1], d = grid[i + 1][j];
    for (const p of s > 0 ? [a, b, d, b, c, d] : [a, d, b, b, d, c]) pos.push(...p);
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); if (!pos.length) { g.setAttribute("normal", new T.Float32BufferAttribute([], 3)); return g; }
  return crease(g, 40);
}
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
// a thin line lying on the surface: panel gaps and trim
const seam = (S, pts, s, r = .0045, lift = .002) => pipe(pts.map(([z, u]) => { const [x, y] = S(z, u), l = Math.hypot(x, y - .5) || 1; return [s * (x + x / l * lift), y + (y - .5) / l * lift, z]; }), r, 5);

// ---- the parts every finely made vehicle can use ----
// the same surface seen from behind: the inside skin of a door
function flip(g) {
  const p = g.attributes.position.array, n = g.attributes.normal.array;
  for (const a of [p, n]) for (let i = 0; i < a.length; i += 9) for (let q = 3; q < 6; q++) [a[i + q], a[i + q + 3]] = [a[i + q + 3], a[i + q]];
  for (let i = 0; i < n.length; i++) n[i] = -n[i];
  return g;
}
// a panel gap or a trim line through points [x, y, z]
const line = (b, pts, r = .005, color = "#0b0c0d") => b.add(pipe(pts, r, 5), color);
// a headlamp with a chrome bowl, a bright ring and a clear cover
function fineLamp(k, x, y, z, r) {
  headlight(k, x, y, z, r); k.chrome.add(new T.TorusGeometry(r * 1.07, r * .09, 8, 28), STEEL, x, y, z + r * .06);
  k.chrome.add(BALL, "#ffffff", x, y, z - r * .05, 0, 0, 0, r * .22); k.lens.add(BALL, "#fff", x, y, z + r * .03, 0, 0, 0, r, r, r * .42);
}
// a soft seat: cushion and back with a raised edge and stitched ribs
function softSeat(k, x, y, z, w, high, color, lite) {
  const edge = new T.Color(color).multiplyScalar(.6);
  k.leather.add(rbox(w, .11, .44, .045), color, x, y, z).add(rbox(w, high, .11, .048), color, x, y + high / 2 + .03, z - .25, -.12);
  if (lite) return;
  for (const q of [-1, 1]) k.leather.add(rbox(.05, .09, .44, .022), edge, x + q * (w / 2 - .025), y + .035, z).add(rbox(.05, high, .08, .022), edge, x + q * (w / 2 - .025), y + high / 2 + .03, z - .215, -.12);
  const n = Math.max(2, Math.round(w / .13));
  for (let i = 1; i < n; i++) { const sx = x - w / 2 + i * w / n; k.leather.add(rbox(.008, .008, .36, .002), edge, sx, y + .058, z).add(rbox(.008, high - .1, .008, .002), edge, sx, y + high / 2 + .03, z - .188, -.12); }
}
// a round dial facing the driver, who looks towards +z
function dial(k, x, y, z, r, a = .5) {
  k.matte.add(cyl(r, r, .02, 24), "#08090a", x, y, z + .012, Math.PI / 2); k.chrome.add(new T.TorusGeometry(r, r * .13, 8, 26), STEEL, x, y, z);
  for (let i = 0; i < 9; i++) { const t = -2.1 + i * .525; k.lamp.add(BOX, "#dfe8ee", x - Math.sin(t) * r * .74, y + Math.cos(t) * r * .74, z - .002, 0, 0, t, r * .05, r * .18, .002); }
  k.brake.add(rbox(r * .09, r * .7, .003, .001), "#ff3a20", x - Math.sin(a) * r * .32, y + Math.cos(a) * r * .32, z - .006, 0, 0, a);
}
// two wipers lying on a windscreen: each from its pivot to the tip of the blade
const wipers = (b, list) => { for (const [a, t] of list) { const mid = a.map((v, i) => (v + t[i]) / 2); line(b, [a, [mid[0], mid[1] + .035, mid[2] + .012], t], .008); line(b, [[mid[0] - .06, mid[1] + .02, mid[2] + .014], [t[0], t[1] + .02, t[2] + .006]], .007); b.add(cyl(.02, .02, .03, 10), "#17181a", ...a, Math.PI / 2); } };

// A wheel. w: width; R: rim size as a part of the tyre; kind "spoke", "steel" (dished, with holes) or "wire";
// n: spokes or holes; tread: depth of the blocks on the tyre; two: seen from both sides (a wheel in the middle)
function fineWheel(side, c, rim, lite, { w, R = .66, kind = "spoke", n = 6, tread = .012, disc = true, two = false, lip = rim }) {
  const r = c.rad, Rm = r * R, o = new T.Group(), spin = new T.Group(), k = kit(), still = kit(), m = lite ? 24 : 52, X = [0, 0, Math.PI / 2];
  k.rubber.add(turned([[-w * .4, Rm], [-w * .52, lerp(Rm, r, .4)], [-w * .5, r * .93], [-w * .4, r * .975], [-w * .27, r - tread], [w * .27, r - tread], [w * .4, r * .975], [w * .5, r * .93], [w * .52, lerp(Rm, r, .4)], [w * .4, Rm]], m), "#151516");
  const blocks = lite ? 18 : tread > .02 ? 26 : 40, len = 6.283 * r / blocks * (tread > .02 ? .5 : .62);
  for (let q = 0; q < blocks; q++) { const a = q / blocks * 6.2832; for (const s of [-1, 1]) { const at = r - tread / 2, b = a + (s > 0 ? 3.14 / blocks : 0); k.rubber.add(BOX, "#1c1c1e", s * w * .2, Math.cos(b) * at, Math.sin(b) * at, b, s * .3, 0, w * .36, tread, len); } }
  if (!lite) for (const s of [-1, 1]) for (const q of [.3, .72]) k.rubber.add(new T.TorusGeometry(lerp(Rm, r, q), .004, 4, m), "#2a2a2d", s * w * .52, 0, 0, 0, Math.PI / 2, 0);
  k.alloy.add(turned([[-w * .4, Rm], [-w * .28, Rm * .9], [w * .28, Rm * .9], [w * .4, Rm]], m), "#63686e");
  for (const s of two ? [-1, 1] : [side]) {
    const out = s < 0 ? Math.PI : 0, x = s * w * .4;
    k.chrome.add(turned([[w * .38, Rm * 1.03], [w * .47, Rm * 1.0], [w * .48, Rm * .93], [w * .42, Rm * .89]], m), lip, 0, 0, 0, 0, out, 0);
    if (kind === "steel") {
      k.paint.add(turned([[w * .4, Rm * .92], [w * .2, Rm * .74], [w * .24, Rm * .44], [w * .42, Rm * .32], [w * .45, .001]], m), rim, 0, 0, 0, 0, out, 0);
      for (let q = 0; q < n; q++) { const a = q / n * 6.2832; k.matte.add(cyl(Rm * .1, Rm * .1, .02, 14), "#0c0d0e", s * w * .23, Math.cos(a) * Rm * .59, Math.sin(a) * Rm * .59, ...X); }
    } else if (kind === "wire") {
      for (let q = 0; q < 18; q++) { const a = q / 18 * 6.2832, b = a + (q % 2 ? .75 : -.75); k.chrome.add(pipe([[s * w * .3, Math.cos(a) * Rm * .2, Math.sin(a) * Rm * .2], [s * w * .1, Math.cos(b) * Rm * .91, Math.sin(b) * Rm * .91]], r * .012, 4), "#dfe3e6"); }
    } else for (let q = 0; q < n; q++) {
      const a = q / n * 6.2832, mid = Rm * .56;
      k.alloy.add(rbox(w * .1, Rm * .7, Rm * .15, .012), rim, s * w * .37, Math.cos(a) * mid, Math.sin(a) * mid, a);
      k.alloy.add(rbox(w * .06, Rm * .5, Rm * .05, .006), "#2a2c30", s * w * .42, Math.cos(a) * mid, Math.sin(a) * mid, a);
    }
    k.alloy.add(cyl(Rm * .22, Rm * .28, w * .14, 22), rim, s * w * .42, 0, 0, 0, 0, -s * Math.PI / 2);
    k.chrome.add(cyl(Rm * .09, Rm * .12, w * .08, 16), STEEL, s * w * .5, 0, 0, 0, 0, -s * Math.PI / 2);
    for (let q = 0; q < 5; q++) { const a = q / 5 * 6.2832 + .63; k.chrome.add(cyl(Rm * .04, Rm * .04, .022, 8), "#d9dde0", x + s * w * .09, Math.cos(a) * Rm * .18, Math.sin(a) * Rm * .18, ...X); }
  }
  if (disc) {
    k.alloy.add(cyl(Rm * .74, Rm * .74, .02, m), "#8b9096", two ? 0 : side * w * .1, 0, 0, ...X);
    for (let q = 0; q < 6; q++) { const a = -1.9 + q * .16; still.paint.add(rbox(w * .2, Rm * .17, Rm * .2, .014), "#3b3e44", two ? 0 : side * w * .15, Math.cos(a) * Rm * .68, Math.sin(a) * Rm * .68, a); }
  }
  o.tire = meshes(k, spin); o.add(spin); meshes(still, o); return o;
}

// ---- the list of vehicles. A new one is one file that calls addVehicle (see README.md) ----
const IDS = ["truck", "jeep", "sport", "tuktuk", "bus", "moto"];
const PRICE = { moto: 5000, tuktuk: 10000, bus: 25000 };
// where it stands in the yard (x), and how far away the cameras look from: shop, chase (and how high), the driver's eyes (z), the market picture [distance, height], the price board height.
// engine: pitch of its engine; horn: notes (two blasts if twice); sit, mate, head: size of the driver, of the passenger and the height of the driver's eyes; astride: ridden like a motorbike, and leans in bends
const VIEW = {
  truck: { yard: 6.5, shop: 8.6, far: 9.2, up: 3.9, eye: .18, flag: [.95, 2.6, -.1], engine: 34, horn: [233, 294, 349], twice: true }, jeep: { yard: 11.7, shop: 6.2, far: 6.6, up: 2.7, eye: .02, flag: [.62, 1.9, -1.5], engine: 48, horn: [392, 494] },
  sport: { yard: 16.9, shop: 6.2, far: 5.8, up: 2.05, eye: .05, flag: [.62, .9, -1.5], engine: 70, horn: [523, 659], sit: .82, mate: .84, head: .8 }, tuktuk: { yard: -9.5, shop: 5.4, far: 5.6, up: 2.8, eye: .14, flag: [.66, 1.9, -1.62], market: [8, .4], tag: 2.85, engine: 62, horn: [587, 740] },
  bus: { yard: 22.4, shop: 11.5, far: 12, up: 4.8, eye: .14, flag: [1.05, 2.95, -3.5], market: [16.5, .4], tag: 4.5, engine: 29, horn: [196, 247, 294], twice: true }, moto: { yard: -15.5, shop: 3.8, far: 4.4, up: 2.1, eye: .14, flag: [.14, .8, -.98], market: [5.4, .2], tag: 2.3, engine: 84, horn: [698], astride: true }
};
for (const v of Object.values(VIEW)) Object.assign(v, { sit: .95, mate: .97, head: .94, ...v });
function addVehicle(id, v) {
  if (v.spec) SPECS[id] = v.spec;
  if (!IDS.includes(id)) IDS.push(id);
  if (v.price) PRICE[id] = v.price;
  VIEW[id] = { yard: -15.5 - 6 * (IDS.length - 6), shop: 6.2, far: 6.6, up: 2.7, eye: .1, flag: [.6, 1.6, -1.2], market: [8, .4], tag: 2.6, engine: 48, horn: [392, 494], ...VIEW[id], ...v.view };
  VIEW[id] = { sit: .95, mate: .97, head: .94, ...VIEW[id] };
  for (const [key, table] of Object.entries({ body: BODY, wheel: WHEELS, lamps: LAMPS, seat: SEATS, hinge: HINGE, door: DOOR, steeringAt: WHEEL_AT, handlebar: HANDLEBAR, single: SINGLE, mateAt: MATE_AT, pose: DRIVE_POSE, shadow: SHADOW, parcel: PARCEL, model: MODEL }))
    if (v[key] !== undefined) table[id] = v[key];
}
