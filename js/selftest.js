"use strict";
// Open index.html?selftest : plays the game by itself. The page title ends as SELFTEST PASS or FAIL.
async function selftest() {
  const log = [], out = el("pre"); out.id = "testlog"; out.style.cssText = "position:fixed;left:8px;bottom:8px;margin:0;max-height:70vh;overflow:hidden;background:rgba(0,0,0,.75);padding:10px;font:12px/1.5 monospace;z-index:9;white-space:pre-wrap"; document.body.append(out); let bad = 0; addEventListener("error", e => ok(false, "error: " + e.message));
  const say = t => { log.push(t); out.textContent = log.join("\n"); }, ok = (v, t) => { if (!v) bad++; say((v ? "ok   " : "FAIL ") + t); return v; }, rest = () => new Promise(r => setTimeout(r, 0)), auto = {};
  const step = (n = 1, f) => { for (let i = 0; i < n; i++) { read(); if (f) f(); update(1 / 60); } }, only = Q.get("only"), want = k => !only || only.split(",").includes(k); document.title = "SELFTEST RUNNING";
  const walkTo = (x, z) => { if (z > -50 - S0 && P.z < z - 9) walkTo(x, z - 8); for (let i = 0; i < 900; i++) { const dx = x - P.x, dz = z - P.z; if (Math.hypot(dx, dz) < .5) break; look.yaw = Math.atan2(dx, dz); keys.KeyW = true; step(); } stop(); step(2); hud(); };
  const press = k => { dispatchEvent(new KeyboardEvent("keydown", { code: k })); dispatchEvent(new KeyboardEvent("keyup", { code: k })); };
  const run = async (until, max) => { for (let i = 0; i < max * 60 && G.state === "drive"; i++) { autopilot(G.car, G.road, G, auto); Object.assign(input, auto); update(1 / 60); if (until && until()) return true; if (i % 1200 === 0) { document.title = "SELFTEST RUNNING " + (G.car.at.s / 1000).toFixed(1) + " km"; await rest(); } } return false; };
  try {
    const all = () => ({ moto: true, tuktuk: true, bus: true }); D.own = all(); D.money = 0;
    if (want("basic")) {
      for (const id of IDS) {
        toWalk(0); const c = parked[id].car; walkTo(c.p.x + (c.p.x > 0 ? -1 : 1) * (id === "truck" ? 2.6 : 2.4), c.p.z - 1); hud(); ok(near === id, "walk to " + id); press("KeyE"); ok(G.state === "drive" && G.id === id, "get in " + id);
        await run(() => G.car.at.s > 260, 90); ok(G.car.at.s > 260, `${id} drives 260 m (${G.state} ${G.reason} at ${G.car.at.s.toFixed(0)}, side ${G.car.at.d.toFixed(1)}, up ${G.car.Y.y.toFixed(2)}, y ${(G.car.p.y - G.car.at.mid).toFixed(1)})`);
      }
      toWalk(0); walkTo(parked.jeep.car.p.x + 2.3, parked.jeep.car.p.z); press("KeyE"); step(30); hud(); ok(document.querySelector(".hint"), "hint shown"); press("KeyE"); step(5); ok(G.state === "walk", "get out again");
      // getting off just before the start line: the walk back must reach the vehicle
      for (const id of IDS) for (const s of [-10, -6.2]) {
        toWalk(0); getIn(id); const c = parked[id].car; c.put(G.road, s, 0); step(2); hud(); press("KeyE"); step(2); const off = G.state === "walk"; P.x = c.p.x + 2.4; P.z = c.p.z - 8; walkTo(c.p.x + 2.4, c.p.z); hud(); const found = near === id; press("KeyE"); ok(off && found && G.state === "drive" && G.id === id, `get back on near the gate: ${id} at ${s} m`);
      }
      // how far the person stands from the opening door, seen from above
      const doorRoom = id => { if (!DOOR[id]) return 9; const c = parked[id].car, [hx, , hz] = HINGE[id], a = parked[id].mesh.open * 1.1, dx = Math.sin(a) * DOOR[id], dz = -Math.cos(a) * DOOR[id], x = (P.x - c.p.x) * c.X.x + (P.z - c.p.z) * c.X.z - hx, z = (P.x - c.p.x) * c.Z.x + (P.z - c.p.z) * c.Z.z - hz, k = clamp((x * dx + z * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - k * dx, z - k * dz); };
      for (const id of IDS) for (const sx of [1, -1]) { toWalk(0); const c = parked[id].car; P.x = c.p.x + c.X.x * sx * 2.4; P.z = c.p.z + c.X.z * sx * 2.4; G.animate = true; getIn(id); let n = 0, wide = 0, room = 9; for (; n < 600 && G.board; n++) { update(1 / 60); draw(1 / 60); wide = Math.max(wide, parked[id].mesh.open); const b = G.board; if (b && b.t > b.go && b.t < b.go + OPEN + IN) room = Math.min(room, doorRoom(id)); } G.animate = false; ok(G.state === "drive" && G.id === id && wide > .9 && n > 60 && n < 480, `walk in through the door: ${id} from the ${sx > 0 ? "door" : "other"} side, ${(n / 60).toFixed(1)} s`); for (let i = 0; i < 40; i++) draw(1 / 60); ok(parked[id].mesh.open === 0, "door shuts again"); ok(room > .25, `door swings clear of the person: ${id}, ${room.toFixed(2)} m`); }
      // every driver: chosen on the screen, remembered, gets into all three vehicles clear of the door
      for (let n = 0; n < DRIVERS.length; n++) {
        home(); $("driverbtn").click(); $("drivers").children[n].click(); $("pickok").click(); ok($("pick").hidden && D.driver === n && JSON.parse(localStorage.getItem(KEY)).driver === n, `driver ${n + 1} chosen and saved`);
        for (const id of IDS) {
          toWalk(0); const c = parked[id].car; P.x = c.p.x + c.X.x * 2.4; P.z = c.p.z + c.X.z * 2.4; G.animate = true; getIn(id); let room = 9; for (let i = 0; i < 600 && G.board; i++) { update(1 / 60); draw(1 / 60); const b = G.board; if (b && b.t > b.go && b.t < b.go + OPEN + IN) room = Math.min(room, doorRoom(id)); } G.animate = false; draw(1 / 60);
          ok(G.state === "drive" && you.parent === parked[id].mesh.body && (!mate || mate.parent === parked[id].mesh.body && mate.position.x === -you.position.x) && !!mate === !!DRIVERS[n].mate && room > .25, `driver ${n + 1} sits in the ${id}, door clear ${room.toFixed(2)} m`);
        }
      }
      // grandma walks up with him from behind, from in front or from the far side: never in the door's way, never on top of him
      chooseDriver(DRIVERS.findIndex(d => d.mate));
      for (const id of IDS) for (const [x, z, how] of [[2.1, -5, "behind"], [2.1, 5, "in front"], [-2.4, 0, "the far side"]]) {
        toWalk(0); const c = parked[id].car, at = (x, z) => [c.p.x + c.X.x * x + c.Z.x * z, c.p.z + c.X.z * x + c.Z.z * z];
        [P.x, P.z] = at(x, z); standMate(...at(x, z + Math.sign(z) * 1.1));
        if (z) for (let i = 1; i <= 60; i++) { [P.x, P.z] = at(x, z * (1 - i / 75)); draw(1 / 60); }
        G.animate = true; getIn(id); let room = 9, apart = 9;
        for (let i = 0; i < 600 && G.board; i++) { update(1 / 60); draw(1 / 60); const b = G.board; if (b && b.t > b.go && b.t < b.go + OPEN + IN) { const mx = mate.position.x + O.x, mz = mate.position.z + O.z, px = P.x, pz = P.z; apart = Math.min(apart, Math.hypot(mx - px, mz - pz)); P.x = mx; P.z = mz; room = Math.min(room, doorRoom(id)); P.x = px; P.z = pz; } }
        G.animate = false; ok(G.state === "drive" && room > .45 && apart > .55, `grandma from ${how}, ${id}: door clear ${room.toFixed(2)} m, apart ${apart.toFixed(2)} m`);
      }
      chooseDriver(0);
      toWalk(0); walkTo(2.4, -46 - S0); press("KeyE"); ok(!$("talk").hidden, "talk to the keeper"); $("talkok").click(); shop("jeep"); const b = D.look.jeep.paint; $("paints").children[5].click(); $("parts").children[0].click(); ok(D.look.jeep.paint !== b && D.look.jeep.lamps, "paint and parts"); $("shopok").click();
      again(0, "jeep"); await run(() => { if (G.road.fuels.some(f => f.took)) return true; if (G.fuel > 60) G.fuel = 60; }, 120); ok(G.fuel > 80, `take fuel without stopping: ${G.state} ${G.reason} ${G.car.at.s.toFixed(0)} m, fuel ${G.fuel.toFixed(0)}`);
      G.fuel = 0; for (let i = 0; i < 60 * 300 && G.state === "drive"; i++) { autopilot(G.car, G.road, G, auto); input.steer = auto.steer; input.gas = 1; input.brake = G.car.fwd < 3 ? 1 : 0; for (const f of G.road.fuels) f.took = true; update(1 / 60); } ok(G.state === "crash" && G.reason === "fuel", `out of fuel ends the run: ${G.state} ${G.reason} ${G.car.at.s.toFixed(0)}`);
      again(0, "sport"); D.conts.mountain = { level: 0, car: "sport", s: 900, d: 0, fuel: 50, time: 9 }; await run(() => G.car.at.s > 60, 60); for (let i = 0; i < 60 * 40 && G.state === "drive"; i++) { const a = G.car.at, left = G.road.at(a.n).uL < -.5 ? 1 : G.road.at(a.n).uR < -.5 ? -1 : 0; input.gas = 1; input.brake = 0; input.steer = left; update(1 / 60); } ok(G.state === "crash" && G.reason === "fall", "fall off the cliff: " + G.reason); ok(!D.conts.mountain, "saved place is gone after a crash"); step(200); ok(!$("panel").hidden, "crash panel"); $("go").firstChild.click(); ok(G.state === "drive" && G.car.at.s < 0, "back to 0 km");
      again(0, "truck"); await run(() => G.car.at.s > 60, 60); G.car.w.addScaledVector(G.car.Z, 4.5); G.car.v.y = 3; for (let i = 0; i < 500 && G.state === "drive"; i++) { input.gas = 0; input.steer = 0; update(1 / 60); } ok(G.state === "crash" && G.reason === "roll", "roll over: " + G.reason);
      again(0, "jeep"); await run(() => G.car.at.s > 800, 120); const s = G.car.at.s; G.fuel = 47; pause(); ok(G.paused && D.conts.mountain, "pause"); home(); ok(D.conts.mountain && Math.abs(D.conts.mountain.s - s) < 1, "leaving keeps one place"); goOn(); ok(G.state === "drive" && Math.abs(G.car.at.s - s) < 2 && Math.abs(G.fuel - 47) < 1, "continue at " + G.car.at.s.toFixed(0) + " m"); await run(() => G.car.at.s > s + 200, 60); ok(G.car.at.s > s + 200, "drives on after continue");
      G.car.p.y -= 9; G.car.p.x += 30; G.car.where(G.road); D.conts = {}; keep(); ok(!D.conts.mountain || G.car.at.over < 0, "cannot save while falling");
      const a = new Road(LEVELS[2]), q = new Road(LEVELS[2]); a.need(4000); while (q.end < 4100) { q.grow(); if (q.pts.length > 700) q.drop(q.end - 300); } ok(a.at(3999).x === q.at(3999).x && a.at(3999).y === q.at(3999).y, "same seed, same road");
    }
    if (want("basic")) { again(0, "jeep"); auto.d = 0; await run(() => G.car.at.s > 100, 60); G.car.v.set(0, 0, 0); const c = G.car, a = c.at, side = G.road.at(a.n).uL > .5 ? 1 : -1; c.q.setFromAxisAngle(new V3(0, 1, 0), a.h + side * 1.5); for (let i = 0; i < 240; i++) { input.gas = 1; input.brake = 0; input.steer = 0; update(1 / 60); } const d = Math.abs(c.at.d), v = c.v.length(); for (let i = 0; i < 90; i++) { input.gas = 0; input.brake = 1; update(1 / 60); } ok(G.state === "drive" && v < 1 && Math.abs(c.at.d) < d - 1, `back out from the rock wall: ${d.toFixed(1)} m to ${Math.abs(c.at.d).toFixed(1)} m from the middle`); }
    if (want("basic")) {  // the desert: its own map, roads of different stuff, things to steer round, no cliffs
      home(); $("maprow").children[1].click(); ok(D.map === "desert" && $("kmrow").children.length === 3 && $("go").textContent.includes("វាលខ្សាច់"), "the desert map can be chosen and is remembered: " + D.map);
      const r = new Road(LEVELS[3]); r.need(nOf(9000)); const kinds = [...new Set(r.pts.map(p => p.sur))].sort().join(""); ok(kinds === "01234" && r.obs.some(o => o.type === "tyre") && r.obs.some(o => o.type !== "tyre"), "sand, wet, dirt and tyre stretches with things on them: " + kinds);
      ok(r.pts.every(p => p.uL === 0 && p.uR === 0 && p.y === 95 && Math.abs(p.k) <= 1 / 119), "flat, no cliffs, only wide bends");
      again(3, "jeep"); const g = {}; const p = G.road.place(100, 40); G.road.ground(p.x, p.z, nOf(100), g); ok(!g.wall && g.y >= 94.9 && g.sur === 5, `deep sand beside the road, never a drop: ${g.y.toFixed(1)}`);
      auto.d = 0; await run(() => G.car.at.s > 700, 120); ok(G.state === "drive" && G.car.at.s > 700, `drives across the desert: ${G.state} ${G.car.at.s.toFixed(0)} m`);
      G.car.put(G.road, 500, 90); step(2); ok(Math.abs(G.car.at.d) < 5 && G.state === "drive", "lost far out, back on the road");
      for (let i = 0; i < 7; i++) press("Digit0"); ok(G.auto, "0000000 works in the desert"); G.auto = null; D.map = "mountain"; home(); ok(!G.road.flat, "back to the mountain");
    }
    const MAPS = ["forest", "beach", "snow", "city", "rice"];
    if (want("basic")) for (const map of MAPS) {
      const lv = LEVELS.findIndex(l => l.map === map); home(); [...$("maprow").children].find(b => b.dataset.map === map).click(); ok(D.map === map && $("kmrow").textContent.includes(LEVELS[lv].name), map + ": the map can be chosen");
      const r = new Road(LEVELS[lv]); r.need(nOf(9000)); const kinds = [...new Set(r.pts.map(p => p.sur))].filter(k => k); ok(kinds.length === THEMES[map].sur.length && r.obs.length > 10 && r.obs.every(o => THEMES[map].things.includes(o.type) || o.type === "tyre") && r.pts.every(p => p.y === 95 && !p.uL && !p.uR), `${map}: its own road stuff (${kinds}) and things, no cliffs`);
      again(lv, "jeep"); auto.d = 0; await run(() => G.car.at.s > 700, 120); ok(G.state === "drive" && G.car.at.s > 700, `${map}: drives, ${G.state} ${G.car.at.s.toFixed(0)} m`);
      for (let i = 0; i < 7; i++) press("Digit0"); ok(G.auto, map + ": 0000000 works"); G.auto = null; D.map = "mountain"; home();
    }
    for (const map of MAPS) if (want(map)) for (const id of IDS) { const lv = LEVELS.findIndex(l => l.map === map); D.done = D.done.map(() => false); again(lv, id); auto.d = 0; await run(null, 1500); ok(G.state === "won" && D.done[lv], `${id}: full 10 km ${map}, ${G.state} ${G.reason} at ${(G.car.at.s / 1000).toFixed(2)} km`); }
    if (want("desert")) for (const id of IDS) { D.done = D.done.map(() => false); again(3, id); auto.d = 0; await run(null, 1500); ok(G.state === "won" && D.done[3], `${id}: full 10 km desert, ${G.state} ${G.reason} at ${(G.car.at.s / 1000).toFixed(2)} km`); }
    if (want("basic")) {
      const code = n => { for (let i = 0; i < n; i++) press("Digit0"); }; toWalk(0); code(7); ok(!G.auto, "cheat code does nothing while walking"); again(0, "sport"); ok(!G.auto, "and is not remembered"); code(6); ok(!G.auto, "six zeros are not enough"); code(1); ok(G.auto, "0000000 starts the automatic driver");
      step(60 * 40); ok(G.state === "drive" && G.car.at.s > 260, `it drives alone: ${G.car.at.s.toFixed(0)} m`); press("KeyA"); ok(!G.auto, "steering takes over again"); step(20); code(7); step(60 * 10); ok(G.auto && G.state === "drive", "on again at speed"); code(7); ok(!G.auto, "the code also turns it off"); code(7); again(0, "jeep"); ok(!G.auto, "off again in a new run");
    }
    if (want("basic")) {
      // leaving at the edge: the same fall must happen with and without leaving
      const toEdge = async () => { again(0, "jeep"); auto.d = 0; auto.back = auto.still = 0; await run(() => G.car.at.s > 700 && Math.min(G.road.at(G.car.at.n + 8).uL, G.road.at(G.car.at.n + 8).uR) < -.8 && !G.road.at(G.car.at.n + 8).br, 120); const e = G.road.at(G.car.at.n + 8).uL < -.8 ? 1 : -1; for (let i = 0; i < 600 && G.car.at.over < -.6; i++) { input.gas = 1; input.brake = 0; input.steer = e; update(1 / 60); } };
      const onward = () => { for (let i = 0; i < 1200 && G.state === "drive"; i++) { input.gas = 0; input.brake = 1; input.steer = 0; update(1 / 60); } return [G.state, G.reason, G.car.at.s]; };
      await toEdge(); const plain = onward(); await toEdge(); const c0 = G.car, a0 = [...c0.p.toArray(), ...c0.v.toArray(), ...c0.q.toArray()], f0 = c0.fwd, over = c0.at.over; pause(); home(); goOn(); const c1 = G.car, a1 = [...c1.p.toArray(), ...c1.v.toArray(), ...c1.q.toArray()];
      ok(f0 > 5 && a0.every((v, i) => Math.abs(v - a1[i]) < 1e-6), `continue gives back speed, direction and place: ${(f0 * 3.6).toFixed(0)} km/h, ${(-over).toFixed(2)} m from the edge`); step(60); hud(); ok(c1.p.x === a1[0] && !$("count").hidden, "waits while it counts 3, 2, 1"); step(125); const left = onward();
      ok(plain[0] === "crash" && left[0] === "crash" && left[1] === plain[1] && Math.abs(left[2] - plain[2]) < 1, `leaving does not save you from a fall: ${plain[1]} at ${plain[2].toFixed(1)} m, after leaving ${left[1]} at ${left[2].toFixed(1)} m`);
      again(0, "jeep"); await run(() => G.car.at.s > 300, 60); pause(); D.conts.mountain = { level: 0, car: "jeep", s: 900, d: .5, fuel: 44, time: 50 }; home(); goOn(); step(200); ok(G.state === "drive" && G.car.at.s > 895 && Math.abs(G.fuel - 44) < 1, "an old save without speed still opens");
      again(0, "jeep"); await run(() => G.road.fuels.some(f => f.took), 200); pause(); home(); goOn(); step(190); G.fuel = 20; for (let i = 0; i < 120; i++) { autopilot(G.car, G.road, G, auto); Object.assign(input, auto); update(1 / 60); } ok(G.fuel < 21, "a can cannot be taken twice by leaving");
      // empty fuel with the gas held
      for (const id of IDS) for (const at of [300, 6100]) { D.conts.mountain = { level: 0, car: id, s: at, d: 0, fuel: 100, time: 9 }; goOn(); G.count = 0; auto.d = 0; await run(() => G.car.at.s > at + 60, 60); for (const f of G.road.fuels) f.took = true; G.fuel = 0; let t = 0, back = 0; const v = G.car.fwd * 3.6; for (; t < 60 * 90 && G.state === "drive"; t++) { autopilot(G.car, G.road, G, auto); input.steer = auto.steer; input.gas = 1; input.brake = 0; update(1 / 60); back = Math.min(back, G.car.fwd); } ok(G.reason === "fuel" && t < 60 * 25 && back > -.5, `${id}, empty at ${(at / 1000).toFixed(1)} km with gas held: ends in ${(t / 60).toFixed(0)} s from ${v.toFixed(0)} km/h, fastest backwards ${(-back).toFixed(2)} m/s`); }
      // the rock sign stays until the last rock is behind
      again(1, "jeep"); auto.d = 0; let seen = 0, miss = 0, last = 0; await run(() => { const f = G.road.falls.find(f => f.state); if (f) { const s = G.car.at.s, end = sOf(f.n) + Math.max(...f.list.map(r => r.ds)); if (s < end) { seen++; if (!G.warn) miss++; last = Math.max(last, s - sOf(f.n)); } else return true; } }, 400); ok(seen > 60 && miss === 0, `rock warning shows all the way (${(seen / 60).toFixed(0)} s, missing ${miss})`);
      G.warn = { icon: "!", text: "x" }; G.state = "crash"; hud(); ok($("warn").hidden && $("menu").hidden, "no warning and no pause button after a crash"); G.state = "drive";
      // one saved place: ask first
      D.done = [true, true, true]; D.conts.mountain = { level: 1, car: "jeep", s: 13200, d: 0, fuel: 60, time: 900 }; home(); const btn = i => $("go").children[i].click(); btn(1); ok(G.state === "menu" && !$("panel").classList.contains("home") && $("go").children.length === 3, "asks before a saved place is replaced"); btn(2); ok(G.state === "menu" && D.conts.mountain.s === 13200, "back keeps it"); btn(1); btn(0); ok(G.state === "drive" && G.level === 1 && Math.abs(G.car.at.s - 13200) < 2, "or continue the old one"); home(); btn(1); btn(1); ok(G.state === "drive" && G.level === 0 && G.car.at.s < 0, "or start new"); D.conts = {}; home(); btn(0); ok(G.state === "drive", "no question without a saved place");
    }
    if (want("basic") || want("menu")) {  // every road keeps its own saved place
      const map0 = D.map, done0 = D.done.slice(), pick_ = id => [...$("maprow").children].find(b => b.dataset.map === id).click(), cont = () => $("go").querySelector('[data-act="cont"]');
      D.done = D.done.map(() => false); D.conts = {}; D.map = "mountain"; again(0, "truck"); await run(() => G.car.at.s > 120, 60); pause(); home(); const m = D.conts.mountain.s;
      pick_("desert"); ok(!cont() && $("go").querySelector('[data-act="drive"]').classList.contains("main"), "another road shows no saved place from the mountain");
      again(3, "truck"); await run(() => G.car.at.s > 60, 60); pause(); home(); ok(cont() && D.conts.desert.level === 3 && D.conts.mountain.s === m, "the desert keeps its own place, the mountain keeps its place");
      cont().click(); ok(G.state === "drive" && G.level === 3, "continue on the desert drives the desert"); crash("fall"); home(); ok(!D.conts.desert && D.conts.mountain.s === m, "a fall on the desert leaves the mountain place alone");
      again(3, "truck"); await run(() => G.car.at.s > 60, 60); pause(); home(); again(0, "truck"); await run(() => G.car.at.s > 60, 60); win(); ok(!D.conts.mountain && D.conts.desert, "a win on the mountain leaves the desert place alone");
      D.conts = {}; D.done = done0; D.map = map0; store(); home();
    }
    if (want("basic") || want("menu")) {  // the first screen: maps, drivers, vehicles, distance, one button to drive
      const keep_ = { own: D.own, done: D.done.slice(), car: D.car, driver: D.driver, map: D.map }, saved = () => JSON.parse(localStorage.getItem(KEY));
      D.own = {}; D.conts = {}; D.done = D.done.map(() => false); D.map = "mountain"; D.car = "truck"; chooseDriver(0); pickedKm = null; home(); draw(1 / 60);
      const imgs = [...$("maprow").querySelectorAll("img")]; await Promise.all(imgs.map(i => i.decode().catch(() => { })));
      ok(imgs.length === 7 && imgs.every(i => i.naturalWidth === 480), "a picture of each of the 7 maps");
      ok($("faces").children.length === DRIVERS.length && $("vehrow").children.length === IDS.length && $("kmrow").children.length === 3, "every driver, vehicle and distance is on the first screen");
      for (let i = 0; i < DRIVERS.length; i++) { $("faces").children[i].click(); draw(1 / 60); ok(D.driver === i && saved().driver === i && you.visible && you.parent === scene && !!mate === !!DRIVERS[i].mate, `driver ${i + 1} picked from the first screen, standing by the car`); }
      $("faces").children[0].click(); const veh = id => $("vehrow").querySelector(`[data-id="${id}"]`);
      veh("jeep").click(); ok(D.car === "jeep" && saved().car === "jeep" && stageAt.car === parked.jeep.car, "a vehicle picked shows at once and is saved"); veh("bus").click(); ok(!$("market").hidden && D.car === "jeep", "a vehicle not bought opens the market"); $("marketok").click();
      for (const b of $("maprow").children) { b.click(); draw(1 / 60); const c = stageAt.car, p = new V3(c.p.x - O.x, c.p.y, c.p.z - O.z).project(camera), r = $("stage").getBoundingClientRect(), x = (p.x + 1) / 2 * innerWidth, y = (1 - p.y) / 2 * innerHeight; ok(D.map === b.dataset.map && G.road.level === LEVELS[homeLevel()] && x > r.left && x < r.right && y > r.top && y < r.bottom, `${b.dataset.map}: the scene changes with the map, the car in its place`); }
      D.map = "mountain"; home();
      const out = [...$("panel").querySelectorAll("button")].filter(b => b.offsetParent && !b.closest("#maprow")).filter(b => { const r = b.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }); ok(!out.length, `nothing cut off at ${innerWidth}x${innerHeight}: ${out.map(b => b.textContent.slice(0, 12)).join(", ")}`);
      const hid = [...$("maprow").children].filter(c => c.querySelector("b").getBoundingClientRect().bottom > Math.min(innerHeight, c.getBoundingClientRect().bottom) + 1); ok(!hid.length, "every map card shows its name: " + hid.length + " cut");
      $("setbtn").click(); const gr = $("setbtn").getBoundingClientRect(), hit = document.elementsFromPoint(gr.x + gr.width / 2, gr.y + gr.height / 2).find(e => e.id !== "testlog"); ok(hit && $("setbtn").contains(hit), "the gear can close the settings it opened: " + (hit && (hit.id || hit.tagName + "." + hit.className)) + " at " + [gr.x, gr.y, gr.width, gr.height].map(Math.round)); $("setbtn").click();
      ok($("kmrow").children[1].disabled && $("kmrow").children[2].disabled, "50 and 100 km show as locked"); D.done[0] = true; home(); $("kmrow").children[0].click(); $("kmrow").children[1].click(); $("go").querySelector('[data-act="drive"]').click(); ok(G.state === "drive" && G.level === 1 && G.id === "jeep" && G.car.at.s < 0, "drive button: the chosen distance and vehicle");
      home(); $("go").querySelector('[data-act="garage"]').click(); draw(1 / 60); ok(G.state === "walk" && camera.fov !== 36 && yard.visible, "the garage is still reachable, with the usual camera");
      home(); $("setbtn").click(); ok($("sound").offsetParent && $("quality").offsetParent, "sound and quality behind the settings button"); $("setbtn").click();
      Object.assign(D, keep_); chooseDriver(keep_.driver); pickedKm = null; store(); home();
    }
    if (want("basic")) {
      // the market: locked until bought, paid with money earned by driving
      D.own = {}; D.money = 0; D.conts = {}; const bike = () => { toWalk(0); const c = parked.moto.car; walkTo(c.p.x + 2.4, c.p.z - 1); hud(); };
      bike(); ok(near === "moto" && /ទិញ/.test(document.querySelector(".hint").textContent) && stall.tags.moto.visible, "a vehicle not bought has a price and no door in"); getIn("moto"); ok(G.state === "walk" && !$("market").hidden, "it opens the market instead"); ok([...$("goods").querySelectorAll("button")].every(b => b.disabled), "nothing can be bought without money"); $("marketok").click();
      D.money = 5200; bike(); press("KeyE"); $("goods").querySelector('[data-id="moto"]').click(); ok(D.own.moto && D.money === 200 && !stall.tags.moto.visible && JSON.parse(localStorage.getItem(KEY)).own.moto, "bought: paid once and saved"); ok($("goods").querySelector('[data-id="moto"]').disabled, "cannot be bought twice"); press("Escape"); ok($("market").hidden, "Escape closes the market"); bike(); press("KeyE"); ok(G.state === "drive" && G.id === "moto", "and now it can be driven");
      home(); $("marketbtn").click(); ok(!$("market").hidden, "market from the first screen"); $("marketok").click(); ok($("market").hidden && !$("panel").hidden, "back to the first screen");
      D.money = 0; again(0, "jeep"); await run(() => G.car.at.s > 300, 60); ok(D.money >= 300 && D.money < 900, `driving pays: ${D.money.toFixed(0)} riel after ${G.car.at.s.toFixed(0)} m`);
      let had = D.money; pause(); home(); goOn(); G.count = 0; step(5); ok(Math.abs(D.money - had) < 5, "leaving and continuing does not pay twice");
      for (let i = 0; i < 7; i++) press("Digit0"); had = D.money; step(60 * 15); ok(G.auto && D.money === had, "the automatic driver earns nothing");
      const type = t => { for (const n of t) press("Digit" + n); }, saved = () => JSON.parse(localStorage.getItem(KEY)).money;
      toWalk(0); D.money = 0; type("0000012345"); ok(D.money === 0, "money code does nothing while walking"); again(0, "jeep"); type("000012345"); ok(D.money === 0, "a wrong code gives nothing"); type("0000012345"); ok(D.money === 1000000 && saved() === 1000000 && !G.auto, "0000012345 gives 1,000,000 riel and saves it"); hud(); ok($("money").textContent.includes(riel(1000000)), "and it shows");
      for (let i = 0; i < 7; i++) $("dist").dispatchEvent(new PointerEvent("pointerdown")); ok(D.money === 2000000 && saved() === 2000000, "seven taps on the distance panel do the same");
      D.conts = {}; D.own = all();
    }
    if (want("basic")) {  // arriving goes straight on to the next road
      D.own = all(); D.conts = {}; const finish = async () => { G.road.len = 120; auto.d = 0; await run(() => false, 90); };
      again(0, "moto"); const who = D.driver; await finish(); ok(G.state === "won" && $("panel").hidden && /រង្វាន់/.test($("note").textContent), "10 km arrived: message and prize, no screen"); G.fuel = 30; step(60 * 3);
      ok(G.state === "drive" && G.level === 1 && G.id === "moto" && D.driver === who && G.fuel === 100 && G.count > 0 && $("panel").hidden, `straight on to 50 km after 3, 2, 1 (${G.state}, level ${G.level}, fuel ${G.fuel.toFixed(0)})`);
      step(60 * 4); G.car.p.y -= 30; G.car.p.x += 40; G.car.where(G.road); step(60 * 4); ok(G.state === "crash", "a fall on the new road ends the run"); $("go").querySelector("button").click(); ok(G.state === "drive" && G.level === 1 && G.car.at.s < 0, "and starts again from 0 km of that road");
      await finish(); step(60 * 3); ok(G.state === "drive" && G.level === 2 && G.id === "moto", "50 km arrived: straight on to 100 km"); step(60 * 4); await finish(); step(60 * 4); ok(G.state === "won" && G.level === 2 && !$("panel").hidden, "100 km arrived: the winning screen");
    }
    if (want("basic")) {  // the tuk-tuk reaches 160 km/h, and still turns and brakes there
      D.own = all(); D.conts = {}; again(0, "tuktuk"); const c = G.car; let top = 0, at = 0, sec = 0;
      // the first bends are too tight for this speed, so keep carrying the running car back to the straight start
      const hold = (gas, brake) => { if (c.at.s > 90) { const v = c.fwd; c.put(G.road, 0, 0); c.v.copy(c.Z).multiplyScalar(v); } autopilot(c, G.road, G, auto); Object.assign(input, auto, { gas, brake }); G.fuel = 100; update(1 / 60); top = Math.max(top, c.fwd * 3.6); };
      for (; sec < 60 * 60 && G.state === "drive" && c.fwd < 44; sec++) hold(1, 0); for (let i = 0; i < 300 && G.state === "drive"; i++) hold(1, 0);
      ok(top >= 158 && top <= 164, `tuk-tuk top speed ${top.toFixed(0)} km/h after ${(sec / 60).toFixed(0)} s (${G.state} ${G.reason})`);
      const v0 = c.fwd; for (let i = 0; i < 120 && G.state === "drive"; i++) hold(0, 1); ok(G.state === "drive" && c.fwd < v0 - 12, `it brakes from there: ${(v0 * 3.6).toFixed(0)} to ${(c.fwd * 3.6).toFixed(0)} km/h in 2 s`);
    }
    if (want("basic"))  // ---- online rooms, over a pretend network inside this page ----
      {
        const wait = () => new Promise(r => setTimeout(r, 30));
        const hosts = {}, fake = { async host(id) { if (hosts[id]) throw new Error("taken"); let on = () => { }; hosts[id] = c => on(c); return { onconn: f => { on = f; }, close: () => { delete hosts[id]; } }; },
          async join(id) { if (!hosts[id]) throw new Error("none"); const end = () => ({ onmsg: () => { }, onclose: () => { }, shut: false, send(m) { const o = this.other, copy = JSON.stringify(m); queueMicrotask(() => { if (!o.shut) o.onmsg(JSON.parse(copy)); }); }, close() { if (this.shut) return; this.shut = true; this.onclose(); const o = this.other; setTimeout(() => { if (!o.shut) { o.shut = true; o.onclose(); } }, 0); } }), a = end(), b = end(); a.other = b; b.other = a; hosts[id](b); return a; } };
        const who = (name, car = "truck") => ({ name, car, look: D.look[car], driver: 0 });
        const host = await createRoom(fake, who("A")), code = host.code, join = n => joinCode(fake, who(n), code), why = p => p.then(() => "in", e => e.message);
        const two = await join("<B>\u0007 long long long name"), three = await join("C"), four = await join("D"); await wait();
        ok(/^\d{6}$/.test(code) && host.players.size === 4 && two.players.size === 4 && two.list()[1].name === "B long long lo", "friend room holds 4, names are cleaned: " + two.list()[1].name);
        ok(await why(join("E")) === "full" && await why(joinCode(fake, who("E"), "000000")) === "none", "a fifth player and a wrong number are turned away");
        four.leave(); await wait(); ok(host.players.size === 3 && two.players.size === 3, "leaving frees the place");
        const got = [], orders = []; three.on = (w, d) => { if (w === "state") got.push(d); if (w === "go") orders.push(d); };
        two.state({ p: [1, 2, 3], q: [0, 0, 0, 1], v: [0, 0, 1], st: 0, f: 1, s: 5 }); two.state({ p: [1, "x", 3], q: [0, 0, 0, 1], v: [0, 0, 0], st: 0, f: 0, s: 0 }); two.conn.send(null); two.conn.send({ t: "go" }); two.conn.send({ t: "done", time: -4 }); await wait();
        ok(got.length === 1 && got[0].id === two.me && orders.length === 0 && host.players.get(two.me).done === null, "positions are passed on, bad messages are dropped");
        host.start(); await wait(); ok(orders.length === 1 && orders[0].length === 3 && three.phase === "race", "all start together"); ok(await why(join("F")) === "busy", "no joining in the middle of a race");
        two.done(61); await wait(); ok(three.players.get(two.me).done === 61, "arrival time reaches everyone");
        host.done(70); host.lobby(); host.tick(); await wait(); ok(host.phase === "race" && three.phase === "race", "the host cannot restart while another is still racing");
        host.racing.get(three.me).at -= IDLE + 1; host.tick(); await wait(); ok(host.phase === "lobby" && three.phase === "lobby", "a player who stopped moving does not hold up the next race");
        host.start(); two.done(50); host.done(51); host.lobby(); await wait(); ok(host.phase === "race", "still waiting for the last one"); three.done(52); await wait(); host.tick(); await wait(); ok(three.phase === "lobby", "back to the room once everyone has arrived"); host.start(); await wait();
        let lost = 0; three.on = w => { if (w === "closed") lost++; }; three.seen -= HOST_SILENT + 1; three.beat = Date.now(); three.tick(); ok(lost === 1 && three.closed, "a silent host is given up on"); await wait();
        let shut = 0; two.on = w => { if (w === "closed") shut++; }; host.leave(); await new Promise(r => setTimeout(r, 500)); ok(shut === 1 && await why(join("G")) === "none", "the room closes with its host");
        const pubs = []; for (let i = 0; i < 6; i++) { pubs.push(await joinPublic(fake, who("P" + i))); await wait(); }
        ok(pubs[0].host && pubs[3].code === 1 && pubs[4].host && pubs[4].code === 2 && pubs[5].code === 2, "public: fills a room of 4, then opens the next");
        for (let i = 0; i <= PUBLIC_WAIT; i++) pubs[0].tick(); await wait(); ok(pubs[3].phase === "race", "a public room starts by itself"); for (const r of [...pubs].reverse()) r.leave(); await new Promise(r => setTimeout(r, 500));

        // in the game: the race screen, the other player on the road, no cheats, the saved journey untouched
        const saved = { level: 0, car: "jeep", s: 900, d: 0, fuel: 50, time: 9 }; home(); D.conts.mountain = saved; const done0 = D.done[0], crashes = D.crashes;
        Online.net = fake; D.car = "jeep"; $("onlinebtn").click(); $("oname").value = "Host"; $("ofriend").click(); await wait(); ok(Online.room && !$("oroom").hidden && !$("ostartrace").hidden, "online screen: a room is made");
        const friend = await joinCode(fake, who("Friend", "moto"), Online.room.code); await wait(); ok($("oplayers").children.length === 2, "the friend appears in the room");
        let seen = null; friend.on = (w, d) => { if (w === "state") seen = d; };
        $("ostartrace").click(); await wait(); ok(G.online && G.state === "drive" && G.id === "jeep" && G.count > 0 && $("online").hidden && $("panel").hidden, "online race starts");
        step(240); friend.state({ p: [G.car.p.x + 3.6, G.car.p.y, G.car.p.z], q: G.car.q.toArray(), v: [0, 0, 0], st: 0, f: 0, s: G.car.at.s }); await wait(); for (let i = 0; i < 30; i++) draw(1 / 60); await wait();
        const g = Online.ghosts.get(friend.me); ok(g && g.mesh.visible && g.tag.visible && g.car.id === "moto" && !$("racers").hidden && !!seen, "each sees the other's vehicle and name");
        const money = D.money; for (let i = 0; i < 7; i++) zero(); for (const n of "0000012345") digit(n); for (let i = 0; i < 7; i++) tapMoney(); ok(!G.auto && D.money === money, "cheat codes do nothing online");
        pause(); const at = G.car.at.s; input.gas = 0; ok(G.paused && $("title").textContent.length > 0, "online pause"); keep(); resume(); ok(D.conts.mountain === saved, "an online race is not saved");
        Online.t0 = performance.now() - 50000; crash("fall"); step(200); ok(G.time >= 50 && G.time < 90, "a fall online does not reset the race clock: " + G.time.toFixed(1)); ok(G.state === "drive" && G.online && G.car.at.s < 0 && $("panel").hidden && D.conts.mountain === saved && D.crashes === crashes, "a fall online: back to 0 km, the saved journey stays");
        win(); await wait(); ok(Online.room.players.get("h").done >= 50, "the arrival time counts from the start of the race"); step(200); ok(!$("panel").hidden && $("stats").textContent.includes("Host") && D.done[0] === done0 && D.conts.mountain === saved, "arriving online shows the results");
        home(); await new Promise(r => setTimeout(r, 500)); ok(!Online.room && !Online.ghosts.size && !G.online, "leaving online cleans up"); friend.leave(); D.conts = {}; store(); Online.net = peerNet;
      }
    if (want("fuel")) for (const [lv, id, pat, name] of [[0, "sport", "0", "no cans"], [2, "jeep", "0", "no cans"], [0, "truck", "1000", "three cans skipped in a row"], [0, "truck", "110", "two of three cans"], [1, "sport", "110", "two of three cans"], [2, "sport", "110", "two of three cans"], [2, "truck", "1110", "three of four cans"], [3, "bus", "110", "desert, two of three cans"], [5, "bus", "110", "desert, two of three cans"], [5, "truck", "110", "desert, two of three cans"], [5, "sport", "110", "desert, two of three cans"]]) {
      again(lv, id); G.reason = ""; auto.d = 0; const known = new Set(); let k = 0, low = 100; await run(() => { for (const f of G.road.fuels) if (!known.has(f.n)) { known.add(f.n); if (pat[k++ % pat.length] === "0") f.took = true; } low = Math.min(low, G.fuel); }, 30000); const dry = !pat.includes("11"); ok(dry ? G.reason === "fuel" : G.state === "won", `${LEVELS[lv].km} km, ${id}, ${name}: ${G.state} ${G.reason} at ${(G.car.at.s / 1000).toFixed(1)} km, lowest fuel ${low.toFixed(0)}`);
    }
    for (const id of IDS) if (want("ten")) { D.done = [false, false, false]; again(0, id); const t = performance.now(); await run(null, 3000); ok(G.state === "won" && D.done[0], `${id}: full real 10 km, ${G.state} ${G.reason} at ${(G.car.at.s / 1000).toFixed(2)} km, game time ${(G.time / 60).toFixed(1)} min (${((performance.now() - t) / 1000).toFixed(1)} s)`); }
    if (want("long")) for (const lv of [1, 2]) {
      again(lv, "jeep"); G.reason = ""; const t = performance.now(), mem = [], shake = [[], []]; let gap = 0, step1 = 0, hi = 0, pv = 0, wet = 0, fog = 0, next = 5000, farO = 0, lp = null;
      const watch = () => {
        const c = G.car, s = c.at.s, w = G.road.weather(s); wet += w.rain > .5; fog += w.fog > .5; if (s > 0) { const n0 = Math.floor(c.n / CH); for (let k = 0; k <= 3; k++) if (!world.chunks.some(h => h.c === n0 + k)) gap++; }
        const ay = Math.abs(c.v.y - pv); pv = c.v.y; if (s > 1000 && s < 6000) shake[0].push(ay); if (s > G.road.len - 6000) shake[1].push(ay); farO = Math.max(farO, Math.abs(c.p.x - O.x), Math.abs(c.p.z - O.z));
        if (lp) step1 = Math.max(step1, Math.abs(c.p.distanceTo(lp) - c.v.length() / 60)); lp = (lp || new V3()).copy(c.p); hi = Math.max(hi, G.road.pts.length);
        if (s > next && s < G.road.len - 1500) { next += 400; draw(1 / 60); mem.push([renderer.info.memory.geometries, renderer.info.memory.textures, scene.children.length, G.road.pts.length, G.road.feats.length + G.road.fuels.length + G.road.falls.length + G.road.gusts.length]); } return false;
      };
      await run(watch, 30000); const km = LEVELS[lv].km, half = mem.length >> 1, top = l => [0, 1, 2, 3, 4].map(i => Math.max(...l.map(m => m[i]))), m0 = top(mem.slice(0, half)), m1 = top(mem.slice(half)), rms = a => Math.sqrt(a.reduce((p, v) => p + v * v, 0) / Math.max(1, a.length)); ok(G.state === "won", `${km} km run: ${G.state} ${G.reason} at ${(G.car.at.s / 1000).toFixed(2)} km, game time ${(G.time / 60).toFixed(0)} min (${((performance.now() - t) / 1000).toFixed(0)} s), rain ${(wet / 3600).toFixed(0)} min, fog ${(fog / 3600).toFixed(0)} min`);
      ok(gap === 0, "no gaps in the road: " + gap); ok(hi < 900 && m1[0] <= m0[0] + 4 && m1[1] <= m0[1] + 8 && m1[2] === m0[2], `no growth, first half → second half: geometry ${m0[0]}→${m1[0]}, textures ${m0[1]}→${m1[1]}, objects ${m0[2]}→${m1[2]}, road points at most ${hi}, items ${m0[4]}→${m1[4]}`);
      ok(rms(shake[1]) < rms(shake[0]) * 1.6 + .02 && step1 < .2 && farO < 700, `no shaking: start ${rms(shake[0]).toFixed(4)}, end ${rms(shake[1]).toFixed(4)}, largest jump ${step1.toFixed(3)} m, furthest from origin ${farO.toFixed(0)} m`);
      if (performance.memory) say("     JS memory MB " + (performance.memory.usedJSHeapSize / 1e6).toFixed(0));
    }
  } catch (e) { ok(false, e.stack); }
  try { localStorage.removeItem(KEY); } catch (e) { } home(); draw(.016); say(bad ? bad + " failed" : "all passed"); document.title = bad ? "SELFTEST FAIL" : "SELFTEST PASS"; document.body.dataset.log = log.join("\n");
}
