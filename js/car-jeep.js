"use strict";
// The mountain jeep. Ground is y = 0, +z is forward, +x is the driver's side.
{
  const DARK = "#1d1f22";
  function draw(k, look, P, door, top, lite) {
    const { paint: p, chrome: c, matte: m, glass: g, rubber, alloy, leather, brake, indL, indR } = k, fine = !lite, n = lite ? 32 : 60;
    for (const s of [-1, 1]) m.add(rbox(.12, .16, 3.5, .03), BLACK, s * .45, .52, 0);
    const well = [.6, .76];
    p.add(loft([[-1.76, .66, .66, 1.1, 5], [-1.68, .71, .56, 1.18, 6], [-1.42, .71, .55, 1.18, 6], [-1.4, .71, .55, 1.18, 6, ...well], [.44, .71, .55, 1.18, 6, ...well], [.46, .71, .55, 1.2, 6], [.66, .63, .6, 1.19, 5], [1.62, .56, .62, 1.12, 4.5], [1.72, .53, .68, 1.06, 4]], n), P);
    rubber.add(rbox(1.18, .03, 1.82, .008), "#161718", 0, .775, -.48);
    // hood gaps, latches and vents; the tailgate
    for (const s of [-1, 1]) {
      line(m, [[s * .46, 1.198, .68], [s * .44, 1.168, 1.15], [s * .41, 1.124, 1.66]]);
      c.add(rbox(.04, .05, .09, .014), DARK, s * .585, 1.06, 1.25).add(BALL, STEEL, s * .59, 1.07, 1.25, 0, 0, 0, .016);
      if (fine) for (let i = 0; i < 4; i++) m.add(rbox(.012, .14, .03, .006), "#101113", s * (.628 - i * .007), .96, .78 + i * .09, -.25);
      line(m, [[s * .724, 1.14, -1.02], [s * .724, .66, -1.02]]);
    }
    line(m, [[-.45, 1.199, .68], [.45, 1.199, .68]]); line(m, [[-.55, 1.1, -1.768], [.55, 1.1, -1.768], [.55, .72, -1.768], [-.55, .72, -1.768], [-.55, 1.1, -1.768]]);
    for (const s of [-1, 1]) {
      for (const z of [1.3, -1.3]) {
        p.add(arch(.5, .08, .36), P, s * .86, .43, z); m.add(arch(.485, .03, .38), BLACK, s * .86, .43, z);
        m.add(arch(.578, .03, .4, .09, .91), DARK, s * .86, .43, z);  // wide black flares
        if (fine) for (const a of [.6, 1.2, 1.94, 2.54]) c.add(BALL, "#8b9096", s * 1.06, .43 + Math.sin(a) * .594, z + Math.cos(a) * .594, 0, 0, 0, .014);
      }
      fineLamp(k, s * .42, .93, 1.76, .12);
      (s > 0 ? indL : indR).add(BALL, "#ffb238", s * .84, 1.0, 1.55, 0, 0, 0, .055, .04, .055).add(rbox(.1, .045, .02, .008), "#ffb238", s * .6, 1.02, -1.79);
      m.add(rbox(.16, .26, .06, .02), DARK, s * .6, .88, -1.76); brake.add(rbox(.11, .17, .045, .018), RED_LENS, s * .6, .88, -1.79);
      // side steps, roll bar, screen frame, front seats
      alloy.add(pipe([[s * .66, .55, .72], [s * .88, .46, .62], [s * .88, .46, -.62], [s * .66, .55, -.72]], .045), "#9aa0a6"); rubber.add(rbox(.12, .025, .9, .01), "#151617", s * .88, .508, 0);
      m.add(pipe([[s * .66, 1.16, .66], [s * .65, 1.98, .5]], .038), BLACK).add(pipe([[s * .64, 1.15, -.72], [s * .63, 1.9, -.78], [s * .63, 1.96, -.86], [s * .65, 1.16, -1.62]], .042), BLACK).add(pipe([[s * .64, 1.96, .5], [s * .63, 1.93, -.8]], .032), BLACK);
      softSeat(k, s * .36, 1.07, -.18, .46, .46, LEATHER, lite); leather.add(rbox(.24, .15, .09, .045), LEATHER, s * .36, 1.72, -.53, -.1);
      m.add(rbox(.045, .5, .012, .004), "#0b0c0d", s * .36, 1.36, -.36, -.12, 0, s * .32);  // belts
      mirror(k, s, .86, 1.42, .66, P);
      const d = s > 0 ? door : k; d.paint.add(rbox(.05, .5, .72, .022), P, s * .722, .92, -.2);
      line(d.matte, [[s * .75, .7, -.53], [s * .75, .7, .13], [s * .75, 1.14, .13], [s * .75, 1.14, -.53], [s * .75, .7, -.53]]);
      d.chrome.add(rbox(.025, .035, .14, .01), STEEL, s * .758, 1.05, -.42); d.leather.add(rbox(.03, .26, .56, .012), "#4a2f1c", s * .69, .9, -.2);
      c.add(pipe([[s * .52, .6, 1.86], [s * .52, .54, 1.95], [s * .52, .62, 1.97]], .02), "#d61f14");  // tow hooks
    }
    top.matte.add(pipe([[-.65, 1.98, .5], [.65, 1.98, .5]], .038), BLACK); m.add(pipe([[-.63, 1.95, -.82], [.63, 1.95, -.82]], .042), BLACK).add(rbox(1.34, .07, .09, .025), BLACK, 0, 1.2, .64).add(rbox(1.24, .24, .14, .06), "#2b2d30", 0, 1.27, .42);
    for (let i = 0; i < 2; i++) dial(k, .46 - i * .16, 1.3, .343, .058, .7 - i);
    c.add(rbox(.2, .11, .015, .006), "#16384a", -.02, 1.27, .342); for (const x of [-.3, -.45]) c.add(cyl(.024, .024, .03, 12), STEEL, x, 1.25, .34, Math.PI / 2);
    c.add(pipe([[0, .8, .12], [0, 1.08, .02]], .014), STEEL); m.add(BALL, BLACK, 0, 1.1, .015, 0, 0, 0, .042);
    g.box("#fff", 0, 1.59, .575, 1.26, .74, .02, -.19);
    wipers(m, [[[-.45, 1.25, .655], [-.06, 1.46, .615]], [[.1, 1.25, .655], [.49, 1.46, .615]]]);
    // grille with seven slots, bumpers, winch, plate
    c.add(rbox(.8, .38, .04, .03), STEEL, 0, .9, 1.73); for (let i = -3; i <= 3; i++) m.add(rbox(.055, .29, .03, .025), "#08090a", i * .1, .9, 1.745);
    m.add(rbox(1.66, .17, .15, .06), DARK, 0, .6, 1.85).add(rbox(1.54, .15, .12, .05), DARK, 0, .6, -1.83); alloy.add(cyl(.07, .07, .42, 18), "#8b9096", 0, .72, 1.9, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) c.add(rbox(.04, .17, .16, .012), STEEL, s * .23, .72, 1.9);
    plate(k, .6, 1.93);
    // spare wheel, jerry can, aerial
    rubber.add(new T.TorusGeometry(.29, .12, lite ? 10 : 16, lite ? 24 : 44), "#19191b", .1, 1.04, -1.9);
    if (fine) for (let q = 0; q < 26; q++) { const a = q / 26 * 6.2832; rubber.add(BOX, "#222224", .1 + Math.cos(a) * .4, 1.04 + Math.sin(a) * .4, -1.9, 0, 0, a, .03, .05, .17); }
    c.add(cyl(.2, .2, .1, 24), look.rim, .1, 1.04, -1.9, Math.PI / 2, 0, 0).add(cyl(.06, .06, .14, 12), BLACK, .1, 1.04, -1.9, Math.PI / 2, 0, 0);
    p.add(rbox(.24, .36, .13, .045), "#a8322a", -.48, .95, -1.84); line(m, [[-.58, 1.09, -1.912], [-.38, .81, -1.912]], .008); line(m, [[-.38, 1.09, -1.912], [-.58, .81, -1.912]], .008);
    m.add(pipe([[-.68, 1.14, -1.5], [-.7, 2.45, -1.62]], .007, 5), BLACK);
    if (look.stripe) p.add(rbox(.32, .016, .9, .006), CREAM, 0, 1.17, 1.14, .072); if (look.lamps) for (let i = -1; i <= 2; i++) fineLamp(top, (i - .5) * .34, 2.1, .53, .09);
    if (look.luggage) p.add(rbox(.75, .34, .55, .08), "#7a4a9c", -.2, 2.18, -.35).add(rbox(.36, .26, .5, .06), "#e58a1f", .38, 2.14, -.35);
  }
  const wheel = (side, c, rim, lite) => fineWheel(side, c, rim, lite, { w: .3, R: .62, n: 6, tread: .034 });
  addVehicle("jeep", { body: draw, wheel, lamps: { head: [[.42, .93, 1.9]], tail: [[.6, .88, -1.84]] },
    seat: [.36, .32, -.22], steeringAt: [.36, 1.52, .25], hinge: [.72, .9, .16], door: .72, shadow: [2.6, 4.6], parcel: [.7, -.3, 1.2, -1.05] });
}
