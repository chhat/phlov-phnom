"use strict";
// The vehicle market: driving earns game money (never real money), and the money buys the three vehicles on sale.
const PRICE = { moto: 5000, tuktuk: 10000, bus: 25000 };
const PER_CAN = 200, PER_WIN_KM = 500;  // driving itself pays 1 riel a metre
const owns = id => !PRICE[id] || !!D.own[id] || Q.has("unlock");
const riel = n => Math.floor(n).toLocaleString("en-US") + "៛";
function earn(n) { D.money += n; G.earned += n; }

// ---- in the yard: the market sign, and a price board over every vehicle not bought yet ----
let stall = null;
function marketYard() {
  if (!stall) {
    const board = (w, h) => { const g = new T.Group(); for (const ry of [0, Math.PI]) { const m = new T.Mesh(PLANE); m.scale.set(w, h, 1); m.rotation.y = ry; g.add(m); } yard.add(g); return g; };
    stall = { sign: board(5, 1.9), tags: {} };
    stall.sign.position.set(12.5, 98.7, -35.5 - S0);
    const posts = new Build(.05); for (const x of [-2.6, 2.6]) posts.box("#5b3f28", x, -1.85, 0, .16, 3.7, .16); stall.sign.add(posts.mesh());
    for (const id in PRICE) { const t = stall.tags[id] = board(2.1, 1.05); t.position.set(-YARD[id], 95 + { moto: 2.3, tuktuk: 2.85, bus: 4.5 }[id], -42 - S0); }
  }
  const put = (g, text) => { for (const m of g.children) if (m.geometry === PLANE) m.material = signMat(text, "wood"); };
  put(stall.sign, "ផ្សារលក់យាន\nបើកបានលុយ ទិញយាន");
  for (const id in PRICE) { put(stall.tags[id], `${SPECS[id].name}\n${riel(PRICE[id])}`); stall.tags[id].visible = !owns(id); }
}

// ---- the market screen ----
let goods = null;
function pictures() {  // one picture of each vehicle on sale, taken with the game's own renderer
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1.6, .1, 80), sun = new T.DirectionalLight("#fff1d8", 2.2); scene.background = new T.Color("#31453f"); sun.position.set(2, 4, 3);
  scene.add(new T.HemisphereLight("#eef6ff", "#6a5a44", 1.7), sun); renderer.setPixelRatio(1); renderer.setSize(400, 250, false);
  const out = {};
  for (const id in PRICE) {
    const mesh = carMesh(id, D.look[id]), far = { moto: 5.4, tuktuk: 8, bus: 16.5 }[id]; showCar(mesh, new Car(id)); mesh.position.set(0, 0, 0); scene.add(mesh);
    const y = { moto: .2, tuktuk: .4, bus: .4 }[id]; cam.position.set(far * .68, y + far * .28, far * .68); cam.lookAt(0, y, 0); renderer.render(scene, cam); out[id] = renderer.domElement.toDataURL("image/jpeg", .9);
    scene.remove(mesh); freeMesh(mesh);
  }
  resize(); return out;
}
function market() {
  goods = goods || pictures(); stop();
  const fill = () => {
    $("purse").textContent = "លុយរបស់អ្នក៖ " + riel(D.money);
    $("goods").replaceChildren(...Object.keys(PRICE).map(id => {
      const c = el("div", "good"), img = el("img"), own = owns(id), short = PRICE[id] - Math.floor(D.money); img.src = goods[id]; img.alt = "";
      const b = el("button", "btn" + (!own && short <= 0 ? " main" : ""), own ? "ទិញហើយ ✓" : "ទិញ " + riel(PRICE[id])); b.dataset.id = id; b.disabled = own || short > 0;
      if (!own && short > 0) b.append(el("small", "", "ខ្វះ " + riel(short)));
      b.onclick = () => { if (owns(id) || D.money < PRICE[id]) return; D.money -= PRICE[id]; D.own[id] = true; store(); Sound.start(); Sound.fuel(); marketYard(); fill(); note("ទិញ" + SPECS[id].name + "បានហើយ!\nរកវានៅយានដ្ឋាន"); };
      c.append(img, el("b", "", SPECS[id].name), el("small", "", SPECS[id].tip), b); return c;
    }));
  };
  fill(); $("market").hidden = false;
}
function marketClose() { $("market").hidden = true; if (G.state === "menu") show("menu"); }
