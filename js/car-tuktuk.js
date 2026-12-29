"use strict";
// The Khmer tuk-tuk: a small motorbike front pulling a bright carriage with a roof. Ground is y = 0, +z is forward.
{
  const ROOFING = "#23343a", GOLD = "#dba63c", RED = "#8f2a22";
  function draw(k, look, P, door, top, lite) {
    const { paint: p, chrome: c, matte: m, glass: g, rubber, leather, alloy, brake, indL, indR } = k, fine = !lite, n = lite ? 28 : 56;
    for (const s of [-1, 1]) {
      c.add(pipe([[s * .1, .28, 1.05], [s * .08, .65, .98], [s * .07, 1.0, .86]], .028), STEEL);
      for (let i = 0; i < 6; i++) m.add(new T.TorusGeometry(.04, .008, 6, 16), BLACK, s * (.092 - i * .002), .45 + i * .05, 1.02 - i * .012, Math.PI / 2 - .2);
    }
    p.add(arch(.31, .04, .2, .1, .9), P, 0, .28, 1.05); c.add(arch(.352, .008, .03, .1, .9), STEEL, 0, .28, 1.05);
    p.add(loft([[.8, .34, .62, 1.02, 3.5], [.98, .3, .66, 1.04, 3], [1.14, .2, .7, .98, 2.6], [1.2, .09, .76, .92, 2.2]], n), P);
    for (const s of [-1, 1]) {
      p.add(loft([[.72, .04, .36, 1.0, 3], [.86, .05, .44, .98, 3], [.94, .03, .6, .9, 3]], 24), P, s * .34, 0, 0);
      c.add(pipe([[s * .4, .98, .86], [s * .46, 1.45, .84], [s * .58, 1.92, .72]], .024), STEEL);
      (s > 0 ? indL : indR).add(BALL, "#ffb238", s * .34, .86, 1.0, 0, 0, 0, .05, .045, .035).add(rbox(.06, .045, .02, .008), "#ffb238", s * .62, .86, -1.735);
      mirror(k, s, .66, 1.3, .82, P);
    }
    g.box("#fff", 0, 1.33, .85, .84, .5, .012, -.03); c.add(pipe([[-.42, 1.08, .86], [.42, 1.08, .86]], .016), STEEL); top.chrome.add(pipe([[-.45, 1.58, .83], [.45, 1.58, .83]], .016), STEEL);
    wipers(m, [[[-.05, 1.57, .852], [.22, 1.34, .868]]]);
    // floor, the driver's saddle, the engine and exhaust
    rubber.add(rbox(.9, .07, 1.2, .025), "#17181a", 0, .38, .3); if (fine) for (let i = -4; i <= 4; i++) alloy.add(rbox(.012, .008, 1.1, .003), "#8b9096", i * .095, .42, .3);
    leather.add(loft([[-.02, .17, .72, .83, 3], [.14, .25, .71, .86, 3.5], [.3, .2, .72, .85, 3], [.42, .09, .74, .83, 2.6]], 28), LEATHER);
    m.add(rbox(.34, .42, .3, .07), BLACK, 0, .55, .16).add(cyl(.11, .11, .26, 18), "#3b3d41", 0, .3, .2, 0, 0, Math.PI / 2);
    for (let i = 0; i < 5; i++) alloy.add(rbox(.24, .012, .2, .004), "#9da3a8", 0, .42 + i * .035, .2);
    alloy.add(cyl(.055, .055, .7, 18), "#c4c9cd", -.3, .3, -.45, Math.PI / 2, 0, 0).add(pipe([[-.2, .4, .5], [-.33, .3, .1], [-.3, .3, -.2]], .03), STEEL); m.add(cyl(.04, .04, .02, 14), "#08090a", -.3, .3, -.805, Math.PI / 2);
    dial(k, 0, 1.1, .755, .048, .6);
    // the carriage: floor, rounded sides with a gold frame, mudguards, the passengers' bench
    p.add(rbox(1.36, .12, 1.5, .05), P, 0, .5, -.95).add(rbox(1.36, .42, .08, .035), P, 0, .77, -1.68).add(rbox(1.2, .32, .07, .03), P, 0, .64, -.24);
    line(c, [[-.56, .63, -1.724], [.56, .63, -1.724], [.56, .91, -1.724], [-.56, .91, -1.724], [-.56, .63, -1.724]], .006, GOLD);
    for (const s of [-1, 1]) {
      p.add(rbox(.08, .3, .5, .035), P, s * .66, .7, -1.45).add(arch(.36, .07, .24), P, s * .72, .28, -1.05);
      m.add(arch(.352, .018, .25), BLACK, s * .72, .28, -1.05); c.add(arch(.43, .008, .02), GOLD, s * .845, .28, -1.05);
      line(c, [[s * .704, .61, -1.64], [s * .704, .61, -1.28], [s * .704, .81, -1.28], [s * .704, .81, -1.64], [s * .704, .61, -1.64]], .005, GOLD);
      c.add(pipe([[s * .66, .72, -.25], [s * .66, .9, -.5], [s * .66, .86, -1.25]], .018), STEEL).add(pipe([[s * .66, .55, -1.68], [s * .64, 1.9, -1.6]], .026), STEEL).add(pipe([[s * .66, .55, -.24], [s * .62, 1.92, -.2]], .026), STEEL);
      brake.add(rbox(.14, .1, .05, .022), RED_LENS, s * .55, .75, -1.73);
      rubber.add(rbox(.2, .035, .34, .012), "#151617", s * .72, .34, -.44);
    }
    leather.add(rbox(1.16, .14, .36, .06), RED, 0, .77, -1.38).add(rbox(1.16, .44, .11, .05), RED, 0, 1.08, -1.58, -.1);
    for (let i = -3; i <= 3; i++) { leather.add(rbox(.01, .01, .32, .003), CREAM, i * .16, .842, -1.38); if (fine) for (const y of [1.0, 1.17]) c.add(BALL, GOLD, i * .16, y, -1.513 - (y - 1.08) * .1, 0, 0, 0, .014); }
    // the roof: smooth, with a gold rim and a scalloped edge
    p.add(loft([[-1.82, .7, 1.93, 2.02, 4], [-1.2, .76, 1.93, 2.09, 3.5], [0, .74, 1.93, 2.1, 3.5], [.9, .62, 1.9, 2.0, 4]], n), ROOFING);
    for (const s of [-1, 1]) c.add(pipe([[s * .702, 1.975, -1.82], [s * .763, 1.985, -1.2], [s * .743, 1.985, 0], [s * .62, 1.95, .9]], .012), GOLD);
    for (let i = 0; i < 18; i++) for (const s of [-1, 1]) m.add(BALL, i % 2 ? GOLD : "#a8322a", s * .72, 1.915, -1.7 + i * .145, 0, 0, 0, .018, .048, .066);
    c.add(pipe([[-.68, 1.93, -1.78], [.68, 1.93, -1.78]], .016), STEEL);
    plate(k, .62, -1.735, Math.PI);
    if (look.stripe) for (const s of [-1, 1]) p.add(rbox(.012, .05, 1.34, .004), CREAM, s * .686, .52, -.95);
    if (look.lamps) for (let i = -1; i <= 1; i++) fineLamp(k, i * .28, 2.15, .66, .06);
    if (look.luggage) p.add(rbox(.8, .26, .55, .08), "#7a4a9c", -.15, 2.25, -.9).add(rbox(.34, .2, .45, .06), "#e58a1f", .46, 2.21, -.8);
  }
  const wheel = (side, c, rim, lite) => fineWheel(side, c, rim, lite, { w: .15, R: .66, kind: "wire", tread: .012, two: true });
  addVehicle("tuktuk", { body: draw, wheel, lamps: { head: [[0, 1.04, .93]], tail: [[.55, .75, -1.78]] },
    seat: [0, .02, .2], handlebar: [0, 1.04, .72, .34], hinge: [.5, .8, .6], door: 0, single: { mid: [0], hide: [1] }, mateAt: [0, .02, -1.32], shadow: [2.2, 4.2], parcel: [.6, 0, 2.08, -1.3] });
}
