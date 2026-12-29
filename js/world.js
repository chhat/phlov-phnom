"use strict";
// Everything you see around the road: rock walls, cliffs, trees, bridges, temples, gates, signs, clouds and sky.
const canvasTex = (w, h, draw, repeat) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
const O = { x: 0, z: 0 };  // the world origin moves with the player, so numbers sent to the graphics card stay small
const COL = [0, 0, .7, 2, 4.5, 9, 16, 27, 48, 85], NC = COL.length, SIDEC = NC * 2, ROWS = CH + 1;

function rockTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#cfcfcf"; g.fillRect(0, 0, w, h); const r = rng(5);
    for (let i = 0; i < 900; i++) { const v = 150 + r() * 105 | 0, x = r() * w, y = r() * h, a = 14 + r() * 50, b = 2 + r() * 7; g.fillStyle = `rgba(${v},${v},${v},.35)`; for (const q of [-w, 0]) g.fillRect(x + q, y, a, b); }
    for (let i = 0; i < 34; i++) { let x = r() * w, y = r() * h; g.strokeStyle = `rgba(60,55,50,${.12 + r() * .25})`; g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x += r() * 16 - 5, y += r() * 9 - 3); g.stroke(); }
  }, true);
}
function roadTex() {
  return canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = "#77736c"; g.fillRect(0, 0, w, h); const r = rng(8);
    for (let i = 0; i < 9000; i++) { const v = 80 + r() * 80 | 0; g.fillStyle = `rgba(${v},${v - 3},${v - 9},.4)`; g.fillRect(r() * w, r() * h, 2, 2); }
    for (const x of [70, 186]) { const q = g.createLinearGradient(x - 30, 0, x + 30, 0); q.addColorStop(0, "rgba(40,38,36,0)"); q.addColorStop(.5, "rgba(40,38,36,.3)"); q.addColorStop(1, "rgba(40,38,36,0)"); g.fillStyle = q; g.fillRect(x - 30, 0, 60, h); }
    for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(${60 + r() * 30},${58 + r() * 30},58,.5)`; g.fillRect(r() * w, r() * h * .85, 20 + r() * 50, 20 + r() * 50); }
    for (let i = 0; i < 12; i++) { let x = r() * w, y = r() * h; g.strokeStyle = "rgba(35,33,30,.55)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) g.lineTo(x += r() * 22 - 11, y += r() * 12); g.stroke(); }
    g.fillStyle = "rgba(235,230,215,.8)"; g.fillRect(10, 0, 6, h); g.fillRect(w - 16, 0, 6, h); g.fillStyle = "rgba(233,185,79,.85)"; g.fillRect(w / 2 - 3, 0, 6, h * .5);
    for (let i = 0; i < 260; i++) { g.fillStyle = "rgba(112,108,100,.8)"; g.fillRect(r() < .3 ? w / 2 - 4 + r() * 7 : r() < .5 ? 9 + r() * 7 : w - 17 + r() * 7, r() * h, 2 + r() * 3, 2 + r() * 5); }
  }, true);
}

// ---- shapes used again and again ----
function pineShape() {  // a windy mountain pine with flat plates of needles
  const b = new Build(.12); b.add(cyl(.16, .3, 3, 6), "#5b4635", .1, 1.5, 0, 0, 0, -.12).add(cyl(.1, .17, 2.6, 5), "#5b4635", .5, 4, 0, 0, 0, -.22);
  [[.9, 2.6, .3, 1.5], [-1, 3.3, -.2, 1.6], [1.3, 4, -.4, 1.5], [-.2, 4.7, .5, 1.4], [.9, 5.5, 0, 1.2]].forEach(([x, y, z, r], i) => b.add(LEAF, i % 2 ? "#3d6a3a" : "#2f5a34", x, y, z, 0, i, 0, r, r * .3, r * .9)); return b.geo();
}
function bushShape() { const b = new Build(.15); [[0, .4, 0, .8], [.7, .3, .2, .55], [-.6, .3, -.3, .6]].forEach(([x, y, z, r], i) => b.add(LEAF, i ? "#6d8f3c" : "#55802f", x, y, z, i, i, 0, r, r * .75, r)); return b.geo(); }
function palmShape() {
  const b = new Build(.1); b.add(cyl(.18, .3, 8, 7), "#5a4c3f", 0, 4, 0);
  for (let i = 0; i < 18; i++) { const a = i * 2.4, u = .9 - i / 18 * 1.6; b.add(cone(.8, 1.8, 5), i % 2 ? "#5c8737" : "#4a7630", Math.cos(a) * Math.cos(u) * 1.5, 8.3 + Math.sin(u) * 1.5, Math.sin(a) * Math.cos(u) * 1.5, Math.sin(a) * (Math.PI / 2 - u) * -1, 0, Math.cos(a) * (Math.PI / 2 - u), 1, 1, .4); } return b.geo();
}
// ---- the desert ----
function sandTex() {
  return canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = "#e6e6e6"; g.fillRect(0, 0, w, h); const r = rng(21);
    for (let i = 0; i < 7000; i++) { const v = 160 + r() * 95 | 0; g.fillStyle = `rgba(${v},${v},${v},.6)`; g.fillRect(r() * w, r() * h, 2 + r() * 2, 2); }
    for (const x of [70, 186]) { g.fillStyle = "rgba(60,50,40,.16)"; g.fillRect(x - 14, 0, 28, h); }
    g.fillStyle = "rgba(255,250,235,.85)"; g.fillRect(6, 0, 7, h); g.fillRect(w - 13, 0, 7, h);
  }, true);
}
function cactusShape() { const b = new Build(.1), G1 = "#4f7d46"; b.add(cyl(.3, .34, 3.2, 8), G1, 0, 1.6, 0).add(BALL, G1, 0, 3.2, 0, 0, 0, 0, .3); for (const [s, y] of [[1, 1.6], [-1, 2.1]]) b.add(cyl(.18, .18, .8, 6), G1, s * .55, y, 0, 0, 0, Math.PI / 2).add(cyl(.18, .19, 1.1, 6), G1, s * .9, y + .55, 0).add(BALL, G1, s * .9, y + 1.1, 0, 0, 0, 0, .18); return b.geo(); }
function tuftShape() { const b = new Build(.2); [[0, .2, 0, .5], [.45, .14, .2, .32], [-.4, .14, -.15, .34]].forEach(([x, y, z, r], i) => b.add(LEAF, i ? "#a89a55" : "#8f8a48", x, y, z, i, i, 0, r, r * .7, r)); return b.geo(); }
function mesaShape() { const b = new Build(.07); b.add(cyl(.72, 1, .45, 9), "#c98d58", 0, .22, 0).add(cyl(.6, .66, .4, 9), "#b4744a", 0, .64, 0, 0, .3, 0).add(cyl(.62, .6, .12, 9), "#d9a86e", 0, .9, 0, 0, .3, 0); return b.geo(); }
function tyreShape() { return new Build(.05).add(new T.TorusGeometry(.42, .2, 8, 16), "#26252a", 0, -.28, 0, Math.PI / 2).add(new T.TorusGeometry(.42, .06, 4, 16), "#4a4850", 0, -.12, 0, Math.PI / 2).geo(); }
function barrelShape() { return new Build(.05).add(cyl(.42, .42, 1.1, 12), "#c8502f", 0, .02, 0).add(cyl(.44, .44, .08, 12), "#8c8d92", 0, .28, 0).add(cyl(.44, .44, .08, 12), "#8c8d92", 0, -.24, 0).geo(); }
// ---- forest, beach, snow and city ----
function leafyShape() { const b = new Build(.14); b.add(cyl(.22, .34, 3.4, 6), "#5b4432", 0, 1.7, 0); [[0, 4.6, 0, 2.1, "#356a30"], [1.3, 3.9, .4, 1.3, "#417a35"], [-1.2, 4, -.5, 1.4, "#2c5a2b"], [.2, 6, .2, 1.3, "#4a853a"]].forEach(([x, y, z, r, c], i) => b.add(LEAF, c, x, y, z, i, i, 0, r, r * .8, r)); return b.geo(); }
function fernShape() { const b = new Build(.2); for (let i = 0; i < 7; i++) b.add(cone(.16, 1.3, 4), i % 2 ? "#4f8a34" : "#3c7030", Math.cos(i * .9) * .45, .35, Math.sin(i * .9) * .45, Math.sin(i * .9), 0, -Math.cos(i * .9), 1, 1, .4); return b.geo(); }
function firShape() { const b = new Build(.08); b.add(cyl(.18, .26, 1.4, 6), "#5b4432", 0, .7, 0); for (let i = 0; i < 4; i++) { const r = 1.7 - i * .33, y = 1.7 + i * 1.05; b.add(cone(r, 1.6, 9), "#2f5a48", 0, y, 0).add(cone(r * .62, .75, 9), "#f4f8fc", 0, y + .5, 0); } return b.geo(); }
function driftShape() { const b = new Build(.04); [[0, .2, 0, 1], [.9, .1, .3, .6], [-.8, .08, -.2, .7]].forEach(([x, y, z, r], i) => b.add(LEAF, "#f3f7fc", x, y, z, 0, i, 0, r, r * .45, r)); return b.geo(); }
function peakShape() { const b = new Build(.05); b.add(cone(1, 1, 7), "#7d8da5", 0, .5, 0).add(cone(.43, .43, 7), "#f5f8fc", 0, .79, 0); return b.geo(); }
function hillShape() { const b = new Build(.12); b.add(BALL, "#3f6b3c", 0, 0, 0, 0, 0, 0, 1, 1, 1); return b.geo(); }
function umbrellaShape() { const b = new Build(.05); b.add(cyl(.04, .04, 2.2, 6), "#e8e2d4", 0, 1.1, 0).add(cone(1.3, .6, 10), "#d9483b", 0, 2.3, 0).add(cone(.75, .36, 10), "#f4ecd8", 0, 2.45, 0).box("#2e7fa8", 1, .08, .3, .7, .08, 1.6); return b.geo(); }
function houseShape(color, floors, awning) {  // a shophouse: shop below, balconies above. Front looks toward +x
  const b = new Build(.05), h = floors * 2.8; b.box(color, 0, h / 2, 0, 5, h, 5.6).box("#3a2d24", 2.52, 1.2, 0, .08, 2.2, 4.4).box(awning, 3.05, 2.55, 0, 1.2, .14, 5.4);
  for (let f = 1; f < floors; f++) { const y = f * 2.8; b.box("#f1e8d6", 2.8, y + .2, 0, .7, .14, 5.6).box("#8b8f96", 3.12, y + .65, 0, .06, .8, 5.6); for (const z of [-1.5, 1.5]) b.box("#4d6f8c", 2.52, y + 1.45, z, .08, 1.5, 1.4); }
  b.box("#a5533a", 0, h + .15, 0, 5.3, .3, 5.9); return b.geo(); }
function lampShape() { return new Build(.03).add(cyl(.07, .1, 5.4, 6), "#4a4d55", 0, 2.7, 0).box("#4a4d55", .45, 5.35, 0, 1, .09, .09).add(BALL, "#ffe9a8", .95, 5.22, 0, 0, 0, 0, .2, .14, .2).geo(); }
function logShape() { return new Build(.1).add(cyl(.42, .46, 2.3, 9), "#6b4a30", 0, -.12, 0, 0, 0, Math.PI / 2).add(cyl(.34, .34, 2.34, 9), "#c79c6a", 0, -.12, 0, 0, 0, Math.PI / 2).add(cyl(.12, .14, .7, 6), "#6b4a30", .4, .3, 0, 0, 0, -.5).add(LEAF, "#4c7a3b", .62, .66, 0, 0, 0, 0, .3, .2, .3).geo(); }
function snowmanShape() { return new Build(.02).add(BALL, "#f4f8fc", 0, -.2, 0, 0, 0, 0, .55).add(BALL, "#f4f8fc", 0, .5, 0, 0, 0, 0, .36).add(cone(.08, .34, 6), "#e07b2c", 0, .52, .45, Math.PI / 2).add(cyl(.22, .24, .34, 9), "#c23a2c", 0, .95, 0).geo(); }
function cabShape(color) {  // a small car seen on the city road, nose toward +z
  const b = new Build(.03); b.box(color, 0, -.15, 0, 1.7, .6, 3.6).box(color, 0, .4, -.25, 1.6, .55, 1.9).box("#2b3644", 0, .45, -.25, 1.64, .34, 1.7).box("#c8372d", 0, -.05, -1.82, 1.3, .18, .06);
  for (const x of [-.82, .82]) for (const z of [-1.15, 1.15]) b.add(cyl(.34, .34, .24, 10), "#1d1c20", x, -.5, z, 0, 0, Math.PI / 2); return b.geo(); }
function remorkShape() {  // motorbike pulling a little carriage
  const b = new Build(.04); b.box("#2c7d5a", 0, -.1, -.5, 1.4, .45, 1.3).box("#e8c53a", 0, .95, -.5, 1.55, .1, 1.5).box("#b8322a", 0, -.2, .8, .25, .4, .9).box("#3a2d24", 0, .45, .55, .45, .7, .35).add(BALL, "#c89270", 0, .95, .55, 0, 0, 0, .2);
  for (const x of [-.65, .65]) for (const z of [-1.1, .05]) b.box("#8c8d92", x, .45, z, .05, 1, .05);
  for (const [x, z] of [[-.75, -.6], [.75, -.6], [0, 1.15]]) b.add(cyl(.3, .3, .12, 10), "#1d1c20", x, -.45, z, 0, 0, Math.PI / 2); return b.geo(); }
function thnotShape() { const b = new Build(.1); b.add(cyl(.2, .34, 9, 7), "#4f4034", 0, 4.5, 0); for (let i = 0; i < 14; i++) { const a = i * 2.4, u = .8 - i / 14 * 1.5; b.add(cone(.75, 1.9, 5), i % 2 ? "#4d7d33" : "#3d6b2c", Math.cos(a) * Math.cos(u) * 1.2, 9.2 + Math.sin(u) * 1.3, Math.sin(a) * Math.cos(u) * 1.2, -Math.sin(a) * (Math.PI / 2 - u), 0, Math.cos(a) * (Math.PI / 2 - u), 1, 1, .25); } return b.geo(); }
function stiltShape() { const b = new Build(.07); for (const x of [-2, 2]) for (const z of [-2.6, 0, 2.6]) b.box("#6b5138", x, 1.1, z, .25, 2.2, .25); b.box("#8a623c", 0, 2.35, 0, 5, .25, 6.4).box("#a97c4f", 0, 3.6, 0, 4.4, 2.3, 5.6).box("#3a2d24", 2.22, 3.5, 0, .06, 1.7, 1).box("#a33d2e", -1.3, 5.35, 0, 3.4, .14, 6.6, 0, 0, .62).box("#a33d2e", 1.3, 5.35, 0, 3.4, .14, 6.6, 0, 0, -.62); return b.geo(); }
function stackShape() { return new Build(.16).add(cone(1.5, 2.6, 10), "#d8b45c", 0, 1.3, 0).add(cyl(.05, .05, 1, 5), "#6b5138", 0, 2.9, 0).geo(); }
function paddyShape() { const b = new Build(.2); for (let i = 0; i < 16; i++) b.add(cone(.14, .62, 4), i % 3 ? "#7fb23a" : "#a9c247", (i % 4) * .55 - .8, .28, Math.floor(i / 4) * .55 - .8, 0, i, 0); return b.geo(); }
function buffaloShape() { const b = new Build(.04), C = "#4b474c"; b.add(BALL, C, 0, .05, -.1, 0, 0, 0, .55, .55, .95).add(BALL, C, 0, .35, .85, 0, 0, 0, .3, .32, .42);
  for (const s of [-1, 1]) { b.add(cone(.09, .75, 6), "#d9d2c3", s * .48, .62, .82, 0, 0, -s * 1.15); for (const z of [-.6, .42]) b.box(C, s * .32, -.52, z, .2, .72, .2); } return b.geo(); }
function hayShape() { return new Build(.14).add(cyl(.55, .55, .9, 12), "#d8b45c", 0, -.06, 0, 0, 0, Math.PI / 2).add(cyl(.3, .3, .92, 10), "#c49c45", 0, -.06, 0, 0, 0, Math.PI / 2).geo(); }
// what each open land looks like: ground colours, road tint where it has none of its own, sky, far floor
const LOOKS = {
  desert: { land: ["#e3bd7d", "#d29c5e", "#f0d59c"], track: "#b9a084", top: "#4d97d6", low: [.93, .85, .68], floor: "#dcb175", far: 1 },
  forest: { land: ["#4f6e33", "#3c5a2b", "#6b6a35"], track: "#8a7456", top: "#5f95bd", low: [.66, .76, .67], floor: "#44602f", far: .42 },
  beach: { land: ["#eed9a8", "#e3c78f", "#f7e9c3"], track: "#d9bd8c", top: "#2f93e0", low: [.8, .92, .97], floor: "#2b9cb8", far: 1 },
  snow: { land: ["#eef3f9", "#dbe6f1", "#ffffff"], track: "#cdd6e2", top: "#8ea6bf", low: [.86, .89, .93], floor: "#e6edf5", far: .5, snow: true },
  rice: { land: ["#8fbf3f", "#b9c85a", "#d6c26a"], track: "#a8784c", top: "#4aa0e0", low: [.84, .91, .9], floor: "#8db447", far: .85 },
  city: { land: ["#b9ab97", "#a69a88", "#c8bda9"], track: "#6f6f74", top: "#4a8fc9", low: [.91, .87, .8], floor: "#a89c89", far: .8 } };
function karstShape(seed) {  // tall stone pillar mountain with trees on its head
  const r = rng(seed), g = new T.CylinderGeometry(.62, 1, 1, 18, 16, false), p = g.attributes.position, b = new Build(.05), ox = seed * 7.3;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) + .5, z = p.getZ(i), a = Math.atan2(z, x), n = noise(Math.cos(a) * 1.7 + ox, y * 3 + Math.sin(a) * 1.7) * .5 + noise(Math.cos(a) * 4 + ox, Math.sin(a) * 4 + y * 5) * .3, k = Math.hypot(x, z) < .01 ? 1 : .68 + n * .75;
    p.setXYZ(i, x * k + Math.sin(y * 3 + ox) * .1, y > .97 ? 1 + (1 - Math.hypot(x, z)) * .12 * (.5 + n) : y, z * k);
  }
  g.computeVertexNormals(); b.add(g, "#ffffff"); const c = new T.Color(), k = new T.Color();
  for (let i = 0; i < b.p.length; i += 3) { const y = b.p[i + 1], a = Math.atan2(b.p[i + 2], b.p[i]), s = noise(y * 26 + ox, a), up = b.n[i + 1]; c.set("#8d8272").lerp(k.set("#b9a688"), s).lerp(k.set("#5d5a50"), noise(a * 5 + 9, y * 6) * .5).lerp(k.set("#4f7038"), clamp(smooth(.25, .6, up) + smooth(.62, .8, noise(a * 3, y * 9 + ox)) * .75, 0, 1)); b.c[i] = c.r; b.c[i + 1] = c.g; b.c[i + 2] = c.b; }
  for (let i = 0; i < 20; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .5; b.add(LEAF, i % 2 ? "#3d6535" : "#4c7a3b", Math.cos(a) * d, 1.03, Math.sin(a) * d, i, 0, 0, .09 + r() * .06, .035 + r() * .03, .1); }
  return b.geo();
}
function bridgeShape() {  // 2.5 m of wooden bridge, 1 wide; stretched to the road width
  const b = new Build(.14); for (let i = 0; i < 5; i++) b.box(i % 2 ? "#8a6540" : "#775334", 0, -.09, (i - 2) * .5, 1.06 + (i % 3) * .015, .13, .45);
  for (const s of [-1, 1]) { b.box("#5b3f28", s * .46, -.34, 0, .035, .36, 2.5).box("#6d4a2d", s * .5, .45, -1.2, .017, 1.15, .15).box("#7d5735", s * .5, .95, 0, .012, .1, 2.55).box("#a37f52", s * .5, .5, 0, .008, .06, 2.55).box("#c8372d", s * .5, 1.05, -1.2, .02, .09, .18); } return b.geo();
}
function trestleShape() { const b = new Build(.12); for (const s of [-1, 1]) b.add(cyl(.03, .035, 40, 6), "#64462c", s * .52, -20.3, 0, 0, 0, s * .004, 1, 1, 8); for (let i = 0; i < 6; i++) b.box("#70502f", 0, -2 - i * 6, 0, 1.15, .3, .22).box("#5b3f28", 0, -5 - i * 6, .12, .03, 6.2, .14, 0, 0, 0); return b.geo(); }
function postShape() { return new Build(.04).box("#ece6d6", 0, .3, 0, .16, .8, .16).box("#c23a2c", 0, .56, 0, .17, .16, .17).geo(); }
const GOLD = "#dba63c", RED = "#a8322a", STONE = "#a3957c", ROOF = "#b8562e";
function tower(b, x, y, z, r, h, color = STONE) {  // a lotus-bud tower
  for (let i = 0; i < 6; i++) { const t = i / 6, q = r * Math.cos(t * 1.35), yy = y + h * t; b.add(cyl(q * .86, q, h / 6, 8), color, x, yy + h / 12, z, 0, .39, 0).add(cyl(q * 1.08, q * 1.02, h * .035, 8), "#b8aa8d", x, yy + h / 6.2, z, 0, .39, 0); for (let k = 0; k < 4; k++) b.add(cone(q * .2, h * .13, 4), "#c0b190", x + Math.cos(k * 1.571) * q * .95, yy + h / 5.2, z + Math.sin(k * 1.571) * q * .95); }
  b.add(cone(r * .22, h * .22, 8), GOLD, x, y + h * 1.08, z);
}
function roof(b, x, y, z, w, d, h, color = ROOF, ry = 0) {  // steep Khmer roof in two layers with golden tails; the ridge runs along z
  const c = Math.cos(ry), s = Math.sin(ry), at = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  for (const [k, q, up] of [[1, 1, 0], [.72, .74, h * .42]]) {
    for (const e of [-1, 1]) { const a = Math.atan2(h * .95, w / 2), l = Math.hypot(h * .95, w / 2) * k * 1.06, [px, pz] = at(e * w * k / 4, 0); b.add(BOX, color, px, y + up + h * .95 * k / 2, pz, 0, ry, -e * a, l, .13, d * q); }
    for (const e of [-1, 1]) { const [px, pz] = at(0, e * d * q / 2); b.add(cone(w * k / 2.05, h * .95 * k, 4), RED, px, y + up + h * .95 * k / 2, pz, 0, ry + Math.PI / 4, 0, 1, .98, 1).add(cone(.09, 1.3, 5), GOLD, px, y + up + h * .95 * k + .5, pz, e * c * .45, 0, -e * s * .45); }
  }
}
function gateShape() {  // stands across the road, 1 unit = 1 m, opening 11 m
  const b = new Build(.06);
  for (const s of [-1, 1]) { const x = s * 5.9; b.box("#8e8169", x, .4, 0, 2, 1.4, 2.4).box(STONE, x, 3, 0, 1.4, 4.4, 1.7).box("#b8aa8d", x, 1.4, 0, 1.6, .25, 1.9).box("#b8aa8d", x, 5.1, 0, 1.75, .35, 2.1).box(RED, x, 3.2, -.87, .8, 2.6, .06).box(GOLD, x, 3.2, -.9, .5, 1.7, .05).box(RED, x, 3.2, .87, .8, 2.6, .06).box(GOLD, x, 3.2, .9, .5, 1.7, .05); tower(b, x, 5.2, 0, .95, 3.4); }
  b.box(STONE, 0, 5.75, 0, 12, .75, 1.3).box(GOLD, 0, 5.42, 0, 11.6, .1, 1.4).box(GOLD, 0, 6.15, 0, 11.6, .1, 1.45).box("#8f2a22", 0, 5.78, -.67, 6.4, .56, .05); for (let i = -6; i <= 6; i++) b.add(cone(.2, .55, 4), "#c6b592", i * .8, 6.4, 0); tower(b, 0, 6.2, 0, 1.6, 4.6); return b.geo();
}
function templeShape() {  // front looks toward -x (the road)
  const b = new Build(.07); b.box("#8e8169", 0, -1.2, 0, 21, 4.2, 23).box("#a3957c", .5, 1.35, 0, 17, .9, 19).box("#b0a184", 1, 2.2, 0, 13.5, .9, 15.5);
  for (let i = 0; i < 6; i++) b.box("#9b8d73", -10.9 + i * .72, .95 + i * .3 - .6, 0, .8, .4 + i * .28, 4);
  b.box(STONE, 2, 4.3, 0, 7, 3.6, 8.5); tower(b, 2, 6, 0, 3.3, 9); for (const [x, z] of [[-3.6, -5.6], [-3.6, 5.6], [6.4, -5.6], [6.4, 5.6]]) { b.box(STONE, x, 3.8, z, 2.6, 2.6, 2.6); tower(b, x, 5, z, 1.45, 4.6); }
  b.box("#241a12", -1.55, 3.9, 0, .1, 2.6, 1.7).box(GOLD, -1.6, 5.4, 0, .15, .3, 2.6).add(cone(1.5, 1.5, 3), "#b8aa8d", -1.6, 6.1, 0, 0, 0, 0, .2, 1, 1); for (const s of [-1, 1]) { b.add(cyl(.2, .24, 2.9, 8), "#b8aa8d", -1.8, 4, s * 1.2); for (let k = 0; k < 6; k++) b.add(BALL, k ? "#8e8169" : "#9b8d73", -11.6 + k * .55, 1 + (k ? 0 : .6) + Math.max(0, 3 - k) * .14, s * 2.7, 0, 0, 0, .33, .3, .33); b.add(cone(.75, 1.2, 5), "#a99a7e", -11.75, 2, s * 2.7, 0, 0, .3, .5, 1, 1); }
  return b.geo();
}
function pavilionShape(w = 9, d = 7, h = 3.4) { const b = new Build(.08); for (const x of [-1, 0, 1]) for (const z of [-1, 1]) b.add(cyl(.14, .17, h, 8), "#7a4a2a", x * (w / 2 - .5), h / 2, z * (d / 2 - .5)).box(GOLD, x * (w / 2 - .5), h - .25, z * (d / 2 - .5), .42, .1, .42); b.box("#6b4026", 0, h, 0, w, .22, d); roof(b, 0, h + .1, 0, d + 1.4, w + 1.2, 2.6, ROOF, Math.PI / 2); return b.geo(); }
function parcelShape(k = 1) { const b = new Build(.03); return b.box("#b98a52", 0, .3 * k, 0, .8 * k, .6 * k, .62 * k).box(RED, 0, .3 * k, 0, .82 * k, .62 * k, .12 * k).box(RED, 0, .3 * k, 0, .12 * k, .62 * k, .64 * k).add(BALL, GOLD, 0, .64 * k, 0, 0, 0, 0, .1 * k); }

// ---- signs ----
const START_SIGNS = ["កញ្ចប់នេះមិនខាំទេ។\nប្រហែលជា...", "ស្វាគមន៍ត្រឡប់មកវិញ!\nកៅអីនៅក្តៅនៅឡើយ", "ជ្រោះផ្ញើសារមកថា៖\nអរគុណដែលមកលេង!", "ឡានមិនចេះហោះទេ។\nយើងសាកច្រើនដងហើយ", "លេខ 0 គ.ម.\nជាលេខស្អាតណាស់!", "ពពកមើលទៅទន់...\nតែមិនទន់ដល់ថ្នាក់នោះទេ", "ហ្វ្រាំងមិនគិតលុយទេ។\nប្រើតាមចិត្ត!", "កញ្ចប់សួរថា៖\nដល់ហើយឬនៅ?", "ផ្លូវកោង តែចិត្តត្រង់។\nព្យាយាមម្តងទៀត!", "ភ្នំនៅទីនេះយូរហើយ។\nវារង់ចាំអ្នកបាន", "ម្តងនេះប្រាកដជាបាន!\n(យើងនិយាយអញ្ចឹងរាល់ដង)", "ជាងជួសជុលសួរសុខទុក្ខ\nហើយថា៖ ជួបគ្នាឆាប់ៗ!", "អ្នកបើកបានល្អ។\nផ្លូវវាបត់លឿនពេក!", "ញ៉ាំទឹកមួយកែវសិន។\nភ្នំមិនរត់ទៅណាទេ"];
const ROAD_SIGNS = ["កុំមើលក្រោម!\n(អ្នកមើលហើយមែនទេ?)", "ផ្លូវត្រង់នៅខាងមុខ\nលេងសើចទេ!", "ពពកលក់ដុំ\nនៅខាងក្រោម", "បើអានអក្សរនេះបាន\nអ្នកបើកយឺតល្អហើយ", "ញញឹម! ពពែ\nកំពុងថតអ្នក", "ហាងកាហ្វេ 500 គ.ម.\nមិនឆ្ងាយទេ!", "ថ្មនៅទីនេះ\nចូលចិត្តលោតលេង", "ម្តាយផ្តាំថា៖\nបើកយឺតៗកូន!", "កញ្ចប់កំពុងគេង។\nកុំបីបសីផ្លេ", "ខ្យល់អាកាសឥតគិតថ្លៃ\nដកដង្ហើមឱ្យឆ្អែត", "ផ្លូវនេះសាងសង់ដោយ\nមនុស្សចូលចិត្តបត់", "ជិតដល់ហើយ!\n(ជិតដល់បត់បន្ទាប់)", "ទេសភាពស្អាតណាស់\nតែមើលផ្លូវសិន", "ហាមចតឡាន\nលើពពក", "អ្នកជំនាញថា៖\nផ្លូវនេះមានផ្លូវ", "សូមកុំចំណីថ្ម"];
const signCache = new Map();
function signTex(text, style = "wood") {  // kept once per text, so there is never more than a small fixed number
  const key = style + text; if (!signCache.has(key)) signCache.set(key, style === "warn" ? canvasTex(256, 256, (g, w) => {
    g.fillStyle = "#f2c230"; g.fillRect(0, 0, w, w); g.strokeStyle = "#1c1812"; g.lineWidth = 12; g.strokeRect(12, 12, w - 24, w - 24); g.fillStyle = g.strokeStyle; g.lineWidth = 24; g.lineCap = "butt"; g.lineJoin = "round";
    if (text === "rock") { g.beginPath(); g.moveTo(45, 45); g.lineTo(115, 75); g.lineTo(135, 215); g.lineTo(45, 215); g.fill(); for (const [x, y, r] of [[165, 90, 20], [195, 145, 16], [165, 190, 24]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
    else { const s = text === "left" ? -1 : 1, X = x => 128 + s * x; g.beginPath(); g.moveTo(X(-40), 215); g.lineTo(X(-40), 125); g.quadraticCurveTo(X(-40), 90, X(0), 90); g.lineTo(X(25), 90); g.stroke(); g.beginPath(); g.moveTo(X(20), 48); g.lineTo(X(78), 90); g.lineTo(X(20), 132); g.fill(); }
  }) : canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = "#7d5532"; g.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() < .5 ? "50,30,14" : "190,140,90"},.16)`; g.fillRect(0, r() * h, w, 1 + r() * 4); } g.strokeStyle = GOLD; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24);
    const lines = text.split("\n"); g.fillStyle = "#fff3d6"; g.textAlign = "center"; g.textBaseline = "middle"; let z = 52; g.font = `700 ${z}px Kantumruy, "Khmer UI"`; const m = Math.max(...lines.map(l => g.measureText(l).width)); if (m > w - 60) g.font = `700 ${z * (w - 60) / m}px Kantumruy, "Khmer UI"`; lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 84));
  })); return signCache.get(key);
}
const signMats = new Map(), PLANE = new T.PlaneGeometry(1, 1);
function signMat(text, style) { const k = style + text; if (!signMats.has(k)) signMats.set(k, new T.MeshLambertMaterial({ map: signTex(text, style), emissive: "#ffffff", emissiveMap: signTex(text, style), emissiveIntensity: .25 })); return signMats.get(k); }

// ---- one piece of land, 100 m long, used again and again ----
class Chunk {
  constructor(world) {
    this.world = world; this.c = -1; this.bx = 0; this.bz = 0; this.group = new T.Group(); this.extra = new T.Group(); this.posts = [];
    const land = new T.BufferGeometry(), N = ROWS * SIDEC, idx = [], uv = new Float32Array(N * 2);
    for (const [k, s] of [["position", 3], ["normal", 3], ["color", 3]]) land.setAttribute(k, new T.BufferAttribute(new Float32Array(N * s), s)); land.setAttribute("uv", new T.BufferAttribute(uv, 2));
    for (let i = 0; i < CH; i++) for (let j = 0; j < SIDEC - 1; j++) { const a = i * SIDEC + j, b = a + SIDEC; idx.push(a, a + 1, b, b, a + 1, b + 1); } land.setIndex(idx);
    this.land = new T.Mesh(land, world.landMat); this.land.receiveShadow = true;
    const road = new T.BufferGeometry(), ruv = [], ri = []; for (let i = 0; i < ROWS; i++) for (let j = 0; j < 3; j++) ruv.push(j / 2, i * DS / 10);
    road.setAttribute("color", new T.BufferAttribute(new Float32Array(ROWS * 9).fill(1), 3));
    for (const [k, s] of [["position", 3], ["normal", 3]]) road.setAttribute(k, new T.BufferAttribute(new Float32Array(ROWS * 3 * s), s)); road.setAttribute("uv", new T.Float32BufferAttribute(ruv, 2));
    for (let i = 0; i < CH; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; ri.push(a, a + 1, b, b, a + 1, b + 1); } road.setIndex(ri); this.road = new T.Mesh(road, world.roadMat); this.road.receiveShadow = true;
    this.inst = {}; for (const [k, max] of [["pine", 42], ["bush", 60], ["palm", 8], ["karst0", 4], ["karst1", 4], ["bridge", CH + 2], ["trestle", 12], ["post", 24], ["cactus", 16], ["tuft", 40], ["mesa", 4], ["leafy", 100], ["fern", 60], ["fir", 44], ["drift", 30], ["peak", 4], ["hill", 4], ["umbrella", 8], ["house0", 10], ["house1", 10], ["house2", 10], ["tall", 6], ["lamp", 10], ["thnot", 14], ["stilt", 4], ["stack", 8], ["paddy", 120]]) { const m = new T.InstancedMesh(world.shape[k], PAINT, max); m.max = max; m.castShadow = k === "cactus" || k === "thnot" || k === "stilt" || k === "leafy" || k === "fir" || k === "umbrella" || k === "pine" || k === "palm" || k === "bridge" || k === "post"; m.receiveShadow = k === "bridge"; this.inst[k] = m; this.group.add(m); }
    this.group.add(this.land, this.road, this.extra); world.scene.add(this.group); this.group.visible = false;
  }
  vertex(road, n, j, out) {
    const side = j < NC ? -1 : 1, ci = j < NC ? NC - 1 - j : j - NC, p = road.at(n), fl = side < 0 ? p.fL : p.fR, u0 = side < 0 ? p.uL : p.uR, W = p.w + fl, D = ci ? W + COL[ci] : p.w - .1, nx = -Math.cos(p.h), nz = Math.sin(p.h);
    let x = p.x + nx * side * D, z = p.z + nz * side * D, y = p.y + side * Math.min(D, W) * p.b - .05;
    if (road.flat) {  // flat to the horizon: the same height the wheels feel
      const map = road.level.map; if (ci > 1) y = p.y - .08 + rise(map, x, z, side * D, D - W, sOf(n)); out.x = x; out.y = ci === NC - 1 ? p.y - (map === "beach" && side < 0 ? 1.9 : .6) : y; out.z = z; return out;
    }
    if (ci > 1) {  // far from the road the height follows the average of 200 m, and the last strip goes down into the clouds as the back of the mountain, so no open edge of the land is ever seen
      const m = smooth(14, 70, D), a = this.soft(road, n), u = lerp(u0, side < 0 ? a.uL : a.uR, smooth(4, 40, COL[ci])); if (m > 0) { x = lerp(x, a.x + a.nx * side * D, m); z = lerp(z, a.z + a.nz * side * D, m); }
      const dd = COL[ci], q = noise(x / 13, z / 13) - .5, e = noise(x / 45 + 7, z / 45); y += profile(dd, u) * (dd > 6 ? .65 + e * .75 : 1) + q * Math.min(dd, 14) * .9; const push = (noise(y / 7 + x / 30, z / 11) - .5) * Math.min(dd * .55, 9); x += nx * side * push; z += nz * side * push;
    }
    if (p.br && road.at(n - 1).br) y -= ci > 5 ? 0 : ci > 3 ? 12 : 30; out.x = x; out.y = ci === NC - 1 ? Math.min(y, 4) : y; out.z = z; return out;
  }
  soft(road, n) { if (this.sn === n) return this.sv; let x = 0, z = 0, uL = 0, uR = 0; for (let i = -40; i <= 40; i += 5) { const p = road.at(n + i); x += p.x; z += p.z; uL += p.uL; uR += p.uR; } const a = road.at(n - 40), b = road.at(n + 40), h = Math.atan2(b.x - a.x, b.z - a.z); this.sn = n; return this.sv = { x: x / 17, z: z / 17, uL: uL / 17, uR: uR / 17, nx: -Math.cos(h), nz: Math.sin(h) }; }
  build(road, c) {
    this.c = c; this.land.material = road.flat ? this.world.sandMat : this.world.landMat; this.road.material = road.flat ? this.world.trackMat : this.world.roadMat; const n0 = c * CH, b0 = road.at(n0), bx = this.bx = b0.x, bz = this.bz = b0.z, W = this.world, P = W.grid, v = {}; road.need(n0 + CH + 45); this.sn = -1;
    for (let i = -1; i <= ROWS; i++) for (let j = 0; j < SIDEC; j++) { this.vertex(road, n0 + i, j, v); const k = ((i + 1) * SIDEC + j) * 3; P[k] = v.x - bx; P[k + 1] = v.y; P[k + 2] = v.z - bz; }
    const at = this.land.geometry.attributes, pos = at.position.array, nor = at.normal.array, col = at.color.array, uv = at.uv.array, c1 = W.c1, c2 = W.c2;
    for (let i = 0; i < ROWS; i++) {
      const p = road.at(n0 + i);
      for (let j = 0; j < SIDEC; j++) {
        const o = i * SIDEC + j, k = ((i + 1) * SIDEC + j) * 3, l = j ? k - 3 : k, r = j < SIDEC - 1 ? k + 3 : k, f = k + SIDEC * 3, b = k - SIDEC * 3;
        const ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], cx = P[f] - P[b], cy = P[f + 1] - P[b + 1], cz = P[f + 2] - P[b + 2]; let nx = cy * az - cz * ay, ny = cz * ax - cx * az, nz = cx * ay - cy * ax; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; } const q = 1 / (Math.hypot(nx, ny, nz) || 1); nx *= q; ny *= q; nz *= q;
        const X = P[k], Y = P[k + 1], Z = P[k + 2]; pos[o * 3] = X; pos[o * 3 + 1] = Y; pos[o * 3 + 2] = Z; nor[o * 3] = nx; nor[o * 3 + 1] = ny; nor[o * 3 + 2] = nz;
        const ci = j < NC ? NC - 1 - j : j - NC, wx = X + bx, wz = Z + bz, e = noise(wx / 9, wz / 9 + Y / 9);
        if (ci < 2) c1.set("#bba672").lerp(c2.set("#93a653"), smooth(.35, .7, e) * (ci ? 1 : .5)); else c1.set("#a3957f").lerp(c2.set("#d6bd97"), noise(Y / 3.2 + e * 1.5, 3)).lerp(c2.set("#7d766a"), noise(wx / 22, wz / 22 + Y / 14) * .55).lerp(c2.set("#7a9c48"), clamp(smooth(.38, .7, ny) + smooth(.58, .78, e) * .55, 0, 1));
        const look = LOOKS[road.level.map]; if (look) { c1.set(look.land[0]).lerp(c2.set(look.land[1]), noise(wx / 26, wz / 26)).lerp(c2.set(look.land[2]), smooth(.45, .8, e) * .7); if (road.level.map === "beach" && j < NC) c1.lerp(c2.set("#ffffff"), smooth(.35, 0, Math.abs(Y - 94.35))).lerp(c2.set("#b99f6e"), Y < 94.35 ? .7 : 0); }
        c1.toArray(col, o * 3); uv[o * 2] = i * DS / 10; uv[o * 2 + 1] = (Y + (j < NC ? -1 : 1) * COL[ci] * 1.3 + (ci ? 0 : (j < NC ? 4 : -4))) / 10;
      }
      const ra = this.road.geometry.attributes, deck = p.br && road.at(n0 + i - 1).br; for (let j = 0; j < 3; j++) { const o = (i * 3 + j) * 3, d = (j - 1) * (deck ? .3 : p.w); ra.position.array[o] = p.x - Math.cos(p.h) * d - bx; ra.position.array[o + 1] = p.y + d * p.b - (deck ? .3 : 0); ra.position.array[o + 2] = p.z + Math.sin(p.h) * d - bz; c2.set(look && p.sur ? SURF[p.sur].color : look ? look.track : "#ffffff").toArray(ra.color.array, o); ra.normal.array[o] = Math.cos(p.h) * p.b; ra.normal.array[o + 1] = 1; ra.normal.array[o + 2] = -Math.sin(p.h) * p.b; }
    }
    for (const m of [this.land, this.road]) { for (const k in m.geometry.attributes) m.geometry.attributes[k].needsUpdate = true; m.geometry.computeBoundingSphere(); }
    this.props(road, n0, P); this.features(road, n0); this.group.visible = true; this.shift();
  }
  add(k, x, y, z, ry, sx, sy = sx, sz = sx) { const m = this.inst[k]; if (m.count >= m.max) return; m.setMatrixAt(m.count++, _m.compose(_ax.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _v2.set(sx, sy, sz))); }
  props(road, n0, P) {
    for (const k in this.inst) this.inst[k].count = 0; const r = rng(n0 * 7 + road.level.seed), { bx, bz } = this, s0 = sOf(n0), low = this.world.low;
    if (road.flat) return this.openLand(road, n0, r);
    const spot = (lo, hi) => { const i = r() * CH, a = Math.floor(i) + 1, ci = lo + r() * (hi - lo), f = Math.floor(ci), side = r() < .5, j = side ? NC + f : NC - 1 - f, j2 = side ? j + 1 : j - 1, k = (a * SIDEC + j) * 3, l = (a * SIDEC + j2) * 3, m = ci - f, p = road.at(n0 + a - 1); return { x: lerp(P[k], P[l], m), y: lerp(P[k + 1], P[l + 1], m), z: lerp(P[k + 2], P[l + 2], m), st: Math.abs(P[l + 1] - P[k + 1]) / Math.hypot(P[l] - P[k], P[l + 2] - P[k + 2]), p, wide: (side ? p.fR : p.fL) > 5 }; };
    for (let i = 0; i < (low ? 22 : 42); i++) { const q = spot(3, 8.9); if (q.y < 8 || q.p.br || q.wide && q.st < .5) continue; this.add("pine", q.x, q.y - .5, q.z, r() * 6, .75 + r() * .9); }
    for (let i = 0; i < (low ? 24 : 60); i++) { const q = spot(1, 6); if (q.y < 20 || q.p.br || q.st > 1.7 || q.wide && r() < .7) continue; this.add("bush", q.x, q.y - .25, q.z, r() * 6, .4 + r() * .8); }
    for (let i = 0; i < 6; i++) { const z = road.at(n0 + Math.floor(r() * CH)), rad = 20 + r() * r() * 42, side = i & 1 ? 1 : -1, off = side * (95 + rad * 2.7 + r() * 330); this.add(r() < .5 ? "karst0" : "karst1", z.x + off - bx, -25, z.z - bz, r() * 6, rad, 95 + r() * r() * 190 + rad, rad * (.8 + r() * .4)); }
    for (let i = 0; i < CH; i++) {
      const p = road.at(n0 + i), x = p.x - bx, z = p.z - bz, sn = Math.sin(p.h), cs = Math.cos(p.h);
      if (p.br) { this.add("bridge", x + sn * DS / 2, p.y + .02, z + cs * DS / 2, p.h, p.w * 2 + .9, 1, 1.02); if (i % 4 === 0) this.add("trestle", x, p.y, z, p.h, p.w * 2 + .9, 1, 1); continue; }
      if (i % 4 === 0) for (const e of [-1, 1]) if ((e < 0 ? p.uL : p.uR) < -.4 && (e < 0 ? p.fL : p.fR) < 2) { const d = e * (p.w + .95); this.add("post", x - cs * d, p.y + d * p.b, z + sn * d, p.h, 1); }
    }
    this.palms = r;
  }
  openLand(road, n0, r) {  // what grows and stands beside an open road
    const map = road.level.map, { bx, bz } = this, low = this.world.low, spot = (lo, hi, only) => { const p = road.at(n0 + Math.floor(r() * CH)), d = (only || (r() < .5 ? -1 : 1)) * (lo + r() * (hi - lo)), x = p.x - Math.cos(p.h) * d, z = p.z + Math.sin(p.h) * d; return { x: x - bx, y: p.y + rise(map, x, z, d, Math.abs(d) - p.w - 1.2, p.s), z: z - bz, s: p.s }; };
    const many = (kind, n, lo, hi, small, more, only, down = .1) => { for (let i = 0; i < (low ? n >> 1 : n); i++) { const q = spot(lo, hi, only); if (q.s > 0) this.add(kind, q.x, q.y - down, q.z, r() * 6, small + r() * more); } };
    const ring = (kind, y, small, more, tall) => { for (let i = 0; i < 4; i++) { const q = spot(150, 520, map === "beach" ? 1 : 0), rad = small + r() * r() * more; this.add(kind, q.x, y, q.z, r() * 6, rad, rad * tall * (.6 + r() * .8), rad * (.7 + r() * .6)); } };
    if (map === "forest") { many("leafy", 40, 6.8, 16, .75, .6); many("leafy", 56, 14, 60, .9, .9); many("pine", 26, 9, 70, .9, .8, 0, .5); many("fern", 60, 5.8, 24, .7, .9); many("bush", 40, 6.5, 40, .7, .9); ring("hill", 90, 40, 80, .7); }
    else if (map === "beach") { many("palm", 7, 9, 30, .7, .5, 1); many("tuft", 30, 7, 40, .5, .9, 1); many("umbrella", 7, 7.5, 13, .8, .3, -1); many("bush", 16, 12, 60, .6, .8, 1); ring("hill", 92, 30, 60, .6); }
    else if (map === "snow") { many("fir", 36, 9, 75, .7, 1); many("drift", 26, 6.8, 45, .6, 1.3); ring("peak", 92, 60, 90, 1.2); }
    else if (map === "rice") { many("paddy", 120, 7.5, 34, .8, .6); many("thnot", 14, 10, 90, .7, .6); many("stilt", 3, 16, 40, .9, .3); many("stack", 6, 9, 30, .6, .5); many("bush", 14, 30, 90, .8, 1); ring("hill", 90, 30, 50, .5); }
    else if (map === "city") {  // shophouses in a row on both sides, lamps, palms, towers behind
      for (let i = 1; i < CH; i += 4) for (const e of [-1, 1]) { const p = road.at(n0 + i), d = e * 17.5; if (p.s > 0) this.add("house" + Math.floor(r() * 3), p.x - Math.cos(p.h) * d - bx, p.y - .1, p.z + Math.sin(p.h) * d - bz, p.h + (e < 0 ? Math.PI : 0), 1, .85 + r() * .4, 1.6); }
      for (let i = 2; i < CH; i += 9) { const p = road.at(n0 + i), e = i % 2 ? 1 : -1, d = e * (p.w + 2.2); if (p.s > 0) this.add("lamp", p.x - Math.cos(p.h) * d - bx, p.y - .1, p.z + Math.sin(p.h) * d - bz, p.h + (e < 0 ? Math.PI : 0), 1); }
      many("palm", 6, 9.5, 12, .5, .25); for (let i = 0; i < 5; i++) { const q = spot(40, 160); this.add("tall", q.x, q.y, q.z, r() * 6, 1.6 + r() * 2, 1.5 + r() * 3.5); } }
    else {
    for (let i = 0; i < (low ? 8 : 16); i++) { const q = spot(9, 75); if (q.s > 0) this.add("cactus", q.x, q.y - .2, q.z, r() * 6, .6 + r() * .8); }
    for (let i = 0; i < (low ? 18 : 40); i++) { const q = spot(7, 50); if (q.s > 0) this.add("tuft", q.x, q.y - .05, q.z, r() * 6, .6 + r()); }
    for (let i = 0; i < 4; i++) { const q = spot(130, 520), rad = 14 + r() * r() * 44; this.add("mesa", q.x, 93, q.z, r() * 6, rad, 14 + r() * 40, rad * (.7 + r() * .6)); } }
    this.palms = r;
  }
  features(road, n0) {
    this.extra.clear(); this.posts.length = 0; const W = this.world, X = this.extra, r = this.palms, { bx, bz } = this;
    const put = (geo, mat, n, d, dy = 0, ry = 0) => { const p = road.at(n), m = new T.Mesh(geo, mat); m.position.set(p.x - Math.cos(p.h) * d - bx, p.y + clamp(d, -5, 5) * p.b + dy, p.z + Math.sin(p.h) * d - bz); m.rotation.y = p.h + ry; m.castShadow = m.receiveShadow = true; X.add(m); return m; };
    const sign = (n, d, text, style, w, h, y) => { put(W.shape.signpost, PAINT, n, d); const b = put(BOX, W.dark, n, d, y); b.scale.set(w + .12, h + .12, .08); const m = put(PLANE, signMat(text, style), n, d, y, Math.PI); m.scale.set(w, h, 1); m.position.x -= Math.sin(road.at(n).h) * .06; m.position.z -= Math.cos(road.at(n).h) * .06; };
    for (const f of road.feats) {
      if (f.n < n0 || f.n >= n0 + CH) continue; const p = road.at(f.n), out = p.w + .72;
      if (f.type === "gate") { const m = put(W.shape.gate, PAINT, f.n, 0, -.1); for (const e of [-1, 1]) this.posts.push({ x: p.x - Math.cos(p.h) * 5.9 * e, y: p.y + 1, z: p.z + Math.sin(p.h) * 5.9 * e, r: .95 }); m.castShadow = true; }
      if (f.type === "temple") { const e = f.side ? 1 : -1; put(W.shape.temple, PAINT, f.n, e * 23, 0, e > 0 ? Math.PI : 0); for (let i = 0; i < 5; i++) { const q = road.at(f.n - 9 + i * 4), d = e * (i % 2 ? 9.5 : 10.5); this.add("palm", q.x - Math.cos(q.h) * d - bx, q.y - .2, q.z + Math.sin(q.h) * d - bz, r() * 6, .7 + r() * .4); } }
      if (f.type === "goal") { const h = put(W.shape.pavilion, PAINT, f.n, -13); W.receiver(h, road, f.n, X, bx, bz); }
      if (p.br) continue;
      if (f.type === "surf") sign(f.n, -(p.w + 1.7), f.text, "wood", 2.8, 1.4, 2.2);
      if (f.type === "bend") sign(f.n, (f.left ? 1 : -1) * out, f.left ? "left" : "right", "warn", .95, .95, 1.9);
      if (f.type === "rocksign") sign(f.n, f.side * out, "rock", "warn", 1, 1, 1.9);
      const free = e => (e < 0 ? p.uL : p.uR) < .2, e = free(f.side) ? f.side : free(-f.side) ? -f.side : 0; if (f.type === "troll" && e) sign(f.n, e * (p.w + 1.5), pick(ROAD_SIGNS, f.pick), "wood", 2.5, 1.25, 2.1);
    }
    for (const k in this.inst) { const m = this.inst[k]; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m.count) m.computeBoundingSphere(); }
  }
  shift() { this.group.position.set(this.bx - O.x, 0, this.bz - O.z); }
}
const _v2 = new V3();

const NOISE = "float h(vec2 p){p=mod(p,256.);return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}";
class World {
  constructor(scene, low) {
    this.scene = scene; this.low = low; this.ahead = low ? 6 : 9; this.c1 = new T.Color(); this.c2 = new T.Color(); this.grid = new Float32Array((ROWS + 2) * SIDEC * 3); this.built = 0; this.fog = 0; this.rain = 0; this.time = 0;
    this.landMat = new T.MeshLambertMaterial({ vertexColors: true, map: rockTex(), side: T.DoubleSide }); this.roadMat = new T.MeshLambertMaterial({ map: roadTex() }); this.dark = new T.MeshLambertMaterial({ color: "#4b3322" });
    this.sandMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); this.trackMat = new T.MeshLambertMaterial({ map: sandTex(), vertexColors: true });
    this.shape = { cactus: cactusShape(), tuft: tuftShape(), mesa: mesaShape(), leafy: leafyShape(), fern: fernShape(), fir: firShape(), drift: driftShape(), peak: peakShape(), hill: hillShape(), umbrella: umbrellaShape(), thnot: thnotShape(), stilt: stiltShape(), stack: stackShape(), paddy: paddyShape(), house0: houseShape("#e8c98a", 3, "#c8372d"), house1: houseShape("#9fc4c0", 2, "#e8a33a"), house2: houseShape("#e9b2a0", 4, "#2f7fb5"), tall: houseShape("#cfd6de", 7, "#8c8d92"), lamp: lampShape(), pine: pineShape(), bush: bushShape(), palm: palmShape(), karst0: karstShape(3), karst1: karstShape(11), bridge: bridgeShape(), trestle: trestleShape(), post: postShape(), gate: gateShape(), temple: templeShape(), pavilion: pavilionShape(), signpost: new Build(.05).box("#5b3f28", 0, 1, 0, .13, 2.7, .1).geo() };
    this.sky = { top: { value: new T.Color("#3f86c4") }, low: { value: new T.Color("#dfe6e2") }, sun: { value: new V3(.52, .6, -.6).normalize() }, uTime: { value: 0 }, off: { value: new T.Vector2() }, grey: { value: 0 }, mist: { value: 0 } };
    this.dome = new T.Mesh(new T.SphereGeometry(1500, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: this.sky, vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 d;uniform vec3 top,low,sun;uniform float uTime,grey,mist;${NOISE} void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(low,mix(top,low*.8,grey),pow(y,.6));float s=max(dot(v,sun),0.);c+=vec3(1.,.82,.5)*(pow(s,8.)*.25+pow(s,500.)*1.4)*(1.-grey);vec2 p=v.xz/(y+.15)*1.5+uTime*.004+20.;float k=ns(p)*.5+ns(p*2.+7.)*.3+ns(p*5.)*.2;c=mix(c,vec3(1.)*(1.-grey*.25),smoothstep(.5,.8,k)*smoothstep(.02,.3,y)*.7);c=mix(c,low,mist);gl_FragColor=vec4(c,1.);}` })); this.dome.frustumCulled = false; this.dome.renderOrder = -2; scene.add(this.dome);
    this.sea = new T.Mesh(new T.CircleGeometry(1480, 40).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { ...this.sky, far: { value: 850 } }, vertexShader: "varying vec3 w;varying float dep;void main(){w=position;vec4 m=modelViewMatrix*vec4(position,1.);dep=-m.z;gl_Position=projectionMatrix*m;}",
      fragmentShader: `varying vec3 w;varying float dep;uniform vec3 low;uniform vec2 off;uniform float uTime,far;${NOISE} void main(){vec2 p=w.xz/64.+off;float t=uTime*.02;float k=ns(p+t)*.5+ns(p*2.-t)*.3+ns(p*4.+t)*.2;float e=ns((p+vec2(.12,.2))*1.+t)*.5+ns((p+vec2(.12,.2))*2.-t)*.3+ns((p+vec2(.12,.2))*4.+t)*.2;vec3 c=mix(low,vec3(1.),.35)*(.84+k*.2)+(k-e)*vec3(.55,.5,.42);c=mix(c,low,smoothstep(min(150.,far*.25),far,dep));gl_FragColor=vec4(c,1.);}` })); this.sea.position.y = 14; this.sea.frustumCulled = false; scene.add(this.sea);
    const n = low ? 500 : 1100, rp = new Float32Array(n * 6), rs = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); rp.set([x, y, z, x, y, z], i * 6); rs[i * 2 + 1] = 1; } const rg = new T.BufferGeometry(); rg.setAttribute("position", new T.BufferAttribute(rp, 3)); rg.setAttribute("e", new T.BufferAttribute(rs, 1));
    this.rainU = { snow: { value: 0 }, uTime: this.sky.uTime, amt: { value: 0 }, cam: { value: new V3() }, vel: { value: new V3() } }; this.drops = new T.LineSegments(rg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.rainU, vertexShader: "attribute float e;uniform float uTime,snow;uniform vec3 cam,vel;varying float a;void main(){vec3 b=vec3(36.,22.,36.);vec3 p=mod(position*b-vec3(sin(uTime*.7+position.y*40.)*snow,uTime*mix(24.,2.6,snow),0.)-cam,b)-b*.5;p+=(vec3(0.,mix(24.,4.,snow),0.)+vel*(1.-snow))*e*.028;a=e;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(p,1.);}", fragmentShader: "uniform float amt;varying float a;void main(){gl_FragColor=vec4(.85,.9,.95,amt*(.5-.35*a));}" })); this.drops.frustumCulled = false; this.drops.visible = false; scene.add(this.drops);
    this.hemi = new T.HemisphereLight("#e4f0f8", "#a89d80", 2.1); this.light = new T.DirectionalLight("#fff0d2", 2.3); scene.add(this.hemi, this.light, this.light.target); const sh = this.light.shadow; this.light.castShadow = !low; sh.mapSize.set(1024, 1024); Object.assign(sh.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 220 }); sh.bias = -.0012; sh.normalBias = .12;
    scene.fog = new T.Fog("#dfe6e2", 200, 850); this.chunks = []; for (let i = 0; i < this.ahead + 3; i++) this.chunks.push(new Chunk(this));
    this.can = new Build(.03).box("#d5352b", 0, 0, 0, .7, .95, .36).box("#b3281f", 0, .1, 0, .5, .5, .4).box("#f1e6d0", 0, -.12, 0, .56, .16, .42).add(new T.TorusGeometry(.17, .05, 6, 12), "#b3281f", -.05, .52, 0).add(cyl(.07, .07, .24, 8), GOLD, .25, .55, 0, 0, 0, -.5).geo();
    this.ringMat = new T.MeshBasicMaterial({ color: "#ffd257", transparent: true, opacity: .75, depthWrite: false }); this.ring = new T.TorusGeometry(1.05, .06, 6, 28); this.cans = []; this.stones = []; const stone = karstRock();
    for (let i = 0; i < 6; i++) { const g = new T.Group(), a = new T.Mesh(this.can, PAINT), b = new T.Mesh(this.ring, this.ringMat); a.castShadow = true; g.add(a, b); g.visible = false; scene.add(g); this.cans.push(g); }
    for (let i = 0; i < 12; i++) { const m = new T.Mesh(stone, PAINT); m.castShadow = true; m.visible = false; scene.add(m); this.stones.push(m); }
    this.floor = new T.Mesh(new T.CircleGeometry(1480, 40).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: "#dcb175" })); this.floor.position.y = 94.3; this.floor.visible = false; this.floor.frustumCulled = false; scene.add(this.floor);
    this.things = {}; for (const [k, geo] of [["tyre", tyreShape()], ["stone", stone], ["barrel", barrelShape()], ["log", logShape()], ["snowman", snowmanShape()], ["car", cabShape("#d9d9de")], ["remork", remorkShape()], ["buffalo", buffaloShape()], ["hay", hayShape()]]) this.things[k] = Array.from({ length: 14 }, () => { const m = new T.Mesh(geo, PAINT); m.castShadow = true; m.visible = false; scene.add(m); return m; });
    this.dust = []; const dg = new T.IcosahedronGeometry(1, 1); for (let i = 0; i < 26; i++) { const m = new T.Mesh(dg, new T.MeshBasicMaterial({ color: "#cbbd9f", transparent: true, depthWrite: false })); m.visible = false; m.life = 0; m.at = new V3(); m.vel = new V3(); scene.add(m); this.dust.push(m); }
  }
  receiver(h, road, n, X, bx, bz) { if (!this.auntie) { this.auntie = human({ cloth: "#7a3f8f", trim: GOLD, top: "#e9d9b0", old: true, woman: true }); } const p = road.at(n - 2); this.auntie.position.set(p.x - Math.cos(p.h) * -7.5 - bx, p.y, p.z + Math.sin(p.h) * -7.5 - bz); this.auntie.rotation.y = p.h - Math.PI * .75; X.add(this.auntie); }
  setRoad(road) { this.road = road; const look = this.look = LOOKS[road.level.map]; this.floor.visible = !!look; this.sea.visible = !look; if (look) this.floor.material.color.set(look.floor); this.sky.top.value.set(look ? look.top : "#3f86c4"); this.rainU.snow.value = look && look.snow ? 1 : 0; for (const c of this.chunks) { c.c = -1; c.group.visible = false; } this.fog = this.rain = 0; }
  // keep land around point n; build at most `max` pieces per picture so it never stutters
  stream(n, max = 1) {
    const now = Math.floor(n / CH), lo = Math.max(1, now - 2), hi = now + this.ahead; this.road.need((hi + 1) * CH + 45); let made = 0;
    for (let c = Math.max(lo, 1); c <= hi && made < max; c++) { if (this.chunks.some(k => k.c === c)) continue; const free = this.chunks.find(k => k.c < lo || k.c > hi); if (!free) break; free.build(this.road, c); this.built++; made++; }
    this.road.drop(Math.max(0, (lo - 1) * CH)); return made;
  }
  has(n) { const c = Math.floor(n / CH); return this.chunks.some(k => k.c === c); }
  origin(x, z) { if (Math.abs(x - O.x) < 500 && Math.abs(z - O.z) < 500) return false; O.x = Math.round(x / 64) * 64; O.z = Math.round(z / 64) * 64; for (const c of this.chunks) c.shift(); return true; }
  puff(x, y, z, size = 1, color = "#cbbd9f") { const m = this.dust.find(d => d.life <= 0); if (!m) return; m.life = 1; m.size = size; m.at.set(x, y, z); m.vel.set((Math.random() - .5) * 2, 1 + Math.random(), (Math.random() - .5) * 2); m.material.color.set(color); }
  update(dt, cam, focus, vel, s) {
    this.time += dt; this.sky.uTime.value = this.time % 5000; const w = this.road.weather(s), k = 1 - Math.exp(-dt * .8), sky = this.sky; this.fog += (w.fog - this.fog) * k; this.rain += (w.rain - this.rain) * k; const grey = Math.max(this.fog * .8, this.rain);
    const f = this.scene.fog, far = this.ahead * 100 - 60; sky.grey.value = grey; sky.mist.value = smooth(0, .8, this.fog); sky.low.value.setRGB(...(this.look ? this.look.low : [.875, .902, .886]).map((v, i) => lerp(v, [.7, .73, .75][i], grey))); f.color.copy(sky.low.value).convertSRGBToLinear(); const haze = this.look ? this.look.far : 1; f.near = lerp(170 * (5 / 170) ** this.fog, 60, this.rain * (1 - this.fog)); f.far = lerp(far * (74 / far) ** Math.min(1, this.fog * 1.1), 420, this.rain * (1 - this.fog)); f.near *= haze; f.far *= haze; this.sea.material.uniforms.far.value = f.far;
    this.light.intensity = lerp(2.6, .7, grey); this.hemi.intensity = lerp(2.1, 2.3, grey); this.roadMat.color.setScalar(lerp(1, .58, this.rain));
    this.floor.position.x = cam.x; this.floor.position.z = cam.z; this.dome.position.copy(cam); this.sea.position.x = cam.x; this.sea.position.z = cam.z; sky.off.value.set(((cam.x + O.x) / 64) % 256, ((cam.z + O.z) / 64) % 256); this.light.position.copy(focus).addScaledVector(sky.sun.value, 110); this.light.target.position.copy(focus);
    const flakes = this.rainU.snow.value; this.drops.visible = this.rain > .03 || flakes > 0; if (this.drops.visible) { this.rainU.amt.value = flakes ? 1.3 : this.rain; this.rainU.cam.value.set((cam.x + O.x) % 36, cam.y, (cam.z + O.z) % 36); this.rainU.vel.value.copy(vel).multiplyScalar(-.5); }
    let i = 0; for (const u of this.road.fuels) { if (u.took || i >= this.cans.length || !this.has(u.n)) continue; const g = this.cans[i++], p = this.road.place(sOf(u.n), u.d); g.visible = true; g.position.set(p.x - O.x, p.y + 1.05 + Math.sin(this.time * 2.5) * .12, p.z - O.z); g.children[0].rotation.y = this.time * 1.8; g.children[1].rotation.y = p.h; } for (; i < this.cans.length; i++) this.cans[i].visible = false;
    const used = {}; for (const k in this.things) used[k] = 0; for (const o of this.road.obs) { const list = this.things[o.type]; if (used[o.type] >= list.length || !this.has(o.n)) continue; const m = list[used[o.type]++]; m.visible = true; m.position.set(o.x - O.x, o.y, o.z - O.z); m.rotation.y = o.go ? o.h : o.type === "log" || o.type === "hay" ? o.h : o.type === "buffalo" ? o.h + 1.3 : o.type === "snowman" ? o.h + Math.PI : o.ry; if (o.type === "stone") m.scale.setScalar(o.r); }
    for (const k in used) for (let j = used[k]; j < this.things[k].length; j++) this.things[k][j].visible = false;
    for (const m of this.dust) if (m.life > 0) { m.life -= dt * .9; m.visible = m.life > 0; m.at.addScaledVector(m.vel, dt); m.position.set(m.at.x - O.x, m.at.y, m.at.z - O.z); m.scale.setScalar(m.size * (1.5 - m.life)); m.material.opacity = m.life * .4 * smooth(2.5, 5, m.position.distanceTo(cam)); }
    if (this.auntie) pose(this.auntie, { ...idle(this.time), aRx: -2.6, aRz: -.4 + Math.sin(this.time * 7) * .3, fR: -.3 }, .2);
  }
}
function karstRock() { const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .78 + noise(x * 1.6 + 5, y * 1.6 + z * 1.3 + 5) * .42; p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return new Build(.1).add(g, "#8b7f6c").geo(); }
