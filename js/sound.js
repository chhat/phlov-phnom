"use strict";
// All sounds are made here with numbers; there are no sound files.
const Sound = {
  on: true, ctx: null,
  start() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.ctx = new A();
    this.out = c.createGain(); this.out.gain.value = this.on ? .5 : 0; const lim = c.createDynamicsCompressor(); this.out.connect(lim); lim.connect(c.destination);
    const buf = this.buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type, f, q) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(this.out); s.start(); return { g, f: fl }; };
    this.windy = loop("bandpass", 420, .7); this.rain = loop("highpass", 2600, .3); this.skid = loop("bandpass", 1150, 5); this.rumble = loop("lowpass", 95, 1);
    this.eg = c.createGain(); this.eg.gain.value = 0; this.ef = c.createBiquadFilter(); this.ef.type = "lowpass"; this.ef.frequency.value = 500; this.ef.connect(this.eg); this.eg.connect(this.out);
    this.osc = [["sawtooth", 1, .5], ["square", .5, .35], ["sawtooth", 1.51, .16]].map(([t, k, v]) => { const o = c.createOscillator(), g = c.createGain(); o.type = t; g.gain.value = v; o.connect(g); g.connect(this.ef); o.start(); return { o, k }; }); this.next = 0;
  },
  set(on) { this.on = on; if (this.ctx) this.out.gain.setTargetAtTime(on ? .5 : 0, this.ctx.currentTime, .05); },
  to(p, v) { p.setTargetAtTime(v, this.ctx.currentTime, .06); },
  drive(id, v, gas, top, run, skid, wind, rain, rumble) {
    if (!this.ctx) return; const g = top / 4.5, gear = Math.min(4, Math.floor(v / g)), r = .28 + .72 * clamp(v / g - gear, 0, 1) * (gear ? .75 : 1) + (gear ? .18 : 0), f = { truck: 34, jeep: 48, sport: 70, tuktuk: 62, bus: 29, moto: 84 }[id || "jeep"] * (.55 + r * 1.55);
    for (const { o, k } of this.osc) this.to(o.frequency, f * k); this.to(this.ef.frequency, 260 + gas * 900 + r * 500); this.to(this.eg.gain, run ? .1 + gas * .12 : 0); this.to(this.windy.g.gain, clamp(v / 60, 0, .5) * .5 + wind * .5); this.to(this.windy.f.frequency, 320 + v * 9 + wind * 200); this.to(this.skid.g.gain, clamp(skid, 0, 1) * .35); this.to(this.rain.g.gain, rain * .16); this.to(this.rumble.g.gain, rumble * 1.6);
  },
  quiet() { if (this.ctx) for (const g of [this.eg, this.windy.g, this.skid.g, this.rain.g, this.rumble.g]) this.to(g.gain, 0); },
  note(f, at = 0, len = .5, vol = .2, type = "sine") { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + len + .05); },
  thud(vol = 1, f = 300) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.buf; l.type = "lowpass"; l.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .45); s.connect(l); l.connect(g); g.connect(this.out); s.start(t, Math.random()); s.stop(t + .5); },
  horn(id) { const f = { truck: [233, 294, 349], jeep: [392, 494], sport: [523, 659], tuktuk: [587, 740], bus: [196, 247, 294], moto: [698] }[id]; for (const x of f) this.note(x, 0, .45, .13, "square"); if (id === "truck" || id === "bus") for (const x of f) this.note(x * 1.335, .28, .6, .13, "square"); },
  fuel() { [660, 880, 1175].forEach((f, i) => this.note(f, i * .08, .35, .2, "triangle")); }, warn() { this.note(740, 0, .16, .18, "square"); this.note(740, .22, .16, .18, "square"); }, win() { [392, 440, 523, 587, 784, 1047].forEach((f, i) => this.note(f, i * .14, .8, .22, "triangle")); }, sad() { [392, 349, 311, 233].forEach((f, i) => this.note(f, i * .2, .45, .2, "triangle")); },
  music(dt) { if (!this.ctx) return; this.next -= dt; if (this.next > 0) return; const s = [262, 294, 330, 392, 440, 523, 587, 659], i = this.i = clamp((this.i ?? 3) + Math.floor(Math.random() * 5) - 2, 0, 7); this.note(s[i], 0, 1.1, .07); this.note(s[i] * 2.76, 0, .22, .02); if (Math.random() < .3) this.note(s[i] / 2, .02, 1.4, .06); this.next = pick([.25, .25, .5, .5, .5, 1], Math.random()); }
};
