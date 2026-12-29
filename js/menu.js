"use strict";
// The first screen: the chosen vehicle and driver on the chosen road at sunset, with a card for every map,
// every driver and every vehicle. Only looks and choosing: the rules of driving are not here.
const MAPINFO = {
  mountain: ["ភ្នំ", "ផ្លូវលើពពក ជ្រោះជ្រៅ", "ថ្នល់ · ស្ពាន · ថ្មធ្លាក់"], desert: ["វាលខ្សាច់", "ខ្សាច់គ្មានទីបញ្ចប់", "ខ្សាច់ · សើម · ដី · កង់"],
  forest: ["ព្រៃ", "ព្រៃក្រាស់ ភក់ជ្រៅ", "ដី · ភក់ · សើម"], beach: ["ឆ្នេរ", "ខ្យល់សមុទ្រ រលកសាច", "ខ្សាច់ · ស្ពានឈើ · ដី"],
  snow: ["ព្រិល", "ទឹកកករអិលខ្លាំង", "ព្រិល · ទឹកកក · ដី"], city: ["ភ្នំពេញ", "ចរាចរណ៍មមាញឹក", "កៅស៊ូ · ដី · សើម"], rice: ["ស្រែ", "ផ្លូវភូមិ ក្របី ចំបើង", "ដី · ភក់ · ស្ពានឈើ"]
};
const SHORT = { truck: "ឡានដឹក", jeep: "ជីប", sport: "ស្ព័រត៍", tuktuk: "កង់បី", bus: "ក្រុង", moto: "ម៉ូតូ" };
// what each driver does when chosen (the same order as DRIVERS)
const CHEER = [{ aRx: -2.7, aRz: -.25, fR: -.5, hx: -.08 }, { aLz: .75, fL: -1.5, aRz: -.75, fR: -1.5, ty: .18 }, { aRx: -2.55, aRz: -.45, fR: -.35, wave: 1 }, { aLz: .7, fL: -1.55, ty: -.22, tz: .05, hx: -.1 }, { aRx: -1.35, aRz: -.55, fR: -2.2 }];
const menuCar = () => IDS.includes(D.car) && owns(D.car) ? D.car : "truck";
const tick = (f = 660) => { Sound.start(); Sound.note(f, 0, .16, .08, "triangle"); };
let pickedKm = null, heads = null, carShots = null, shotLooks = "", cheerUntil = 0, pickAt = 0;
const freeLevel = i => i % 3 === 0 || D.done[i - 1] || D.done[i] || Q.has("unlock");
const levelsOf = map => LEVELS.map((l, i) => i).filter(i => mapOf(LEVELS[i]) === map);
function menuLevel() {  // the chosen distance of the chosen map; else the furthest one that is open and not yet done
  const list = levelsOf(MAPINFO[D.map] ? D.map : "mountain"); if (list.includes(pickedKm) && freeLevel(pickedKm)) return pickedKm;
  return list.filter(i => freeLevel(i) && !D.done[i])[0] ?? list[0];
}

// one small picture of every vehicle, painted the way the player painted it
function vehicleShots() {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1.5, .1, 80), sun = new T.DirectionalLight("#ffd9a0", 2.6); sun.position.set(2, 4, 3); scene.background = new T.Color("#1d2b30"); scene.add(new T.HemisphereLight("#eef6ff", "#6a5a44", 1.8), sun);
  renderer.setPixelRatio(1); renderer.setSize(180, 120, false); const out = {};
  for (const id of IDS) { const mesh = carMesh(id, D.look[id]), [far, y] = VIEW[id].market; showCar(mesh, new Car(id)); mesh.glow.visible = false; mesh.position.set(0, 0, 0); scene.add(mesh); cam.position.set(far * .62, y + far * .24, far * .62); cam.lookAt(0, y, 0); renderer.render(scene, cam); out[id] = renderer.domElement.toDataURL("image/jpeg", .85); scene.remove(mesh); freeMesh(mesh); }
  resize(); return out;
}

function menuPanel(add) {
  heads = heads || portraits(renderer, resize); const looks = JSON.stringify(D.look); if (looks !== shotLooks) { carShots = vehicleShots(); shotLooks = looks; }
  const map = MAPINFO[D.map] ? D.map : "mountain", lv = menuLevel(), again_ = () => show("menu");
  $("title").textContent = "ផ្លូវកំពូលភ្នំ"; $("lead").textContent = LEADS[map];
  $("faces").replaceChildren(...DRIVERS.map((d, i) => { const b = el("button", "face" + (i === D.driver ? " on" : "")), img = el("img"); img.src = heads[i]; img.alt = ""; b.setAttribute("aria-pressed", i === D.driver); b.append(img, el("span", "", d.mate ? "តា និង យាយ" : d.name)); b.title = d.name; b.onclick = () => { tick(784); chooseDriver(i); again_(); cheer(); }; return b; }));
  $("vehrow").replaceChildren(...IDS.map(id => { const b = el("button", "veh" + (id === menuCar() ? " on" : "") + (owns(id) ? "" : " locked")), img = el("img"); img.src = carShots[id]; img.alt = ""; b.dataset.id = id; b.title = SPECS[id].name; b.setAttribute("aria-pressed", id === menuCar()); b.append(img, el("span", "", (owns(id) ? "" : "🔒 ") + SHORT[id])); b.onclick = () => { tick(523); if (!owns(id)) return market(); D.car = id; store(); stagePeople(); again_(); }; return b; }));
  $("kmrow").replaceChildren(...levelsOf(map).map(i => { const free = freeLevel(i), b = el("button", "km" + (i === lv ? " on" : ""), `${LEVELS[i].km} គ.ម.`); b.disabled = !free; b.setAttribute("aria-pressed", i === lv); b.append(el("small", "", D.done[i] ? "ដឹកដល់ ✓" : free ? LEVELS[i].name : `🔒 ឈ្នះ ${LEVELS[i - 1].km} សិន`)); b.onclick = () => { tick(880); pickedKm = i; again_(); }; return b; }));
  for (const b of $("maprow").children) {
    const m = b.dataset.map, best = Math.max(0, ...levelsOf(m).map(i => D.best[i])), [name, line, roads] = MAPINFO[m], img = el("img"); img.src = `thumbs/${m}.jpg`; img.alt = "";
    b.replaceChildren(img, el("b", "", name), el("span", "", line), el("small", "", roads), el("em", "", best ? "ឆ្ងាយបំផុត " + (best / 1000).toFixed(2) + " គ.ម." : ""));
    b.classList.toggle("on", m === map); b.setAttribute("aria-pressed", m === map);
  }
  const on = $("maprow").querySelector(".on"), row = $("maprow"); row.scrollLeft = on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
  $("driverbtn").textContent = "មើលតួអង្គ"; $("marketbtn").textContent = "ផ្សារយាន · " + riel(D.money); $("onlinebtn").textContent = "Online";
  if (D.cont) add("បន្តដំណើរ", goOn, true, `${SPECS[D.cont.car].name} · ${(D.cont.s / 1000).toFixed(2)} / ${LEVELS[D.cont.level].km} គ.ម.`).dataset.act = "cont";
  add(D.cont ? "ចេញដំណើរថ្មី" : "ចេញដំណើរ", () => D.cont ? show("ask", lv) : again(lv, menuCar()), !D.cont, `${MAPINFO[map][0]} · ${LEVELS[lv].km} គ.ម. · ${SHORT[menuCar()]} · ${DRIVERS[D.driver].name}`).dataset.act = "drive";
  add("យានដ្ឋាន", () => toWalk(lv), false, "ដើរ · តុបតែងឡាន").dataset.act = "garage";
}

// ---- the person choosing a driver: the driver stands full size and turns, the list is beside ----
function choose() {
  heads = heads || portraits(renderer, resize);
  const fill = () => $("drivers").replaceChildren(...DRIVERS.map((d, i) => { const b = el("button", "driver" + (i === D.driver ? " on" : "")), img = el("img"), t = el("span"); img.src = heads[i]; img.alt = ""; t.append(el("b", "", d.name), el("small", "", d.about)); b.setAttribute("aria-pressed", i === D.driver); b.append(img, t); b.onclick = () => { tick(784); chooseDriver(i); fill(); show("menu"); cheer(); }; return b; }));
  fill(); pickAt = world.time; $("pick").hidden = false;
}
const cheer = () => { cheerUntil = world.time + 2.2; };

// ---- the scene behind the menu ----
const STAGE_S = 330, stageAt = { car: null, side: 1, ground: 95 };
function staging() {
  G.road.need(900); const p = G.road.place(STAGE_S, 0); world.origin(p.x, p.z); while (world.stream(nOf(STAGE_S), 99));
  for (const id of IDS) parked[id].car.put(G.road, STAGE_S, 0);
  const c = parked[menuCar()].car, g = {}; const wall = side => { const x = c.p.x + c.X.x * side * 6 + c.Z.x * 7, z = c.p.z + c.X.z * side * 6 + c.Z.z * 7; G.road.ground(x, z, c.n, g); return g.wall && g.over > -.3 ? 1 : 0; };
  stageAt.side = wall(1) > wall(-1) ? -1 : 1; cam.ready = false; stagePeople();
}
function stagePeople() {  // the driver (and grandma) beside the chosen vehicle
  const c = parked[menuCar()].car, x = stageAt.side * (c.c.tx + .8), at = (x, z) => ({ x: c.p.x + c.X.x * x + c.Z.x * z, z: c.p.z + c.X.z * x + c.Z.z * z }), a = at(x, .7), b = at(x + stageAt.side * .15, -.2);
  stageAt.car = c; stageAt.ground = c.p.y - c.c.h; P.x = a.x; P.z = a.z; P.y = stageAt.ground; P.sp = 0; P.ry = Math.atan2(c.Z.x, c.Z.z) + stageAt.side * .5;
  scene.add(you); you.scale.setScalar(you.size || 1); you.rotation.set(0, 0, 0); standMate(b.x, b.z); M.ry = P.ry;
}
// the camera: the car (or the driver) is kept inside the free part of the screen, whatever its shape
function menuView(dt) {
  const picking = !$("pick").hidden, c = stageAt.car, W = innerWidth, H = innerHeight, r = $(picking ? "pickstage" : "stage").getBoundingClientRect(), box = r.width > 40 && r.height > 40 ? r : { left: 0, top: 0, width: W, height: H };
  const fov = 36, per = H / (2 * Math.tan(fov * Math.PI / 360)); if (camera.fov !== fov) { camera.fov = fov; cam.ready = false; }
  camera.setViewOffset(W, H, W / 2 - (box.left + box.width / 2), H / 2 - (box.top + box.height / 2), W, H); shifted = true;
  const wide = picking ? (mate ? 2.1 : 1.4) : Math.max(5.6, c.c.box[3] * 1.5 + 2), tall = picking ? 2.15 : Math.max(2.5, c.c.box[3] * .75), d = clamp(Math.max(wide * per / box.width, tall * per / box.height), 4, 34);
  if (picking) { const a = P.ry; _b.set(P.x + (mate ? (M.x - P.x) / 2 : 0), stageAt.ground + .95, P.z + (mate ? (M.z - P.z) / 2 : 0)); _a.set(_b.x + Math.sin(a) * d, _b.y + d * .08, _b.z + Math.cos(a) * d); }
  else {
    const a = Math.atan2(c.Z.x, c.Z.z) + stageAt.side * ((W < H ? .42 : .62) + Math.sin(world.time * .11) * .24);
    _b.set(c.p.x + c.X.x * stageAt.side * .55, stageAt.ground + .9, c.p.z + c.X.z * stageAt.side * .55); _a.set(_b.x + Math.sin(a) * d, _b.y + d * .12, _b.z + Math.cos(a) * d);
    G.road.ground(_a.x, _a.z, c.n, cg); if (cg.wall && cg.over > -.3) { const o = (cg.over + .3) * cg.side; _a.x += Math.cos(cg.h) * o; _a.z -= Math.sin(cg.h) * o; }
  }
  const k = cam.ready ? 1 - Math.exp(-dt * 4) : 1; cam.p.lerp(_a, k); cam.t.lerp(_b, k);
}
function menuPose(dt) {
  const t = world.time, cheering = t < cheerUntil, g = CHEER[D.driver], p = cheering ? { ...idle(t), ...g, ...(g.wave ? { aRz: g.aRz + Math.sin(t * 9) * .22 } : {}) } : { ...idle(t), aLz: .12, aRz: -.1 };
  const turn = $("pick").hidden ? P.ry : P.ry + Math.sin((t - pickAt) * .5) * 2.4;  // slowly round to show the back and both sides
  you.position.set(P.x - O.x, P.y, P.z - O.z); you.rotation.y = turn; you.visible = true; pose(you, p, Math.min(1, dt * 8));
  if (mate) { mate.position.set(M.x - O.x, P.y, M.z - O.z); mate.rotation.y = turn; mate.scale.setScalar(mate.size); mate.visible = true; pose(mate, cheering ? { ...idle(t + 2), aLx: -2.3, aLz: .5, fL: -.5 } : idle(t + 2), Math.min(1, dt * 8)); }
}
// a golden late afternoon, only on this screen
let golden = null;
function menuLight(on) {
  const s = world.sky, h = world.hemi, l = world.light;
  if (!on) { if (golden) { h.color.copy(golden.sky); h.groundColor.copy(golden.ground); l.color.copy(golden.sun); s.sun.value.copy(golden.at); s.top.value.copy(golden.top); golden = null; } return; }
  if (!golden) golden = { sky: h.color.clone(), ground: h.groundColor.clone(), sun: l.color.clone(), at: s.sun.value.clone(), top: s.top.value.clone() };
  const c = stageAt.car; s.top.value.set("#5a5f9e"); s.low.value.set("#f2a45c"); s.grey.value = 0; s.mist.value = 0; scene.fog.color.copy(s.low.value).convertSRGBToLinear(); s.sun.value.set(c.Z.x * .55 + c.X.x * stageAt.side * .8, .24, c.Z.z * .55 + c.X.z * stageAt.side * .8).normalize();
  h.color.set("#ffdfc0"); h.groundColor.set("#6b4a52"); h.intensity = 1.55; l.color.set("#ffb866"); l.intensity = 3.2;
}

$("setbtn").onclick = () => { tick(); $("panel").classList.toggle("setting"); };
