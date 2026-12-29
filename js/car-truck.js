"use strict";
// The old truck: old, but lovingly kept. Ground is y = 0, +z is forward, +x is the driver's side.
{
  const GOLD = "#dba63c", WOOD = ["#8a5c34", "#7d522e", "#96663a"], IRON = "#2c2e31";
  function draw(k, look, P, door, top, lite) {
    const { paint: p, chrome: c, matte: m, lamp: l, glass: g, alloy, rubber, leather, brake, indL, indR } = k, fine = !lite;
    for (const s of [-1, 1]) {
      m.add(rbox(.14, .2, 5.6, .03), BLACK, s * .42, .72, -.2);
      // leaf springs under each axle
      for (const z of [1.95, -1.95]) for (let i = 0; i < 3; i++) m.add(rbox(.09, .022, 1.1 - i * .22, .008), IRON, s * .56, .56 - i * .026, z);
    }
    // the long rounded hood, its hinge line, side louvres and gaps
    p.add(loft([[1.04, .66, .82, 1.84, 4.5], [1.6, .63, .82, 1.82, 4], [2.3, .56, .82, 1.7, 3.6], [2.72, .5, .86, 1.6, 3.4], [2.8, .46, .9, 1.55, 3.4]], lite ? 28 : 56), P);
    c.add(pipe([[0, 1.85, 1.08], [0, 1.835, 1.6], [0, 1.715, 2.3], [0, 1.615, 2.72]], .014), STEEL).add(BALL, STEEL, 0, 1.65, 2.72, 0, 0, 0, .035, .065, .09);
    for (const s of [-1, 1]) {
      line(m, [[s * .655, 1.5, 1.12], [s * .625, 1.49, 1.6], [s * .555, 1.42, 2.3], [s * .49, 1.36, 2.7]]);
      if (fine) for (let i = 0; i < 6; i++) m.add(rbox(.012, .2, .024, .005), "#111214", s * (.628 - i * .009), 1.24, 1.5 + i * .11, .22);
    }
    // radiator grille in a rounded chrome frame
    c.add(rbox(.94, .7, .06, .07), STEEL, 0, 1.2, 2.8); m.add(rbox(.82, .58, .05, .05), "#090a0b", 0, 1.2, 2.822);
    for (let i = -6; i <= 6; i++) c.add(rbox(.018, .55, .02, .008), STEEL, i * .06, 1.2, 2.852);
    c.add(rbox(.84, .022, .02, .008), STEEL, 0, 1.2, 2.864).add(cyl(.045, .045, .03, 20), GOLD, 0, 1.49, 2.87, Math.PI / 2);
    c.add(rbox(2.2, .2, .17, .08), STEEL, 0, .66, 2.95); for (const s of [-1, 1]) c.add(rbox(.1, .3, .09, .04), STEEL, s * .62, .7, 3.04);
    plate(k, .66, 3.045);
    for (const s of [-1, 1]) {
      // mudguards with a bright edge, running boards with grip ribs, mud flaps
      p.add(arch(.57, .1, .48), P, s * .93, .5, 1.95).add(arch(.57, .09, .42, .1, .9), P, s * .98, .5, -1.95).add(rbox(.44, .09, 1.0, .035), P, s * .93, .6, .62);
      c.add(arch(.665, .014, .02), STEEL, s * 1.16, .5, 1.95);
      rubber.add(rbox(.4, .02, .94, .008), "#141516", s * .93, .655, .62); if (fine) for (let i = -4; i <= 4; i++) alloy.add(rbox(.34, .008, .022, .003), "#8b9096", s * .93, .668, .62 + i * .1);
      rubber.add(rbox(.42, .34, .025, .008), "#111213", s * .98, .46, -2.6);
      fineLamp(k, s * .78, 1.34, 2.55, .15); m.add(pipe([[s * .55, 1.25, 2.45], [s * .78, 1.34, 2.42]], .035), BLACK);
      (s > 0 ? indL : indR).add(BALL, "#ffb238", s * 1.02, 1.1, 2.4, 0, 0, 0, .06, .05, .055);
      // tail lamps in chrome cups
      c.add(rbox(.24, .17, .05, .024), STEEL, s * .92, .84, -3.1); brake.add(rbox(.18, .11, .04, .02), RED_LENS, s * .92, .84, -3.13);
      mirror(k, s, 1.16, 1.98, 1.14, P);
    }
    // the cab: floor, walls, rounded roof with a rain gutter, pillars
    m.add(rbox(1.8, .08, 1.2, .02), BLACK, 0, .9, .5); p.add(rbox(1.86, .98, .09, .035), P, 0, 1.31, 1.08).add(rbox(1.88, 1.0, .09, .035), P, 0, 1.3, -.08).add(rbox(1.86, .16, .09, .035), P, 0, 2.5, -.08);
    p.add(loft([[-.27, .9, 2.58, 2.72, 4], [-.1, 1.01, 2.57, 2.79, 4], [.5, 1.02, 2.57, 2.81, 4], [1.1, 1.0, 2.57, 2.76, 4], [1.24, .88, 2.59, 2.68, 4]], lite ? 32 : 64), P);
    for (const s of [-1, 1]) c.add(pipe([[s * 1.01, 2.62, -.14], [s * 1.02, 2.62, .5], [s * .99, 2.62, 1.14]], .012), STEEL);
    for (const x of [-.9, .9]) for (const z of [-.06, 1.06]) p.add(pipe([[x, 1.75, z], [x * .98, 2.62, z - (z > .5 ? .05 : 0)]], .048), P);
    g.box("#fff", 0, 2.18, 1.03, 1.72, .76, .02).box("#fff", 0, 2.18, -.08, 1.72, .5, .02);
    line(rubber, [[-.85, 1.82, 1.05], [.85, 1.82, 1.05]], .016); line(rubber, [[0, 1.82, 1.045], [0, 2.56, 1.0]], .012);
    wipers(m, [[[-.6, 1.84, 1.075], [-.1, 2.06, 1.06]], [[.14, 1.84, 1.075], [.64, 2.06, 1.06]]]);
    // inside: bench, dashboard with dials, gear lever, pedals
    softSeat(k, 0, 1.36, .24, 1.66, .62, LEATHER, lite);
    m.add(rbox(1.74, .2, .24, .08), "#2b2d30", 0, 1.78, .92);
    for (let i = 0; i < 3; i++) dial(k, .56 - i * .15, 1.8, .79, .052, .8 - i * .6);
    for (const x of [-.6, -.42, -.24]) c.add(cyl(.022, .022, .03, 12), STEEL, x, 1.75, .79, Math.PI / 2);
    c.add(pipe([[.02, 1.2, .72], [-.02, 1.62, .55]], .016), STEEL); m.add(BALL, BLACK, -.02, 1.64, .545, 0, 0, 0, .045);
    for (const x of [.34, .46, .58]) alloy.add(rbox(.07, .11, .02, .008), "#9aa0a6", x, 1.02, .98, -.5);
    for (const s of [-1, 1]) {
      // doors: two pressed panels, a gold pinstripe, handle, window frame, hinges
      const d = s > 0 ? door : k; d.paint.add(rbox(.1, .96, 1.08, .045), P, s * .93, 1.33, .5);
      line(d.chrome, [[s * .983, .97, .08], [s * .983, .97, .94], [s * .983, 1.52, .94], [s * .983, 1.52, .08], [s * .983, .97, .08]], .006, GOLD);
      d.chrome.add(rbox(.03, .045, .2, .014), STEEL, s * .99, 1.64, .2).add(rbox(.02, .03, 1.04, .01), STEEL, s * .97, 1.81, .5);
      for (const z of [.01, .99]) d.matte.add(rbox(.024, .76, .03, .008), BLACK, s * .93, 2.19, z);
      d.matte.add(rbox(.024, .03, 1.0, .008), BLACK, s * .93, 2.56, .5); d.glass.box("#fff", s * .93, 2.19, .5, .016, .74, 1.0);
      d.leather.add(rbox(.04, .34, .8, .018), "#6b4429", s * .872, 1.3, .5);
      for (const y of [1.05, 1.55]) c.add(cyl(.02, .02, .1, 10), STEEL, s * .97, y, 1.055);
    }
    // the wooden bed: planks, painted boards with gold diamonds, iron straps with rivets
    for (let i = 0; i < 11; i++) m.add(rbox(.19, .09, 2.9, .012), WOOD[i % 3], -1 + i * .2, 1.02, -1.65);
    for (let i = 0; i < 3; i++) {
      for (const s of [-1, 1]) p.add(rbox(.07, .21, 2.9, .022), i === 1 ? GOLD : "#a8322a", s * 1.09, 1.2 + i * .27, -1.65);
      p.add(rbox(2.2, .21, .07, .022), i === 1 ? GOLD : "#2c9a8b", 0, 1.2 + i * .27, -3.08);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -.65 - i * .42; for (const y of [1.2, 1.74]) c.add(rbox(.008, .075, .075, .002), GOLD, s * 1.128, y, z, Math.PI / 4); m.add(rbox(.01, .06, .06, .002), "#a8322a", s * 1.128, 1.47, z, Math.PI / 4); }
    for (const z of [-.3, -1.65, -3]) for (const s of [-1, 1]) { m.add(rbox(.09, .9, .11, .025), "#4d3522", s * 1.14, 1.43, z); for (const y of [1.2, 1.47, 1.74]) c.add(BALL, "#8b9096", s * 1.188, y, z, 0, 0, 0, .018); }
    for (let i = 0; i < 5; i++) { const x = -.6 + (i % 3) * .6, z = -.8 - (i >> 1) * .45; leather.add(BALL, i % 2 ? "#cdb47c" : "#b99b62", x, 1.29, z, 0, i, 0, .34, .24, .27).add(new T.TorusGeometry(.05, .018, 6, 12), "#6a4a2a", x, 1.52, z, Math.PI / 2, 0, 0); }
    // exhaust, fuel tank and its cap
    alloy.add(pipe([[-.5, .62, .4], [-.55, .55, -2.6], [-.62, .55, -3.2]], .065), "#55585d").add(cyl(.2, .2, .7, 22), "#6d7278", .72, .66, -.55, Math.PI / 2);
    for (const z of [-.75, -.35]) m.add(new T.TorusGeometry(.205, .02, 6, 24), BLACK, .72, .66, z);
    c.add(cyl(.05, .05, .06, 14), STEEL, .9, .76, -.55, 0, 0, Math.PI / 2);
    plate(k, .8, -3.135, Math.PI);
    if (look.stripe) p.add(rbox(.3, .025, 1.0, .01), CREAM, 0, 1.848, 1.62).add(rbox(.3, .025, 1.3, .01), CREAM, 0, 2.812, .48);
    if (look.lamps) for (let i = -2; i <= 2; i++) fineLamp(k, i * .36, 2.91, 1.1, .1);
    if (look.luggage) p.add(rbox(.9, .5, .6, .09), "#7a4a9c", -.3, 3.05, .4).add(rbox(.55, .36, .5, .08), "#e58a1f", .45, 2.98, .4).add(cyl(.2, .2, .8, 16), "#2c9a8b", 0, 3.42, .4, 0, 0, Math.PI / 2);
  }
  const wheel = (side, c, rim, lite) => fineWheel(side, c, rim, lite, { w: .32, R: .62, kind: "steel", n: 6, tread: .02, disc: false, lip: STEEL });
  addVehicle("truck", { body: draw, wheel, lamps: { head: [[.78, 1.34, 2.72]], tail: [[.92, .84, -3.17]] },
    seat: [.42, .62, .15], steeringAt: [.42, 1.84, .66], hinge: [.94, 1.3, 1.04], door: 1.08, shadow: [3.2, 7], parcel: [1.25, 0, 1.1, -2.35] });
}
