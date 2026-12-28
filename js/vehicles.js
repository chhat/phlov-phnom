"use strict";
// Three more vehicles: the three-wheeled tuk-tuk, the bus and the small motorbike. Original models; heights are from the ground, +z is forward, +x is the driver's side.

// a handlebar that turns with the front wheel, carrying the headlamp and the mirrors
function handlebar(x, y, z, paint, wide) {
  const o = new T.Group(), turn = new T.Group(), k = kit(); o.position.set(x, y, z);
  k.matte.add(pipe([[-wide, .07, -.1], [-wide * .55, .08, -.02], [0, 0, 0], [wide * .55, .08, -.02], [wide, .07, -.1]], .016, 8), "#2a2b2e");
  for (const s of [-1, 1]) {
    k.matte.add(cyl(.026, .026, .12, 10), BLACK, s * wide, .068, -.11, 0, s * .2, Math.PI / 2);
    k.chrome.add(pipe([[s * wide * .6, .08, -.02], [s * wide * .85, .22, .02]], .007, 6), STEEL).add(BALL, "#dfe8ee", s * wide * .88, .24, .02, 0, 0, 0, .06, .038, .012);
  }
  k.paint.add(rbox(.2, .15, .17, .07), paint, 0, .01, .07); k.lamp.add(BALL, LENS, 0, 0, .15, 0, 0, 0, .062, .05, .025); k.chrome.add(cyl(.05, .05, .03, 14), STEEL, 0, .095, .06);
  o.add(meshes(k, turn)); o.turn = turn; o.bars = true; return o;
}

function motoBody(k, look, P) {
  const { paint: p, chrome: c, matte: m, lamp: l, tail: t } = k, IRON = "#3b3d41";
  // frame, engine and exhaust
  m.add(pipe([[0, .9, .5], [0, .52, .26], [0, .44, -.2], [0, .66, -.62], [0, .72, -.86]], .035), BLACK).add(rbox(.22, .2, .3, .06), IRON, 0, .36, .06).add(cyl(.11, .11, .25, 18), IRON, 0, .33, -.04, 0, 0, Math.PI / 2);
  c.add(cyl(.085, .085, .27, 18), STEEL, 0, .33, -.04, 0, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) c.add(rbox(.17, .012, .15, .004), "#9da3a8", 0, .34 + i * .032, .22, -.35);
  c.add(pipe([[.08, .34, .24], [.15, .25, .1], [.17, .27, -.4], [.18, .33, -.62]], .022), STEEL).add(cyl(.05, .042, .48, 16), STEEL, .19, .36, -.76, Math.PI / 2 - .12, 0, 0);
  m.add(cyl(.036, .036, .03, 12), BLACK, .19, .39, -1.0, Math.PI / 2 - .12, 0, 0);
  for (const s of [-1, 1]) {
    c.add(pipe([[s * .085, .31, .72], [s * .075, .6, .62], [s * .065, .97, .49]], .022), STEEL).add(pipe([[s * .14, .31, -.72], [s * .13, .76, -.55]], .018), STEEL);
    m.add(pipe([[s * .085, .4, -.12], [s * .12, .31, -.72]], .028), BLACK).add(pipe([[s * .1, .34, .26], [s * .25, .33, .3]], .017), IRON).add(cyl(.028, .028, .11, 10), BLACK, s * .26, .33, .3, 0, 0, Math.PI / 2);
    for (let i = 0; i < 7; i++) m.add(new T.TorusGeometry(.034, .008, 6, 14), "#c4140c", s * (.138 - i * .001), .42 + i * .043, -.68 + i * .016, Math.PI / 2 - .35, 0, 0);
    // side covers and leg shield
    p.add(loft([[-.82, .025, .6, .72, 3], [-.55, .05, .46, .74, 3], [-.18, .055, .44, .7, 3], [-.02, .03, .52, .66, 3]], 18), P, s * .1, 0, 0);
    p.add(loft([[.2, .03, .42, .86, 3], [.4, .06, .46, .92, 3], [.52, .03, .55, .9, 3]], 18), P, s * .12, 0, 0);
    l.add(BALL, "#ffb238", s * .2, .8, .46, 0, 0, 0, .035, .045, .025).add(BALL, "#ffb238", s * .12, .7, -.98, 0, 0, 0, .032, .025, .032);
  }
  p.add(loft([[.3, .12, .5, .9, 3], [.44, .15, .56, .98, 3], [.54, .08, .66, .95, 2.4]], 24), P);
  p.add(loft([[-.14, .09, .5, .66, 3], [.1, .1, .46, .66, 3], [.3, .08, .46, .8, 3]], 20), P);
  p.add(arch(.34, .03, .14, .12, .88), P, 0, .31, .72).add(arch(.34, .035, .17, .2, .92), P, 0, .31, -.72);
  // long saddle, rack, lamp and plate
  m.add(loft([[-.72, .1, .72, .81, 4], [-.55, .13, .71, .82, 4], [-.2, .11, .68, .815, 4], [.02, .075, .65, .77, 3]], 24), "#141416");
  c.add(pipe([[-.12, .76, -.7], [-.13, .8, -1.0], [.13, .8, -1.0], [.12, .76, -.7]], .014), STEEL).add(pipe([[-.12, .8, -.86], [.12, .8, -.86]], .011), STEEL);
  t.add(rbox(.14, .09, .06, .025), RED_LENS, 0, .69, -1.01); plate(k, .53, -1.06, Math.PI); m.add(rbox(.04, .16, .03, .01), BLACK, 0, .6, -1.03);
  if (look.stripe) for (const s of [-1, 1]) p.add(rbox(.008, .035, .52, .003), CREAM, s * .158, .6, -.36);
  if (look.lamps) for (const s of [-1, 1]) headlight(k, s * .16, .62, .58, .045);
  if (look.luggage) p.add(rbox(.1, .28, .34, .05), "#7a4a9c", -.22, .62, -.78).add(rbox(.1, .24, .3, .05), "#e58a1f", .24, .66, -.76);
}

function tuktukBody(k, look, P, door, top) {
  const { paint: p, chrome: c, matte: m, lamp: l, tail: t, glass: g } = k, ROOFING = "#23343a";
  // front: fork, mudguard, cowl and windscreen
  for (const s of [-1, 1]) c.add(pipe([[s * .1, .28, 1.05], [s * .08, .65, .98], [s * .07, 1.0, .86]], .025), STEEL);
  p.add(arch(.31, .04, .2, .1, .9), P, 0, .28, 1.05);
  p.add(loft([[.8, .34, .62, 1.02, 3.5], [.98, .3, .66, 1.04, 3], [1.14, .2, .7, .98, 2.6], [1.2, .09, .76, .92, 2.2]], 32), P);
  for (const s of [-1, 1]) {
    p.add(loft([[.72, .04, .36, 1.0, 3], [.86, .05, .44, .98, 3], [.94, .03, .6, .9, 3]], 16), P, s * .34, 0, 0);
    c.add(pipe([[s * .4, .98, .86], [s * .46, 1.45, .84], [s * .58, 1.92, .72]], .022), STEEL);
    l.add(BALL, "#ffb238", s * .34, .86, 1.0, 0, 0, 0, .045, .04, .03);
    mirror(k, s, .66, 1.3, .82, P);
  }
  g.box("#fff", 0, 1.33, .85, .84, .5, .015, -.03); c.add(pipe([[-.42, 1.08, .86], [.42, 1.08, .86]], .014), STEEL); top.chrome.add(pipe([[-.45, 1.58, .83], [.45, 1.58, .83]], .014), STEEL);
  // floor and driver's saddle
  m.add(rbox(.9, .07, 1.2, .02), BLACK, 0, .38, .3).add(rbox(.5, .14, .42, .06), LEATHER, 0, .78, .2).add(rbox(.34, .42, .3, .06), BLACK, 0, .55, .16);
  c.add(cyl(.05, .05, .7, 14), STEEL, -.3, .3, -.45, Math.PI / 2, 0, 0).add(pipe([[-.2, .4, .5], [-.33, .3, .1], [-.3, .3, -.2]], .03), STEEL);
  // the carriage: floor, low sides, mudguards, bench for the passengers
  p.add(rbox(1.36, .12, 1.5, .04), P, 0, .5, -.95).add(rbox(1.36, .42, .08, .03), P, 0, .77, -1.68).add(rbox(1.2, .32, .07, .025), P, 0, .64, -.24);
  for (const s of [-1, 1]) {
    p.add(rbox(.08, .3, .5, .03), P, s * .66, .7, -1.45).add(arch(.36, .07, .24), P, s * .72, .28, -1.05);
    m.add(arch(.352, .018, .25), BLACK, s * .72, .28, -1.05);
    c.add(pipe([[s * .66, .72, -.25], [s * .66, .9, -.5], [s * .66, .86, -1.25]], .016), STEEL).add(pipe([[s * .66, .55, -1.68], [s * .64, 1.9, -1.6]], .024), STEEL).add(pipe([[s * .66, .55, -.24], [s * .62, 1.92, -.2]], .024), STEEL);
    t.add(rbox(.14, .1, .05, .022), RED_LENS, s * .55, .75, -1.73);
    m.add(rbox(.2, .035, .34, .012), BLACK, s * .72, .34, -.44);
  }
  m.add(rbox(1.16, .13, .36, .05), "#8f2a22", 0, .77, -1.38).add(rbox(1.16, .44, .1, .045), "#8f2a22", 0, 1.08, -1.58, -.1);
  for (let i = -3; i <= 3; i++) m.add(rbox(.012, .012, .32, .004), CREAM, i * .16, .84, -1.38);
  // canopy with a scalloped edge
  p.add(loft([[-1.82, .7, 1.93, 2.02, 4], [-1.2, .76, 1.93, 2.08, 3.5], [0, .74, 1.93, 2.09, 3.5], [.9, .62, 1.9, 2.0, 4]], 36), ROOFING);
  for (let i = 0; i < 16; i++) for (const s of [-1, 1]) m.add(BALL, i % 2 ? "#dba63c" : "#a8322a", s * .72, 1.92, -1.68 + i * .16, 0, 0, 0, .02, .045, .07);
  c.add(pipe([[-.68, 1.93, -1.78], [.68, 1.93, -1.78]], .016), STEEL);
  plate(k, .62, -1.735, Math.PI);
  if (look.stripe) for (const s of [-1, 1]) p.add(rbox(.012, .05, 1.34, .004), CREAM, s * .686, .52, -.95);
  if (look.lamps) for (let i = -1; i <= 1; i++) headlight(k, i * .28, 2.14, .66, .06);
  if (look.luggage) p.add(rbox(.8, .26, .55, .08), "#7a4a9c", -.15, 2.24, -.9).add(rbox(.34, .2, .45, .06), "#e58a1f", .46, 2.2, -.8);
}

function busBody(k, look, P, door, top) {
  const { paint: p, chrome: c, matte: m, lamp: l, tail: t, glass: g } = k, SEAT = "#2f5d8a", ROOFING = "#ece7da";
  for (const s of [-1, 1]) m.add(rbox(.16, .24, 6.6, .03), BLACK, s * .55, .68, 0);
  m.add(rbox(2.3, .08, 6.0, .02), "#4a4c50", 0, .86, -.75).add(rbox(.95, .08, 1.5, .02), "#4a4c50", .2, 1.02, 3.0);
  // lower sides, cut round the wheels and the driver's door
  for (const s of [-1, 1]) {
    const side = (z0, z1, lo = .62) => p.add(rbox(.08, 1.6 - lo, z1 - z0, .03), P, s * 1.16, (1.6 + lo) / 2, (z0 + z1) / 2);
    side(-3.7, -3.04); side(-3.04, -1.96, 1.04); side(-1.96, 1.96);
    if (s < 0) { side(1.96, 3.04, 1.04); side(3.04, 3.7); } else { side(1.96, 2.38, 1.04); side(3.47, 3.7); p.add(rbox(.08, .08, 1.08, .02), P, 1.16, 1.0, 2.92); }
    for (const z of [2.5, -2.5]) { p.add(arch(.55, .08, .2), P, s * 1.12, .48, z); m.add(arch(.54, .03, .22), BLACK, s * 1.12, .48, z); }
    p.add(rbox(.09, .12, 7.35, .03), "#a8322a", s * 1.17, 1.5, -.02 - (s > 0 ? .0 : 0), 0, 0, 0);
    for (const z of [-3.66, -2.55, -1.45, -.35, .75, 1.85, 2.36, 3.5]) p.add(rbox(.07, .98, .09, .025), P, s * 1.15, 2.07, z);
    if (s < 0) g.box("#fff", s * 1.15, 2.07, 0, .02, .94, 7.3); else g.box("#fff", 1.15, 2.07, -.66, .02, .94, 5.98);
    c.add(pipe([[s * 1.2, 1.63, -3.6], [s * 1.2, 1.63, 2.3]], .012), STEEL);
    headlight(k, s * .82, 1.02, 3.74, .14); l.add(BALL, "#ffb238", s * 1.05, 1.02, 3.73, 0, 0, 0, .06, .07, .04); t.add(rbox(.14, .34, .06, .025), RED_LENS, s * .98, 1.15, -3.79);
    m.add(pipe([[s * 1.16, 2.45, 3.55], [s * 1.44, 2.4, 3.86], [s * 1.46, 2.1, 3.9]], .024), BLACK).add(rbox(.12, .34, .08, .04), BLACK, s * 1.46, 1.95, 3.9);
    top.paint.add(pipe([[s * 1.12, 1.55, 3.68], [s * 1.08, 2.58, 3.6]], .06), P);
  }
  // front, back and roof
  p.add(rbox(2.36, .98, .14, .06), P, 0, 1.1, 3.66).add(rbox(2.36, 1.0, .14, .06), P, 0, 1.11, -3.7).add(rbox(2.3, .5, .1, .03), P, 0, 2.3, -3.7);
  p.add(loft([[-3.78, 1.12, 2.54, 2.78, 4], [-3.55, 1.2, 2.52, 2.96, 4], [3.3, 1.2, 2.52, 2.96, 4], [3.7, 1.08, 2.52, 2.8, 4]], 44), ROOFING);
  top.paint.add(rbox(2.32, .3, .12, .05), P, 0, 2.5, 3.58);  // header, pillars and sign are hidden from the driver's own eyes
  g.box("#fff", 0, 1.98, 3.66, 2.16, .8, .02).box("#fff", 0, 1.84, -3.72, 1.9, .5, .02); top.matte.add(rbox(.05, .82, .04, .012), BLACK, 0, 1.98, 3.68).add(rbox(1.3, .22, .05, .02), BLACK, 0, 2.5, 3.66);
  for (let i = -5; i <= 5; i++) top.lamp.box("#ffd36a", i * .1, 2.5 + (i % 2) * .02, 3.695, .06, .08, .01);
  for (const s of [-1, 1]) m.add(pipe([[s * .9, 1.6, 3.69], [s * .2, 2.02, 3.69]], .012), BLACK);
  c.add(rbox(1.2, .34, .05, .02), STEEL, 0, 1.05, 3.74); for (let i = 0; i < 5; i++) m.add(rbox(1.1, .024, .03, .008), BLACK, 0, .93 + i * .06, 3.77);
  c.add(rbox(2.44, .24, .2, .09), STEEL, 0, .66, 3.76).add(rbox(2.4, .2, .16, .07), STEEL, 0, .66, -3.8); plate(k, .66, 3.875); plate(k, 1.05, -3.785, Math.PI);
  // seats, the driver's place and the roof rack
  for (let z = -3.1; z < 1.8; z += .9) for (const x of [-.72, .72]) m.add(rbox(.74, .12, .42, .05), SEAT, x, 1.3, z).add(rbox(.74, .62, .1, .045), SEAT, x, 1.66, z - .23, -.08).add(rbox(.08, .36, .08, .02), BLACK, x, 1.07, z);
  m.add(rbox(.56, .13, .5, .05), LEATHER, .62, 1.43, 2.72).add(rbox(.56, .66, .12, .05), LEATHER, .62, 1.78, 2.42, -.08).add(rbox(.56, .13, .5, .05), LEATHER, -.62, 1.43, 2.72).add(rbox(.56, .66, .12, .05), LEATHER, -.62, 1.78, 2.42, -.08);
  for (const x of [-.62, .62]) m.add(rbox(.2, .4, .2, .04), BLACK, x, 1.2, 2.7);
  m.add(rbox(1.9, .28, .24, .08), "#2b2d30", 0, 1.6, 3.46);
  for (const s of [-1, 1]) c.add(pipe([[s * .95, 2.95, -3.0], [s * .98, 3.14, -2.9], [s * .98, 3.14, 1.4], [s * .95, 2.95, 1.5]], .026), STEEL);
  for (const z of [-2.8, -1.5, -.2, 1.3]) c.add(pipe([[-.98, 3.08, z], [.98, 3.08, z]], .018), STEEL);
  // the driver's door
  door.paint.add(rbox(.08, .55, 1.06, .03), P, 1.18, 1.33, 2.92); door.chrome.add(rbox(.03, .045, .18, .014), STEEL, 1.23, 1.45, 2.52); door.matte.add(rbox(.06, .07, 1.06, .02), BLACK, 1.18, 2.52, 2.92);
  for (const z of [2.42, 3.42]) door.matte.add(rbox(.05, .9, .05, .012), BLACK, 1.18, 2.06, z); door.glass.box("#fff", 1.18, 2.06, 2.92, .02, .88, .96);
  if (look.stripe) for (const s of [-1, 1]) p.add(rbox(.012, .12, 3.8, .004), CREAM, s * 1.206, 1.2, -.02);
  if (look.lamps) for (let i = -2; i <= 2; i++) headlight(k, i * .38, 3.02, 3.34, .09);
  if (look.luggage) p.add(rbox(1.3, .5, 1.0, .12), "#7a4a9c", -.2, 3.36, .5).add(rbox(.8, .36, .9, .1), "#e58a1f", .4, 3.3, -.7).add(cyl(.24, .24, 1.5, 16), "#2c9a8b", 0, 3.34, -1.7, 0, 0, Math.PI / 2);
}

// what the rest of the game needs to know about each of them
Object.assign(BODY, { tuktuk: tuktukBody, bus: busBody, moto: motoBody });
Object.assign(SEATS, { tuktuk: [0, .02, .2], bus: [.62, .66, 2.72], moto: [0, -.02, -.22] });
Object.assign(HINGE, { tuktuk: [.5, .8, .6], bus: [1.2, 1.3, 3.47], moto: [.3, .6, .25] });
Object.assign(DOOR, { tuktuk: 0, bus: 1.08, moto: 0 });
Object.assign(WHEEL_AT, { bus: [.62, 1.75, 3.14] });
Object.assign(HANDLEBAR, { tuktuk: [0, 1.04, .72, .34], moto: [0, 1.0, .47, .3] });
// the motorbike and the tuk-tuk stand on four hidden contact points; only these wheels are drawn, the listed ones in the middle
Object.assign(SINGLE, { tuktuk: { mid: [0], hide: [1] }, moto: { mid: [0, 2], hide: [1, 3] } });
Object.assign(PARCEL, { tuktuk: [.6, 0, 2.08, -1.3], bus: [1.2, 0, 3.1, -3.0], moto: [.4, 0, .81, -.89] });
Object.assign(SHADOW, { tuktuk: [2.2, 4.2], bus: [3.4, 8.6], moto: [1.1, 2.8] });
// where the second person sits, and how one sits astride a motorbike
Object.assign(MATE_AT, { tuktuk: [0, .02, -1.32], moto: [0, .01, -.6] });
const ASTRIDE = { lLz: .2, lRz: -.2 };
Object.assign(DRIVE_POSE, { moto: { ...SIT, ...ASTRIDE, tx: .24, aLx: -.95, aRx: -.95, fL: -.35, fR: -.35, lLx: -1.3, lRx: -1.3, sL: 1.3, sR: 1.3 } });
