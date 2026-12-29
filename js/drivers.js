"use strict";
// The people the player can drive as. Only the looks change: driving and rules are the same for everyone.
const DRIVERS = [
  { name: "ពិសិដ្ឋ", about: "អ្នកបើកលឿន ចិត្តក្លាហាន", look: { cloth: "#1d1e23", top: "#e6e3dc", trim: GOLD, jacket: "#17161a", collar: "#8e1f22", toggles: GOLD, hair: "#140e0b", hairdo: "spiky", long: true, shoe: "sneaker", shoeColor: "#b8332c", krama: true, gloves: "#1b1b1d" } },
  { name: "នារី", about: "ជាងម៉ាស៊ីន ភ្នែកមុត", look: { woman: true, cloth: "#55503a", top: "#fbf4e2", trim: "#e2703a", jacket: "#1f5a4e", collar: "#1f5a4e", toggles: "#fbf4e2", hair: "#1a100b", hairdo: "tail", long: true, crop: true, pockets: true, shoe: "sneaker", shoeColor: "#3a3b40", gloves: "#1b1b1d", size: .97 } },
  { name: "លោកតា លោកយាយ", about: "ស្គាល់គ្រប់ផ្លូវ ស្រលាញ់គ្នាជានិច្ច", look: { old: true, beard: false, glasses: true, cloth: "#4a3f35", top: "#e9dfc8", trim: "#6a4a2a", collar: "#d8cbb0", toggles: "#8a5a2a", long: true, krama: true },
    mate: { old: true, beard: false, woman: true, cloth: "#6a2a3a", top: "#4b2340", trim: GOLD, collar: "#4b2340", toggles: GOLD, bands: GOLD, pin: GOLD, earrings: GOLD, hairdo: "bun", long: true, size: .92 } },
  { name: "សោភ័ណ", about: "តារាម៉ូដ ស្ងប់ស្ងាត់ និងទំនុកចិត្ត", look: { woman: true, cloth: "#17161a", top: "#1d1a17", trim: GOLD, jacket: "#8e1f22", collar: GOLD, toggles: GOLD, earrings: GOLD, hair: "#3b2015", hairdo: "wave", long: true, crop: true, shorts: true, shades: true, shoe: "boot", size: .99 } },
  { name: "ខេមរបូត", about: "មនុស្សយន្តស្ពាន់ ចិត្តល្អ និយាយត្រង់", look: { robot: true } }
];

// Khmer-bot: the same joints as a person, made of metal plates
function robot() {
  const g = new T.Group(), j = {}, COPPER = "#b9764a", IRON = "#8b9298", DARK = "#2a2e33", EYE = "#4fe8ff";
  const kit3 = () => ({ chrome: new Build(0), matte: new Build(0), lamp: new Build(0) });
  const part = (parent, x, y, z, k) => { const o = new T.Group(); o.position.set(x, y, z); meshes(k, o); parent.add(o); return o; };
  let k = kit3(); k.chrome.add(limb([[-.1, .09, .06], [-.04, .15, .1], [.05, .14, .095], [.11, .1, .07]]), IRON); k.matte.add(limb([[.08, .075, .06], [.17, .07, .055]]), DARK); j.hip = part(g, 0, .95, 0, k);
  k = kit3(); k.matte.add(limb([[.02, .07, .055], [.2, .09, .065]]), DARK); k.chrome.add(limb([[.17, .1, .08], [.27, .17, .11, .006, 2.8], [.4, .19, .105, 0, 3], [.48, .16, .08, -.008, 3], [.52, .07, .05]], 20), COPPER);
  k.chrome.add(new T.TorusGeometry(.055, .012, 6, 24), IRON, 0, .34, .112); k.lamp.add(BALL, EYE, 0, .34, .11, 0, 0, 0, .032, .032, .012); k.matte.add(limb([[.5, .032, .032], [.62, .03, .03]]), DARK); krama(k.matte); k.chrome.add(new T.TorusGeometry(.088, .009, 6, 28), GOLD, 0, .34, .118); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.chrome.add(cone(.014, .045, 4), GOLD, Math.cos(a) * .108, .34 + Math.sin(a) * .108, .112, 0, 0, a - Math.PI / 2); } j.torso = part(j.hip, 0, .08, 0, k);
  k = kit3(); k.chrome.add(limb([[.04, .045, .045, .02], [.09, .085, .09, .01, 2.6], [.19, .105, .112, 0, 2.6], [.27, .085, .095, -.008], [.3, .03, .035, -.01]], 20), COPPER);
  k.matte.add(rbox(.16, .062, .03, .014), DARK, 0, .16, .1); for (const s of [-1, 1]) { k.lamp.add(BALL, EYE, s * .042, .16, .114, 0, 0, 0, .022, .022, .01); k.chrome.add(cyl(.038, .038, .03, 16), IRON, s * .11, .16, 0, 0, 0, Math.PI / 2); }
  k.matte.add(rbox(.07, .012, .012, .004), DARK, 0, .09, .093); j.head = part(j.torso, 0, .575, 0, k);
  for (const s of [-1, 1]) {
    const n = s < 0 ? "R" : "L";
    let up = kit3(); up.chrome.add(BALL, COPPER, s * .012, .005, 0, 0, 0, 0, .065, .06, .062).add(limb([[-.21, .03, .03], [-.08, .045, .045], [-.02, .035, .035]]), IRON); up.matte.add(BALL, DARK, 0, -.26, 0, 0, 0, 0, .036);
    let lo = kit3(); lo.chrome.add(limb([[-.23, .026, .026], [-.12, .045, .043], [-.02, .034, .034]]), COPPER).add(rbox(.05, .07, .035, .014), IRON, 0, -.285, .006); for (let i = 0; i < 4; i++) lo.matte.add(pipe([[(i - 1.5) * .012, -.315, .006], [(i - 1.5) * .013, -.365, .02]], .0065, 6), DARK);
    j["a" + n] = part(j.torso, s * .215, .43, 0, up); j["f" + n] = part(j["a" + n], 0, -.27, 0, lo);
    const th = kit3(); th.matte.add(limb([[-.42, .03, .03], [.03, .035, .035]]), DARK).add(BALL, DARK, 0, -.42, 0, 0, 0, 0, .045); th.chrome.add(limb([[-.36, .045, .048], [-.18, .068, .07], [-.02, .06, .064]]), COPPER);
    const sh = kit3(); sh.matte.add(limb([[-.4, .024, .024], [-.02, .03, .03]]), DARK); sh.chrome.add(limb([[-.37, .032, .036], [-.2, .055, .062, -.006], [-.06, .04, .044]]), IRON).add(BALL, COPPER, 0, -.02, .035, 0, 0, 0, .038, .048, .025);
    const ft = kit3(); ft.chrome.add(limb([[-.092, .056, .13, .05, 3], [-.05, .054, .122, .045, 3], [.01, .03, .035]]), COPPER);
    j["l" + n] = part(j.hip, s * .095, -.06, 0, th); j["s" + n] = part(j["l" + n], 0, -.42, 0, sh); j["p" + n] = part(j["s" + n], 0, -.4, 0, ft);
  }
  g.j = j; g.base = .95; g.size = 1; pose(g, REST, 1); return g;
}
const person = look => { const g = look.robot ? robot() : human(look); g.size = look.size || 1; return g; };
const buildDriver = i => person(DRIVERS[i].look), buildMate = i => DRIVERS[i].mate ? person(DRIVERS[i].mate) : null;
// how the rider beside the driver sits: hands on the knees
const RIDE = { hipx: -.12, tx: .08, aLx: -.45, aLz: .09, aRx: -.45, aRz: -.09, fL: -.75, fR: -.75, lLx: -1.45, lRx: -1.45, sL: 1.25, sR: 1.25, y: 0 };

// one head-and-shoulders picture of each driver, taken with the game's own renderer
function portraits(renderer, resize) {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 30), sun = new T.DirectionalLight("#ffe2bc", 2.3); scene.background = new T.Color("#3a2e3a"); sun.position.set(1.5, 3, 4);
  scene.add(new T.HemisphereLight("#eef6ff", "#6a5a44", 1.8), sun); renderer.setPixelRatio(1); renderer.setSize(200, 200, false);
  const out = DRIVERS.map((d, i) => {
    const who = [buildDriver(i), buildMate(i)].filter(Boolean), two = who.length > 1;
    who.forEach((o, n) => { o.scale.setScalar(o.size); o.position.set(two ? n ? .19 : -.19 : 0, 0, 0); o.rotation.y = two ? n ? -.2 : .2 : .2; scene.add(o); });
    const y = 1.72 * who[0].size; cam.position.set(0, y + .02, two ? 1.95 : 1.42); cam.lookAt(0, y - .03, 0); renderer.render(scene, cam); const url = renderer.domElement.toDataURL("image/jpeg", .9);
    for (const o of who) { scene.remove(o); freeMesh(o); } return url;
  });
  resize(); return out;
}
