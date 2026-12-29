"use strict";
// The rules: walking, getting in, driving, fuel, rocks, wind, crashes, winning, and everything on the screen.
const Q = new URLSearchParams(location.search), TEST = Q.has("selftest"), TOUCH = matchMedia("(pointer:coarse)").matches || Q.has("touch"), KEY = TEST ? "phlov-phnom-test" : "phlov-phnom-1", H = 1 / 120;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const fresh = () => ({ money: 0, own: {}, driver: 0, best: LEVELS.map(() => 0), done: LEVELS.map(() => false), map: "mountain", crashes: 0, sound: true, quality: "auto", conts: {}, look: Object.fromEntries(IDS.map(i => [i, { paint: SPECS[i].colors, rim: RIMS[0], flag: i === "truck", stripe: i === "sport" }])) });
let firstTime = true; try { const d = JSON.parse(localStorage.getItem(KEY)); firstTime = !d || d.driver === undefined; } catch (e) { }
let D = fresh(); try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.best) && d.look && d.look.truck) { D = { ...D, ...d, look: { ...D.look, ...d.look } }; if (d.money === undefined && d.cont && PRICE[d.cont.car]) D.own[d.cont.car] = true; } } catch (e) { }  // a journey saved before the market keeps its vehicle
for (const k of ["best", "done"]) D[k] = LEVELS.map((l, i) => D[k][i] || fresh()[k][i]);  // a save from before the newer maps
const nextLevel = lv => LEVELS[lv + 1] && LEVELS[lv + 1].map === LEVELS[lv].map ? lv + 1 : 0, mapOf = l => l.map || "mountain", homeLevel = () => Math.max(0, LEVELS.findIndex(l => mapOf(l) === D.map));
// each road keeps its own saved place (D.conts, by map); a save from when there was only one goes under its own road
const mapAt = lv => mapOf(LEVELS[lv]); if (D.cont && LEVELS[D.cont.level]) D.conts[mapAt(D.cont.level)] = D.cont; delete D.cont;
const LEADS = { mountain: "ដឹកកញ្ចប់អាថ៌កំបាំងទៅកំពូលភ្នំ។ ធ្លាក់ ឬក្រឡាប់ម្តង ត្រឡប់មក 0 គ.ម. វិញ!", desert: "ដឹកកញ្ចប់ឆ្លងវាលខ្សាច់។ ផ្លូវខ្សាច់ ផ្លូវសើម ផ្លូវដី និងកង់កៅស៊ូ បើកខុសគ្នាទាំងអស់!", forest: "ព្រៃក្រាស់! ប្រយ័ត្នភក់ និងដើមឈើដួលលើផ្លូវ។", beach: "បើកតាមមាត់សមុទ្រ៖ ខ្សាច់ ស្ពានឈើ និងទឹករលកសាចឡើង។", snow: "ព្រិលធ្លាក់! ផ្លូវទឹកកករអិលខ្លាំង ហ្វ្រាំងឱ្យមុន។", rice: "ផ្លូវភូមិកាត់វាលស្រែ។ ប្រយ័ត្នក្របី គំនរចំបើង ភក់ និងស្ពានឈើ!", city: "ចរាចរណ៍ទីក្រុង! គេចឡាន និងរ៉ឺម៉ក ហើយកុំភ្លេចចាក់សាំង។" };
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } };
const G = { state: "menu", paused: false, level: 0, road: null, id: null, car: null, fuel: 100, time: 0, rocks: [], env: { grip: 1, wind: 0, engine: true, hold: false }, warn: null, last: null, reason: "" };
const keys = {}, stick = { x: 0, y: 0, id: null }, pads = {}, look = { yaw: 0, pitch: .22, free: 0 }, input = { gas: 0, brake: 0, steer: 0, hand: false };
const P = { x: 0, z: 0, y: 95, ry: 0, ph: 0, sp: 0 };
if (TOUCH) document.body.classList.add("touch");
const LOW = D.quality === "low" || D.quality === "auto" && TOUCH;

const renderer = new T.WebGLRenderer({ canvas: $("view"), antialias: !LOW, powerPreference: "high-performance" }); renderer.shadowMap.enabled = !LOW; renderer.shadowMap.type = T.PCFSoftShadowMap;
shine(renderer, LOW);
const scene = new T.Scene(), camera = new T.PerspectiveCamera(60, 1, .2, 1700), world = new World(scene, LOW), perf = { ratio: 1, ms: 16, n: 0 };
function resize() { const w = innerWidth, h = innerHeight; camera.aspect = w / h; camera.fov = w < h ? 76 : 60; camera.updateProjectionMatrix(); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, D.quality === "high" ? 2 : LOW ? 1.25 : 1.5) * perf.ratio); renderer.setSize(w, h, false); }
addEventListener("resize", resize); resize();

// ---- the start place ----
const YARD = Object.fromEntries(IDS.map(i => [i, VIEW[i].yard]));
if (!DRIVERS[D.driver]) D.driver = 0;
let you = buildDriver(D.driver), mate = buildMate(D.driver);  // the driver, and whoever rides along
const chief = human({ cloth: "#8f2a22", trim: GOLD, top: "#f1e6d0", old: true }), yard = new T.Group(), parked = {}; scene.add(you, yard); if (mate) scene.add(mate);
const yardAt = (o, s, d, ry = 0, y = 95) => { o.position.set(-d, y, s - S0); o.rotation.y = ry; o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); yard.add(o); return o; };
yardAt(chief, -45, -4.2, Math.PI * .8); yardAt(new T.Mesh(world.shape.pavilion, PAINT), -52, -15); const shed = yardAt(new T.Mesh(pavilionShape(19, 7, 4.2), PAINT), -59, 13); yardAt(parcelShape(1.3).mesh(), -46.5, -5.6, .4); yardAt(new Build(.1).box("#7a5230", 0, .35, 0, 1.7, .7, 1).box("#8a5c34", 0, .74, 0, 1.9, .08, 1.2).mesh(), -49.5, -13);
for (const [s, d] of [[-76, -9], [-70, 22], [-24, -13], [-28, 22], [-80, 6]]) yardAt(new T.Mesh(world.shape.palm, PAINT), s, d, s);
const board = new T.Group(); board.add(new Build(.05).box("#5b3f28", -1.7, 1.4, 0, .16, 3, .16).box("#5b3f28", 1.7, 1.4, 0, .16, 3, .16).box("#4b3322", 0, 2.5, -.07, 4.1, 2.1, .08).box(ROOF, 0, 3.7, 0, 4.6, .12, .8).mesh()); const boardFace = new T.Mesh(PLANE, signMat(START_SIGNS[0], "wood")); boardFace.scale.set(3.9, 1.95, 1); boardFace.position.set(0, 2.5, -.13); boardFace.rotation.y = Math.PI; board.add(boardFace); yardAt(board, -30, -5.6, .12);
const placard = new T.Mesh(PLANE, signMat("យានដ្ឋាន\nជ្រើសរើសឡានរបស់អ្នក", "wood")); placard.scale.set(5, 2.1, 1); yardAt(placard, -54.4, 13, 0, 99);
const setBoard = () => { boardFace.material = signMat(START_SIGNS[D.crashes ? 1 + (D.crashes - 1) % (START_SIGNS.length - 1) : 0], "wood"); };
// ---- the person riding along (លោកយាយ): walks a few steps behind, sits beside the driver ----
const M = { x: 0, z: 0, ry: 0, ph: 0, trail: [] };
function standMate(x, z) { if (!mate) return; scene.add(mate); Object.assign(M, { x, z, ry: P.ry, trail: [] }); mate.scale.setScalar(mate.size); }
function follow(dt) {
  const tr = M.trail, end = tr[tr.length - 1]; if (!end || Math.hypot(P.x - end.x, P.z - end.z) > .15) tr.push({ x: P.x, z: P.z }); if (tr.length > 60) tr.shift();
  // the newest crumb that is at least a step behind the driver
  let i = tr.length - 1; while (i >= 0 && Math.hypot(P.x - tr[i].x, P.z - tr[i].z) < 1.1) i--;
  let sp = 0; if (i >= 0 && !G.board) { const dx = tr[i].x - M.x, dz = tr[i].z - M.z, d = Math.hypot(dx, dz), s = Math.min(d, dt * 6); if (d > .05) { M.x += dx / d * s; M.z += dz / d * s; M.ry = Math.atan2(dx, dz); sp = s / Math.max(dt, .001); M.ph += s * 2.3; } }
  if (G.board && M.way.length) { const to = M.way[0], dx = to.x - M.x, dz = to.z - M.z, d = Math.hypot(dx, dz), s = Math.min(d, dt * 5); if (d > s) M.ry = Math.atan2(dx, dz); else M.way.shift(); if (d) { M.x += dx / d * s; M.z += dz / d * s; sp = s / Math.max(dt, .001); M.ph += s * 2.3; } }
  mate.position.set(M.x - O.x, P.y, M.z - O.z); mate.rotation.y = M.ry; pose(mate, sp > .3 ? run(M.ph, Math.min(1, sp / 7)) : idle(world.time + 2), Math.min(1, dt * 14));
}
function chooseDriver(i) {
  if (!DRIVERS[i]) return; D.driver = i; store();
  for (const o of [you, mate]) if (o) { o.removeFromParent(); freeMesh(o); }
  you = buildDriver(i); mate = buildMate(i); scene.add(you); if (G.state === "menu" && stageAt.car) stagePeople(); else standMate(P.x - .8, P.z - .4);
}
function dress(id) { const o = parked[id] || (parked[id] = { id, car: new Car(id) }); if (o.mesh) { if (you.parent === o.mesh.body) scene.add(you); if (mate && mate.parent === o.mesh.body) scene.add(mate); scene.remove(o.mesh); freeMesh(o.mesh); } o.mesh = carMesh(id, D.look[id]); scene.add(o.mesh); if (G.id === id && G.state !== "walk") sitDown(); return o; }
IDS.forEach(dress);
function sitDown() { const m = parked[G.id].mesh; m.body.add(you); const [x, y, z] = m.seat; you.position.set(x, y, z); you.rotation.set(0, 0, 0); you.scale.setScalar(VIEW[G.id].sit); pose(you, m.pose, 1);
  if (mate) { m.body.add(mate); mate.position.set(...m.mateAt); mate.rotation.set(0, 0, 0); mate.scale.setScalar(mate.size * VIEW[G.id].mate); pose(mate, VIEW[G.id].astride ? { ...RIDE, ...ASTRIDE } : RIDE, 1); } }

// ---- starting and stopping ----
function newRun(level, s = null) {
  G.level = level; G.road = new Road(LEVELS[level]); G.rocks = []; G.fuel = 100; G.time = 0; G.warn = null; G.env.engine = true; G.over = 0; G.out = 0; G.lastKm = 0; G.paid = 0; G.earned = 0; G.cheated = false; G.online = false; store(); G.low = false; G.board = null; IDS.forEach(id => { parked[id].mesh.open = 0; }); G.id = null; G.car = null; O.x = 0; O.z = 192;
  world.setRoad(G.road); reflect(G.road.level.map || "mountain"); G.road.need(200); IDS.forEach((id, i) => { const p = parked[id]; p.car.put(G.road, -42, YARD[id]); p.car.wheels.forEach(w => { w.spin = 0; }); showCar(p.mesh, p.car); }); setBoard(); marketYard();
  if (s === null) while (world.stream(nOf(-40), 99)); P.x = 1; P.z = -64 - S0; P.ry = 0; P.sp = 0; look.yaw = 0; look.pitch = .2; look.free = 0; cam.ready = false;
}
function toWalk(level) { newRun(level); G.state = "walk"; scene.add(you); you.scale.setScalar(1); standMate(P.x - .8, P.z - .4); show(null); note(D.crashes ? "ដើរទៅរកឡាន ហើយសាកម្តងទៀត!" : "ដើរទៅរកឡានមួយ ហើយឡើងបើក"); }
function enter(id) { G.id = id; G.car = parked[id].car; G.state = "drive"; G.env.engine = true; G.env.hold = false; G.auto = null; G.count = 0; zeros = 0; typed = ""; taps = 0; sitDown(); $("shop").hidden = true; look.free = 0; Sound.start(); note(SPECS[id].name + "\n" + SPECS[id].tip); }
// ---- walking to the driver's door, opening it and sitting down (only looks: the rules start at enter) ----
const STEP = 3.1, OPEN = .4, IN = .45, SITDOWN = 1;
function getIn(id) {
  if (!owns(id)) return market();
  if (TEST && !G.animate) return enter(id);
  const c = parked[id].car, seat = parked[id].mesh.seat, end = c.c.box[3] + .8,
    // wait behind and outside the door's swing while it opens (hinge, door length)
    [hx, , hz] = HINGE[id], reach = DOOR[id] + .34, wz = Math.min(seat[2], hz - DOOR[id] * Math.cos(1.1) - .33), side = Math.max(c.c.tx + .66, hx + Math.sqrt(Math.max(0, reach * reach - (hz - wz) ** 2))), at = (x, z) => ({ x: c.p.x + c.X.x * x + c.Z.x * z, z: c.p.z + c.X.z * x + c.Z.z * z });
  const lx = (P.x - c.p.x) * c.X.x + (P.z - c.p.z) * c.X.z, lz = (P.x - c.p.x) * c.Z.x + (P.z - c.p.z) * c.Z.z, path = [{ x: P.x, z: P.z }];
  if (lx < c.c.tx) { const e = lz > 0 ? end : -end; path.push(at(Math.abs(lz) < end ? -side : lx, e), at(side, e)); }  // round the end of the vehicle
  path.push(at(side, wz)); const len = path.slice(1).map((p, i) => Math.hypot(p.x - path[i].x, p.z - path[i].z));
  G.board = { id, t: 0, path, len, far: len.reduce((a, v) => a + v, 0), step: at(c.c.tx + .66, wz), seat: at(seat[0], seat[2]), y: 95, ry: P.ry, k: 0 }; G.board.go = Math.max(.15, G.board.far / STEP); stop();
  if (mate) {  // she waits outside the door's swing and a little behind him, going round the end too if she is on the far side
    const mx = (M.x - c.p.x) * c.X.x + (M.z - c.p.z) * c.X.z, mz = (M.x - c.p.x) * c.Z.x + (M.z - c.p.z) * c.Z.z, out = side + .75, e = mz > 0 ? end : -end;
    M.way = mx < c.c.tx ? [at(Math.abs(mz) < end ? -side : mx, e), at(out, e)] : []; M.way.push(at(out, wz - .35));
  }
}
const angle = d => Math.atan2(Math.sin(d), Math.cos(d));
function boarding(dt) {
  const b = G.board, c = parked[b.id].car, m = parked[b.id].mesh, turn = (to, k) => { b.ry += angle(to - b.ry) * Math.min(1, k); };
  b.t += dt; const h = Math.atan2(c.Z.x, c.Z.z), inward = Math.atan2(-c.X.x, -c.X.z);
  if (b.t < b.go) {  // walk there
    let d = b.t / b.go * b.far, i = 0; while (i < b.len.length - 1 && d > b.len[i]) d -= b.len[i++];
    const from = b.path[i], to = b.path[i + 1], f = clamp(d / (b.len[i] || 1), 0, 1); P.x = lerp(from.x, to.x, f); P.z = lerp(from.z, to.z, f); P.sp = STEP; P.ph += STEP * dt * 2.1; if (b.len[i] > .1) turn(Math.atan2(to.x - from.x, to.z - from.z), dt * 14);
  } else {
    P.sp = 0; const a = b.t - b.go; m.open = smooth(0, OPEN, a);
    const door = b.path[b.path.length - 1];
    if (a < OPEN) turn(inward, dt * 12); else if (a < OPEN + IN) {  // the door is open: step up to it
      const f = smooth(OPEN, OPEN + IN, a); P.x = lerp(door.x, b.step.x, f); P.z = lerp(door.z, b.step.z, f); P.sp = STEP * .6; P.ph += STEP * dt * 1.6; turn(inward, dt * 12);
    } else {
      b.k = smooth(OPEN + IN, OPEN + IN + SITDOWN, a); P.x = lerp(b.step.x, b.seat.x, b.k); P.z = lerp(b.step.z, b.seat.z, b.k); turn(h, dt * (2 + b.k * 14));
      b.y = lerp(95, c.p.y - c.c.h + m.seat[1], b.k);
      if (a >= OPEN + IN + SITDOWN) { cam.yaw = look.yaw; look.yaw = 0; G.board = null; enter(b.id); return; }
    }
  }
  if (b.t > .2) { look.yaw += angle(inward + .7 - look.yaw) * Math.min(1, dt * 2); look.pitch += (.42 - look.pitch) * Math.min(1, dt * 2); }
}
// the body while getting in: the near leg goes in first, then the hips come down onto the seat
function boardPose(k, to) {
  const lift = Math.sin(Math.min(1, k * 1.5) * Math.PI), mix = (a, b) => lerp(a, b, smooth(.15, 1, k)), SIT = to;
  return { ...SIT, lLz: (SIT.lLz || 0) * k, lRz: (SIT.lRz || 0) * k, tx: mix(0, SIT.tx) + lift * .35, hx: -lift * .2, hipx: mix(0, SIT.hipx), aLx: mix(.04, SIT.aLx) - lift * .3, aRx: mix(.04, SIT.aRx), fL: mix(-.18, SIT.fL), fR: mix(-.24, SIT.fR), lRx: mix(0, SIT.lRx) - lift * .6, sR: mix(.03, SIT.sR) + lift * .5, lLx: mix(0, SIT.lLx), sL: mix(.03, SIT.sL) };
}
function leave() { if (G.online || G.state !== "drive" || G.car.at.s > -6 || G.car.v.length() > 1.5) return; const c = G.car; G.state = "walk"; scene.add(you); you.scale.setScalar(1); you.rotation.set(0, 0, 0); P.x = c.p.x + c.X.x * 2.2; P.z = c.p.z + c.X.z * 2.2; P.ry = look.yaw = c.at.h; standMate(P.x - c.Z.x, P.z - c.Z.z); G.car = null; G.id = null; G.env.engine = true; }
function again(level, id) { if (!owns(id)) return toWalk(level); newRun(level); G.id = id; const c = parked[id].car; c.put(G.road, -26, 0); enter(id); show(null); }
function goOn() { const k = D.conts[D.map]; if (!k) return; newRun(k.level, k.s); const n = nOf(k.s); while (G.road.end < n + 60) { G.road.grow(); if (G.road.pts.length > 1200) G.road.drop(G.road.end - 600); } G.road.drop(Math.max(0, n - 5 * CH)); if (!k.m) { G.road.fuels = G.road.fuels.filter(f => f.n > n); G.road.falls = G.road.falls.filter(f => f.n > n + 8); } G.id = k.car; parked[k.car].car.put(G.road, k.s, clamp(k.d, -2.4, 2.4)); const p = G.road.place(k.s, 0); world.origin(p.x, p.z); while (world.stream(n, 99)); G.fuel = k.fuel; G.time = k.time; G.paid = k.paid ?? k.s; G.cheated = !!k.cheated; G.lastKm = Math.floor(k.s / 1000); enter(k.car); $("note").classList.remove("on"); if (k.m) moving(k.m); show(null); G.count = 3; }
// everything that moves, so that coming back is exactly the moment you left: a car on its way over the edge still goes over the edge
function motion() { const c = G.car, l = v => v.toArray(); return { p: l(c.p), v: l(c.v), w: l(c.w), q: l(c.q), steer: c.steer, comp: c.wheels.map(w => w.comp), over: G.over, out: G.out, took: G.road.fuels.filter(f => f.took).map(f => f.n), falls: G.road.falls.filter(f => f.state).map(f => ({ n: f.n, state: f.state, t: f.t || 0, out: f.list.map(r => !!r.out) })), rocks: G.rocks }; }
function moving(m) {
  const c = G.car, road = G.road; c.p.fromArray(m.p); c.v.fromArray(m.v); c.w.fromArray(m.w); c.q.fromArray(m.q); c.steer = m.steer; c.wheels.forEach((w, i) => { w.comp = m.comp[i]; }); c.axes(); c.where(road); c.fwd = c.v.dot(c.Z); G.over = m.over; G.out = m.out; G.rocks = m.rocks.map(r => ({ ...r }));
  for (const f of road.fuels) if (m.took.includes(f.n)) f.took = true; for (const o of m.falls) { const f = road.falls.find(f => f.n === o.n); if (f) { f.state = o.state; f.t = o.t; f.list.forEach((r, i) => { r.out = o.out[i]; }); } }
}
function resume() { show(null); if (!G.online && G.state === "drive" && G.car.v.length() > 1) G.count = 3; }
function keep() {  // one saved place per road, only while safely on the road; falling never saves. An online race is never saved
  if (G.online || G.state !== "drive" || !G.car) return; const a = G.car.at; if (a.s < 5) return;
  D.conts[mapAt(G.level)] = a.over < 0 && G.car.Y.y > .5 ? { level: G.level, car: G.id, s: a.s, d: a.d, fuel: G.fuel, time: G.time, paid: G.paid, cheated: G.cheated, m: motion() } : null; best(); store();
}
function best() { const s = Math.min(G.car.at.s, G.road.len); if (s > D.best[G.level]) D.best[G.level] = s; }
function crash(why) { if (G.state !== "drive") return; if (G.online) { G.state = "crash"; G.reason = why; G.over = 0; G.warn = null; Sound.sad(); return note(WHY[why][0] + "\nត្រឡប់ទៅ 0 គ.ម. វិញ!"); }  // the saved journey and the records are left alone
  G.state = "crash"; G.reason = why; G.over = 0; G.reach = Math.max(0, G.car.at.s); G.old = D.best[G.level]; best(); D.crashes++; delete D.conts[mapAt(G.level)]; store(); Sound.sad(); G.warn = null; }
function win() { if (G.online) { G.state = "won"; G.over = 0; earn(G.cheated ? 0 : LEVELS[G.level].km * PER_WIN_KM); store(); Sound.win(); onlineFinish(); return note("ដល់ហើយ!"); }
  G.state = "won"; G.over = 0; best(); D.done[G.level] = true; delete D.conts[mapAt(G.level)]; const prize = G.cheated ? 0 : LEVELS[G.level].km * PER_WIN_KM; earn(prize); store(); Sound.win(); if (nextLevel(G.level)) note("ដឹកដល់ " + LEVELS[G.level].km + " គ.ម. ហើយ!" + (prize ? "\nបានរង្វាន់ " + riel(prize) : "")); }
// arriving goes straight on: the next road, the same driver and vehicle, a full tank, after 3, 2, 1. Only the last road ends on a screen.
function onward() { const lv = nextLevel(G.level); again(lv, G.id); G.count = 3; note("បន្តទៅ " + LEVELS[lv].km + " គ.ម.!"); }

// ---- cheat code: 0 seven times in the vehicle (on a phone: tap the speed seven times) = automatic driver ----
let zeros = 0, zeroAt = 0;
function zero() {
  if (G.state !== "drive" || G.paused || G.online) return; const t = performance.now(); zeros = t - zeroAt > 3000 ? 1 : zeros + 1; zeroAt = t; if (zeros < 7) return; zeros = 0;
  if (G.auto) return byHand(); G.cheated = true; G.auto = { d: clamp(G.car.at.d, -2.5, 2.5), tick: 0 }; note("ឡានបើកខ្លួនឯង!\nចុចបត់ ហ្គាស ឬហ្វ្រាំង ដើម្បីបើកវិញ"); Sound.fuel();
}
// ---- money code: 0000012345 typed in the vehicle (on a phone: tap the distance panel seven times) = 1,000,000 riel ----
let typed = "", typedAt = 0, taps = 0, tapAt = 0;
function gift() { D.money += 1000000; store(); note("បានលុយ " + riel(1000000) + "!"); Sound.fuel(); }
function digit(n) { if (G.state !== "drive" || G.paused || G.online) return; const t = performance.now(); typed = ((t - typedAt > 3000 ? "" : typed) + n).slice(-10); typedAt = t; if (typed === "0000012345") { typed = ""; gift(); } }
function tapMoney() { if (G.state !== "drive" || G.paused || G.online) return; const t = performance.now(); taps = t - tapAt > 3000 ? 1 : taps + 1; tapAt = t; if (taps === 7) { taps = 0; gift(); } }
function byHand() { if (!G.auto) return; G.auto = null; zeros = 0; note("អ្នកបើកវិញហើយ!"); }

// ---- one moment of the world ----
const WHY = { fall: ["ធ្លាក់ភ្នំហើយ!", ["ពពកទទួលអ្នកបានល្អ តែកញ្ចប់ធ្លាក់ចុះទៅជាមួយ។", "ផ្លូវបត់ តែអ្នកមិនបត់។ រឿងធម្មតាទេ!", "ទេសភាពខាងក្រោមក៏ស្អាតដែរ មែនទេ?"]], roll: ["ឡានក្រឡាប់ហើយ!", ["កង់គួរនៅខាងក្រោម។ យើងនឹងចាំប្រាប់ឡាន។", "ឡានចង់មើលមេឃបន្តិច។", "បត់យឺតជាងនេះ ហើយវានឹងស្រឡាញ់អ្នក។"]], fuel: ["អស់សាំងហើយ!", ["ឡានផឹកអស់ហើយ។ លើកក្រោយកុំភ្លេចប៉ោតសាំងក្រហម!", "រុញទៅមុខទៀតក៏បាន តែឆ្ងាយណាស់..."]] };
const CAN = 55, LITTLE = 30;  // what one can gives, and when the fuel bar turns red. A stretch between two cans uses about 30 to 40.
function drive(dt) {
  const c = G.car, road = G.road, env = G.env, ctl = G.state === "drive" ? input : { gas: 0, brake: G.state === "won" ? .6 : 0, steer: 0, hand: false }, n = Math.max(1, Math.ceil(dt / H - .001)), h = dt / n;
  const w = road.weather(c.at.s); env.grip = 1 - w.rain * .27; env.wind = 0; G.warn = null;
  for (const g of road.gusts) { const a = c.at.s - sOf(g.n); if (a > -130 && a < g.len) G.warn = { icon: g.dir > 0 ? "→" : "←", text: a < 0 ? "ខ្យល់ខ្លាំងនៅខាងមុខ!" : "ខ្យល់រុញ! កាន់ចង្កូតឱ្យជាប់" }; if (a > 0 && a < g.len) env.wind = g.dir * g.power * smooth(0, 25, a) * smooth(g.len, g.len - 25, a) * (.8 + .2 * Math.sin(G.time * 5)); if (a > -130 && !g.said) { g.said = 1; Sound.warn(); } }
  env.engine = G.state === "drive" && G.fuel > 0;
  for (let i = 0; i < n; i++) {
    if (G.auto && G.state === "drive") { G.auto.tick -= h; if (G.auto.tick < 1e-6) { G.auto.tick += 1 / 60; autopilot(c, road, G, G.auto); } const { gas, brake, steer, hand } = G.auto; Object.assign(input, { gas, brake, steer, hand }); }
    c.step(h, ctl, road, env); rockStep(h); thingStep(h);
    for (const k of world.chunks) if (k.posts.length) for (const p of k.posts) if (c.knock(p, 0) > 3) { c.bump = 1; }
    if (c.at.s < -12) for (const id of IDS) if (id !== G.id) { const o = parked[id].car; for (const z of [-1, 1]) c.knock({ x: o.p.x + o.Z.x * z * 1.2, y: o.p.y, z: o.p.z + o.Z.z * z * 1.2, r: 1.05 }, 0); }
    if (c.at.s < -84 && c.v.z < 0) c.v.z = 0;
  }
  if (road.flat && G.state === "drive" && (Math.abs(c.at.d) > 65 || road.level.map === "beach" && c.at.d < -25 || road.level.map === "city" && Math.abs(c.at.d) > 13.5)) { c.put(road, c.at.s, 0); note(road.flat.lost + "\nត្រឡប់មកផ្លូវវិញ"); }  // no cliffs out there, so these are the edges (sea, house fronts)
  const a = c.at, sp = c.v.length();
  if (G.state === "drive") {
    if (G.online) G.time = raceClock(); else if (a.s > 0) G.time += dt; if (a.s > -5) G.fuel = Math.max(0, G.fuel - dt * (.04 + Math.abs(c.fwd) / 1000 * c.c.burn * (.55 + .45 * input.gas) * (road.flat ? .74 : 1)));
    for (const f of road.fuels) if (!f.took) { const p = road.place(sOf(f.n), f.d); if (Math.hypot(p.x - c.p.x, p.z - c.p.z) < 2.7) { f.took = true; G.fuel = Math.min(100, G.fuel + CAN); if (!G.auto) earn(PER_CAN); note("សាំង +"); Sound.fuel(); } }
    if (a.s > G.paid) { if (!G.auto) earn(a.s - G.paid); G.paid = a.s; }  // only new road pays, and only when you drive it yourself
    if (G.fuel < LITTLE && !G.low) { G.low = true; note("សាំងជិតអស់ហើយ! រកប៉ោតក្រហម"); Sound.warn(); } if (G.fuel > LITTLE + 8) G.low = false;
    const km = Math.floor(a.s / 1000); if (km > G.lastKm) { G.lastKm = km; store(); if (a.s < road.len) note("គីឡូម៉ែត្រទី " + km); Sound.note(880, 0, .4, .12); }
    G.over = c.Y.y < .28 ? G.over + dt : 0; G.out = G.fuel <= 0 && sp < .6 ? G.out + dt : 0;
    if (a.over > .4 && !a.wall && c.p.y < a.mid - 4.5 || c.p.y < a.mid - 14) crash("fall"); else if (G.over > .9) crash("roll"); else if (G.out > 2.5) crash("fuel"); else if (a.s >= road.len) win();
  } else { G.over += dt; if (G.online) { if (G.state === "crash" && G.over > 2.4) race(0, 0); else if (G.state === "won" && G.over > 2 && !G.shown) { G.shown = true; results(); } } else if (G.state === "won" && nextLevel(G.level)) { if (G.over > 2.6) onward(); } else if (G.over > (G.reason === "fuel" ? .8 : 2.6) && !G.shown) { G.shown = true; ending(); } }
  if (G.state === "drive") G.shown = false;
}
// things lying or driving on the open roads: they are shoved away, and each takes its share of the speed
function thingStep(dt) {
  const c = G.car; for (const o of G.road.obs) {
    const away = sOf(o.n) - c.at.s; if (away < -60 || away > 250) continue;
    if (o.go && !o.done) { o.s += o.go * dt; const q = G.road.place(o.s, o.d); o.x = q.x; o.z = q.z; o.n = nOf(o.s); o.ry = q.h; }  // traffic drives on until it is hit
    if (Math.abs(away) > 60) continue; const k = Math.exp(-dt * 2); o.x += o.vx * dt; o.z += o.vz * dt; o.vx *= k; o.vy = 0; o.vz *= k;
    const hit = c.knock(o, o.m); if (hit > 2) { Sound.thud(clamp(hit / 12, .2, 1), 320); c.bump = 1; world.puff(o.x, o.y, o.z, .7);
      if (!o.done) { o.done = true; c.v.multiplyScalar(1 - THINGS[o.type].slow); } }  // the first blow takes real speed, from a bus too
  }
}
function rockStep(dt) {
  const road = G.road, c = G.car, v = Math.max(c.fwd, 0);
  for (const f of road.falls) {
    const ds = sOf(f.n) - c.at.s; if (ds < -40) continue; if (f.state === 0 && ds < v * 4 + 45) { f.state = 1; Sound.warn(); }
    if (f.state && ds + Math.max(...f.list.map(r => r.ds)) > -3) G.warn = { icon: "⚠", text: "ប្រយ័ត្ន! ថ្មធ្លាក់" };
    if (f.state === 1 && ds < v * 2.3 + 20) { f.state = 2; f.t = 0; }
    if (f.state === 2) { f.t += dt; let left = 0; for (const r of f.list) { if (r.out) continue; if (f.t < r.wait) { left++; continue; } r.out = true; const s = sOf(f.n) + r.ds, w = road.at(nOf(s)).w, a = road.place(s, f.side * (w + 2)), b = road.place(s, r.d), t = 1.6; G.rocks.push({ x: a.x, z: a.z, y: a.y + 12, vx: (b.x - a.x) / t, vz: (b.z - a.z) / t, vy: 0, r: r.r, m: 1700 * r.r ** 3, n: c.n, rx: 0, rz: 0, hits: 0 }); } if (!left && f.list.every(r => r.out)) f.state = 3; }
  }
  const g = rockStep.g || (rockStep.g = {});
  for (const o of G.rocks) {
    if (!o.still) { o.vy -= G9 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; road.ground(o.x, o.z, o.n, g); o.n = g.n; if (o.y < g.y + o.r * .85) { o.y = g.y + o.r * .85; if (o.vy < -4) { Sound.thud(.8, 200); for (let i = 0; i < 4; i++) world.puff(o.x, g.y + .3, o.z, .8 + Math.random()); o.vy *= -.18; o.vx *= .35; o.vz *= .35; } else { o.vy = Math.max(o.vy, 0); const k = Math.exp(-dt * 2.4); o.vx *= k; o.vz *= k; if (Math.hypot(o.vx, o.vz) < .12 && g.over < 0) { o.still = true; o.vx = o.vy = o.vz = 0; } } } const sp = Math.hypot(o.vx, o.vz) / o.r * dt; o.rx += sp; o.rz += sp * .6; }
    const hit = c.knock(o, o.m); if (hit > .3) { o.still = false; if (hit > 2) { Sound.thud(clamp(hit / 9, .2, 1), 500); c.bump = 1; world.puff(o.x, o.y, o.z, 1); } }
  }
  if (G.rocks.length) G.rocks = G.rocks.filter(o => o.y > 5 && Math.hypot(o.x - c.p.x, o.z - c.p.z) < 260).slice(-12);
}
const TALK = ["អូ! អ្នកមកហើយ។ កញ្ចប់នេះត្រូវដឹកទៅកំពូលភ្នំ។ កុំបើកមើល ហើយកុំសួរថាវាដើរបានឬអត់។", "ធ្លាក់ភ្នំម្តង ត្រូវចាប់ផ្តើមពីសូន្យវិញ។ គ្មានកន្លែងសម្រាកពាក់កណ្តាលផ្លូវទេ!", "ឡានដឹកទំនិញយោលច្រើន។ ជីបបើកងាយ។ ឡានប្រណាំងលឿន តែរអិល។", "យកប៉ោតសាំងក្រហមតាមផ្លូវ។ បើកកាត់វាទៅ មិនបាច់ឈប់ទេ។", "ឮសំឡេងគ្រហឹម គឺថ្មជិតធ្លាក់ហើយ។ បន្ថយល្បឿន ហើយរកផ្លូវទំនេរ!", "ជីតាខ្ញុំធ្លាប់បើកផ្លូវនេះដោយបិទភ្នែក។ ម្តងគត់។"];
let talkAt = 0, near = null;
function talk() { $("who").textContent = "តាប៉ាវ អ្នកចាំកញ្ចប់"; $("say").textContent = TALK[talkAt++ % TALK.length]; $("talk").hidden = false; stop(); $("talkok").focus(); }
function walk(dt) {
  if (G.board) return boarding(dt);
  const busy = !$("talk").hidden || !$("shop").hidden || !$("market").hidden; let x = 0, y = 0; if (!busy) { x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x; y = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - stick.y; }
  const l = Math.hypot(x, y), sp = Math.min(1, l) * (keys.ShiftLeft ? 7 : 4.6); P.sp += (sp - P.sp) * Math.min(1, dt * 9);
  if (l > .1) { const a = look.yaw + Math.atan2(-x, y); let d = (a - P.ry) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; P.ry += d * Math.min(1, dt * 11); P.x += Math.sin(a) * sp * dt; P.z += Math.cos(a) * sp * dt; }
  const out = (ox, oz, r) => { const dx = P.x - ox, dz = P.z - oz, d = Math.hypot(dx, dz); if (d < r) { P.x = ox + dx / (d || 1) * r; P.z = oz + dz / (d || 1) * r; } };
  near = null; let bd = 3.7; for (const id of IDS) { const c = parked[id].car, t = clamp((P.x - c.p.x) * c.Z.x + (P.z - c.p.z) * c.Z.z, -c.c.box[3] + .6, c.c.box[3] - .6), ox = c.p.x + c.Z.x * t, oz = c.p.z + c.Z.z * t; out(ox, oz, 1.45); const d = Math.hypot(P.x - ox, P.z - oz); if (d < Math.min(bd, 2.9)) { bd = d; near = id; } }
  out(4.2, -45 - S0, .8); out(5.6, -46.5 - S0, .9); out(5.6, -30 - S0, 1.9); if (Math.hypot(P.x - 4.2, P.z + 45 + S0) < Math.min(3, bd)) near = "chief";
  P.x = clamp(P.x, -27, 27); P.z = clamp(P.z, -84 - S0, -2 - S0); P.y = 95; P.ph += P.sp * dt * 2.1;
}
function update(dt) {
  if (G.state === "walk") { walk(dt); world.stream(nOf(-40)); } else if (G.car) {
    if (G.state === "drive" && G.count > 0) { if (Math.ceil(G.count) !== Math.ceil(G.count - dt) || G.count === 3) Sound.note(G.count - dt > 0 ? 660 : 990, 0, .2, .12); G.count -= dt; world.stream(G.car.at.n); return; }  // 3, 2, 1
    drive(dt); const a = G.car.at; world.origin(G.car.p.x, G.car.p.z); world.stream(a.n); }
}

// ---- drawing ----
const cam = { p: new V3(), t: new V3(), yaw: 0, ready: false, inside: false }, _a = new V3(), _b = new V3(), ZERO = new V3(), cg = {};
let shifted = false;
function shopView() {  // stand in front of the vehicle being painted, and keep it in the part of the screen the panel leaves free
  const c = parked[shopFor].car, w = innerWidth, h = innerHeight, r = $("shop").firstElementChild.getBoundingClientRect(), side = r.left > w * .3, free = side ? r.left / h : w / Math.max(80, r.top), R = VIEW[shopFor].shop * clamp((side ? 1.5 : 1.9) / free, .95, 1.5);
  camera.setViewOffset(w, h, side ? (w - r.left) / 2 : 0, side ? 0 : (h - r.top) / 2, w, h); shifted = true; cam.t.copy(c.p); cam.t.y += .35; cam.p.copy(c.p).addScaledVector(c.Z, R * .8).addScaledVector(c.X, R * .6); cam.p.y += R * .34;
}
function view(dt) {
  const shopping = G.state === "walk" && !$("shop").hidden && shopFor; if (!shopping && G.state !== "menu" && shifted) { camera.clearViewOffset(); shifted = false; cam.ready = false; }
  const k = r => cam.ready ? 1 - Math.exp(-dt * r) : 1;
  if (G.state !== "menu" && camera.fov === 36) resize();  // leaving the first screen: the game's own lens again
  if (G.state === "menu") menuView(dt); else if (G.state === "walk" || !G.car) {
    const d = G.board ? 4 : 5.2; _b.set(P.x, P.y + 1.55, P.z); _a.set(P.x - Math.sin(look.yaw) * Math.cos(look.pitch) * d, Math.max(95.4, P.y + 1.55 + Math.sin(look.pitch) * d), P.z - Math.cos(look.yaw) * Math.cos(look.pitch) * d);
    if (shopping) shopView(); else { cam.p.lerp(_a, k(9)); cam.t.lerp(_b, k(14)); cam.yaw = look.yaw; }
  } else {
    const c = G.car, v = c.v.length(), far = VIEW[G.id].far, up = VIEW[G.id].up; look.free = Math.max(0, look.free - dt); if (!look.free) { look.yaw *= Math.exp(-dt * 3); look.pitch += (.2 - look.pitch) * (1 - Math.exp(-dt * 3)); }
    if (G.state === "crash") { _b.copy(c.p); if (c.p.y > 40) cam.t.lerp(_b, k(6)); _a.copy(cam.p); }
    else {
      let head = Math.atan2(c.Z.x, c.Z.z); if (v > 5 && c.fwd > 0) head = Math.atan2(c.Z.x + c.v.x / v * .8, c.Z.z + c.v.z / v * .8); let d = (head - cam.yaw) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; cam.yaw += d * k(5.5);
      if (cam.inside) { const [x, y, z] = parked[G.id].mesh.seat; _a.copy(c.p).addScaledVector(c.X, x).addScaledVector(c.Y, y + 1.62 * VIEW[G.id].head - c.c.h + .06).addScaledVector(c.Z, z + VIEW[G.id].eye); cam.p.copy(_a); cam.t.copy(_a).addScaledVector(c.Z, 10).addScaledVector(c.Y, -1); }
      else {
        const y = cam.yaw + look.yaw, r = far + v * .035, e = look.pitch - .2; _a.set(c.p.x - Math.sin(y) * r * Math.cos(e), c.p.y + up + Math.sin(e) * r, c.p.z - Math.cos(y) * r * Math.cos(e)); G.road.ground(_a.x, _a.z, c.n, cg); if (cg.wall && cg.over > -.3) { const o = (cg.over + .3) * cg.side; _a.x += Math.cos(cg.h) * o; _a.z -= Math.sin(cg.h) * o; } if (cg.over < .5) _a.y = Math.max(_a.y, cg.y + .9);
        if (!cam.ready) cam.p.copy(_a); cam.p.x = _a.x; cam.p.z = _a.z; cam.p.y += (_a.y - cam.p.y) * k(7); _b.copy(c.p).addScaledVector(c.v, .12); _b.y = c.p.y + up * .42; cam.t.x = _b.x; cam.t.z = _b.z; cam.t.y += (_b.y - cam.t.y) * k(8);
      }
    }
  }
  cam.ready = true; camera.position.set(cam.p.x - O.x, cam.p.y, cam.p.z - O.z); camera.lookAt(cam.t.x - O.x, cam.t.y, cam.t.z - O.z);
}
let bubble = 0;
function draw(dt) {
  view(dt); const c = G.car, t = world.time; yard.position.set(-O.x, 0, -O.z); const home_ = G.state === "menu"; yard.visible = !home_ && (!c || c.at.s < 700);
  for (const id of IDS) { const p = parked[id]; p.mesh.visible = home_ ? id === menuCar() : id === G.id || yard.visible; if (p.mesh.visible) showCar(p.mesh, p.car, id === G.id ? p.car.w.dot(p.car.Z) : 0); }
  for (const id of IDS) { const m = parked[id].mesh; if (!G.board || G.board.id !== id) m.open = Math.max(0, m.open - dt * 2.5); }
  if (!c && G.board && G.board.t >= G.board.go + OPEN + IN) { const b = G.board; you.position.set(P.x - O.x, b.y, P.z - O.z); you.rotation.y = b.ry; you.scale.setScalar(lerp(1, VIEW[b.id].sit, b.k)); pose(you, boardPose(b.k, parked[b.id].mesh.pose), Math.min(1, dt * 16)); }
  else if (home_) menuPose(dt); else if (!c) { you.position.set(P.x - O.x, P.y, P.z - O.z); you.rotation.y = G.board ? G.board.ry : P.ry; pose(you, P.sp > .3 ? run(P.ph, Math.min(1, P.sp / 7)) : idle(t), Math.min(1, dt * 14)); } else { const s = c.steer * 1.1; const sit = parked[G.id].mesh.pose; pose(you, { ...sit, aLx: sit.aLx + s * .5, aRx: sit.aRx - s * .5, ty: s * .2 }, .3); you.visible = !cam.inside; } CAR.glass.opacity = c && cam.inside ? .1 : .45; for (const id of IDS) parked[id].mesh.top.visible = !(c && cam.inside && id === G.id); if (!c) you.visible = home_ || !shifted;
  if (mate && !home_) { if (!c) { follow(dt); mate.visible = you.visible; } else mate.visible = true; }
  pose(chief, near === "chief" ? { ...idle(t), aRx: -1.5, fR: -.9, aRz: -.3 + Math.sin(t * 6) * .1 } : idle(t), .15); _a.set(cam.p.x - O.x, cam.p.y, cam.p.z - O.z); if (c) _b.set(c.p.x - O.x, c.p.y, c.p.z - O.z).addScaledVector(c.Z, 9); else _b.set(P.x - O.x, P.y, P.z - O.z); if (home_) _b.set(stageAt.car.p.x - O.x, stageAt.ground, stageAt.car.p.z - O.z);
  onlineDraw(dt); world.update(dt, _a, _b, c ? c.v : ZERO, c ? c.at.s : home_ ? STAGE_S : -50); menuLight(home_);
  world.stones.forEach((m, i) => { const o = G.rocks[i]; m.visible = !!o; if (o) { m.position.set(o.x - O.x, o.y, o.z - O.z); m.scale.setScalar(o.r * 1.02); m.rotation.set(o.rx, i, o.rz); } });
  if (c) { let skid = 0; for (const w of c.wheels) if (w.on) skid = Math.max(skid, w.slip); const v = c.v.length(); if (skid > .5 && v > 5 && Math.random() < dt * 25) { const w = c.wheels[2 + (Math.random() * 2 | 0)]; world.puff(c.p.x + c.X.x * w.x + c.Z.x * w.z, c.p.y - c.c.h + .2, c.p.z + c.X.z * w.x + c.Z.z * w.z, .5, world.rain > .4 ? "#dfe8ec" : "#d8d2c4"); }
    if (G.road.flat && c.at.s > 0 && v > 6 && DUST[c.at.sur] && Math.random() < dt * 14) { const w = c.wheels[2 + (Math.random() * 2 | 0)]; world.puff(c.p.x + c.X.x * w.x + c.Z.x * w.z, c.p.y - c.c.h + .15, c.p.z + c.X.z * w.x + c.Z.z * w.z, .6, DUST[c.at.sur]); } const rum = G.road.falls.some(f => f.state && f.state < 3 && sOf(f.n) > c.at.s - 5) ? 1 : 0; Sound.drive(G.id, Math.abs(c.fwd), input.gas, c.c.top, G.env.engine && G.state === "drive", v > 4 ? skid : 0, Math.abs(G.env.wind) / 2, world.rain, rum); if (c.bump > .6 && t - bubble > .4) { bubble = t; Sound.thud(.5, 260); } } else { Sound.quiet(); Sound.music(dt); }
  hud(); renderer.render(scene, camera);
}
const DUST = { 1: "#e0c391", 2: "#b9cbdc", 3: "#b08660", 5: "#e0c391", 6: "#6b4a2c", 8: "#ffffff", 9: "#d6ecf6", 11: "#7a6b45", 12: "#ffffff" };
const text = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
let hintKey = "";
function hud() {
  const c = G.car, s = c ? clamp(c.at.s, 0, G.road.len) : 0; if (G.state === "menu") return; text("km", (s / 1000).toFixed(2)); text("kmof", "/ " + LEVELS[G.level].km + " គ.ម."); $("prog").style.transform = `scaleX(${s / G.road.len})`; text("best", "ឆ្ងាយបំផុត " + (Math.max(D.best[G.level], s) / 1000).toFixed(2) + " គ.ម."); text("money", "លុយ " + riel(D.money));
  $("dash").hidden = !c; if (c) { text("kmh", String(Math.round(Math.abs(c.fwd) * 3.6))); $("fuelbar").style.transform = `scaleX(${G.fuel / 100})`; $("fuel").classList.toggle("low", G.fuel < LITTLE); }
  $("auto").hidden = !G.auto || G.state !== "drive"; const on = G.state === "drive"; $("menu").hidden = !on && G.state !== "walk"; $("cam").hidden = !on; $("count").hidden = !on || !(G.count > 0); if (G.count > 0) text("count", String(Math.ceil(G.count))); $("warn").hidden = !on || !G.warn; if (on && G.warn) { text("warnicon", G.warn.icon); text("warntext", G.warn.text); } document.body.classList.toggle("walk", G.state !== "drive");
  const list = []; if (G.state === "walk" && !G.board && $("talk").hidden && $("shop").hidden && $("market").hidden) { if (near === "chief") list.push(["E", "និយាយជាមួយតាប៉ាវ", talk]); else if (near && !owns(near)) list.push(["E", "ទិញ" + SPECS[near].name + " · " + riel(PRICE[near]), market]); else if (near) { const id = near; list.push(["E", "ឡើង" + SPECS[id].name, () => getIn(id)], ["G", "តុបតែងឡាន", () => shop(id)]); } } else if (G.state === "drive" && !G.online && c.at.s < -6 && c.v.length() < 1.5) list.push(["E", "ចុះពីឡាន", leave]);
  const k = list.map(l => l[1]).join(); if (k !== hintKey) { hintKey = k; $("hints").replaceChildren(...list.map(l => { const b = el("button", "hint", (TOUCH ? "" : l[0] + " · ") + l[1]); b.onclick = l[2]; b.dataset.key = l[0]; return b; })); }
}
let noteOff = 0; function note(t) { const n = $("note"); n.textContent = t; n.style.whiteSpace = "pre-line"; n.classList.add("on"); clearTimeout(noteOff); noteOff = setTimeout(() => n.classList.remove("on"), 2600); }

// ---- panels ----
function show(kind, level) {
  const open = kind !== null; $("panel").hidden = !open; $("hud").hidden = open; $("pads").hidden = !TOUCH || open; if (!open) { G.paused = false; return; } stop();
  const go = $("go"); go.replaceChildren(); $("stats").textContent = ""; $("panel").classList.toggle("home", kind === "menu"); $("panel").classList.remove("setting"); const add = (t, f, main, small) => { const b = el("button", "btn" + (main ? " main" : ""), t); if (small) b.append(el("small", "", small)); if (f) b.onclick = () => { Sound.start(); f(); }; else b.disabled = true; go.append(b); return b; };
  for (const i of ["driverrow", "maprow", "faces", "vehrow", "kmrow", "stage", "mapcap", "setbtn", "orn"]) $(i).hidden = kind !== "menu"; $("keys").hidden = kind !== "menu" && kind !== "pause"; $("opts").hidden = $("keys").hidden;
  if (kind === "menu") menuPanel(add);
  if (kind === "ask") {  // never throw a saved place away without asking
    const k = D.conts[D.map]; $("title").textContent = "ចាប់ផ្តើមថ្មីមែនទេ?"; $("lead").textContent = `អ្នកមានដំណើររក្សាទុកនៅ ${(k.s / 1000).toFixed(2)} / ${LEVELS[k.level].km} គ.ម.។ បើចាប់ផ្តើមថ្មី ហើយបើកចេញ កន្លែងនោះនឹងបាត់។`;
    add("បន្តដំណើរចាស់", goOn, true); add(`ចាប់ផ្តើម ${LEVELS[level].km} គ.ម. ថ្មី`, () => again(level, menuCar())); add("ត្រឡប់", () => show("menu"));
  }
  if (kind === "pause" && G.online) { $("title").textContent = "ការប្រណាំងនៅបន្ត"; $("lead").textContent = "អ្នកផ្សេងមិនឈប់រង់ចាំទេ។"; add("បន្តលេង", resume, true); add("ចាប់ផ្តើមពី 0 គ.ម.", () => race(0, 0)); add("ចេញពីបន្ទប់", () => home()); }
  else if (kind === "pause") { $("title").textContent = "សម្រាកសិន"; $("lead").textContent = G.state === "drive" && G.car.at.s > 5 ? "បើចាកចេញ អ្នកអាចបន្តពីកន្លែងនេះបាន រហូតដល់ធ្លាក់ម្តង។" : "កញ្ចប់រង់ចាំអ្នក។"; add("បន្តលេង", resume, true); if (G.car) add("ចាប់ផ្តើមពី 0 គ.ម.", () => { delete D.conts[mapAt(G.level)]; store(); again(G.level, G.id); }); add("ទៅទំព័រដើម", () => { keep(); home(); }); }
}
function ending() {
  const id = G.id, lv = G.level, won = G.state === "won"; show(won ? "won" : "crash"); const go = $("go"), add = (t, f, main) => { const b = el("button", "btn" + (main ? " main" : ""), t); b.onclick = f; go.append(b); return b; }, m = Math.floor(G.time / 60), clock = `${m}:${String(Math.floor(G.time % 60)).padStart(2, "0")}`;
  if (won) { $("title").textContent = "ដឹកដល់ហើយ!"; $("lead").textContent = "មីងបើកកញ្ចប់... ខាងក្នុងមានកញ្ចប់តូចមួយទៀត។ «ត្រូវយកទៅឆ្ងាយជាងនេះ!»"; $("stats").textContent = `${LEVELS[lv].km} គ.ម. · ${clock} · បានលុយ ${riel(G.earned)}`; }
  else { const [t, l] = WHY[G.reason]; $("title").textContent = t; $("lead").textContent = pick(l, Math.random()); $("stats").textContent = `បានទៅ ${(G.reach / 1000).toFixed(2)} គ.ម. · ${clock}` + (G.reach > G.old + 1 && G.old > 0 ? " · កំណត់ត្រាថ្មី!" : "") + ` · បានលុយ ${riel(G.earned)}`; add("ម្តងទៀតពី 0 គ.ម.", () => again(lv, id), true).focus(); }
  add("ទៅយានដ្ឋាន", () => toWalk(lv)); add("ទំព័រដើម", home);
}
function home(stay) { if (stay !== true) onlineLeave(); G.state = "menu"; newRun(homeLevel()); G.state = "menu"; $("shop").hidden = $("talk").hidden = $("market").hidden = true; staging(); show("menu"); G.paused = false; }
function pause() { if (!$("market").hidden) return marketClose(); if (G.state !== "walk" && G.state !== "drive" || G.paused) return; if (!$("shop").hidden || !$("talk").hidden) { $("shop").hidden = $("talk").hidden = true; return; } G.paused = true; keep(); show("pause"); Sound.quiet(); }
let shopFor = null;
function shop(id) {
  shopFor = id; const k = D.look[id], draw = () => { dress(id); store(); fill(); }, dot = (c, on, f) => { const b = el("button", "dot" + (on ? " on" : "")); b.style.background = c; b.setAttribute("aria-label", "ពណ៌ " + c); b.onclick = f; return b; };
  const fill = () => { $("paints").replaceChildren(...PAINTS.map(c => dot(c, c === k.paint, () => { k.paint = c; draw(); }))); $("rims").replaceChildren(...RIMS.map(c => dot(c, c === k.rim, () => { k.rim = c; draw(); }))); $("parts").replaceChildren(...Object.entries(PARTS).map(([p, t]) => { const b = el("button", "btn" + (k[p] ? " on" : ""), t); b.onclick = () => { k[p] = !k[p]; draw(); }; return b; })); };
  $("shopname").textContent = SPECS[id].name; $("shoptip").textContent = SPECS[id].tip; fill(); $("shop").hidden = false; stop();
}

// ---- keyboard, mouse and touch ----
const stop = () => { for (const k in keys) keys[k] = false; for (const k in pads) pads[k] = false; stick.x = stick.y = 0; stick.id = null; $("stick").firstElementChild.style.transform = ""; document.querySelectorAll(".pad.on").forEach(b => b.classList.remove("on")); };
function read() {
  const x = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0); input.steer = clamp(x - Math.sign(stick.x) * Math.pow(Math.abs(stick.x), 1.4), -1, 1); input.gas = keys.KeyW || keys.ArrowUp || pads.gas ? 1 : 0; input.brake = keys.KeyS || keys.ArrowDown || pads.brake ? 1 : 0; input.hand = !!(keys.Space || pads.hand);
}
addEventListener("keydown", e => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code) && $("panel").hidden && $("talk").hidden && $("shop").hidden) e.preventDefault(); if (e.repeat) return;
  if (!$("install").hidden) { if (e.code === "Escape") $("install").hidden = true; return; }
  if (!$("online").hidden) { if (e.code === "Escape") onlineClose(); return; }  // typing a name or a room number
  if (!$("pick").hidden && (e.code === "Escape" || e.code === "Enter" && e.target === document.body)) { $("pick").hidden = true; return; }
  if (!$("market").hidden && (e.code === "Escape" || e.code === "KeyP")) return marketClose(); if (e.code === "Escape" || e.code === "KeyP") { if (G.paused) resume(); else pause(); return; } if (!$("market").hidden) { if (e.code === "KeyE") marketClose(); return; } if (!$("pick").hidden) return; if (!$("panel").hidden) return; if (!$("talk").hidden) { if (e.code === "KeyE") { $("talk").hidden = true; } return; } if (!$("shop").hidden) { if (e.code === "KeyG" || e.code === "KeyE") $("shop").hidden = true; return; }
  if (/^(Digit|Numpad)\d$/.test(e.code)) digit(e.code.slice(-1)); if (e.code === "Digit0" || e.code === "Numpad0") return zero(); if (/^(Digit|Numpad)\d/.test(e.code)) zeros = 0; if (/^(Key[WASD]|Arrow.*|Space)$/.test(e.code)) byHand();
  keys[e.code] = true; if (e.code === "KeyE" || e.code === "KeyG") { const b = [...document.querySelectorAll(".hint")].find(b => b.dataset.key === e.code[3]); if (b) b.click(); } if (e.code === "KeyC") cam.inside = !cam.inside; if (e.code === "KeyH" && G.car) Sound.horn(G.id);
});
addEventListener("keyup", e => { keys[e.code] = false; }); addEventListener("blur", stop); addEventListener("contextmenu", e => e.preventDefault());
const V = $("view"); let drag = null; V.onpointerdown = e => { if (drag) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { V.setPointerCapture(e.pointerId); } catch (_) { } }; V.onpointermove = e => { if (!drag || drag.id !== e.pointerId) return; look.yaw -= (e.clientX - drag.x) * .005; look.pitch = clamp(look.pitch + (e.clientY - drag.y) * .004, -.1, 1.1); look.free = 1.5; drag.x = e.clientX; drag.y = e.clientY; }; V.onpointerup = V.onpointercancel = e => { if (drag && drag.id === e.pointerId) drag = null; };
const S = $("stick"), move = e => { if (stick.id !== e.pointerId) return; const r = S.getBoundingClientRect(), m = r.width * .38; let x = (e.clientX - r.left - r.width / 2) / m, y = (e.clientY - r.top - r.height / 2) / m; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; S.firstElementChild.style.transform = `translate(${x * m}px,${y * m}px)`; }, off = e => { if (stick.id !== e.pointerId) return; stick.id = null; stick.x = stick.y = 0; S.firstElementChild.style.transform = ""; };
S.onpointerdown = e => { if (stick.id !== null) return; stick.id = e.pointerId; byHand(); try { S.setPointerCapture(e.pointerId); } catch (_) { } move(e); }; S.onpointermove = move; S.onpointerup = S.onpointercancel = S.onlostpointercapture = off;
for (const id of ["gas", "brake", "hand", "horn"]) { const b = $(id); b.onpointerdown = e => { e.preventDefault(); pads[id] = true; if (id !== "horn") byHand(); b.classList.add("on"); try { b.setPointerCapture(e.pointerId); } catch (_) { } if (id === "horn" && G.car) Sound.horn(G.id); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { pads[id] = false; b.classList.remove("on"); }; }
for (const b of $("maprow").children) b.onclick = () => { tick(587); pickedKm = null; D.map = b.dataset.map; store(); home(); };
$("driverbtn").onclick = () => { Sound.start(); choose(); }; $("marketbtn").onclick = () => { Sound.start(); market(); }; $("marketok").onclick = marketClose; $("pickok").onclick = () => { tick(); $("pick").hidden = true; store(); }; $("menu").onclick = pause; $("cam").onclick = () => { cam.inside = !cam.inside; }; $("speed").onpointerdown = e => { e.preventDefault(); zero(); }; $("dist").onpointerdown = e => { e.preventDefault(); tapMoney(); }; $("talkok").onclick = () => { $("talk").hidden = true; }; $("shopok").onclick = () => { $("shop").hidden = true; }; $("sound").checked = Sound.on = D.sound; $("sound").onchange = e => { D.sound = e.target.checked; store(); Sound.set(D.sound); }; $("quality").value = D.quality; $("quality").onchange = e => { D.quality = e.target.value; keep(); store(); location.reload(); };
$("keys").replaceChildren(...(TOUCH ? [["រង្វង់ឆ្វេង", "ដើរ និងបត់ចង្កូត"], ["ហ្គាស / ហ្វ្រាំង", "ទៅមុខ / ឈប់ និងថយក្រោយ"], ["អូសអេក្រង់", "មើលជុំវិញ"]] : [["W A S D ឬព្រួញ", "ដើរ និងបើកឡាន"], ["Space", "ហ្វ្រាំងដៃ"], ["E / G", "ឡើងឡាន / តុបតែង"], ["C / H", "ប្តូរកាមេរ៉ា / ស៊ីផ្លេ"], ["P", "ផ្អាក"]]).flatMap(([a, b]) => [el("b", "", a), el("span", "", b)]));
document.addEventListener("visibilitychange", () => { if (document.hidden && !TEST) { pause(); keep(); if (Sound.ctx) Sound.ctx.suspend(); } else if (Sound.ctx) Sound.ctx.resume(); }); addEventListener("pagehide", () => { if (!TEST) keep(); });

let last = 0;
function frame(now) {
  requestAnimationFrame(frame); if (LOW && G.state === "menu" && now - last < 30) return; const raw = now - last, dt = clamp(raw / 1000, .001, .07); last = now; const frozen = G.paused && !G.online; if (frozen) { if (G.still) return; G.still = true; } else G.still = false; read(); if (!frozen) update(dt); draw(frozen ? .001 : dt);
  if (D.quality !== "high" && raw < 200 && !G.paused && !(LOW && G.state === "menu")) { perf.ms += (raw - perf.ms) * .04; if (++perf.n > 90) { const r = clamp(perf.ms > 23 ? perf.ratio - .12 : perf.ms < 17.5 ? perf.ratio + .06 : perf.ratio, .5, 1); if (r !== perf.ratio) { perf.ratio = r; resize(); } perf.n = 0; } }
}
addEventListener("load", () => document.fonts.load('700 40px Kantumruy', "ក").catch(() => { }).finally(() => { for (const m of signMats.values()) m.dispose(); signMats.clear(); signCache.clear(); placard.material = signMat("យានដ្ឋាន\nជ្រើសរើសឡានរបស់អ្នក", "wood"); home(); if (TEST) selftest(); else { if (firstTime) choose(); requestAnimationFrame(frame); } }));
