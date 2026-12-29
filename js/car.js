"use strict";
// How the vehicles move: one solid body on four springs, with tyres that grip and then slide.
const SPECS = {
  truck: { name: "ឡានដឹកទំនិញចាស់", tip: "ធ្ងន់ យោលទៅយោលមក ហើយចូលចិត្តក្រឡាប់", m: 3800, top: 25, push: 15500, brake: 27000, h: 1.12, tx: .98, wb: 1.95, rad: .5, rest: .46, hz: 1.12, zeta: .2, roll: .18, mu: .82, muR: .84, peak: .15, lift: .1, steer: .52, rate: 2.1, limit: .92, burn: 27, wind: 1.25, box: [1.12, -.55, 1.35, 3.0], drive: [0, 1], colors: "#2f7fb5" },
  jeep: { name: "ជីបឡើងភ្នំ", tip: "ស៊ីផ្លូវល្អ បើកងាយជាងគេ", m: 1650, top: 33, push: 9800, brake: 17000, h: .74, tx: .82, wb: 1.3, rad: .43, rest: .38, hz: 1.65, zeta: .38, roll: .35, mu: 1.02, muR: 1.05, peak: .13, lift: .16, steer: .58, rate: 3.4, limit: 1.05, burn: 26, wind: .95, box: [.88, -.32, 1.1, 1.95], drive: [.5, .5], colors: "#5f7d3a" },
  sport: { name: "ឡានប្រណាំង", tip: "លឿនណាស់ តែរអិលដូចត្រីអណ្តែង", m: 1220, top: 56, push: 10400, brake: 15500, h: .43, tx: .84, wb: 1.32, rad: .34, rest: .2, hz: 2.5, zeta: .5, roll: .5, mu: 1.04, muR: .95, peak: .1, lift: .05, steer: .56, rate: 4.4, limit: 1.18, burn: 30, wind: .6, box: [.92, -.24, .72, 2.1], drive: [0, 1], colors: "#d5352b" },
  tuktuk: { name: "កង់បី", tip: "តូច តែលឿន! ហ្វ្រាំងឱ្យមុនផ្លូវកោង ហើយខ្លាចខ្យល់", m: 640, top: 72, cap: 160 / 3.6, push: 6000, brake: 7600, h: .6, tx: .72, wb: 1.05, rad: .28, rest: .24, hz: 1.9, zeta: .4, roll: .5, mu: .98, muR: 1.02, peak: .13, lift: .08, steer: .56, rate: 3.2, limit: .98, burn: 25, wind: 1.1, box: [.76, -.22, 1.4, 1.8], drive: [0, 1], colors: "#2c9a8b" },
  bus: { name: "ឡានក្រុង", tip: "ធ្ងន់ណាស់ ហ្វ្រាំងឱ្យមុន ហើយបត់យឺតៗ", m: 6500, top: 27, push: 25000, brake: 44000, h: 1.2, tx: 1.05, wb: 2.5, rad: .48, rest: .42, hz: 1.3, zeta: .3, roll: .35, mu: .88, muR: .92, peak: .15, lift: .1, steer: .55, rate: 1.8, limit: .9, burn: 28, wind: 1.2, box: [1.22, -.55, 1.7, 3.85], drive: [0, 1], colors: "#e8c53a" },
  moto: { name: "ម៉ូតូ", tip: "ស្រាល រហ័ស ផ្អៀងពេលបត់ ហើយខ្យល់រុញងាយ", m: 230, top: 36, push: 1900, brake: 2900, h: .55, tx: .55, wb: .72, rad: .31, rest: .22, hz: 2.0, zeta: .45, roll: .5, mu: 1.02, muR: 1.06, peak: .12, lift: .06, steer: .55, rate: 4.2, limit: 1.0, burn: 24, wind: 1.05, box: [.56, -.25, .9, 1.1], drive: [0, 1], colors: "#d5352b" }
};
const tyre = x => { const a = Math.abs(x), v = a < 1 ? 1.5 * a - .5 * a * a * a : Math.max(.74, 1 - (a - 1) * .07); return x < 0 ? -v : v; };

class Car {
  constructor(id) {
    const c = this.c = SPECS[id]; this.id = id; this.p = new V3(); this.v = new V3(); this.q = new T.Quaternion(); this.w = new V3();
    const w2 = c.tx * 2.1, H = c.box[2] - c.box[1], L = c.box[3] * 2; this.I = [c.m / 12 * (H * H + L * L), c.m / 12 * (w2 * w2 + L * L), c.m / 12 * (w2 * w2 + H * H) * 1.25];
    this.k = c.m / 4 * (6.283 * c.hz) ** 2; this.cd = 2 * c.zeta * Math.sqrt(this.k * c.m / 4); const sag = c.m * G9 / 4 / this.k; this.ay = c.rest + c.rad - sag - c.h;
    this.wheels = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => ({ x: x * c.tx, z: z * c.wb, f: z > 0, comp: sag, spin: 0, slip: 0, on: true, y: 0 }));
    this.steer = 0; this.n = 0; this.X = new V3(); this.Y = new V3(); this.Z = new V3(); this.F = new V3(); this.M = new V3(); this.load = 0; this.fwd = 0; this.air = 0; this.bump = 0; this.at = {}; this.g = {};
  }
  put(road, s, d) {
    const o = road.place(s, d), g = Math.atan(road.at(nOf(s)).g); this.n = nOf(s); this.p.set(o.x, o.y + this.c.h, o.z); this.v.set(0, 0, 0); this.w.set(0, 0, 0); this.steer = 0; this.q.setFromEuler(new T.Euler(-g, o.h, 0, "YXZ")); this.axes(); this.where(road);
  }
  axes() { this.X.set(1, 0, 0).applyQuaternion(this.q); this.Y.set(0, 1, 0).applyQuaternion(this.q); this.Z.set(0, 0, 1).applyQuaternion(this.q); }
  where(road) { road.ground(this.p.x, this.p.z, this.n, this.at); this.n = this.at.n; }
  push(fx, fy, fz, rx, ry, rz) { const F = this.F, M = this.M; F.x += fx; F.y += fy; F.z += fz; M.x += ry * fz - rz * fy; M.y += rz * fx - rx * fz; M.z += rx * fy - ry * fx; }
  maxSteer(mu) { const v = Math.max(Math.abs(this.fwd), 1), c = this.c; return Math.min(c.steer, Math.atan(c.wb * 2 * mu * G9 * c.limit / (v * v)) + c.peak * .75); }
  // input: gas 0..1, brake 0..1, steer -1..1 (+ is left), hand. env: grip, wind (sideways push), engine on
  step(dt, input, road, env) {
    const c = this.c, { X, Y, Z, p, v, w, F, M, g } = this; this.axes(); F.set(0, -c.m * G9, 0); M.set(0, 0, 0);
    const fwd = this.fwd = v.dot(Z), speed = v.length(), mu0 = c.mu * env.grip;
    const goal = clamp(input.steer, -1, 1) * this.maxSteer(mu0), st = c.rate * dt * .5; this.steer += clamp(goal - this.steer, -st, st);
    let drive = 0, brake = 0; const back = input.brake > 0 && fwd < 1.2 && !input.gas;
    if (env.engine) { if (back) drive = -c.push * .45 * input.brake * clamp(1 + fwd / 6, 0, 1); else if (input.gas && !(fwd >= c.cap)) drive = c.push * input.gas * (fwd < 0 ? 1 : clamp((1 - (fwd / c.top) ** 2) * Math.min(1, 9 / Math.max(fwd, 1) + .32), 0, 1)); }
    if (input.brake && !(back && env.engine)) brake = c.brake * input.brake; if (input.gas && fwd < -1) brake = c.brake * .6; if (!input.gas && !input.brake) brake = c.m * .35; if (!env.engine) brake = Math.max(brake, c.m * 1.6); if (env.hold) brake = c.brake;
    this.braking = (input.brake > 0 && !back) || !!input.hand;
    const cs = Math.cos(this.steer), sn = Math.sin(this.steer), wh = this.wheels, L = c.rest + c.rad; let touching = 0, drag0 = 0; this.load = 0;
    for (let i = 0; i < 4; i++) {
      const o = wh[i], ax = X.x * o.x + Y.x * this.ay + Z.x * o.z, ay = X.y * o.x + Y.y * this.ay + Z.y * o.z, az = X.z * o.x + Y.z * this.ay + Z.z * o.z, px = p.x + ax - Y.x * L, pz = p.z + az - Y.z * L;
      road.ground(px, pz, this.n, g); const yn = Y.x * g.nx + Y.y * g.ny + Y.z * g.nz; o.on = false; o.slip *= .9;
      if (yn < .25) { o.comp = 0; continue; }
      const t = -((px - p.x - ax) * g.nx + (g.y - p.y - ay) * g.ny + (pz - p.z - az) * g.nz) / yn, comp = L - t;
      if (comp <= 0 || comp > L + 1.5) { o.comp = Math.max(0, o.comp - dt * 2); o.spin += fwd / c.rad * dt; continue; }
      const rx = ax - Y.x * t, ry = ay - Y.y * t, rz = az - Y.z * t, vx = v.x + w.y * rz - w.z * ry, vy = v.y + w.z * rx - w.x * rz, vz = v.z + w.x * ry - w.y * rx, vn = vx * g.nx + vy * g.ny + vz * g.nz;
      let N = this.k * comp - this.cd * vn * (vn > 0 ? 1.2 : .9) + (comp - wh[i ^ 1].comp) * this.k * c.roll; if (comp > c.rest) N += (comp - c.rest) * this.k * 7;
      drag0 += SURF[g.sur].drag / 4; o.comp = Math.min(comp, c.rest); N = clamp(N, 0, c.m * G9 * 2.5); o.on = true; touching++; this.load += N;
      let fx = Z.x, fy = Z.y, fz = Z.z; if (o.f) { fx = Z.x * cs + X.x * sn; fy = Z.y * cs + X.y * sn; fz = Z.z * cs + X.z * sn; }
      let q = fx * g.nx + fy * g.ny + fz * g.nz; fx -= g.nx * q; fy -= g.ny * q; fz -= g.nz * q; q = 1 / Math.hypot(fx, fy, fz); fx *= q; fy *= q; fz *= q;
      const sx = g.ny * fz - g.nz * fy, sy = g.nz * fx - g.nx * fz, sz = g.nx * fy - g.ny * fx, vl = vx * fx + vy * fy + vz * fz, vs = vx * sx + vy * sy + vz * sz;
      const lock = input.hand && !o.f, mu = (o.f ? c.mu : c.muR) * env.grip * (g.dirt ? .84 : 1) * (g.br ? .95 : 1) * SURF[g.sur].grip, max = N * mu + .01, hold = c.m / 4 / dt * .35;
      let fl = drive * c.drive[o.f ? 0 : 1] / 2, bf = brake * (o.f ? .3 : .2) + (lock ? c.brake * .35 : 0); { const most = max * (g.sur ? .8 : .93); if (fl > most) fl = most; }  // a little help so power does not simply spin the wheels
      bf = Math.min(bf, max * .9, Math.abs(vl) * hold); fl = clamp(fl - Math.sign(vl) * bf, -max, max);
      const a = Math.atan2(vs, Math.abs(vl) + 1.2) / c.peak; let ft = -tyre(a) * max * Math.sqrt(Math.max(.12, 1 - (fl / max) ** 2 * .8)) * (lock ? .55 : 1); ft = clamp(ft, -Math.abs(vs) * hold, Math.abs(vs) * hold);
      this.push(g.nx * N + fx * fl + sx * ft, g.ny * N + fy * fl + sy * ft, g.nz * N + fz * fl + sz * ft, rx + Y.x * c.lift, ry + Y.y * c.lift, rz + Y.z * c.lift);
      o.spin += (lock ? 0 : vl) / c.rad * dt; o.slip = Math.max(o.slip, (Math.abs(a) - .9) * Math.min(1, speed / 6));
    }
    this.air = touching ? 0 : this.air + dt; this.touching = touching; this.bump *= .9;
    const [bx, lo, hi, bz] = c.box;
    for (let i = 0; i < 8; i++) {  // the body itself touching the ground or the rock wall
      const lx = i & 1 ? bx : -bx, ly = i & 2 ? hi : lo, lz = i & 4 ? bz : -bz, rx = X.x * lx + Y.x * ly + Z.x * lz, ry = X.y * lx + Y.y * ly + Z.y * lz, rz = X.z * lx + Y.z * ly + Z.z * lz;
      road.ground(p.x + rx, p.z + rz, this.n, g); const vx = v.x + w.y * rz - w.z * ry, vy = v.y + w.z * rx - w.x * rz, vz = v.z + w.x * ry - w.y * rx;
      if (g.wall && g.over > .3) {
        const nx = Math.cos(g.h) * g.side, nz = -Math.sin(g.h) * g.side, vn = vx * nx + vz * nz, N = clamp(c.m * (70 * Math.min(g.over - .3, 1.2) - 7 * vn), 0, c.m * 90); if (N > 0) { const f = Math.min(.35 * N, speed * c.m * 4) / (speed + .1); this.push(nx * N - vx * f, -vy * f, nz * N - vz * f, rx, ry * .35, rz); this.bump = Math.max(this.bump, Math.min(1, -vn / 8)); }
      }
      const pen = (g.y - p.y - ry) * g.ny; if (pen <= 0 || pen > 3) continue;
      const vn = vx * g.nx + vy * g.ny + vz * g.nz, N = clamp(c.m * (110 * pen - 6 * vn), 0, c.m * 60), f = Math.min(.5 * N, speed * c.m * 4) / (speed + .1); this.bump = Math.max(this.bump, Math.min(1, -vn / 8));
      this.push(g.nx * N - vx * f, g.ny * N - vy * f, g.nz * N - vz * f, rx, ry, rz);
    }
    const drag = c.m * (.012 + drag0 * G9 * Math.min(1, speed / 3)) + speed * speed * .42; if (speed > .3) { F.x -= v.x / speed * drag; F.y -= v.y / speed * drag; F.z -= v.z / speed * drag; }
    if (env.wind) { const f = env.wind * c.wind * c.m; this.push(-Math.cos(this.at.h) * f, 0, Math.sin(this.at.h) * f, 0, .25, 0); }
    v.addScaledVector(F, dt / c.m);
    const mx = M.dot(X) / this.I[0], my = M.dot(Y) / this.I[1], mz = M.dot(Z) / this.I[2]; w.addScaledVector(X, mx * dt).addScaledVector(Y, my * dt).addScaledVector(Z, mz * dt);
    w.multiplyScalar(1 - .25 * dt); w.addScaledVector(Y, -w.dot(Y) * .7 * dt); if (w.lengthSq() > 64) w.setLength(8);
    p.addScaledVector(v, dt); const a = w.length() * dt; if (a > 1e-9) { _q.setFromAxisAngle(_ax.copy(w).normalize(), a); this.q.premultiply(_q).normalize(); }
    this.axes(); this.where(road);
  }
  // a round rock or gate post against the body. Returns how hard it hit.
  knock(o, mass) {
    const [bx, lo, hi, bz] = this.c.box, dx = o.x - this.p.x, dy = o.y - this.p.y, dz = o.z - this.p.z; if (dx * dx + dy * dy + dz * dz > 40) return 0;
    const lx = clamp(dx * this.X.x + dy * this.X.y + dz * this.X.z, -bx, bx), ly = clamp(dx * this.Y.x + dy * this.Y.y + dz * this.Y.z, lo, hi), lz = clamp(dx * this.Z.x + dy * this.Z.y + dz * this.Z.z, -bz, bz);
    const rx = this.X.x * lx + this.Y.x * ly + this.Z.x * lz, ry = this.X.y * lx + this.Y.y * ly + this.Z.y * lz, rz = this.X.z * lx + this.Y.z * ly + this.Z.z * lz; let nx = rx - dx, ny = (ry - dy) * .35, nz = rz - dz; const l = Math.hypot(nx, ny, nz); if (l > o.r || l < 1e-6) return 0;
    nx /= l; ny /= l; nz /= l; const w = this.w, v = this.v, vx = v.x + w.y * rz - w.z * ry - (o.vx || 0), vy = v.y + w.z * rx - w.x * rz - (o.vy || 0), vz = v.z + w.x * ry - w.y * rx - (o.vz || 0), vn = vx * nx + vy * ny + vz * nz, inv = mass ? 1 / mass : 0, share = inv ? inv / (inv + 1 / this.c.m) : 0;
    this.p.x += nx * (o.r - l) * (1 - share); this.p.z += nz * (o.r - l) * (1 - share); if (mass) { o.x -= nx * (o.r - l) * share; o.z -= nz * (o.r - l) * share; }
    if (vn >= 0) return 0; const cx = ry * nz - rz * ny, cy = rz * nx - rx * nz, cz = rx * ny - ry * nx, lxr = cx * this.X.x + cy * this.X.y + cz * this.X.z, lyr = cx * this.Y.x + cy * this.Y.y + cz * this.Y.z, lzr = cx * this.Z.x + cy * this.Z.y + cz * this.Z.z;
    const j = -1.25 * vn / (1 / this.c.m + inv + lxr * lxr / this.I[0] + lyr * lyr / this.I[1] + lzr * lzr / this.I[2]);
    v.x += nx * j / this.c.m; v.y += ny * j / this.c.m; v.z += nz * j / this.c.m; w.addScaledVector(this.X, lxr * j / this.I[0]).addScaledVector(this.Y, lyr * j / this.I[1]).addScaledVector(this.Z, lzr * j / this.I[2]);
    if (mass) { o.vx -= nx * j * inv; o.vy -= ny * j * inv; o.vz -= nz * j * inv; } return -vn;
  }
}
const _ax = new V3();

// The automatic driver, used by the test.
function autopilot(car, road, G, out) {
  const s = car.at.s, v = Math.max(car.fwd, 0), c = car.c, mu = c.mu * G.env.grip; let want = 0;
  for (const f of road.fuels) { const ds = sOf(f.n) - s; if (ds > -2 && ds < 70 && !f.took) want = f.d; }
  for (const f of road.falls) { const ds = sOf(f.n) - s; if (f.state < 2 && ds > -5 && ds < 90) want = -Math.sign(f.list[0].d) * 1.6; }
  // rocks and things on the road: look at all of them together and take the clear line nearest to the one we wanted
  const near = []; for (const o of G.rocks) { const e = road.ground(o.x, o.z, car.n, {}), ds = e.s - s; if (ds > -5 && ds < 60 && Math.abs(e.d) < e.w + 1.2) near.push({ d: e.d, r: o.r, w: e.w }); }
  let thing = false, first; for (const o of road.obs) { const ds = sOf(o.n) - s; if (ds > -4 && ds < 30 + v * 1.6 && Math.abs(o.d) < 7 && (first === undefined || ds < first + 14)) { if (!thing) first = ds; near.push({ d: o.d, r: o.r, w: road.at(o.n).w }); thing = true; } }  // one group at a time, or two sides leave no way through
  if (near.length) { const edge = Math.min(...near.map(q => q.w)) - c.tx / 2 - .5, clear = d => Math.min(...near.map(q => Math.abs(d - q.d) - q.r - c.box[0])); let best = want, score = -1e9;
    for (let d = -edge; d <= edge; d += .2) { const k = Math.min(clear(d), .7) * 10 - Math.abs(d - want) * .5 - Math.abs(d - (out.d || 0)) * .3; if (k > score) { score = k; best = d; } } want = best; }
  out.d = lerp(out.d || 0, want, near.length ? .06 : .03);
  const L = 5 + v * .5, t = road.place(s + L, out.d), dx = t.x - car.p.x, dz = t.z - car.p.z, lx = dx * car.X.x + dz * car.X.z, lz = dx * car.Z.x + dz * car.Z.z, kap = 2 * lx / (lx * lx + lz * lz);
  out.steer = clamp((Math.atan(kap * c.wb * 2) * 1.15) / car.maxSteer(mu), -1, 1);
  const wet = G.env.grip < .95; let max = s < 10 ? 7 : wet ? Math.min(c.top * .4, 16) : (c.cap || c.top) * .8; const grip = Math.min(mu, c.tx / c.h * .8) * G9 * (wet ? .36 : .5);
  let slip = 1; for (let i = 0; i < 44; i++) { const p = road.at(car.n + i), k = Math.abs(p.k); slip = Math.min(slip, SURF[p.sur || 0].grip); const vi = Math.sqrt(grip * SURF[p.sur || 0].grip / Math.max(k, .001)); max = Math.min(max, Math.sqrt(vi * vi + 2 * mu * slip * 3 * Math.max(0, i * DS - 4))); }
  if (road.flat) max = Math.min(max, thing ? (slip < .5 ? 13 : 19) : slip < .5 ? 13 : slip < .9 ? 21 : 38);  // loose ground: an easy pace
  for (const o of G.rocks) if (Math.hypot(o.x - car.p.x, o.z - car.p.z) < 40) max = Math.min(max, 11);
  for (const f of road.falls) { const ds = sOf(f.n) - s; if (f.state < 3 && ds > -5 && ds < 90) max = Math.min(max, wet ? 11 : 15); }
  out.gas = v < max ? clamp((max - v) * .6, .1, road.flat && v > 9 ? (SURF[car.at.sur || 0].grip < .5 ? .3 : .55) : 1) : 0; out.brake = v > max + .6 ? clamp((v - max) * .35, 0, wet ? .5 : 1) : 0; out.hand = false;
  out.still = !(out.back > 0) && Math.abs(car.fwd) < .4 && s > 0 ? (out.still || 0) + 1 : 0; if (out.still > 120) { out.still = 0; out.back = 90; } if (out.back > 0 && car.fwd < -.5 && Math.abs(car.at.d) > road.at(car.n).w - 1.2 && car.at.d * (car.at.d - (out.was ?? car.at.d)) > 0) out.back = 0; out.was = car.at.d; if (out.back > 0) { out.back--; out.gas = 0; out.brake = 1; out.steer = -out.steer; } return out;  // nose against the wall: back out
}
