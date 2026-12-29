"use strict";
// The small motorbike. Ground is y = 0, +z is forward.
{
  const IRON = "#3b3d41";
  function draw(k, look, P, door, top, lite) {
    const { paint: p, chrome: c, matte: m, rubber, leather, alloy, brake, indL, indR } = k, fine = !lite, n = lite ? 18 : 36;
    // frame, engine with cooling fins, exhaust
    m.add(pipe([[0, .9, .5], [0, .52, .26], [0, .44, -.2], [0, .66, -.62], [0, .72, -.86]], .035), BLACK).add(rbox(.22, .2, .3, .07), IRON, 0, .36, .06);
    alloy.add(cyl(.11, .11, .25, 28), "#8b9096", 0, .33, -.04, 0, 0, Math.PI / 2); c.add(cyl(.085, .085, .27, 28), STEEL, 0, .33, -.04, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) { c.add(new T.TorusGeometry(.06, .008, 8, 24), STEEL, s * .137, .33, -.04, 0, Math.PI / 2, 0); if (fine) for (let q = 0; q < 6; q++) c.add(BALL, "#d9dde0", s * .14, .33 + Math.cos(q * 1.047) * .083, -.04 + Math.sin(q * 1.047) * .083, 0, 0, 0, .009); }
    for (let i = 0; i < 7; i++) alloy.add(rbox(.18 - i * .004, .01, .16, .004), "#aab0b5", 0, .34 + i * .025, .22, -.35);
    c.add(pipe([[.08, .34, .24], [.15, .25, .1], [.17, .27, -.4], [.18, .33, -.62]], .024), STEEL).add(cyl(.055, .044, .5, 24), STEEL, .19, .36, -.76, Math.PI / 2 - .12, 0, 0);
    m.add(cyl(.037, .037, .03, 18), "#08090a", .19, .392, -1.012, Math.PI / 2 - .12, 0, 0);
    // chain and its two wheels
    for (const y of [-.07, .07]) line(m, [[-.11, .33 + y * .7, -.06], [-.11, .31 + y, -.72]], .012, "#2a2b2e");
    alloy.add(cyl(.09, .09, .012, 24), "#8b9096", -.11, .31, -.72, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) {
      c.add(pipe([[s * .085, .31, .72], [s * .075, .6, .62], [s * .065, .97, .49]], .025), STEEL).add(pipe([[s * .14, .31, -.72], [s * .13, .76, -.55]], .016), STEEL);
      alloy.add(pipe([[s * .085, .31, .72], [s * .078, .52, .65]], .034), "#8b9096");
      m.add(pipe([[s * .085, .4, -.12], [s * .12, .31, -.72]], .028), BLACK).add(pipe([[s * .1, .34, .26], [s * .25, .33, .3]], .017), IRON); rubber.add(cyl(.03, .03, .11, 14), "#151516", s * .26, .33, .3, 0, 0, Math.PI / 2);
      for (let i = 0; i < 8; i++) m.add(new T.TorusGeometry(.033, .007, 6, 16), "#c4140c", s * (.138 - i * .001), .42 + i * .037, -.68 + i * .014, Math.PI / 2 - .35, 0, 0);
      // side covers, leg shield, indicators
      p.add(loft([[-.82, .025, .6, .72, 3], [-.55, .05, .46, .74, 3], [-.18, .055, .44, .7, 3], [-.02, .03, .52, .66, 3]], n), P, s * .1, 0, 0);
      p.add(loft([[.2, .03, .42, .86, 3], [.4, .06, .46, .92, 3], [.52, .03, .55, .9, 3]], n), P, s * .12, 0, 0);
      line(c, [[s * .158, .65, -.6], [s * .162, .62, -.3], [s * .155, .58, -.1]], .006, "#dba63c");
      m.add(pipe([[s * .08, .8, .46], [s * .2, .8, .46]], .012), BLACK).add(pipe([[s * .05, .7, -.95], [s * .12, .7, -.98]], .01), BLACK);
      (s > 0 ? indL : indR).add(BALL, "#ffb238", s * .2, .8, .465, 0, 0, 0, .038, .048, .032).add(BALL, "#ffb238", s * .12, .7, -.985, 0, 0, 0, .034, .028, .036);
    }
    // the tank, front apron and mudguards
    p.add(loft([[.26, .06, .62, .86, 2.6], [.3, .12, .52, .91, 3], [.44, .15, .56, .98, 3], [.54, .08, .66, .95, 2.4]], n), P);
    c.add(cyl(.035, .035, .02, 18), STEEL, 0, .982, .4, .1);
    p.add(loft([[-.14, .09, .5, .66, 3], [.1, .1, .46, .66, 3], [.3, .08, .46, .8, 3]], n), P);
    p.add(arch(.34, .03, .14, .12, .88), P, 0, .31, .72).add(arch(.34, .035, .17, .2, .92), P, 0, .31, -.72);
    // long saddle with ribs, rack, tail lamp, plate
    leather.add(loft([[-.72, .1, .72, .815, 4], [-.55, .13, .71, .825, 4], [-.2, .11, .68, .82, 4], [.02, .075, .65, .775, 3]], n), "#17171a");
    c.add(pipe([[-.12, .76, -.7], [-.13, .8, -1.0], [.13, .8, -1.0], [.12, .76, -.7]], .015), STEEL).add(pipe([[-.12, .8, -.86], [.12, .8, -.86]], .011), STEEL).add(pipe([[-.12, .8, -.93], [.12, .8, -.93]], .011), STEEL);
    c.add(rbox(.17, .11, .04, .018), STEEL, 0, .69, -.995); brake.add(rbox(.13, .08, .05, .022), RED_LENS, 0, .69, -1.015); plate(k, .53, -1.06, Math.PI); m.add(rbox(.04, .16, .03, .01), BLACK, 0, .6, -1.03);
    dial(k, 0, 1.075, .5, .045, .5);
    if (look.stripe) for (const s of [-1, 1]) p.add(rbox(.008, .035, .52, .003), CREAM, s * .158, .6, -.36);
    if (look.lamps) for (const s of [-1, 1]) fineLamp(k, s * .16, .62, .58, .045);
    if (look.luggage) p.add(rbox(.1, .28, .34, .05), "#7a4a9c", -.22, .62, -.78).add(rbox(.1, .24, .3, .05), "#e58a1f", .24, .66, -.76);
  }
  const wheel = (side, c, rim, lite) => fineWheel(side, c, rim, lite, { w: .11, R: .72, kind: "wire", tread: .01, two: true });
  addVehicle("moto", { body: draw, wheel, lamps: { head: [[0, 1.01, .66]], tail: [[0, .69, -1.07]] },
    seat: [0, -.02, -.22], handlebar: [0, 1.0, .47, .3], hinge: [.3, .6, .25], door: 0, single: { mid: [0, 2], hide: [1, 3] }, mateAt: [0, .01, -.6], shadow: [1.1, 2.8], parcel: [.4, 0, .81, -.89],
    pose: { ...SIT, ...ASTRIDE, tx: .24, aLx: -.95, aRx: -.95, fL: -.35, fR: -.35, lLx: -1.3, lRx: -1.3, sL: 1.3, sR: 1.3 } });
}
