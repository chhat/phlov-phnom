"use strict";
// The three vehicles, drawn from simple shapes, with paint and parts the player can change.
const PAINTS = ["#d5352b", "#e58a1f", "#e8c53a", "#5f7d3a", "#2c9a8b", "#2f7fb5", "#7a4a9c", "#ece7da", "#26282b"], RIMS = ["#c9cdd0", "#dba63c", "#2a2a2c", "#d5352b"];
const PARTS = { lamps: "ភ្លើងលើដំបូល", flag: "ទង់ដ៏អស្ចារ្យ", luggage: "អីវ៉ាន់គ្រួសារ", stripe: "ឆ្នូតលឿន" };

// filled in by vehicles.js for the vehicles that are not like a car
const HANDLEBAR = {}, SINGLE = {}, MATE_AT = {}, DRIVE_POSE = {}, SHADOW = { truck: [3.2, 7], jeep: [2.6, 4.6], sport: [2.6, 5] }, PARCEL = { truck: [1.25, 0, 1.1, -2.35], jeep: [.7, -.3, 1.2, -1.05], sport: [.7, 0, .88, -1.45] };

// one set of shapes per material
const kit = () => ({ paint: new Build(0), chrome: new Build(0), matte: new Build(0), lamp: new Build(0), tail: new Build(0), glass: new Build(0) });
function meshes(k, parent) { for (const [n, b] of Object.entries(k)) if (b.p.length) { const m = b.mesh(CAR[n], n !== "glass"); if (n === "glass") { m.renderOrder = 1; m.receiveShadow = false; } parent.add(m); } return parent; }
const LEATHER = "#5a3721", BLACK = "#17181a", STEEL = "#c4c9cd", LENS = "#fff6d8", RED_LENS = "#c4140c", CREAM = "#ece7da";
// a part on its own hinge: draw it with vehicle numbers, and it turns about (x, y, z)
function pivot(x, y, z, k) { for (const b of Object.values(k)) for (let i = 0; i < b.p.length; i += 3) { b.p[i] -= x; b.p[i + 1] -= y; b.p[i + 2] -= z; } const o = meshes(k, new T.Group()); o.position.set(x, y, z); return o; }
// a round lamp looking forward
function headlight(k, x, y, z, r) { k.chrome.add(turned([[-r * 1.3, 0], [-r * 1.1, r * .7], [-r * .5, r * 1.02], [0, r * 1.18], [r * .12, r * 1.02], [0, r * .95]], 20), STEEL, x, y, z, 0, -Math.PI / 2, 0); k.lamp.add(BALL, LENS, x, y, z - r * .08, 0, 0, 0, r * .95, r * .95, r * .38); }
const mirror = (k, s, x, y, z, color) => { k.matte.add(pipe([[s * (x - .16), y - .08, z + .06], [s * x, y, z]], .018, 6), BLACK); k.paint.add(rbox(.2, .14, .1, .045), color, s * (x + .05), y + .02, z); k.chrome.add(rbox(.16, .1, .012, .004), "#dfe8ee", s * (x + .05), y + .02, z - .053); };
const plate = (k, y, z, ry = 0) => { k.matte.add(rbox(.46, .13, .02, .008), "#f4f1e6", 0, y, z, 0, ry); for (let i = 0; i < 6; i++) k.matte.add(rbox(.035, .065, .008, .003), "#1d3c78", -.147 + i * .054 + (i > 2 ? .024 : 0), y, z + (ry ? -.013 : .013), 0, ry); };

function steeringWheel(x, y, z) {
  const o = new T.Group(), turn = new T.Group(), k = kit(), col = kit(); o.position.set(x, y, z); o.rotation.x = .42;
  k.matte.add(new T.TorusGeometry(.17, .021, 8, 28), "#221a15").add(rbox(.32, .028, .018, .008), BLACK, 0, -.01, 0).add(rbox(.028, .15, .018, .008), BLACK, 0, -.09, 0); k.chrome.add(BALL, STEEL, 0, -.01, -.005, 0, 0, 0, .045, .045, .02);
  col.matte.add(pipe([[0, 0, .01], [0, -.02, .3]], .025), BLACK); meshes(col, o); o.add(meshes(k, turn)); o.turn = turn; return o;
}

function truckBody(k, look, P, door) {
  const { paint: p, chrome: c, matte: m, lamp: l, tail: t, glass: g } = k, wood = ["#8a5c34", "#7d522e", "#96663a"];
  for (const s of [-1, 1]) m.add(rbox(.14, .2, 5.6, .03), BLACK, s * .42, .72, -.2);
  // hood, grille and front
  p.add(loft([[1.04, .66, .82, 1.84, 4.5], [1.6, .63, .82, 1.82, 4], [2.3, .56, .82, 1.7, 3.6], [2.72, .5, .86, 1.6, 3.4], [2.8, .46, .9, 1.55, 3.4]]), P);
  c.add(pipe([[0, 1.85, 1.08], [0, 1.83, 1.6], [0, 1.71, 2.3], [0, 1.61, 2.72]], .018), STEEL).add(BALL, STEEL, 0, 1.64, 2.72, 0, 0, 0, .04, .06, .09).add(rbox(.92, .66, .06, .05), STEEL, 0, 1.2, 2.81); m.add(rbox(.8, .55, .05, .03), BLACK, 0, 1.2, 2.83);
  for (let i = -5; i <= 5; i++) c.add(rbox(.025, .53, .03, .01), STEEL, i * .07, 1.2, 2.86);
  c.add(rbox(2.2, .19, .17, .075), STEEL, 0, .66, 2.95); plate(k, .66, 3.045);
  for (const s of [-1, 1]) {
    p.add(arch(.57, .1, .48), P, s * .93, .5, 1.95).add(arch(.57, .09, .42, .1, .9), P, s * .98, .5, -1.95).add(rbox(.44, .09, 1.0, .03), P, s * .93, .6, .62);
    m.add(rbox(.4, .02, .94, .008), BLACK, s * .93, .655, .62);
    for (let i = 0; i < 3; i++) m.add(rbox(.015, .26, .03, .006), BLACK, s * .59, 1.45, 1.55 + i * .16);
    headlight(k, s * .78, 1.34, 2.55, .15); m.add(pipe([[s * .55, 1.25, 2.45], [s * .78, 1.34, 2.42]], .035), BLACK);
    l.add(BALL, "#ffb238", s * 1.02, 1.1, 2.4, 0, 0, 0, .055, .045, .05); t.add(rbox(.2, .13, .06, .025), RED_LENS, s * .92, .84, -3.12);
    mirror(k, s, 1.16, 1.98, 1.14, P);
  }
  // cab
  m.add(rbox(1.8, .08, 1.2, .02), BLACK, 0, .9, .5); p.add(rbox(1.86, .98, .09, .03), P, 0, 1.31, 1.08).add(rbox(1.88, 1.0, .09, .03), P, 0, 1.3, -.08).add(rbox(1.86, .16, .09, .03), P, 0, 2.5, -.08).add(rbox(2.02, .2, 1.46, .095), P, 0, 2.67, .48);
  for (const x of [-.9, .9]) for (const z of [-.06, 1.06]) p.add(pipe([[x, 1.75, z], [x * .98, 2.62, z - (z > .5 ? .05 : 0)]], .048), P);
  g.box("#fff", 0, 2.18, 1.03, 1.72, .76, .02).box("#fff", 0, 2.18, -.08, 1.72, .5, .02);
  m.add(rbox(1.72, .14, .55, .06), LEATHER, 0, 1.36, .2).add(rbox(1.72, .66, .14, .06), LEATHER, 0, 1.74, .0).add(rbox(1.74, .2, .24, .08), "#2b2d30", 0, 1.78, .92);
  for (let i = 0; i < 3; i++) c.add(new T.TorusGeometry(.055, .012, 6, 18), STEEL, .56 - i * .15, 1.8, .795);
  c.add(pipe([[.02, 1.2, .72], [-.02, 1.62, .55]], .016), STEEL); m.add(BALL, BLACK, -.02, 1.64, .545, 0, 0, 0, .045);
  for (const s of [-1, 1]) { const d = s > 0 ? door : k; d.paint.add(rbox(.1, .96, 1.08, .04), P, s * .93, 1.33, .5); d.chrome.add(rbox(.03, .045, .2, .014), STEEL, s * .99, 1.62, .2).add(rbox(.02, .03, 1.04, .01), STEEL, s * .97, 1.81, .5); d.glass.box("#fff", s * .93, 2.19, .5, .02, .74, 1.02); }
  // the wooden bed
  for (let i = 0; i < 11; i++) m.add(rbox(.195, .09, 2.9, .012), wood[i % 3], -1 + i * .2, 1.02, -1.65);
  for (let i = 0; i < 3; i++) { for (const s of [-1, 1]) p.add(rbox(.07, .21, 2.9, .02), i === 1 ? "#dba63c" : "#a8322a", s * 1.09, 1.2 + i * .27, -1.65); p.add(rbox(2.2, .21, .07, .02), i === 1 ? "#dba63c" : "#2c9a8b", 0, 1.2 + i * .27, -3.08); }
  for (const z of [-.3, -1.65, -3]) for (const s of [-1, 1]) m.add(rbox(.09, .9, .11, .025), "#4d3522", s * 1.14, 1.43, z);
  for (let i = 0; i < 5; i++) { const x = -.6 + (i % 3) * .6, z = -.8 - (i >> 1) * .45; m.add(BALL, i % 2 ? "#cdb47c" : "#b99b62", x, 1.29, z, 0, i, 0, .34, .24, .27).add(new T.TorusGeometry(.05, .018, 6, 12), "#6a4a2a", x, 1.52, z, Math.PI / 2, 0, 0); }
  m.add(pipe([[-.5, .62, .4], [-.55, .55, -2.6], [-.62, .55, -3.2]], .065), "#3a3b3e"); plate(k, .8, -3.135, Math.PI);
  if (look.stripe) p.add(rbox(.3, .025, 1.0, .01), CREAM, 0, 1.845, 1.62).add(rbox(.3, .025, 1.38, .01), CREAM, 0, 2.775, .48);
  if (look.lamps) for (let i = -2; i <= 2; i++) headlight(k, i * .36, 2.89, 1.1, .1);
  if (look.luggage) p.add(rbox(.9, .5, .6, .09), "#7a4a9c", -.3, 3.03, .4).add(rbox(.55, .36, .5, .08), "#e58a1f", .45, 2.96, .4).add(cyl(.2, .2, .8, 16), "#2c9a8b", 0, 3.4, .4, 0, 0, Math.PI / 2);
}

function jeepBody(k, look, P, door, top) {
  const { paint: p, chrome: c, matte: m, lamp: l, tail: t, glass: g } = k;
  for (const s of [-1, 1]) m.add(rbox(.12, .16, 3.5, .03), BLACK, s * .45, .52, 0);
  const well = [.6, .76];
  p.add(loft([[-1.76, .66, .66, 1.1, 5], [-1.68, .71, .56, 1.18, 6], [-1.42, .71, .55, 1.18, 6], [-1.4, .71, .55, 1.18, 6, ...well], [.44, .71, .55, 1.18, 6, ...well], [.46, .71, .55, 1.2, 6], [.66, .63, .6, 1.19, 5], [1.62, .56, .62, 1.12, 4.5], [1.72, .53, .68, 1.06, 4]], 44), P);
  m.add(rbox(1.18, .03, 1.82, .008), BLACK, 0, .775, -.48);
  for (const s of [-1, 1]) {
    for (const z of [1.3, -1.3]) { p.add(arch(.5, .08, .36), P, s * .86, .43, z); m.add(arch(.485, .03, .38), BLACK, s * .86, .43, z); }
    headlight(k, s * .42, .93, 1.76, .12); l.add(BALL, "#ffb238", s * .84, 1.0, 1.55, 0, 0, 0, .05, .035, .05); t.add(rbox(.13, .2, .05, .02), RED_LENS, s * .6, .88, -1.78);
    m.add(rbox(.24, .07, 1.5, .025), BLACK, s * .85, .5, 0).add(pipe([[s * .66, 1.16, .66], [s * .65, 1.98, .5]], .038), BLACK).add(pipe([[s * .64, 1.15, -.72], [s * .63, 1.9, -.78], [s * .63, 1.96, -.86], [s * .65, 1.16, -1.62]], .042), BLACK).add(pipe([[s * .64, 1.96, .5], [s * .63, 1.93, -.8]], .032), BLACK)
      .add(rbox(.46, .13, .48, .06), LEATHER, s * .36, 1.07, -.14).add(rbox(.46, .52, .13, .06), LEATHER, s * .36, 1.38, -.45, -.14).add(rbox(.24, .16, .09, .045), LEATHER, s * .36, 1.72, -.51, -.1);
    mirror(k, s, .86, 1.42, .66, P);
    const d = s > 0 ? door : k; d.paint.add(rbox(.05, .5, .72, .022), P, s * .722, .92, -.2); d.chrome.add(rbox(.025, .035, .14, .01), STEEL, s * .755, 1.05, -.42);
  }
  top.matte.add(pipe([[-.65, 1.98, .5], [.65, 1.98, .5]], .038), BLACK); m.add(pipe([[-.63, 1.95, -.82], [.63, 1.95, -.82]], .042), BLACK).add(rbox(1.34, .07, .09, .025), BLACK, 0, 1.2, .64).add(rbox(1.24, .24, .14, .05), "#2b2d30", 0, 1.27, .42);
  for (let i = 0; i < 2; i++) c.add(new T.TorusGeometry(.06, .012, 6, 18), STEEL, .46 - i * .16, 1.3, .345);
  g.box("#fff", 0, 1.59, .575, 1.26, .74, .02, -.19);
  c.add(rbox(.78, .36, .04, .02), STEEL, 0, .9, 1.73); for (let i = -3; i <= 3; i++) m.add(rbox(.055, .28, .03, .015), BLACK, i * .1, .9, 1.75);
  c.add(rbox(1.64, .16, .14, .06), STEEL, 0, .6, 1.85).add(rbox(1.52, .14, .11, .05), STEEL, 0, .6, -1.83); plate(k, .6, 1.93);
  m.add(new T.TorusGeometry(.29, .12, 12, 28), "#1b1b1d", .1, 1.04, -1.9); c.add(cyl(.2, .2, .1, 20), look.rim, .1, 1.04, -1.9, Math.PI / 2, 0, 0).add(cyl(.06, .06, .14, 10), BLACK, .1, 1.04, -1.9, Math.PI / 2, 0, 0);
  if (look.stripe) p.add(rbox(.32, .016, .9, .006), CREAM, 0, 1.168, 1.14, .072); if (look.lamps) for (let i = -1; i <= 2; i++) headlight(top, (i - .5) * .34, 2.1, .53, .09);
  if (look.luggage) p.add(rbox(.75, .34, .55, .08), "#7a4a9c", -.2, 2.18, -.35).add(rbox(.36, .26, .5, .06), "#e58a1f", .38, 2.14, -.35);
}

function sportBody(k, look, P, door) {
  const { paint: p, chrome: c, matte: m, lamp: l, tail: t, glass: g } = k, well = [.54, .4];
  p.add(loft([[-2.08, .62, .36, .72, 3.5], [-1.96, .75, .24, .83, 3.5], [-1.32, .83, .22, .87, 3.2], [-.88, .8, .2, .83, 3.6], [-.86, .8, .2, .83, 3.6, ...well], [.48, .8, .2, .76, 3.6, ...well], [.5, .8, .2, .755, 3.6], [1.32, .81, .2, .66, 3], [1.82, .72, .2, .53, 2.8], [2.06, .55, .23, .41, 2.6], [2.14, .3, .27, .34, 2]], 48), P);
  m.add(rbox(1.06, .02, 1.3, .006), BLACK, 0, .41, -.18);
  g.add(loft([[-1.08, .56, .78, .85, 3], [-.6, .65, .74, 1.19, 3], [-.05, .64, .72, 1.165, 3], [.36, .68, .72, .97, 3], [.8, .69, .68, .745, 3]], 40, "top"), "#fff");
  p.add(loft([[-.6, .47, 1.13, 1.2, 3], [-.06, .46, 1.11, 1.175, 3]], 24, "top"), P);
  for (const s of [-1, 1]) {
    p.add(pipe([[s * .66, .74, .74], [s * .545, 1.11, -.03], [s * .53, 1.14, -.58], [s * .57, .85, -1.08]], .019), P);
    for (const z of [1.32, -1.32]) { p.add(arch(.385, .085, .34, .04, .96), P, s * .83, .34, z); m.add(arch(.372, .022, .36, .04, .96), BLACK, s * .83, .34, z); }
    m.add(rbox(.34, .03, .13, .014), BLACK, s * .5, .545, 1.78, .3, s * .42, 0); l.add(rbox(.27, .022, .04, .01), LENS, s * .5, .556, 1.815, .3, s * .42, 0); for (let i = 0; i < 2; i++) c.add(BALL, "#e8eef2", s * (.45 + i * .1), .565 - i * .004, 1.76 - i * .042, 0, 0, 0, .028, .014, .028);
    t.add(rbox(.42, .06, .05, .022), RED_LENS, s * .36, .66, -2.085);
    c.add(cyl(.075, .075, .16, 16, true), STEEL, s * .34, .34, -2.08, Math.PI / 2, 0, 0); m.add(cyl(.055, .055, .13, 16), BLACK, s * .34, .34, -2.07, Math.PI / 2, 0, 0);
    m.add(rbox(.06, .2, .42, .025), BLACK, s * .795, .45, -.82, 0, 0, s * .1).add(rbox(.14, .09, 1.7, .03), BLACK, s * .78, .22, 0);
    m.add(rbox(.34, .1, .42, .05), "#202226", s * .32, .46, -.4).add(rbox(.36, .5, .11, .05), "#202226", s * .32, .68, -.66, -.2).add(rbox(.2, .14, .08, .04), RED_LENS, s * .32, .97, -.73, -.2);
    mirror(k, s, .9, .88, .46, P);
    p.add(rbox(.05, .22, .14, .02), BLACK, s * .55, .93, -1.92, .15);
    const d = s > 0 ? door : k; d.paint.add(rbox(.024, .42, 1.02, .01), P, s * .803, .49, -.16); d.chrome.add(rbox(.018, .026, .15, .008), STEEL, s * .822, .63, -.46); d.matte.add(rbox(.008, .012, 1.02, .003), BLACK, s * .814, .715, -.16);
  }
  m.add(rbox(1.04, .14, .22, .06), "#2b2d30", 0, .7, .36); c.add(new T.TorusGeometry(.055, .011, 6, 18), STEEL, .32, .72, .24);
  m.add(rbox(1.52, .07, .26, .03), BLACK, 0, .2, 2.0).add(rbox(.72, .09, .08, .035), BLACK, 0, .32, 2.1).add(rbox(1.32, .17, .14, .05), BLACK, 0, .28, -2.04); for (let i = -2; i <= 2; i++) m.box(BLACK, i * .2, .2, -2.08, .025, .12, .14);
  p.add(rbox(1.66, .05, .34, .022), P, 0, 1.06, -1.95, -.1); plate(k, .5, -2.095, Math.PI);
  if (look.stripe) for (const x of [-.17, .17]) p.add(pipe([[x, .76, .52], [x, .668, 1.32], [x, .535, 1.82], [x, .415, 2.06]], .045, 4), CREAM).add(rbox(.11, .018, .5, .007), CREAM, x, 1.2, -.33);
  if (look.lamps) for (let i = -1; i <= 1; i++) headlight(k, i * .2, 1.25, -.06, .06); if (look.luggage) p.add(rbox(.8, .28, .42, .09), "#7a4a9c", 0, 1.35, -.42);
}

function wheel(id, c, rim) {
  const r = c.rad, w = { truck: .32, jeep: .3, sport: .27, tuktuk: .15, bus: .34, moto: .11 }[id], o = new T.Group(), k = kit(), { chrome: ch, matte: m } = k, rubber = "#161617";
  m.add(turned([[-w * .36, r * .64], [-w * .5, r * .74], [-w * .52, r * .86], [-w * .42, r * .97], [-w * .2, r], [w * .2, r], [w * .42, r * .97], [w * .52, r * .86], [w * .5, r * .74], [w * .36, r * .64]], 36), rubber);
  const n = id === "jeep" ? 18 : 30; for (let q = 0; q < n; q++) { const a = q / n * 6.2832; for (const s of [-1, 1]) m.add(BOX, rubber, s * w * .22, Math.cos(a) * r * .995, Math.sin(a) * r * .995, a, s * .25, 0, w * .36, r * (id === "jeep" ? .07 : .028), r * (id === "jeep" ? .17 : .1)); }
  for (const s of [-1, 1]) {
    const turn = s < 0 ? Math.PI : 0;
    ch.add(turned([[w * .36, r * .65], [w * .49, r * .65], [w * .52, r * .6], [w * .46, r * .56]]), rim, 0, 0, 0, 0, turn, 0);
    m.add(turned([[w * .46, r * .56], [w * .22, r * .5], [w * .2, r * .02]]), "#3b3d41", 0, 0, 0, 0, turn, 0);
    const spokes = id === "truck" || id === "bus" ? 6 : 5; for (let q = 0; q < spokes; q++) { const a = q / spokes * 6.2832; ch.add(rbox(w * .14, r * .46, r * (id === "sport" ? .09 : .15), .012), rim, s * w * .39, Math.cos(a) * r * .33, Math.sin(a) * r * .33, a); ch.add(BALL, "#d9dde0", s * w * .5, Math.cos(a + .5) * r * .14, Math.sin(a + .5) * r * .14, 0, 0, 0, r * .028); }
    ch.add(cyl(r * .17, r * .2, w * .12, 18), rim, s * w * .48, 0, 0, 0, 0, -s * Math.PI / 2);
  }
  meshes(k, o); o.tire = o; return o;
}

const SEATS = { truck: [.42, .62, .15], jeep: [.36, .32, -.22], sport: [.32, -.35, -.38] }, WHEEL_AT = { truck: [.42, 1.84, .66], jeep: [.36, 1.52, .25], sport: [.32, .69, .12] };
const HINGE = { truck: [.94, 1.3, 1.04], jeep: [.72, .9, .16], sport: [.8, .5, .36] }, DOOR = { truck: 1.08, jeep: .72, sport: 1.02 }, BODY = { truck: truckBody, jeep: jeepBody, sport: sportBody };
function carMesh(id, look) {
  const c = SPECS[id], g = new T.Group(), body = new T.Group(), k = kit(), dk = kit(), tk = kit();
  BODY[id](k, look, look.paint, dk, tk);
  if (look.flag) { const [x, y, z] = { truck: [.95, 2.6, -.1], jeep: [.62, 1.9, -1.5], sport: [.62, .9, -1.5], tuktuk: [.66, 1.9, -1.62], bus: [1.05, 2.95, -3.5], moto: [.14, .8, -.98] }[id]; k.chrome.add(cyl(.018, .018, 1.3, 8), STEEL, x, y + .6, z); k.matte.add(cone(.3, .75, 3), "#e58a1f", x, y + 1.02, z - .42, -Math.PI / 2, 0, 0, .1, 1, 1); }
  meshes(k, body); g.top = meshes(tk, new T.Group()); body.add(g.top); g.door = pivot(...HINGE[id], dk); body.add(g.door); g.open = 0;
  const bar = HANDLEBAR[id]; g.steering = bar ? handlebar(bar[0], bar[1], bar[2], look.paint, bar[3]) : steeringWheel(...WHEEL_AT[id]); body.add(g.steering);
  const [size, ...spot] = PARCEL[id], box = parcelShape(size).mesh(); box.position.set(...spot); body.add(box); g.parcel = box;
  g.blob = blob(...SHADOW[id]); body.add(g.blob); body.position.y = -c.h; g.add(body); g.body = body;
  g.seat = SEATS[id]; const [sx, sy, sz] = g.seat; g.mateAt = MATE_AT[id] || [-sx, sy, sz]; g.pose = DRIVE_POSE[id] || SIT; g.one = SINGLE[id];
  g.wheels = []; for (let i = 0; i < 4; i++) { const o = wheel(id, c, look.rim); g.add(o); g.wheels.push(o); if (g.one && g.one.hide.includes(i)) o.visible = false; }
  return g;
}
function freeMesh(g) { g.traverse(o => { if (o.isMesh && o.geometry !== PLANE && o.geometry !== BOX) o.geometry.dispose(); }); }
const SIT = { hipx: -.12, tx: .12, aLx: -1.05, aLz: .05, aRx: -1.05, aRz: -.05, fL: -.5, fR: -.5, lLx: -1.45, lRx: -1.45, sL: 1.2, sR: 1.2, y: 0 };
function showCar(g, car, bob = 0) {
  g.position.set(car.p.x - O.x, car.p.y, car.p.z - O.z); g.quaternion.copy(car.q);
  if (car.id === "moto") { const lean = clamp(Math.atan(car.fwd * Math.abs(car.fwd) * Math.tan(car.steer) / (car.c.wb * 2 * G9)), -.6, .6); g.quaternion.multiply(_q.setFromAxisAngle(_ax.set(0, 0, 1), -lean)); g.position.addScaledVector(car.X, Math.sin(lean) * car.c.h); }
  for (let i = 0; i < 4; i++) { const o = car.wheels[i], w = g.wheels[i]; w.position.set(g.one && g.one.mid.includes(i) ? 0 : o.x, car.ay - (car.c.rest - o.comp), o.z); w.rotation.y = o.f ? car.steer : 0; w.tire.rotation.x = o.spin % 6.2832; }
  g.parcel.rotation.z = -bob * .25; g.door.rotation.y = -g.open * 1.1; if (g.steering.bars) g.steering.turn.rotation.y = car.steer; else g.steering.turn.rotation.z = -car.steer * 2.6; g.blob.visible = car.wheels.some(w => w.on);
}
