"use strict";
// The three vehicles, drawn from simple shapes, with paint and parts the player can change.
const PAINTS = ["#d5352b", "#e58a1f", "#e8c53a", "#5f7d3a", "#2c9a8b", "#2f7fb5", "#7a4a9c", "#ece7da", "#26282b"], RIMS = ["#c9cdd0", "#dba63c", "#2a2a2c", "#d5352b"];
const PARTS = { lamps: "ភ្លើងលើដំបូល", flag: "ទង់ដ៏អស្ចារ្យ", luggage: "អីវ៉ាន់គ្រួសារ", stripe: "ឆ្នូតលឿន" };

// filled in by vehicles.js for the vehicles that are not like a car
// WHEELS and LAMPS are for the finely made vehicles (car-*.js): their own wheel, and where the lamps glow
const WHEELS = {}, LAMPS = {}, HANDLEBAR = {}, SINGLE = {}, MATE_AT = {}, DRIVE_POSE = {}, SHADOW = {}, PARCEL = {};

// one set of shapes per material
const kit = () => ({ paint: new Build(0), chrome: new Build(0), matte: new Build(0), lamp: new Build(0), tail: new Build(0), glass: new Build(0), rubber: new Build(0), leather: new Build(0), alloy: new Build(0), lens: new Build(0), brake: new Build(0), indL: new Build(0), indR: new Build(0) });
// "high" is the height above the road of every point, for the dirt on the paint; lift is where the part's own zero lies
function meshes(k, parent, lift = 0) { for (const [n, b] of Object.entries(k)) if (b.p.length) { const clear = SEE_THROUGH.includes(n), m = b.mesh(CAR[n], !clear); if (clear) { m.renderOrder = 1; m.receiveShadow = false; } m.geometry.setAttribute("high", new T.Float32BufferAttribute(b.p.filter((_, i) => i % 3 === 1).map(y => y + lift), 1)); parent.add(m); } return parent; }
const LEATHER = "#5a3721", BLACK = "#17181a", STEEL = "#c4c9cd", LENS = "#fff6d8", RED_LENS = "#c4140c", CREAM = "#ece7da";
// a part on its own hinge: draw it with vehicle numbers, and it turns about (x, y, z)
function pivot(x, y, z, k) { for (const b of Object.values(k)) for (let i = 0; i < b.p.length; i += 3) { b.p[i] -= x; b.p[i + 1] -= y; b.p[i + 2] -= z; } const o = meshes(k, new T.Group(), y); o.position.set(x, y, z); return o; }
// a round lamp looking forward
function headlight(k, x, y, z, r) { k.chrome.add(turned([[-r * 1.3, 0], [-r * 1.1, r * .7], [-r * .5, r * 1.02], [0, r * 1.18], [r * .12, r * 1.02], [0, r * .95]], 20), STEEL, x, y, z, 0, -Math.PI / 2, 0); k.lamp.add(BALL, LENS, x, y, z - r * .08, 0, 0, 0, r * .95, r * .95, r * .38); }
const mirror = (k, s, x, y, z, color) => { k.matte.add(pipe([[s * (x - .16), y - .08, z + .06], [s * x, y, z]], .018, 6), BLACK); k.paint.add(rbox(.2, .14, .1, .045), color, s * (x + .05), y + .02, z); k.chrome.add(rbox(.16, .1, .012, .004), "#dfe8ee", s * (x + .05), y + .02, z - .053); };
const plate = (k, y, z, ry = 0) => { k.matte.add(rbox(.46, .13, .02, .008), "#f4f1e6", 0, y, z, 0, ry); for (let i = 0; i < 6; i++) k.matte.add(rbox(.035, .065, .008, .003), "#1d3c78", -.147 + i * .054 + (i > 2 ? .024 : 0), y, z + (ry ? -.013 : .013), 0, ry); };

function steeringWheel(x, y, z) {
  const o = new T.Group(), turn = new T.Group(), k = kit(), col = kit(); o.position.set(x, y, z); o.rotation.x = .42;
  k.matte.add(new T.TorusGeometry(.17, .021, 8, 28), "#221a15").add(rbox(.32, .028, .018, .008), BLACK, 0, -.01, 0).add(rbox(.028, .15, .018, .008), BLACK, 0, -.09, 0); k.chrome.add(BALL, STEEL, 0, -.01, -.005, 0, 0, 0, .045, .045, .02);
  col.matte.add(pipe([[0, 0, .01], [0, -.02, .3]], .025), BLACK); meshes(col, o); o.add(meshes(k, turn)); o.turn = turn; return o;
}

// each vehicle's file (car-*.js) fills these through addVehicle
const SEATS = {}, WHEEL_AT = {}, HINGE = {}, DOOR = {}, BODY = {}, MODEL = {};
function carMesh(id, look, lite) {
  lite = lite || (typeof LOW !== "undefined" && (LOW || D.quality === "low"));
  const c = SPECS[id], g = new T.Group(), body = new T.Group(), k = kit(), dk = kit(), tk = kit();
  BODY[id](k, look, look.paint, dk, tk, lite);
  if (look.flag) { const [x, y, z] = VIEW[id].flag; k.chrome.add(cyl(.018, .018, 1.3, 8), STEEL, x, y + .6, z); k.matte.add(cone(.3, .75, 3), "#e58a1f", x, y + 1.02, z - .42, -Math.PI / 2, 0, 0, .1, 1, 1); }
  meshes(k, body); if (MODEL[id]) MODEL[id](body, look, lite); g.top = meshes(tk, new T.Group()); body.add(g.top); g.door = pivot(...HINGE[id], dk); body.add(g.door); g.open = 0;
  const bar = HANDLEBAR[id]; g.steering = bar ? handlebar(bar[0], bar[1], bar[2], look.paint, bar[3]) : steeringWheel(...WHEEL_AT[id]); body.add(g.steering);
  const [size, ...spot] = PARCEL[id], box = parcelShape(size).mesh(); box.position.set(...spot); body.add(box); g.parcel = box;
  g.blob = blob(...SHADOW[id]); body.add(g.blob); body.position.y = -c.h; g.add(body); g.body = body;
  g.seat = SEATS[id]; const [sx, sy, sz] = g.seat; g.mateAt = MATE_AT[id] || [-sx, sy, sz]; g.pose = DRIVE_POSE[id] || SIT; g.one = SINGLE[id];
  g.wheels = []; for (let i = 0; i < 4; i++) { const o = WHEELS[id](i % 2 ? -1 : 1, c, look.rim, lite); g.add(o); g.wheels.push(o); if (g.one && g.one.hide.includes(i)) o.visible = false; }
  // brake lamps and indicators light up for this vehicle only
  g.own = {}; g.traverse(o => { const n = o.isMesh && OWN_LIGHT.find(n => o.material === CAR[n]); if (n) o.material = g.own[n] || (g.own[n] = CAR[n].clone()); });
  g.glow = new T.Group(); const lamps = LAMPS[id]; if (lamps) for (const s of [-1, 1]) { for (const [x, y, z] of lamps.head) g.glow.add(glow("#fff1cf", .75, s * x, y, z)); for (const [x, y, z] of lamps.tail) g.glow.add(glow("#ff2a12", .42, s * x, y, z)); } g.glow.visible = false; body.add(g.glow);
  return g;
}
function freeMesh(g) { g.traverse(o => { if (o.isMesh && o.geometry !== PLANE && o.geometry !== BOX) o.geometry.dispose(); if (o.isSprite) o.material.dispose(); }); for (const m of Object.values(g.own || {})) m.dispose(); }
const SIT = { hipx: -.12, tx: .12, aLx: -1.05, aLz: .05, aRx: -1.05, aRz: -.05, fL: -.5, fR: -.5, lLx: -1.45, lRx: -1.45, sL: 1.2, sR: 1.2, y: 0 };
function showCar(g, car, bob = 0) {
  g.position.set(car.p.x - O.x, car.p.y, car.p.z - O.z); g.quaternion.copy(car.q);
  if (VIEW[car.id].astride) { const lean = clamp(Math.atan(car.fwd * Math.abs(car.fwd) * Math.tan(car.steer) / (car.c.wb * 2 * G9)), -.6, .6); g.quaternion.multiply(_q.setFromAxisAngle(_ax.set(0, 0, 1), -lean)); g.position.addScaledVector(car.X, Math.sin(lean) * car.c.h); }
  for (let i = 0; i < 4; i++) { const o = car.wheels[i], w = g.wheels[i]; w.position.set(g.one && g.one.mid.includes(i) ? 0 : o.x, car.ay - (car.c.rest - o.comp), o.z); w.rotation.y = o.f ? car.steer : 0; w.tire.rotation.x = o.spin % 6.2832; }
  g.parcel.rotation.z = -bob * .25; g.door.rotation.y = -g.open * 1.1; if (g.steering.bars) g.steering.turn.rotation.y = car.steer; else g.steering.turn.rotation.z = -car.steer * 2.6; g.blob.visible = car.wheels.some(w => w.on);
  if (g.own.brake) g.own.brake.emissiveIntensity = car.braking ? 2.4 : .3;
  const blink = performance.now() % 700 < 380 && Math.abs(car.steer) > .09 && Math.abs(car.fwd) < 16 && Math.abs(car.fwd) > 1;
  for (const [n, side] of [["indL", 1], ["indR", -1]]) if (g.own[n]) g.own[n].emissiveIntensity = blink && car.steer * side > 0 ? 2.2 : .12;
  g.glow.visible = typeof scene !== "undefined" && !!scene.fog && scene.fog.far < 620;  // soft glow when the air is thick
}
