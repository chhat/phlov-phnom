"use strict";
// Online rooms: up to 4 players. One player's browser is the room (the host) and passes messages between the others.
// PeerJS only introduces the browsers to each other; no game server, no account, no chat.
const NET_V = 1, ROOM_MAX = 4, PUBLIC_ROOMS = 8, PUBLIC_WAIT = 10, SILENT = 30000, HOST_SILENT = 20000, IDLE = 90000, NET_ID = "phlov-phnom-v1-";

// ---- everything that comes from another player is checked before it is used ----
const cleanName = n => String(typeof n === "string" ? n : "").replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069<>]/g, "").trim().slice(0, 14) || "អ្នកលេង";
function cleanPlayer(p) {
  const car = IDS.includes(p && p.car) ? p.car : "truck", k = p && p.look || {}, look = { paint: PAINTS.includes(k.paint) ? k.paint : SPECS[car].colors, rim: RIMS.includes(k.rim) ? k.rim : RIMS[0] };
  for (const part in PARTS) look[part] = k[part] === true;
  return { name: cleanName(p && p.name), car, look, driver: Number.isInteger(p && p.driver) && DRIVERS[p.driver] ? p.driver : 0 };
}
const numbers = (a, n, max) => Array.isArray(a) && a.length === n && a.every(v => Number.isFinite(v) && Math.abs(v) <= max);
function cleanState(m) {  // where a vehicle is: place, turn, speed, steering, distance
  if (!numbers(m.p, 3, 1e6) || !numbers(m.q, 4, 1.01) || !numbers(m.v, 3, 200) || !numbers([m.st, m.f, m.s], 3, 1e6)) return null;
  return { t: "s", p: m.p.slice(), q: m.q.slice(), v: m.v.slice(), st: clamp(m.st, -1, 1), f: clamp(m.f, -200, 200), s: m.s };
}

// ---- the room ----
class Room {
  constructor(me, host, code, kind) { this.host = host; this.code = code; this.kind = kind; this.phase = "lobby"; this.wait = null; this.players = new Map(); this.me = host ? "h" : null; this.links = new Map(); this.server = null; this.conn = null; this.n = 0; this.closed = false; this.racing = new Map(); this.asked = false; this.seen = this.beat = Date.now(); this.on = () => { }; if (host) this.players.set("h", { id: "h", done: null, ...cleanPlayer(me) }); }
  list() { return [...this.players.values()]; }
  // host side
  serve(server) { this.server = server; server.onconn(c => this.accept(c)); return this; }
  accept(conn) {
    let id = null; const refuse = why => { conn.send({ t: why }); setTimeout(() => conn.close(), 5000); };  // the other side hangs up once it has read why
    conn.onmsg = m => {
      if (this.closed || !m || typeof m !== "object") return;
      if (id === null) {
        if (m.t !== "hello") return; if (m.v !== NET_V) return refuse("old"); if (this.phase !== "lobby") return refuse("busy"); if (this.players.size >= ROOM_MAX) return refuse("full");
        id = "p" + ++this.n; this.links.set(id, { conn, seen: Date.now() }); this.players.set(id, { id, done: null, ...cleanPlayer(m) }); return this.roster();
      }
      const link = this.links.get(id), p = this.players.get(id); if (!link || !p) return; link.seen = Date.now();
      if (m.t === "me") { Object.assign(p, cleanPlayer(m)); this.roster(); }
      else if (m.t === "s") { const s = cleanState(m); if (s) { this.moved(id, s.s); s.id = id; this.send(s, id); this.on("state", s); } }
      else if (m.t === "done") this.arrive(id, m.time);
      else if (m.t === "bye") this.drop(id);
    };
    conn.onclose = () => { if (id !== null) this.drop(id); };
  }
  send(m, but) { for (const [id, l] of this.links) if (id !== but) l.conn.send(m); }
  roster() { for (const [id, l] of this.links) l.conn.send({ t: "room", you: id, players: this.list(), phase: this.phase, wait: this.wait, kind: this.kind }); this.on("room"); }
  drop(id) { const l = this.links.get(id); if (!l || this.closed) return; this.links.delete(id); this.players.delete(id); this.racing.delete(id); l.conn.close(); this.send({ t: "left", id }); this.on("left", id); this.roster(); }
  arrive(id, time) { const p = this.players.get(id); if (!p || p.done !== null || !Number.isFinite(time) || time <= 0) return; p.done = time; this.racing.delete(id); this.roster(); }
  moved(id, s) { const r = this.racing.get(id); if (r && Math.abs(s - r.s) > 5) { r.s = s; r.at = Date.now(); } }
  start() { if (!this.host || this.phase !== "lobby") return; this.phase = "race"; this.wait = null; for (const p of this.players.values()) p.done = null; this.asked = false; this.racing = new Map([...this.players.keys()].map(id => [id, { s: 0, at: Date.now() }])); this.roster(); const order = this.list().map(p => p.id); this.send({ t: "go", order }); this.on("go", order); }
  lobby() { if (!this.host) return; this.asked = true; this.reopen(); }
  // the next race waits until everyone has arrived; a player who has not moved for a while does not hold it up
  reopen() { if (!this.asked || this.phase !== "race" || [...this.racing.values()].some(r => Date.now() - r.at < IDLE)) return; this.asked = false; this.phase = "lobby"; this.roster(); }
  tick() {  // once a second
    if (this.closed) return;
    const now = Date.now(), slept = now - this.beat > 5000; this.beat = now;
    if (!this.host) {  // a host that has crashed says no goodbye: give up after a silence (not counting our own sleep)
      if (slept) this.seen = now; if (now - this.seen > HOST_SILENT) { this.closed = true; this.conn.close(); this.on("closed"); } else this.conn.send({ t: "ping" }); return;
    }
    this.send({ t: "ping" }); this.reopen();
    for (const [id, l] of this.links) if (Date.now() - l.seen > SILENT) this.drop(id);
    if (this.kind !== "public" || this.phase !== "lobby") return;
    if (this.players.size < 2) { if (this.wait !== null) { this.wait = null; this.roster(); } return; }
    this.wait = this.wait === null ? PUBLIC_WAIT : this.wait - 1; if (this.wait <= 0) this.start(); else this.roster();
  }
  // both sides
  set(me) { if (this.host) { Object.assign(this.players.get("h"), cleanPlayer(me)); this.roster(); } else this.conn.send({ t: "me", ...me }); }
  state(s) { if (this.host) { this.moved("h", s.s); this.send({ t: "s", id: "h", ...s }); } else this.conn.send({ t: "s", ...s }); }
  done(time) { if (this.host) this.arrive("h", time); else this.conn.send({ t: "done", time }); }
  leave() { if (this.closed) return; this.closed = true; if (this.host) { this.send({ t: "bye" }); const s = this.server, links = [...this.links.values()]; setTimeout(() => { for (const l of links) l.conn.close(); s.close(); }, 300); } else { this.conn.send({ t: "bye" }); const c = this.conn; setTimeout(() => c.close(), 300); } }
  // client side: resolves once the host lets us in
  static join(conn, me, code, kind, patience = 8000) {
    return new Promise((ok, no) => {
      const room = new Room(me, false, code, kind); room.conn = conn; let inside = false;
      const fail = why => { clearTimeout(timer); room.closed = true; no(new Error(why)); conn.close(); }, timer = setTimeout(() => fail("none"), patience);
      const lost = () => { if (!inside) return fail("none"); if (room.closed) return; room.closed = true; room.on("closed"); };
      conn.onclose = lost;
      conn.onmsg = m => {
        if (room.closed || !m || typeof m !== "object") return; room.seen = Date.now();
        if (!inside && (m.t === "full" || m.t === "busy" || m.t === "old")) return fail(m.t);
        if (m.t === "room" && Array.isArray(m.players)) {
          room.players = new Map(m.players.slice(0, ROOM_MAX).map(p => [String(p.id), { id: String(p.id), done: Number.isFinite(p.done) ? p.done : null, ...cleanPlayer(p) }]));
          room.me = String(m.you); room.phase = m.phase === "race" ? "race" : "lobby"; room.wait = Number.isFinite(m.wait) ? m.wait : null; room.kind = m.kind === "public" ? "public" : "friend";
          if (!inside) { inside = true; clearTimeout(timer); ok(room); } else room.on("room");
        } else if (!inside) return;
        else if (m.t === "go" && Array.isArray(m.order)) room.on("go", m.order.map(String));
        else if (m.t === "s") { const s = cleanState(m); if (s) { s.id = String(m.id); room.on("state", s); } }
        else if (m.t === "left") room.on("left", String(m.id));
        else if (m.t === "bye") { conn.close(); lost(); }
      };
      conn.send({ t: "hello", v: NET_V, ...me });
    });
  }
}

// ---- finding a room. net.host(id) fails with "taken", net.join(id) with "none" ----
async function hostRoom(net, me, code, kind) { const server = await net.host(NET_ID + (kind === "public" ? "pub-" : "f-") + code); return new Room(me, true, code, kind).serve(server); }
async function createRoom(net, me) { for (let i = 0; ; i++) { const code = String(100000 + Math.floor(Math.random() * 900000)); try { return await hostRoom(net, me, code, "friend"); } catch (e) { if (e.message !== "taken" || i > 3) throw e; } } }
async function joinCode(net, me, code) { return Room.join(await net.join(NET_ID + "f-" + code), me, code, "friend"); }
async function joinPublic(net, me) {  // the first public room with a free place; if there is none, open one
  for (let i = 1; i <= PUBLIC_ROOMS; i++) for (let again = 0; again < 2; again++) {
    try { return await Room.join(await net.join(NET_ID + "pub-" + i), me, i, "public"); } catch (e) { if (e.message === "full" || e.message === "busy") break; if (e.message !== "none") throw e; }
    try { return await hostRoom(net, me, i, "public"); } catch (e) { if (e.message !== "taken") throw e; }  // someone else just opened it: knock again
  }
  throw new Error("full");
}

// ---- the real connections ----
const peerNet = {
  peer(id) {
    return new Promise((ok, no) => {
      if (typeof Peer === "undefined") return no(new Error("net"));
      const p = id ? new Peer(id) : new Peer(), timer = setTimeout(() => fail("net"), 15000), fail = why => { clearTimeout(timer); p.destroy(); no(new Error(why)); };
      p.on("open", () => { clearTimeout(timer); ok(p); }); p.on("error", e => { if (!p.open) fail(e.type === "unavailable-id" ? "taken" : "net"); });
    });
  },
  wrap(c, peer) {
    const w = { onmsg: () => { }, onclose: () => { }, send: m => { if (c.open) c.send(m); }, close: () => { c.close(); if (peer) peer.destroy(); } };
    c.on("data", m => w.onmsg(m)); c.on("close", () => w.onclose()); c.on("error", () => w.onclose()); return w;
  },
  async host(id) {
    const p = await this.peer(id); p.on("disconnected", () => { if (!p.destroyed) p.reconnect(); });
    return { onconn: f => p.on("connection", c => c.on("open", () => f(this.wrap(c)))), close: () => p.destroy() };
  },
  async join(id) {
    const p = await this.peer();
    return new Promise((ok, no) => {
      const c = p.connect(id, { reliable: true, serialization: "json" }), fail = why => { clearTimeout(timer); p.destroy(); no(new Error(why)); }, timer = setTimeout(() => fail("none"), 12000);
      p.on("error", e => { if (!c.open) fail(e.type === "peer-unavailable" ? "none" : "net"); }); c.on("open", () => { clearTimeout(timer); ok(this.wrap(c, p)); });
    });
  }
};
