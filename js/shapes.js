"use strict";
// Smooth shapes for people and vehicles, and the materials that make paint, chrome and glass shine.

// keep soft surfaces smooth and hard edges sharp
function crease(g, deg = 50) {
  const a = g.index ? g.toNonIndexed() : g, p = a.attributes.position, n = new Float32Array(p.count * 3), face = [], at = new Map(), u = new V3(), v = new V3(), w = new V3(), cos = Math.cos(deg * Math.PI / 180);
  const key = i => `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
  for (let i = 0; i < p.count; i += 3) {
    u.fromBufferAttribute(p, i); v.fromBufferAttribute(p, i + 1).sub(u); w.fromBufferAttribute(p, i + 2).sub(u); const f = v.cross(w).clone(); face.push(f);  // length = twice the area
    for (let q = 0; q < 3; q++) { const k = key(i + q); if (!at.has(k)) at.set(k, []); at.get(k).push(f); }
  }
  for (let i = 0; i < p.count; i++) {
    const own = face[i / 3 | 0], o = own.clone().normalize(); u.set(0, 0, 0);
    for (const f of at.get(key(i))) if (f.dot(o) > cos * f.length()) u.add(f);
    u.normalize().toArray(n, i * 3);
  }
  a.setAttribute("normal", new T.BufferAttribute(n, 3)); return a;
}

// A skin over cross-sections along z. Each station: [z, halfWidth, bottom, top, squareness, openHalfWidth, openFloor].
// squareness 2 = round, 6 = nearly a box. openHalfWidth cuts a well into the top (seats of an open car).
// arc "top" keeps only the upper half (window domes).
function loft(st, n = 28, arc) {
  const pos = [], idx = [], N = arc ? n / 2 + 1 : n;
  for (const [z, w, lo, hi, e = 2.6, open = 0, floor = 0] of st) for (let i = 0; i < N; i++) {
    const a = i / n * 6.283185, c = Math.cos(a), s = Math.sin(a), x = Math.sign(c) * Math.abs(c) ** (2 / e) * w; let y = Math.sign(s) * Math.abs(s) ** (2 / e);
    y = arc ? lo + Math.max(0, y) * (hi - lo) : (lo + hi) / 2 + y * (hi - lo) / 2; if (open && s > 0 && Math.abs(x) < open) y = Math.min(y, floor); pos.push(x, y, z);
  }
  for (let k = 0; k < st.length - 1; k++) for (let i = 0; i < (arc ? N - 1 : N); i++) { const a = k * N + i, b = k * N + (i + 1) % N; idx.push(a, b, a + N, b, b + N, a + N); }
  if (!arc) for (const [k, flip] of [[0, true], [st.length - 1, false]]) {
    const [z, , lo, hi] = st[k], mid = pos.length / 3; pos.push(0, (lo + hi) / 2, z);
    for (let i = 0; i < N; i++) { const a = k * N + i, b = k * N + (i + 1) % N; idx.push(mid, flip ? b : a, flip ? a : b); }
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return crease(g);
}

// an upright soft shape (arm, leg, body, head). Rings from low to high: [y, halfWidth, halfDepth, forward, squareness]
const limb = (rings, n = 16) => loft(rings.map(([y, rx, rz, f = 0, e = 2.2]) => [y, rx, -f - rz, -f + rz, e]), n).rotateX(-Math.PI / 2);

// a box with round edges
function rbox(w, h, d, r = .05) {
  r = Math.min(r, w / 2, h / 2, d / 2); const g = new T.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, half = [w / 2 - r, h / 2 - r, d / 2 - r], v = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    const c = [p.getX(i), p.getY(i), p.getZ(i)], inner = c.map((t, k) => Math.sign(t) * (Math.abs(t) > .2 ? half[k] : half[k] * Math.abs(t) / .3)), out = c.map(t => Math.abs(t) > .4 ? Math.sign(t) : Math.abs(t) > .2 ? Math.sign(t) * .42 : 0), l = Math.hypot(...out) || 1;
    for (let k = 0; k < 3; k++) v[k] = inner[k] + out[k] / l * r; p.setXYZ(i, v[0], v[1], v[2]);
  }
  return crease(g, 70);
}

// a bar bent through some points
const pipe = (pts, r = .03, n = 8) => new T.TubeGeometry(pts.length > 2 ? new T.CatmullRomCurve3(pts.map(p => new V3(...p)), false, "catmullrom", .15) : new T.LineCurve3(new V3(...pts[0]), new V3(...pts[1])), pts.length > 2 ? pts.length * 8 : 1, r, n);
// a mudguard: half a ring around a wheel, seen from the side, w wide
function arch(r, thick, w, from = .08, to = .92) {
  const s = new T.Shape(); s.absarc(0, 0, r + thick, Math.PI * from, Math.PI * to, false); s.absarc(0, 0, r, Math.PI * to, Math.PI * from, true);
  const b = Math.min(.03, w / 4); return crease(new T.ExtrudeGeometry(s, { depth: w - b * 2, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, b - w / 2).rotateY(Math.PI / 2), 40);
}
// a shape turned around the x axis (tyres and rims). Points: [sideways, radius]
const turned = (pts, n = 32) => crease(new T.LatheGeometry(pts.map(([x, r]) => new T.Vector2(r, x)), n).rotateZ(-Math.PI / 2), 55);

// ---- materials. The vehicles reflect a small sky made here, so they shine without any picture files. ----
const std = o => new T.MeshStandardMaterial({ vertexColors: true, ...o });
const CAR = {
  paint: new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .34, metalness: .3, clearcoat: 1, clearcoatRoughness: .06 }),
  chrome: std({ roughness: .18, metalness: .95 }),
  matte: std({ roughness: .82, metalness: 0 }),
  lamp: std({ roughness: .12, metalness: .1, emissive: "#fff0c0", emissiveIntensity: .28 }),
  tail: std({ roughness: .15, metalness: .1, emissive: "#e0140a", emissiveIntensity: .5 }),
  glass: new T.MeshStandardMaterial({ color: "#1a2b33", roughness: .03, metalness: .7, transparent: true, opacity: .45, depthWrite: false })
};
const SKIN = std({ roughness: .66, metalness: 0 });
function shine(renderer, low) {
  const sky = new T.Scene(), ball = new T.SphereGeometry(50, 32, 16), p = ball.attributes.position, col = [], c = new T.Color(), top = new T.Color("#3f79c4"), rim = new T.Color("#eef4f4"), land = new T.Color("#6d6a45"), deep = new T.Color("#38331f");
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 50; h > 0 ? c.copy(rim).lerp(top, Math.min(1, h * 1.6)) : c.copy(land).lerp(deep, Math.min(1, -h * 2)); col.push(c.r, c.g, c.b); }
  ball.setAttribute("color", new T.Float32BufferAttribute(col, 3)); sky.add(new T.Mesh(ball, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const sun = new T.Mesh(new T.SphereGeometry(5, 12, 8), new T.MeshBasicMaterial()); sun.material.color.setRGB(9, 8, 6.5); sun.position.set(20, 32, 18); sky.add(sun);
  const env = new T.PMREMGenerator(renderer).fromScene(sky, .02).texture;
  for (const m of Object.values(CAR)) { m.envMap = env; m.envMapIntensity = .75; } CAR.glass.envMapIntensity = 1.6;
  if (typeof reflect === "function") { shineWith = new T.PMREMGenerator(renderer); reflect("mountain"); }
  if (low) CAR.paint.clearcoat = 0;  // cheaper on phones
}
let blobTex = null, blobMat = null;  // a soft dark patch, so a vehicle sits on the ground even without real shadows
function blob(w, d) {
  if (!blobTex) { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 6, 32, 32, 32); g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(.6, "rgba(0,0,0,.35)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); blobTex = new T.CanvasTexture(c); }
  blobMat = blobMat || new T.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), blobMat); m.position.y = .04; return m;
}
