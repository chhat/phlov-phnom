"use strict";
// The online screens and the race: the other players' vehicles are drawn where they say they are (no bumping into each other).
const Online = { net: peerNet, room: null, ghosts: new Map(), busy: false, sent: 0, try: 0, results: false };
const WHY_NOT = { none: "រកបន្ទប់មិនឃើញ។ ពិនិត្យលេខបន្ទប់ម្តងទៀត។", full: "បន្ទប់ពេញហើយ។", busy: "បន្ទប់កំពុងប្រណាំង។ រង់ចាំបន្តិច រួចសាកម្តងទៀត។", old: "ហ្គេមរបស់អ្នក និងម្ចាស់បន្ទប់ មិនដូចជំនាន់គ្នា។ បើកទំព័រថ្មី។", net: "ភ្ជាប់អ៊ីនធឺណិតមិនបាន។", taken: "ភ្ជាប់មិនបាន។ សាកម្តងទៀត។" };
const mine = () => { const car = IDS.includes(D.car) && owns(D.car) ? D.car : "truck"; return { name: cleanName(D.name), car, look: D.look[car], driver: D.driver }; };

function onlineView(view, message = "") {
  $("online").hidden = false; stop(); for (const v of ["ostart", "oroom"]) $(v).hidden = v !== view; $("omsg").textContent = message; if (view === "oroom") roomView();
}
function onlineOpen() { $("oname").value = D.name || ""; $("ocode").value = ""; onlineView(Online.room ? "oroom" : "ostart"); }
function onlineClose() { Online.try++; Online.busy = false; if (Online.room) return onlineLeave(); $("online").hidden = true; }
async function connect(how) {
  if (Online.busy) return; D.name = $("oname").value.trim().slice(0, 14); store(); Online.busy = true; const mineTry = ++Online.try; $("omsg").textContent = "កំពុងភ្ជាប់...";
  try {
    const room = await how(); if (mineTry !== Online.try) return room.leave();  // the screen was closed while we waited
    Online.busy = false; attach(room); onlineView("oroom");
  } catch (e) { if (mineTry !== Online.try) return; Online.busy = false; $("omsg").textContent = WHY_NOT[e.message] || WHY_NOT.net; }
}
function attach(room) {
  Online.room = room;
  room.on = (what, data) => {
    if (Online.room !== room) return;
    if (what === "room") { if (!$("online").hidden && !$("oroom").hidden) roomView(); if (Online.results) results(); }
    else if (what === "go") race(data.indexOf(room.me));
    else if (what === "state") ghostState(data);
    else if (what === "left") { const p = Online.ghosts.get(data); if (p) { note(p.name + " បានចេញ"); ghostGone(data); } }
    else if (what === "closed") closed();
  };
}
function closed() {  // the host left: the room is gone
  Online.room = null; clearGhosts(); Online.results = false;
  if (G.online && G.state === "drive") note("ម្ចាស់បន្ទប់បានចេញ។ អ្នកអាចបើកបន្តម្នាក់ឯង។"); else { if (G.online) home(); onlineView("ostart", "ម្ចាស់បន្ទប់បានចេញ។ បន្ទប់បិទហើយ។"); }
}
function roomView() {
  const r = Online.room; if (!r) return; const meP = r.players.get(r.me);
  $("ocodebox").textContent = r.kind === "public" ? "បន្ទប់សាធារណៈ " + r.code : "លេខបន្ទប់៖ " + r.code;
  const racing = r.phase === "race";  // others are still on the road
  $("ohint").textContent = racing ? "រង់ចាំអ្នកផ្សេងដល់ទី..." : r.kind === "public" ? (r.wait !== null ? "ចាប់ផ្តើមក្នុង " + r.wait + " វិនាទី" : "រង់ចាំអ្នកលេងផ្សេង...") : "ប្រាប់លេខនេះទៅមិត្ត (ច្រើនបំផុត 4 នាក់)";
  $("oplayers").replaceChildren(...r.list().map(p => el("li", p.id === r.me ? "me" : "", p.name + " · " + SPECS[p.car].name + (p.id === r.me ? " (អ្នក)" : ""))));
  $("ocars").replaceChildren(...(racing ? [] : IDS.filter(owns)).map(id => { const b = el("button", "btn" + (meP && meP.car === id ? " on" : ""), SPECS[id].name); b.onclick = () => { D.car = id; store(); r.set(mine()); }; return b; }));
  $("ostartrace").hidden = !r.host || racing; $("ostartrace").textContent = r.players.size > 1 ? "ចាប់ផ្តើមប្រណាំង" : "ចាប់ផ្តើមម្នាក់ឯង";
  $("owait").hidden = r.host || racing || r.kind === "public";
}

// ---- the race: 10 km, side by side on the start line. A fall sends you back to 0 km and the race goes on ----
function race(slot, count = 3) {
  $("online").hidden = $("shop").hidden = $("talk").hidden = $("market").hidden = $("pick").hidden = true; G.paused = false; Online.results = false;
  if (count) { clearGhosts(); Online.slot = Math.max(0, slot); Online.t0 = performance.now() + count * 1000; }
  const car = Online.room ? Online.room.players.get(Online.room.me).car : G.id; newRun(0); G.online = true; G.id = car; parked[car].car.put(G.road, Online.slot < 2 ? -24 : -33, Online.slot % 2 ? -1.8 : 1.8); enter(car); G.shown = false; show(null); G.count = count;
}
// one clock from "go" for the whole race: a fall, a pause or a hidden tab does not stop or reset it
const raceClock = () => Math.max(.001, (performance.now() - Online.t0) / 1000);
function onlineFinish() { G.time = raceClock(); if (Online.room) Online.room.done(G.time); }
const clockOf = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
function results() {
  Online.results = true; const r = Online.room; show("result"); const go = $("go"); go.replaceChildren(); $("title").textContent = "ដល់ហើយ!";
  const list = r ? r.list().filter(p => p.done !== null).sort((a, b) => a.done - b.done) : [];
  $("lead").textContent = list.length ? "" : "ពេលរបស់អ្នក៖ " + clockOf(G.time); $("stats").textContent = list.map((p, i) => `${i + 1}. ${p.name} · ${clockOf(p.done)}`).join("\n") + (G.earned ? "\nបានលុយ " + riel(G.earned) : "");
  const add = (t, f, main) => { const b = el("button", "btn" + (main ? " main" : ""), t); b.onclick = f; go.append(b); };
  if (r) add("ត្រឡប់ទៅបន្ទប់", () => { Online.results = false; r.lobby(); clearGhosts(); home(true); onlineView("oroom"); }, true);
  add(r ? "ចេញពីបន្ទប់" : "ទំព័រដើម", () => home());
}
function onlineLeave() { const r = Online.room; Online.room = null; Online.results = false; if (r) r.leave(); clearGhosts(); $("online").hidden = true; }

// ---- the others on the road ----
function nameTag(text) {
  const c = document.createElement("canvas"); c.width = 320; c.height = 80; const x = c.getContext("2d"); x.fillStyle = "rgba(20,30,28,.72)"; x.fillRect(0, 0, 320, 80); x.fillStyle = "#fbf4e2"; x.font = '700 38px Kantumruy, "Khmer UI", sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 160, 42, 300);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, fog: false })); s.scale.set(2.4, .6, 1); return s;
}
function ghost(id) {
  let g = Online.ghosts.get(id); const p = Online.room && Online.room.players.get(id); if (g || !p || id === Online.room.me) return g;
  const car = new Car(p.car), mesh = carMesh(p.car, p.look), who = [buildDriver(p.driver), buildMate(p.driver)], size = p.car === "sport" ? .82 : .95;
  who.forEach((h, i) => { if (!h) return; mesh.body.add(h); h.position.set(...(i ? mesh.mateAt : mesh.seat)); h.rotation.set(0, 0, 0); h.scale.setScalar(i ? h.size * (p.car === "sport" ? .84 : .97) : size); pose(h, i ? (p.car === "moto" ? { ...RIDE, ...ASTRIDE } : RIDE) : mesh.pose, 1); });
  const tag = nameTag(p.name); scene.add(mesh, tag); mesh.visible = tag.visible = false;
  g = { id, name: p.name, car, mesh, tag, to: null }; Online.ghosts.set(id, g); return g;
}
function ghostState(m) {
  if (!G.online) return; const g = ghost(m.id); if (!g) return; const first = !g.to;
  g.to = { p: new V3(...m.p), v: new V3(...m.v), q: new T.Quaternion(...m.q).normalize(), at: performance.now() }; g.car.steer = m.st; g.car.fwd = m.f; g.s = m.s;
  if (first) { g.car.p.copy(g.to.p); g.car.q.copy(g.to.q); }
}
function ghostGone(id) { const g = Online.ghosts.get(id); if (!g) return; scene.remove(g.mesh, g.tag); freeMesh(g.mesh); g.tag.material.map.dispose(); g.tag.material.dispose(); Online.ghosts.delete(id); }
function clearGhosts() { for (const id of [...Online.ghosts.keys()]) ghostGone(id); $("racers").replaceChildren(); $("racers").hidden = true; }
const _g = new V3();
function onlineDraw(dt) {  // called before every picture
  if (!G.online || !G.car) return; const now = performance.now(), r = Online.room, c = G.car;
  if (r && now - Online.sent > 66) { Online.sent = now; r.state({ p: c.p.toArray(), q: c.q.toArray(), v: c.v.toArray(), st: c.steer, f: c.fwd, s: c.at.s }); }
  for (const g of Online.ghosts.values()) {
    if (!g.to) continue; const age = Math.min(.25, (now - g.to.at) / 1000), car = g.car; _g.copy(g.to.p).addScaledVector(g.to.v, age);
    if (car.p.distanceTo(_g) > 8) car.p.copy(_g); else car.p.lerp(_g, 1 - Math.exp(-dt * 12)); car.q.slerp(g.to.q, 1 - Math.exp(-dt * 12)); car.axes(); for (const w of car.wheels) w.spin += car.fwd / car.c.rad * dt;
    showCar(g.mesh, car); const near = Math.abs(g.s - c.at.s) < 220; g.mesh.visible = g.tag.visible = near;  // the land is only built near you
    g.tag.position.set(car.p.x - O.x, car.p.y + car.c.box[2] + 1.1, car.p.z - O.z);
  }
  const list = r ? r.list().map(p => ({ me: p.id === r.me, name: p.name, done: p.done, s: p.id === r.me ? c.at.s : (Online.ghosts.get(p.id) || {}).s || 0 })).sort((a, b) => (a.done ?? 1e9) - (b.done ?? 1e9) || b.s - a.s) : [];
  const key = list.map((p, i) => `${i + 1}. ${p.name} · ${p.done !== null ? "ដល់ ✓" : (clamp(p.s, 0, G.road.len) / 1000).toFixed(2)}${p.me ? " ◀" : ""}`).join("\n"), box = $("racers"); box.hidden = list.length < 2; if (box.textContent !== key) box.textContent = key;
}

$("onlinebtn").onclick = () => { Sound.start(); onlineOpen(); };
$("ofriend").onclick = () => connect(() => createRoom(Online.net, mine()));
$("ojoin").onclick = () => { const code = $("ocode").value.replace(/\D/g, ""); if (code.length !== 6) return void ($("omsg").textContent = "លេខបន្ទប់មាន 6 ខ្ទង់។"); connect(() => joinCode(Online.net, mine(), code)); };
$("opublic").onclick = () => connect(() => joinPublic(Online.net, mine()));
$("ostartrace").onclick = () => Online.room && Online.room.start();
$("oback").onclick = onlineClose;
setInterval(() => { if (Online.room) Online.room.tick(); }, 1000);
addEventListener("pagehide", () => { if (Online.room) Online.room.leave(); });
