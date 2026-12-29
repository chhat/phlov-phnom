"use strict";
// The sports car, finely made. An original shape. Ground is y = 0, +z is forward, +x is the driver's side.
// Its size for the physics stays in SPECS.sport (car.js); this file only draws it.

{
  const AXLE = 1.32, ARCH = .405, HUB = .34;
  const wide = curve([[-2.1, .7], [-1.95, .86], [-1.32, .965], [-.75, .875], [0, .85], [.65, .875], [1.32, .96], [1.75, .88], [2.0, .73], [2.14, .5]]);
  const belt = curve([[-2.1, .74], [-1.9, .85], [-1.32, .885], [-.75, .815], [0, .775], [.75, .775], [1.32, .8], [1.65, .69], [1.95, .52], [2.14, .36]]);
  const deck = curve([[-2.1, .76], [-1.9, .875], [-1.3, .895], [-.75, .81], [.6, .785], [1.0, .735], [1.5, .645], [1.9, .49], [2.14, .35]]);
  const floor = curve([[-2.1, .36], [-1.85, .24], [-1.3, .19], [0, .17], [1.5, .17], [2.0, .19], [2.14, .27]]);
  const roof = curve([[-1.22, .875], [-.95, 1.04], [-.6, 1.175], [-.22, 1.225], [.08, 1.19], [.45, 1.025], [.9, .765]]);
  const roofHalf = curve([[-1.22, .5], [-.6, .53], [0, .545], [.45, .59], [.9, .71]]);
  // the arch comes down to the floor at both ends, so no edge of the floor sticks out
  const arch = z => Math.max(...[-AXLE, AXLE].map(c => { const k = (z - c) / ARCH; return Math.abs(k) < 1 ? floor(z) + (HUB + ARCH - floor(z)) * Math.sqrt(1 - k * k) : 0; }));
  // one half of a cross section, from the middle of the floor round to the middle of the top
  const section = z => {
    const w = wide(z), b = floor(z), e = belt(z), d = deck(z), h = e - b;
    return [[0, b], [w * .78, b], [w * .945, b + h * .09], [w * .985, b + h * .4], [w * .945, b + h * .66], [w, e - h * .12], [w * .945, e], [w * .74, lerp(e, d, .3) + .014], [w * .4, d - .004], [0, d]];
  };
  // the body: the same curves, but cut away round the wheels
  const body = (z, u) => { const P = section(z), [x, y] = across(P, u), a = arch(z); return [x, a && u < 6 && x > wide(z) * .55 ? Math.max(y, a) : y]; };
  const cabin = (z, t) => {
    const w = wide(z) * .945, e = belt(z) - .006, H = Math.max(roof(z), e + .004), r = roofHalf(z), up = smooth(e, e + .25, H);
    return across([[w, e], [lerp(w, r, .72), lerp(e, H, .76)], [r * lerp(1, .84, up), H - .022 * up], [0, H]], t);
  };

  // where the lines of the grid lie: closer round the wheel arches so their rims stay round
  const lengthwise = n => { const out = []; for (const [a, b, m] of [[-2.1, -1.74, 8], [-1.74, -.9, 30], [-.9, -.66, 4], [-.66, .38, 14], [.38, .9, 6], [.9, 1.74, 30], [1.74, 2.14, 12]]) out.push(...span(a, b, Math.max(2, Math.round(m * n))).slice(0, -1)); out.push(2.14); return out; };
  const DOOR_Z = [-.66, .38], COCKPIT = [-.78, .56];

  function draw(k, look, P, door, top, lite) {
    const { paint: p, chrome: c, matte: m, lamp: l, glass: g, rubber, leather, alloy, lens, brake, indL, indR } = k;
    const fine = !lite, zs = lengthwise(lite ? .45 : .8), us = span(0, 9, lite ? 27 : 36), GAP = "#0b0c0d", SEAT = "#24262b", STITCH = "#b4432f", CARBON = "#1b1d20";
    const isDoor = (z, u, s) => s > 0 && z > DOOR_Z[0] && z < DOOR_Z[1] && u > 2 && u < 6.05;
    for (const s of [-1, 1]) {
      const open = (z, u) => !(z > COCKPIT[0] && z < COCKPIT[1] && u > 6.2);
      p.add(patch(body, zs, us, s, 0, (z, u) => u > 2 && open(z, u) && !isDoor(z, u, s)), P);
      m.add(patch(body, zs, us, s, 0, (z, u) => u <= 2 && !(arch(z) && u > .9)), CARBON);  // the floor and the sill are dark, so the paint looks low and lean
      // wheel wells and the dark inside of the arches
      for (const zw of [-AXLE, AXLE]) {
        // only the part above the floor, or its dark edge would show under the car
        for (const [len, x, open] of [[.3, .64, true], [.012, .49, false]]) m.add(new T.CylinderGeometry(ARCH - .004, ARCH - .004, len, 28, 1, open, -.4, Math.PI + .8), "#0d0d0e", s * x, HUB, zw, 0, 0, Math.PI / 2);
        const lip = span(-.8, .8, 18).map(a => { const z = zw + Math.sin(a * Math.PI / 2) * ARCH, y = arch(z); return [s * (wide(z) * .985), y, z]; });
        m.add(pipe(lip, .017, 6), CARBON);
      }
      // cabin: side glass, pillars, roof and the two screens
      const cz = span(-1.22, .9, lite ? 22 : 56), ct = span(0, 3, lite ? 12 : 27), side = (z, t) => t < 1.72, rail = (z, t) => t >= 1.72 && t < 2.1;
      const glassAt = (z, t) => side(z, t) ? z > -.86 && !(z > -.42 && z < -.36) : !rail(z, t) && (z > .04 || z < -.56);
      g.add(patch(cabin, cz, ct, s, 0, glassAt), "#fff");
      top.paint.add(patch(cabin, cz, ct, s, 0, (z, t) => t >= 1.72 && !glassAt(z, t)), P);
      p.add(patch(cabin, cz, ct, s, 0, (z, t) => t < 1.72 && !glassAt(z, t)), P);
      m.add(seam(cabin, span(-1.0, .86, 24).map(z => [z, 0]), s, .012, .004), GAP);
      if (fine) {
        top.matte.add(seam(cabin, span(-.86, .72, 22).map(z => [z, 1.72]), s, .008), GAP);
        m.add(seam(cabin, span(0, 1.72, 8).map(t => [-.39, t]), s, .02, 0), GAP);
      }
      // door, hood, boot and fuel cap gaps
      const gap = pts => seam(body, pts, s, .004);
      if (fine) {
        for (const z of DOOR_Z) (s > 0 ? door : k).matte.add(gap(span(2, 6, 14).map(u => [z, u])), GAP);
        (s > 0 ? door : k).matte.add(gap(span(...DOOR_Z, 14).map(z => [z, 2.02])), GAP);
        m.add(gap(span(.58, 1.93, 22).map(z => [z, 7.15])), GAP).add(gap(span(7.15, 9, 7).map(u => [.58, u])), GAP).add(gap(span(-1.75, -1.3, 8).map(z => [z, 7.5])), GAP).add(gap(span(7.5, 9, 6).map(u => [-1.3, u])), GAP);
      }
      // side intake ahead of the back wheel
      m.add(patch(body, span(-.92, -.68, 8), span(2.7, 4.6, 8), s, .006), GAP);
      for (let i = 0; i < 3; i++) alloy.add(seam(body, span(-.915, -.69, 5).map(z => [z, 3.05 + i * .55]), s, .006, .01), "#8e949a");
      // headlamp: dark bowl, two projectors, a light bar and a clear cover
      // a swept-back teardrop on top of the wing
      const hz = span(1.62, 1.97, lite ? 8 : 18), shape = z => { const e = Math.sqrt(Math.max(0, 1 - ((z - 1.795) / .175) ** 2)); return span(6.85 - .7 * e, 6.85 + .65 * e * e, lite ? 4 : 8); };
      m.add(patch(body, hz, shape, s, .005), "#101215");
      for (const [z, u, r] of [[1.76, 6.85, .043], [1.87, 6.75, .034]]) {
        const [x, y] = body(z, u); c.add(new T.TorusGeometry(r, .009, 8, 20), STEEL, s * x, y + .014, z, -1.15, 0, 0);
        l.add(BALL, "#eef7ff", s * x, y + .012, z, -1.15, 0, 0, r * .8, r * .8, r * .5);
      }
      l.add(seam(body, span(1.64, 1.95, 10).map(z => [z, 6.3 + Math.abs(z - 1.8) * .5]), s, .008, .016), "#f4fbff");
      if (fine) lens.add(patch(body, hz, shape, s, .032), "#fff");
      (s > 0 ? indL : indR).add(seam(body, span(1.6, 1.9, 8).map(z => [z, 5.75]), s, .009, .006), "#ffab30").add(rbox(.2, .025, .02, .008), "#ffab30", s * .46, .6, -2.135);
      // tail lamps: a dark band with a red light in it, bright when braking
      m.add(rbox(.6, .13, .05, .024), "#16090a", s * .36, .665, -2.095);
      brake.add(rbox(.52, .034, .02, .012), "#e0140a", s * .36, .7, -2.122).add(rbox(.3, .026, .02, .01), "#c4100a", s * .46, .655, -2.122);
      // twin exhaust tips
      for (const x of [.3, .46]) { c.add(cyl(.062, .062, .16, 20, true), STEEL, s * x, .31, -2.09, Math.PI / 2, 0, 0).add(new T.TorusGeometry(.062, .008, 8, 22), STEEL, s * x, .31, -2.17); m.add(cyl(.05, .05, .1, 16), "#050505", s * x, .31, -2.08, Math.PI / 2, 0, 0); }
      // side skirt and mirrors
      m.add(loft([[-.93, .05, .15, .235, 4], [-.6, .06, .14, .24, 4], [.6, .06, .14, .24, 4], [.93, .05, .15, .235, 4]], 16), CARBON, s * .82, 0, 0);
      m.add(pipe([[s * .76, .8, .5], [s * .85, .85, .47], [s * .93, .865, .46]], .016, 8), CARBON);
      p.add(loft([[.4, .045, .855, .91, 2.6], [.46, .085, .83, .945, 2.8], [.53, .065, .835, .93, 2.4], [.565, .02, .862, .9, 2]], 24), P, s * .985, 0, 0);
      c.add(rbox(.13, .078, .008, .003), "#cfe0ea", s * .985, .887, .398);
      // door handle and the inside of the door
      const d = s > 0 ? door : k, [hx, hy] = body(-.45, 5.15); d.chrome.add(rbox(.02, .028, .17, .009), STEEL, s * (hx + .006), hy, -.45);
      d.matte.add(rbox(.05, .25, .92, .02), CARBON, s * .745, .55, -.14); d.leather.add(rbox(.07, .06, .5, .025), SEAT, s * .715, .6, -.12); d.alloy.add(rbox(.02, .022, .12, .008), "#b9bec3", s * .71, .66, .05);
      if (s > 0) { const dz = span(...DOOR_Z, lite ? 7 : 14), side = (z, u) => u > 2 && u < 6.05; d.paint.add(patch(body, dz, us, s, 0, side), P); d.matte.add(flip(patch(body, dz, us, s, -.014, side)), CARBON); }
      // bucket seat with side bolsters, stitching and a headrest
      const sx = s * .32;
      leather.add(rbox(.3, .09, .42, .04), SEAT, sx, .455, -.4).add(rbox(.28, .5, .09, .04), SEAT, sx, .7, -.66, -.2).add(rbox(.18, .14, .08, .04), SEAT, sx, .985, -.735, -.2);
      for (const q of [-1, 1]) leather.add(rbox(.075, .14, .44, .034), SEAT, sx + q * .18, .48, -.39).add(rbox(.075, .46, .14, .034), SEAT, sx + q * .175, .71, -.635, -.2);
      if (fine) for (const q of [-.07, .07]) leather.add(rbox(.008, .012, .36, .003), STITCH, sx + q, .502, -.4).add(rbox(.008, .44, .012, .003), STITCH, sx + q, .71, -.612, -.2);
      m.add(rbox(.06, .2, .02, .006), "#08090a", sx - .06, .83, -.62, -.2, 0, -.14).add(rbox(.06, .2, .02, .006), "#08090a", sx + .06, .83, -.62, -.2, 0, .14);
    }
    // inside: carpet, rear wall, dashboard, dials, centre screen, console, gear lever, pedals
    m.add(rbox(1.42, .03, 1.34, .01), "#141518", 0, .4, -.11).add(rbox(1.44, .4, .04, .01), "#141518", 0, .6, -.8).add(rbox(1.44, .3, .05, .01), "#141518", 0, .55, .58);
    leather.add(loft([[.3, .7, .66, .735, 4], [.4, .73, .62, .775, 3.5], [.58, .74, .6, .778, 3]], 40), "#1d1f23");
    m.add(rbox(.34, .085, .06, .028), "#0a0b0c", .32, .775, .34, -.25);
    for (const [x, a] of [[.385, .5], [.255, -.9]]) {
      c.add(new T.TorusGeometry(.047, .007, 8, 24), STEEL, x, .776, .305, -.25);
      l.add(new T.RingGeometry(.026, .034, 24, 1, -.6, 4.3), "#3d8fb8", x, .776, .303, .25 - Math.PI * 0, Math.PI, 0); brake.add(rbox(.004, .036, .003, .001), "#ff3a20", x + Math.sin(a) * .016, .776 + Math.cos(a) * .016, .3, 0, 0, -a);
    }
    m.add(rbox(.22, .125, .025, .01), "#050608", -.02, .775, .315, -.2); l.add(rbox(.19, .098, .004, .002), "#16384a", -.02, .776, .299, -.2);
    for (const x of [-.55, -.2, .16, .6]) c.add(rbox(.11, .032, .012, .005), "#8e949a", x, .7, .295);
    leather.add(rbox(.2, .14, .8, .05), "#1d1f23", 0, .47, -.14); alloy.add(rbox(.13, .012, .42, .005), "#9aa0a6", 0, .545, -.02);
    c.add(cyl(.012, .012, .1, 10), STEEL, 0, .59, .05, -.2); leather.add(BALL, SEAT, 0, .65, .04, 0, 0, 0, .033);
    for (const x of [.25, .33, .41]) alloy.add(rbox(.05, .09, .015, .006), "#b9bec3", x, .46, .5, -.4);
    m.add(rbox(.2, .055, .025, .01), "#0b0c0d", 0, 1.09, .2); c.add(rbox(.18, .04, .004, .001), "#cfe0ea", 0, 1.09, .186);
    // two wipers resting at the foot of the windscreen
    if (fine) for (const [a, b] of [[-.56, -.02], [.02, .56]]) { const y = x => cabin(.8, 3 - clamp(Math.abs(x) / .7, 0, 1))[1] + .014; m.add(pipe([[b, y(b) - .004, .83], [(a + b) / 2, y((a + b) / 2), .795], [a, y(a), .775]], .006, 5), GAP).add(pipe([[b, y(b) - .012, .87], [(a + b) / 2, y((a + b) / 2) - .006, .8]], .005, 5), GAP); }
    // nose: a wide lower intake with slats in a bright frame, two side inlets and a splitter
    m.add(rbox(.82, .11, .05, .024), "#070809", 0, .325, 2.128);
    alloy.add(rbox(.76, .009, .014, .004), "#7d848b", 0, .345, 2.157).add(rbox(.72, .009, .014, .004), "#7d848b", 0, .312, 2.157);
    c.add(pipe([[-.42, .385, 2.138], [0, .395, 2.158], [.42, .385, 2.138]], .006, 6), STEEL);
    for (const s of [-1, 1]) m.add(patch(body, span(1.86, 2.08, 12), z => { const e = Math.sqrt(Math.max(0, 1 - ((z - 1.97) / .11) ** 2)); return span(3.3 - .85 * e, 3.3 + .7 * e, 7); }, s, .007), "#070809");
    m.add(loft([[1.82, .82, .175, .24, 5], [2.04, .68, .18, .26, 4], [2.135, .42, .19, .28, 3]], 32), CARBON);
    c.add(BALL, "#dba63c", 0, .425, 2.142, -.5, 0, 0, .028, .034, .012);  // the maker's mark: a small gold lotus bud
    // tail: diffuser with fins, a lip on the boot and a slim wing
    m.add(rbox(1.3, .15, .13, .045), CARBON, 0, .27, -2.04); for (let i = -3; i <= 3; i++) if (i) m.box(GAP, i * .085, .21, -2.085, .014, .12, .15);
    p.add(loft([[-2.12, .7, .775, .815, 3], [-2.0, .76, .855, .9, 3], [-1.82, .74, .862, .885, 3]], 36), P);
    for (const s of [-1, 1]) m.add(rbox(.04, .16, .11, .015), CARBON, s * .55, .95, -1.93, .2);
    p.add(loft([[-2.03, .83, 1.035, 1.052, 3], [-1.95, .86, 1.035, 1.075, 2.6], [-1.84, .83, 1.05, 1.064, 3]], 36), P);
    brake.add(rbox(.18, .016, .012, .005), "#d0120a", 0, 1.032, -2.02);
    plate(k, .5, -2.11, Math.PI);
    // things the player can buy
    if (look.stripe) for (const s of [-1, 1]) p.add(patch(body, span(.56, 2.12, 30), span(8.2, 8.75, 3), s, .003), CREAM).add(patch(body, span(-2.08, -1.3, 14), span(8.2, 8.75, 3), s, .003), CREAM), top.paint.add(patch(cabin, span(-.56, .04, 10), span(2.55, 2.78, 2), s, .003), CREAM);
    if (look.lamps) for (let i = -1; i <= 1; i++) headlight(top, i * .2, 1.27, -.04, .058);
    if (look.luggage) p.add(rbox(.8, .24, .42, .09), "#7a4a9c", 0, 1.34, -.45);
  }

  function sportWheel(side, c, rim, lite) {
    const r = c.rad, w = .27, o = new T.Group(), spin = new T.Group(), k = kit(), still = kit(), n = lite ? 24 : 56, out = side < 0 ? Math.PI : 0;
    const R = r * .74;  // the rim; the tyre is low, as on a fast car
    k.rubber.add(turned([[-w * .42, R], [-w * .52, r * .84], [-w * .5, r * .94], [-w * .4, r * .99], [-w * .24, r], [w * .24, r], [w * .4, r * .99], [w * .5, r * .94], [w * .52, r * .84], [w * .42, R]], n), "#141415");
    for (const x of [-.2, 0, .2]) k.rubber.add(new T.TorusGeometry(r * .998, .0045, 4, n), "#030303", x * w, 0, 0, 0, Math.PI / 2, 0);
    if (!lite) for (let q = 0; q < 44; q++) { const a = q / 44 * 6.2832; for (const s of [-1, 1]) k.rubber.add(BOX, "#050505", s * w * .33, Math.cos(a) * r * .999, Math.sin(a) * r * .999, a, s * .55, 0, w * .24, .004, .008); }
    for (const s of [-1, 1]) if (!lite) k.rubber.add(new T.TorusGeometry(r * .87, .0035, 4, n), "#2b2b2d", s * w * .515, 0, 0, 0, Math.PI / 2, 0);
    // rim: barrel, polished lip, five pairs of spokes and the hub
    k.alloy.add(turned([[-w * .42, R], [-w * .3, R * .92], [w * .3, R * .92], [w * .42, R]], n), "#6a6f75");
    k.chrome.add(turned([[w * .4, R * 1.02], [w * .49, R * 1.0], [w * .5, R * .94], [w * .44, R * .9]], n), rim, 0, 0, 0, 0, out, 0);
    for (let q = 0; q < 5; q++) for (const d of [-.13, .13]) {
      const a = q / 5 * 6.2832 + d, mid = R * .55;
      k.alloy.add(rbox(.026, R * .74, R * .085, .009), rim, side * w * .4, Math.cos(a - d * .35) * mid, Math.sin(a - d * .35) * mid, a - d * .35);
    }
    k.alloy.add(cyl(R * .24, R * .28, .05, 24), rim, side * w * .4, 0, 0, 0, 0, -side * Math.PI / 2);
    k.chrome.add(cyl(R * .1, R * .12, .022, 18), STEEL, side * (w * .4 + .032), 0, 0, 0, 0, -side * Math.PI / 2);
    for (let q = 0; q < 5; q++) { const a = q / 5 * 6.2832 + .63; k.chrome.add(cyl(.011, .011, .02, 8), "#d9dde0", side * (w * .4 + .026), Math.cos(a) * R * .19, Math.sin(a) * R * .19, 0, 0, Math.PI / 2); }
    // brake disc turns with the wheel; the caliper does not
    k.alloy.add(cyl(R * .76, R * .76, .02, n), "#8b9096", side * w * .12, 0, 0, 0, 0, Math.PI / 2).add(cyl(R * .34, R * .34, .05, 24), "#4a4d52", side * w * .16, 0, 0, 0, 0, Math.PI / 2);
    if (!lite) for (let q = 0; q < 18; q++) { const a = q / 18 * 6.2832; k.rubber.add(cyl(.008, .008, .024, 6), "#222428", side * w * .12, Math.cos(a) * R * .6, Math.sin(a) * R * .6, 0, 0, Math.PI / 2); }
    for (let q = 0; q < 6; q++) { const a = -1.9 + q * .16; still.paint.add(rbox(.07, R * .17, R * .2, .018), "#d61f14", side * w * .17, Math.cos(a) * R * .68, Math.sin(a) * R * .68, a); }
    o.tire = meshes(k, spin); o.add(spin); meshes(still, o); return o;
  }

  addVehicle("sport", { body: draw, wheel: sportWheel, lamps: { head: [[.52, .66, 1.9]], tail: [[.4, .69, -2.16]] },
    seat: [.32, -.35, -.38], steeringAt: [.32, .69, .12], hinge: [.8, .5, .36], door: 1.02, shadow: [2.6, 5], parcel: [.7, 0, .9, -1.45] });
}
