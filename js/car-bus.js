"use strict";
// The country bus. Ground is y = 0, +z is forward, +x is the driver's side.
{
  const SEAT = "#2f5d8a", ROOFING = "#ece7da", RED = "#a8322a";
  function draw(k, look, P, door, top, lite) {
    const { paint: p, chrome: c, matte: m, lamp: l, glass: g, rubber, leather, alloy, brake, indL, indR } = k, fine = !lite, n = lite ? 32 : 64;
    for (const s of [-1, 1]) m.add(rbox(.16, .24, 6.6, .03), BLACK, s * .55, .68, 0);
    rubber.add(rbox(2.3, .08, 6.0, .02), "#3e4044", 0, .86, -.75).add(rbox(.95, .08, 1.5, .02), "#3e4044", .2, 1.02, 3.0);
    for (const s of [-1, 1]) {
      // lower sides, cut round the wheels and the driver's door
      const side = (z0, z1, lo = .62) => p.add(rbox(.08, 1.6 - lo, z1 - z0, .035), P, s * 1.16, (1.6 + lo) / 2, (z0 + z1) / 2);
      side(-3.7, -3.04); side(-3.04, -1.96, 1.04); side(-1.96, 1.96);
      if (s < 0) { side(1.96, 3.04, 1.04); side(3.04, 3.7); } else { side(1.96, 2.38, 1.04); side(3.47, 3.7); p.add(rbox(.08, .08, 1.08, .02), P, 1.16, 1.0, 2.92); }
      for (const z of [2.5, -2.5]) { p.add(arch(.55, .08, .2), P, s * 1.12, .48, z); m.add(arch(.54, .03, .22), BLACK, s * 1.12, .48, z); c.add(arch(.632, .012, .02), STEEL, s * 1.225, .48, z); }
      p.add(rbox(.09, .12, 7.35, .035), RED, s * 1.17, 1.5, -.02); c.add(rbox(.012, .02, 7.3, .006), "#dba63c", s * 1.217, 1.42, -.02);
      // baggage hatches with little latches
      for (const z of [-1.2, 0, 1.2]) { line(m, [[s * 1.203, .7, z - .5], [s * 1.203, .7, z + .5], [s * 1.203, 1.1, z + .5], [s * 1.203, 1.1, z - .5], [s * 1.203, .7, z - .5]]); c.add(rbox(.02, .025, .14, .008), STEEL, s * 1.21, 1.02, z); }
      // windows: painted posts with black seals and a sliding bar
      const posts = [-3.66, -2.55, -1.45, -.35, .75, 1.85, 2.36, 3.5];
      for (const z of posts) p.add(rbox(.07, .98, .09, .025), P, s * 1.15, 2.07, z);
      for (let i = 0; i + 1 < posts.length; i++) {
        const a = posts[i] + .06, b = posts[i + 1] - .06; if (s > 0 && a > 2.3) continue;
        line(rubber, [[s * 1.168, 1.63, a], [s * 1.168, 1.63, b], [s * 1.168, 2.49, b], [s * 1.168, 2.49, a], [s * 1.168, 1.63, a]], .014);
        if (b - a > .6) line(rubber, [[s * 1.168, 2.25, a], [s * 1.168, 2.25, b]], .009);
      }
      if (s < 0) g.box("#fff", s * 1.15, 2.07, 0, .016, .94, 7.3); else g.box("#fff", 1.15, 2.07, -.66, .016, .94, 5.98);
      fineLamp(k, s * .82, 1.02, 3.74, .14); fineLamp(k, s * .55, .88, 3.74, .07);
      (s > 0 ? indL : indR).add(BALL, "#ffb238", s * 1.05, 1.02, 3.73, 0, 0, 0, .065, .075, .045).add(rbox(.12, .09, .03, .012), "#ffb238", s * .98, 1.45, -3.79).add(BALL, "#ffb238", s * 1.212, 1.3, 3.56, 0, 0, 0, .012, .03, .05);
      c.add(rbox(.19, .4, .05, .022), STEEL, s * .98, 1.15, -3.77); brake.add(rbox(.14, .34, .05, .022), RED_LENS, s * .98, 1.15, -3.8);
      m.add(pipe([[s * 1.16, 2.45, 3.55], [s * 1.44, 2.4, 3.86], [s * 1.46, 2.1, 3.9]], .024), BLACK).add(rbox(.13, .35, .08, .045), BLACK, s * 1.46, 1.95, 3.9); c.add(rbox(.1, .3, .008, .003), "#cfe0ea", s * 1.46, 1.95, 3.856);
      top.paint.add(pipe([[s * 1.12, 1.55, 3.68], [s * 1.08, 2.58, 3.6]], .06), P);
      rubber.add(rbox(.5, .42, .03, .01), "#111213", s * .98, .5, -3.12);
    }
    // front, back and the rounded roof
    p.add(rbox(2.36, .98, .14, .065), P, 0, 1.1, 3.66).add(rbox(2.36, 1.0, .14, .065), P, 0, 1.11, -3.7).add(rbox(2.3, .5, .1, .035), P, 0, 2.3, -3.7);
    p.add(loft([[-3.78, 1.12, 2.54, 2.78, 4], [-3.55, 1.2, 2.52, 2.96, 4], [3.3, 1.2, 2.52, 2.96, 4], [3.7, 1.08, 2.52, 2.8, 4]], n), ROOFING);
    for (const s of [-1, 1]) c.add(pipe([[s * 1.2, 2.66, -3.6], [s * 1.21, 2.66, 0], [s * 1.2, 2.66, 3.34]], .012), STEEL);
    top.paint.add(rbox(2.32, .3, .12, .055), P, 0, 2.5, 3.58);
    g.box("#fff", 0, 1.98, 3.66, 2.16, .8, .016).box("#fff", 0, 1.84, -3.72, 1.9, .5, .016);
    line(rubber, [[-1.08, 1.59, 3.67], [1.08, 1.59, 3.67], [1.08, 2.37, 3.67], [-1.08, 2.37, 3.67], [-1.08, 1.59, 3.67]], .022);
    line(rubber, [[-.95, 1.59, -3.755], [.95, 1.59, -3.755], [.95, 2.09, -3.755], [-.95, 2.09, -3.755], [-.95, 1.59, -3.755]], .022);
    top.matte.add(rbox(.05, .82, .04, .012), BLACK, 0, 1.98, 3.68).add(rbox(1.3, .22, .05, .02), BLACK, 0, 2.5, 3.66);
    for (let i = -5; i <= 5; i++) top.lamp.box("#ffd36a", i * .1, 2.5 + (i % 2) * .02, 3.695, .06, .08, .01);
    wipers(m, [[[-.85, 1.6, 3.695], [-.22, 2.02, 3.69]], [[.22, 1.6, 3.695], [.85, 2.02, 3.69]]]);
    c.add(rbox(1.2, .34, .05, .025), STEEL, 0, 1.05, 3.74); for (let i = 0; i < 5; i++) m.add(rbox(1.1, .024, .03, .008), BLACK, 0, .93 + i * .06, 3.77);
    c.add(rbox(2.44, .24, .2, .095), STEEL, 0, .66, 3.76).add(rbox(2.4, .2, .16, .075), STEEL, 0, .66, -3.8); plate(k, .66, 3.875); plate(k, 1.05, -3.785, Math.PI);
    // passengers' seats with grab rails, the driver's place, dashboard
    for (let z = -3.1; z < 1.8; z += .9) for (const x of [-.72, .72]) { softSeat(k, x, 1.3, z, .74, .58, SEAT, true); m.add(rbox(.08, .36, .08, .02), BLACK, x, 1.07, z); c.add(pipe([[x - .34, 1.93, z - .32], [x, 2.02, z - .33], [x + .34, 1.93, z - .32]], .014), STEEL); }
    for (const x of [-.62, .62]) { softSeat(k, x, 1.43, 2.72, .56, .6, LEATHER, lite); m.add(rbox(.2, .4, .2, .04), BLACK, x, 1.2, 2.7); }
    m.add(rbox(1.9, .28, .24, .09), "#2b2d30", 0, 1.6, 3.46);
    for (let i = 0; i < 3; i++) dial(k, .8 - i * .18, 1.66, 3.33, .062, .9 - i * .7);
    for (let i = 0; i < 4; i++) c.add(cyl(.022, .022, .03, 12), STEEL, -.3 - i * .12, 1.62, 3.33, Math.PI / 2);
    c.add(pipe([[.2, 1.05, 2.9], [.22, 1.55, 2.82]], .016), STEEL); m.add(BALL, BLACK, .22, 1.57, 2.815, 0, 0, 0, .05);
    for (const s of [-1, 1]) c.add(pipe([[s * .42, 2.44, -3.4], [s * .42, 2.44, 2.0]], .018), STEEL);
    // the roof rack and the ladder up to it
    for (const s of [-1, 1]) c.add(pipe([[s * .95, 2.95, -3.0], [s * .98, 3.14, -2.9], [s * .98, 3.14, 1.4], [s * .95, 2.95, 1.5]], .028), STEEL);
    for (const z of [-2.8, -2.15, -1.5, -.85, -.2, .55, 1.3]) c.add(pipe([[-.98, 3.08, z], [.98, 3.08, z]], .018), STEEL);
    for (const x of [-.86, -.56]) c.add(pipe([[x, .8, -3.86], [x, 2.9, -3.86], [x, 3.1, -3.55]], .018), STEEL);
    for (let y = 1.0; y < 2.9; y += .28) c.add(pipe([[-.86, y, -3.86], [-.56, y, -3.86]], .012), STEEL);
    // the driver's door
    door.paint.add(rbox(.08, .55, 1.06, .035), P, 1.18, 1.33, 2.92); door.chrome.add(rbox(.03, .045, .18, .014), STEEL, 1.23, 1.45, 2.52); door.matte.add(rbox(.06, .07, 1.06, .02), BLACK, 1.18, 2.52, 2.92);
    line(door.matte, [[1.224, 1.12, 2.46], [1.224, 1.12, 3.38], [1.224, 1.54, 3.38], [1.224, 1.54, 2.46], [1.224, 1.12, 2.46]]);
    for (const z of [2.42, 3.42]) door.matte.add(rbox(.05, .9, .05, .012), BLACK, 1.18, 2.06, z); door.glass.box("#fff", 1.18, 2.06, 2.92, .016, .88, .96);
    if (look.stripe) for (const s of [-1, 1]) p.add(rbox(.012, .12, 3.8, .004), CREAM, s * 1.206, 1.26, -.02);
    if (look.lamps) for (let i = -2; i <= 2; i++) fineLamp(k, i * .38, 3.02, 3.34, .09);
    if (look.luggage) p.add(rbox(1.3, .5, 1.0, .12), "#7a4a9c", -.2, 3.36, .5).add(rbox(.8, .36, .9, .1), "#e58a1f", .4, 3.3, -.7).add(cyl(.24, .24, 1.5, 16), "#2c9a8b", 0, 3.34, -1.7, 0, 0, Math.PI / 2);
  }
  const wheel = (side, c, rim, lite) => fineWheel(side, c, rim, lite, { w: .34, R: .62, kind: "steel", n: 8, tread: .018, disc: false, lip: STEEL });
  addVehicle("bus", { body: draw, wheel, lamps: { head: [[.82, 1.02, 3.95]], tail: [[.98, 1.15, -3.86]] },
    seat: [.62, .66, 2.72], steeringAt: [.62, 1.75, 3.14], hinge: [1.2, 1.3, 3.47], door: 1.08, shadow: [3.4, 8.6], parcel: [1.2, 0, 3.1, -3.0] });
}
