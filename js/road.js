"use strict";
// The endless road. It is made point by point from a seed, and only the part near the player is kept.
// n = point number, s = metres from the start line, d = metres to the right of the middle, k = bend (+ is left).
const DS = 2.5, S0 = -250, CH = 40, G9 = 9.81;
const nOf = s => Math.round((s - S0) / DS), sOf = n => S0 + n * DS;
const LEVELS = [{ km: 10, seed: 1101, hard: 0, name: "ផ្លូវក្មេងស្រុក" }, { km: 50, seed: 5207, hard: .3, name: "ផ្លូវពពក" }, { km: 100, seed: 9313, hard: .5, name: "ផ្លូវកំពូលភ្នំ" }];

function profile(dd, u) { return u > 0 ? u * (34 * (1 - Math.exp(-dd / 12)) + dd * .9) : u * (60 * (1 - Math.exp(-dd / 10)) + dd * 1.1); }

class Road {
  constructor(level) {
    this.level = level; this.len = level.km * 1000; this.r = rng(level.seed); this.base = 0; this.pts = [];
    this.x = 0; this.z = 0; this.y = 95; this.h = 0; this.g = 0; this.b = 0; this.w = 4.3; this.fl = [1.2, 1.2]; this.u = [1, -1]; this.mode = [1, -1]; this.modeLeft = 0;
    this.seg = { type: "start", left: Math.round((40 - S0) / DS), k: 0, w: 4.4 };
    this.nextBridge = 650; this.nextTemple = 330; this.nextFuel = 700; this.nextRock = 1100; this.nextGust = level.km > 10 ? 2500 : 4000; this.nextSign = 180;
    this.feats = []; this.fuels = []; this.falls = []; this.gusts = []; this.hit = {};
    this.feats.push({ type: "gate", n: nOf(12) });
  }
  get end() { return this.base + this.pts.length; }
  at(n) { return this.pts[clamp(n - this.base, 0, this.pts.length - 1)]; }
  need(n) { while (this.end <= n) this.grow(); }
  drop(n) {  // forget everything before point n
    const k = n - this.base; if (k < CH) return; this.pts.splice(0, k); this.base = n;
    for (const key of ["feats", "fuels", "falls", "gusts"]) this[key] = this[key].filter(f => f.n > n);
  }
  segment(s) {
    const r = this.r, prog = clamp(s / this.len, 0, 1), hard = clamp(this.level.hard + prog * .5, 0, 1), n = this.end;
    if (s > this.len - 160) { this.feats.push({ type: "gate", n: nOf(this.len) }, { type: "goal", n: nOf(this.len + 26) }); return { type: "end", left: 1e9, k: 0, w: 4.4 }; }
    if (this.modeLeft-- <= 0) { const q = r(); this.mode = q < .43 ? [1, -1] : q < .86 ? [-1, 1] : q < .95 ? [-1, -1] : [1, 1]; this.modeLeft = 2 + Math.floor(r() * 4); }
    if (s > this.nextTemple) {
      this.nextTemple = s + 1500 + r() * 2200; const side = r() < .5 ? 0 : 1, left = 34; this.mode = side ? [r() < .5 ? 1 : -1, 1] : [1, r() < .5 ? 1 : -1]; this.modeLeft = 1;
      this.feats.push({ type: "temple", n: n + 18, side }); if (r() < .6) this.feats.push({ type: "gate", n: n + 3 });
      return { type: "temple", left, k: 0, w: 4.3, side };
    }
    if (s > this.nextBridge) {
      this.nextBridge = s + 900 + r() * 1700; const left = 26 + Math.floor(r() * 18); this.modeLeft = 1;
      return { type: "bridge", left, total: left, k: 0, w: lerp(3.7, 3.1, hard) };
    }
    const w = lerp(4.3, 3.35, clamp(hard * .7 + r() * .4, 0, 1));
    if (this.seg.type !== "road" && this.seg.type !== "bend" || this.seg.type === "bend" && r() < lerp(.75, .4, hard)) return { type: "road", left: Math.round((25 + r() * lerp(130, 70, hard)) / DS), k: 0, w };
    let to; do to = (r() * 2 - 1) * .9; while (Math.abs(to - this.h) < .45);
    const R = lerp(44, 24, hard) * (1 + r() * r() * 2.2), turn = to - this.h, ramp = 5, left = Math.max(ramp * 2 + 1, Math.round(Math.abs(turn) * R / DS) + ramp), k = turn / ((left - ramp) * DS);
    if (Math.abs(k) > .016 && Math.abs(turn) > .7) this.feats.push({ type: "bend", n: n - 12, left: turn > 0 });
    return { type: "bend", left, total: left, k, ramp, w: w + .3 };
  }
  grow() {
    const n = this.end, s = sOf(n), r = this.r; if (this.seg.left-- <= 0) { this.seg = this.segment(s); this.seg.left--; }
    const q = this.seg, plaza = s > -92 && s < -12 || s > this.len + 2 && s < this.len + 70;
    let k = q.k; if (q.type === "bend") { const i = q.total - q.left - .5; k *= Math.min(1, i / q.ramp, (q.total - i) / q.ramp); }
    this.h += k * DS; const calm = q.type === "start" || q.type === "end" || q.type === "temple" || q.type === "bridge";
    const gt = calm ? 0 : clamp((noise(s / 520, this.level.seed) - .5) * .26 + (noise(s / 170, this.level.seed + 7) - .5) * .1 + (95 - this.y) * .0014, this.y < 66 ? .02 : -.085, this.y > 150 ? -.02 : .085);
    this.g += clamp(gt - this.g, -.006, .006); this.b += clamp(clamp(k * 2.4, -.06, .06) - this.b, -.008, .008); this.w += clamp(q.w - this.w, -.12, .12);
    for (const i of [0, 1]) {
      const ft = q.type === "bridge" ? .45 : plaza ? 26 : q.type === "temple" && q.side === i && q.left > 3 && q.left < 32 ? 34 : 1.2, f = this.fl[i];
      this.fl[i] += clamp(ft - f, -9, 9);
      const ut = q.type === "bridge" ? -1 : q.type === "start" ? (s < -92 ? 1 : i ? 1 : -1) : q.type === "end" ? (s > this.len + 70 ? 1 : i ? -1 : 1) : this.mode[i];
      this.u[i] += clamp(ut - this.u[i], -.16, .16);
    }
    const br = q.type === "bridge" && q.left > 0 && q.left < q.total - 1 ? 1 : 0;
    this.pts.push({ n, s, x: this.x, y: this.y, z: this.z, h: this.h, k, g: this.g, b: this.b, w: this.w, fL: this.fl[0], fR: this.fl[1], uL: this.u[0], uR: this.u[1], br });
    this.x += Math.sin(this.h) * DS; this.z += Math.cos(this.h) * DS; this.y += this.g * DS;
    if (s < 100 || s > this.len - 170) return;
    const hard = clamp(this.level.hard + s / this.len * .5, 0, 1);
    if (s > this.nextFuel) { this.nextFuel = s + lerp(1000, 1350, hard) + r() * 350; this.fuels.push({ n, d: (r() * 2 - 1) * 1.9 }); }
    if (s > this.nextRock && q.type === "road" && !br && Math.max(this.u[0], this.u[1]) > .8) {
      this.nextRock = s + lerp(1100, 480, hard) + r() * 700; const side = this.u[1] > .8 ? 1 : -1, list = [], c = 1 + Math.floor(r() * lerp(1.6, 3.4, hard));
      for (let i = 0; i < c; i++) list.push({ ds: i * (13 + r() * 6), d: (r() < .7 ? side : -side) * (1.7 + r() * .9), r: .55 + r() * .45, wait: r() * .5 });
      this.falls.push({ n: n + 4, side, list, state: 0 }); this.feats.push({ type: "rocksign", n: n - 34, side });
    }
    if (s > this.nextGust && !calm) { this.nextGust = s + 1100 + r() * 1600; this.gusts.push({ n, len: 90 + r() * 90, dir: r() < .5 ? 1 : -1, power: lerp(.8, 1.7, hard) }); }
    if (s > this.nextSign && q.type === "road") { this.nextSign = s + 420 + r() * 500; this.feats.push({ type: "troll", n, side: r() < .5 ? 1 : -1, pick: r() }); }
  }
  // where am I on the road, and what is under me? The answer object is reused.
  ground(x, z, hint, out = this.hit) {
    let i = clamp(hint - this.base, 0, this.pts.length - 2), p, t = 0;
    for (let c = 0; c < 80; c++) {
      p = this.pts[i]; t = ((x - p.x) * Math.sin(p.h) + (z - p.z) * Math.cos(p.h)) / DS;
      if (t < 0 && i > 0) i--; else if (t > 1 && i < this.pts.length - 2) i++; else break;
      if (c > 60) break;
    }
    const q = this.pts[i + 1], f = clamp(t, 0, 1), h = lerp(p.h, q.h, f), sn = Math.sin(h), cs = Math.cos(h), cx = lerp(p.x, q.x, f), cz = lerp(p.z, q.z, f);
    const d = (x - cx) * -cs + (z - cz) * sn, b = lerp(p.b, q.b, f), g = lerp(p.g, q.g, f), w = lerp(p.w, q.w, f), side = d > 0 ? 1 : -1, W = w + (side > 0 ? lerp(p.fR, q.fR, f) : lerp(p.fL, q.fL, f)), u = side > 0 ? lerp(p.uR, q.uR, f) : lerp(p.uL, q.uL, f), over = Math.abs(d) - W;
    const mid = lerp(p.y, q.y, f), s = p.s + f * DS; let y = mid + clamp(d, -W, W) * b, slope = b; const wall = u > .25 && !p.br;
    if (Math.abs(d) < W) y += (noise(s / (p.br ? 1.3 : 3.4), d / 2) - .5) * (p.br ? .07 : Math.abs(d) > w ? .12 : .045);
    else if (!wall) { if (p.br) { y -= 45; slope = 0; } else { y += profile(over, u); slope = side * (profile(over + .1, u) - profile(over, u)) * 10; } }
    const nx = -(g * sn - slope * cs), nz = -(g * cs + slope * sn), l = 1 / Math.sqrt(1 + nx * nx + nz * nz);
    out.n = p.n; out.s = s; out.d = d; out.y = y; out.mid = mid; out.h = h; out.nx = nx * l; out.ny = l; out.nz = nz * l; out.w = w; out.W = W; out.wall = wall; out.over = over; out.side = side; out.br = p.br; out.k = p.k; out.dirt = Math.abs(d) > w; return out;
  }
  place(s, d, out = {}) { const f = (s - S0) / DS, n = Math.floor(f), p = this.at(n), q = this.at(n + 1), t = f - n, h = lerp(p.h, q.h, t); out.x = lerp(p.x, q.x, t) - Math.cos(h) * d; out.z = lerp(p.z, q.z, t) + Math.sin(h) * d; out.y = lerp(p.y, q.y, t) + d * lerp(p.b, q.b, t); out.h = h; return out; }
  // weather comes from the seed too: 0 to 1 of fog and rain
  weather(s) {
    if (this.level.km < 50 || s < 0) return { fog: 0, rain: 0 };
    const one = c => { const q = c < 1 ? 0 : hash(c, this.level.seed); return q < .3 ? [0, 0] : q < .55 ? [1, 0] : q < .85 ? [.15, 1] : [.75, .8]; };
    const c = Math.floor(s / 2400), t = smooth(0, 260, s - c * 2400), a = one(c - 1), b = one(c); return { fog: lerp(a[0], b[0], t), rain: lerp(a[1], b[1], t) };
  }
}
