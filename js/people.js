"use strict";
// Bodies made of joints, and how they move. Everyone faces +z.
function joint(parent, x, y, z, build) { const g = new T.Group(); g.position.set(x, y, z); if (build) g.add(build.mesh(SKIN)); parent.add(g); return g; }

// head: width, depth and how far forward, from chin to crown
const HEAD = [[.012, .028, .022, .075], [.035, .062, .06, .05], [.065, .084, .09, .026], [.105, .098, .11, .008], [.15, .106, .118, .002], [.2, .108, .12, -.002], [.245, .096, .11, -.008], [.278, .064, .076, -.012], [.292, .025, .03, -.012]];
// how far forward the face is at a height, so eyes and mouth sit on the skin
const faceZ = (y, x = 0) => { let i = 1; while (i < HEAD.length - 1 && HEAD[i][0] < y) i++; const a = HEAD[i - 1], b = HEAD[i], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1), w = lerp(a[1], b[1], t), d = lerp(a[2], b[2], t), f = lerp(a[3], b[3], t); return f + d * (1 - Math.min(1, Math.abs(x) / w) ** 2.2) ** (1 / 2.2); };

function human(o) {
  // o: cloth (legs), top (shirt), trim, skin, hair, size, old, woman, long (long trousers and shoes)
  //    jacket, crop (bare middle), shorts, pockets, shoe ("sneaker" or "boot"), gloves, hairdo ("bun", "tail", "wave", "spiky"), beard, glasses, shades, krama, sash
  const g = new T.Group(), j = {}, B = () => new Build(0), skin = o.skin || "#b57c54", hair = o.old ? "#d9d5cc" : o.hair || "#140d09";
  const shade = (c, k) => "#" + new T.Color(c).multiplyScalar(k).getHexString(), wide = o.woman ? .9 : 1, top = o.top || skin, dark = shade(o.cloth, .65), W = v => v * wide;
  const hips = B().add(limb([[-.13, W(.1), .07], [-.06, W(.158), .108, -.008], [.03, W(.155), .105, -.004], [.11, W(.138), .09]]), o.cloth)
    .add(limb([[.075, W(.143), .096], [.12, W(.141), .094]]), o.long ? "#3b2718" : o.trim).add(rbox(.05, .038, .016, .006), o.trim, 0, .097, .096);
  if (!o.long) hips.add(rbox(.075, .3, .02, .01), o.trim, 0, -.08, .108, -.06);  // the loin cloth's flap
  j.hip = joint(g, 0, .95, 0, hips);

  const chest = [[.02, W(.135), .088], [.1, W(.128), .086, .004], [.2, W(.146), .098, .006], [.31, W(.172), .11, .008], [.4, W(.183), .1, 0, 2.4], [.465, W(.17), .08, -.008, 2.6], [.505, W(.11), .064, -.008], [.53, .05, .048]], coat = o.jacket;
  const t = B().add(limb(o.crop ? [[.17, W(.14), .095, .005], ...chest.slice(3)] : chest, 20), coat || top);
  if (o.crop) t.add(limb([chest[0], chest[1], [.18, W(.141), .095, .005]], 20), skin);
  // an open jacket shows the shirt down the front
  if (coat) {
    t.add(limb((o.crop ? [[.18, .05, .014, .092]] : [[.03, .045, .014, .08], [.1, .045, .014, .081]]).concat([[.2, .052, .014, .096], [.31, .058, .014, .11], [.4, .052, .014, .094], [.47, .034, .012, .072]]), 14), top);
    for (const s of [-1, 1]) t.add(pipe([[s * .05, .06, .093], [s * .058, .2, .112], [s * .066, .31, .126], [s * .05, .47, .083], [s * .04, .52, .056]], .011, 6), shade(coat, 1.5));
  }
  t.add(limb([[.49, .056, .054], [.55, .047, .048, .004], [.63, .05, .052, .008]]), skin);
  if (o.woman) for (const s of [-1, 1]) t.add(BALL, coat || top, s * .062, .34, .056, 0, 0, 0, .062, .056, .055);
  if (!coat && !o.crop) { for (const s of [-1, 1]) t.add(pipe([[s * .006, .452, .098], [s * .045, .505, .074], [s * .055, .53, .028], [s * .012, .54, -.052]], .013, 6), shade(top, .9));  // collar
  for (let i = 0; i < 4; i++) t.add(BALL, shade(top, .55), 0, .4 - i * .085, [.103, .115, .103, .093][i], 0, 0, 0, .009, .009, .006);
  t.add(rbox(.07, .06, .012, .005), shade(top, .93), W(.082), .31, .101, -.08, .32, 0); }
  if (o.collar) t.add(cyl(.057, .066, .05, 18, true), o.collar, 0, .528, .002).add(new T.TorusGeometry(.058, .004, 5, 24), o.toggles || o.trim, 0, .553, .002, Math.PI / 2);
  if (o.toggles) for (const y of [.22, .31, .4]) { const z = y > .35 ? .114 : y > .25 ? .128 : .116; for (const s of [-1, 1]) t.add(BALL, o.toggles, s * .043, y, z - .006, 0, 0, 0, .012, .01, .007); t.add(rbox(.08, .01, .008, .003), o.toggles, 0, y, z - .004); }
  if (o.krama) krama(t, o.sash);
  else if (o.sash) t.add(rbox(.075, .55, .05, .02), o.sash, 0, .27, .095, 0, 0, .7).add(rbox(.075, .55, .05, .02), o.sash, 0, .27, -.078, 0, 0, -.7);
  j.torso = joint(j.hip, 0, .08, 0, t);

  const h = B().add(limb(HEAD, 24), skin), ey = .158;
  for (const s of [-1, 1]) {
    const x = s * .04, z = faceZ(ey, x);
    h.add(BALL, "#e9e2da", x, ey, z - .008, 0, s * .3, 0, .019, .0105, .012).add(BALL, "#3a2210", x * .98, ey, z + .0025, 0, s * .3, 0, .0082, .0088, .003).add(BALL, "#070403", x * .97, ey, z + .0052, 0, s * .3, 0, .0038, .0042, .0015)
      .add(pipe([[x - .022, ey + .002, z - .002], [x, ey + .0125, z + .005], [x + .022, ey + .002, z - .002]], .0038, 5), shade(skin, .82))  // upper lid
      .add(pipe([[x - .024, ey + .028, z + .001], [x, ey + .036, z + .006], [x + .025, ey + .029, z - .004]], o.woman ? .0035 : .005, 5), o.old ? "#c9c4ba" : "#1d120a")
      .add(new T.TorusGeometry(.021, .007, 6, 14), skin, s * .108, .14, -.008, 0, s * 1.35, 0, 1, 1.4, 1).add(BALL, shade(skin, .8), s * .109, .14, -.008, 0, 0, 0, .006, .017, .012);
  }
  h.add(limb([[.1, .019, .014, faceZ(.1) + .001], [.115, .015, .016, faceZ(.115)], [.14, .008, .01, faceZ(.14) - .002], [.165, .006, .006, faceZ(.165) - .006]], 10), skin)
    .add(pipe([[-.027, .074, faceZ(.074, .027) - .003], [0, .0765, faceZ(.076) + .001], [.027, .074, faceZ(.074, .027) - .003]], .0055, 6), o.woman ? "#b04a4a" : "#8a4b3d")
    .add(pipe([[-.022, .064, faceZ(.064, .022) - .004], [0, .0625, faceZ(.062) - .001], [.022, .064, faceZ(.064, .022) - .004]], .0065, 6), o.woman ? "#c25b57" : "#9c5a49");
  // hair: follows the skull, high on the forehead, low at the sides and the back
  const locks = (from, to, grow, part, dz = 0) => limb(HEAD.slice(from, to).map(([y, w, d, f]) => [y, w * grow, d * grow * part, f - d * grow * (1 - part) + dz]), 24);
  h.add(locks(5, 9, 1.08, 1), hair).add(locks(2, 7, 1.09, .62, -.006), hair).add(BALL, hair, .014, .262, .052, -.3, 0, -.14, .078, .03, .062);
  for (const s of [-1, 1]) h.add(BALL, hair, s * .097, .19, .014, 0, 0, 0, .02, .045, .05);
  if (o.hairdo === "bun") h.add(BALL, hair, 0, .1, -.135, 0, 0, 0, .068, .065, .058).add(new T.TorusGeometry(.05, .012, 6, 14), o.trim, 0, .1, -.115);
  if (o.hairdo === "tail") h.add(pipe([[0, .24, -.11], [0, .24, -.17], [0, .15, -.19], [0, .02, -.17], [0, -.07, -.15]], .034, 8), hair).add(BALL, hair, 0, -.07, -.15, 0, 0, 0, .03, .045, .03).add(new T.TorusGeometry(.038, .012, 6, 14), o.trim, 0, .235, -.145, .5);
  if (o.hairdo === "wave") { h.add(BALL, hair, 0, .08, -.08, 0, 0, 0, .1, .13, .07); for (const s of [-1, 1]) h.add(pipe([[s * .09, .24, -.02], [s * .12, .15, -.035], [s * .105, .07, -.015], [s * .128, -.01, -.04], [s * .1, -.06, -.02]], .032, 8), hair).add(BALL, hair, s * .1, -.06, -.02, 0, 0, 0, .032); }
  if (o.hairdo === "spiky") for (let i = 0; i < 9; i++) h.add(cone(.028, .085, 5), hair, -.062 + (i % 3) * .062, .287 - Math.abs(i % 3 - 1) * .014, .05 - (i / 3 | 0) * .045, .75 - (i / 3 | 0) * .45, 0, (1 - i % 3) * .45 - .2);
  if (o.glasses) for (const s of [-1, 1]) h.add(new T.TorusGeometry(.028, .0032, 5, 18), "#3a3128", s * .042, ey, faceZ(ey, .04) + .014).add(pipe([[s * .07, ey + .004, faceZ(ey, .04) + .01], [s * .109, ey + .002, .02], [s * .112, ey - .012, -.012]], .0032, 5), "#3a3128").add(pipe([[s * .014, ey + .006, faceZ(ey, .02) + .016], [0, ey + .01, faceZ(ey) + .012]], .0032, 5), "#3a3128");
  if (o.shades) for (const s of [-1, 1]) h.add(BALL, "#2a1c22", s * .037, .262, .099, -.75, s * .2, 0, .031, .022, .007).add(pipe([[s * .065, .26, .095], [s * .1, .235, .03], [s * .11, .18, -.005]], .004, 5), "#c9a24a");
  if (o.old && o.beard !== false) h.add(limb([[-.075, .006, .006, .082], [-.02, .03, .02, .085], [.02, .045, .03, .075], [.045, .05, .025, .062]]), hair).add(pipe([[-.045, .075, faceZ(.075, .045)], [0, .09, faceZ(.09) + .008], [.045, .075, faceZ(.075, .045)]], .01, 6), hair);
  if (o.earrings) for (const s of [-1, 1]) h.add(BALL, o.earrings, s * .114, .112, -.004, 0, 0, 0, .009, .016, .009);
  if (o.pin) h.add(pipe([[-.085, .15, -.15], [.085, .06, -.16]], .006, 6), o.pin).add(BALL, o.pin, -.09, .153, -.149, 0, 0, 0, .017);
  j.head = joint(j.torso, 0, .575, 0, h);

  for (const s of [-1, 1]) {
    const k = s < 0 ? "R" : "L";
    const up = B().add(limb([[-.285, W(.035), W(.035)], [-.18, W(.042), W(.043)], [-.07, W(.051), W(.051)], [0, W(.048), W(.046)], [.025, W(.02), W(.02)]]), skin)
      .add(limb([[-.15, W(.047), W(.048)], [-.07, W(.052), W(.053)], [-.01, W(.058), W(.056)], [.025, W(.05), W(.048)], [.048, W(.028), W(.028)], [.056, .004, .004]]), o.jacket || top);
    if (o.jacket) up.add(limb([[-.29, W(.042), W(.043)], [-.18, W(.049), W(.05)], [-.07, W(.057), W(.058)], [-.01, W(.06), W(.058)]]), o.jacket);
    const lo = B().add(limb([[-.25, W(.022), W(.019)], [-.17, W(.029), W(.027)], [-.07, W(.042), W(.04)], [.015, W(.036), W(.036)]]), skin)
      .add(rbox(.046, .075, .026, .012), o.gloves || skin, 0, -.285, .006);
    if (o.jacket) lo.add(limb([[-.21, W(.035), W(.032)], [-.17, W(.037), W(.035)], [-.07, W(.049), W(.047)], [.02, W(.043), W(.043)]]), o.jacket);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .0118, len = .048 - Math.abs(i - 1.4) * .006; lo.add(pipe([[x, -.315, .006], [x * 1.08, -.315 - len * .6, .01], [x * 1.08, -.315 - len, .024]], .0062, 6), skin); }
    lo.add(pipe([[-s * .018, -.27, .014], [-s * .038, -.295, .028], [-s * .042, -.325, .034]], .0085, 6), skin);
    if (o.trim && !o.long) lo.add(limb([[-.235, W(.029), W(.026)], [-.195, W(.031), W(.028)]]), o.trim);
    j["a" + k] = joint(j.torso, s * .215 * wide, .43, 0, up); j["f" + k] = joint(j["a" + k], 0, -.27, 0, lo);

    const th = B().add(limb([[-.43, W(.047), W(.05)], [-.3, W(.058), W(.062)], [-.14, W(.074), W(.078)], [-.02, W(.08), W(.084)], [.06, W(.055), W(.06)]]), o.shorts ? skin : o.cloth);
    if (o.shorts) th.add(limb([[-.17, W(.079), W(.083)], [-.14, W(.078), W(.082)], [-.02, W(.085), W(.089)], [.065, W(.06), W(.065)]]), o.cloth).add(limb([[-.178, W(.081), W(.085)], [-.155, W(.081), W(.085)]]), shade(o.cloth, 1.35));
    if (o.bands) for (const [y, w] of [[-.34, .058], [-.3, .062], [-.12, .08]]) th.add(limb([[y, W(w), W(w + .004)], [y + .016, W(w + .002), W(w + .006)]]), o.bands);
    if (o.pockets) th.add(rbox(.035, .14, .1, .014), shade(o.cloth, .82), s * W(.07), -.22, 0);
    const sh = B();
    if (o.long && !o.shorts) sh.add(limb([[-.39, .046, .05], [-.33, .046, .051], [-.2, .05, .056, -.006], [-.09, .048, .053], [.035, .05, .053]]), o.cloth);
    else { sh.add(limb([[-.4, .027, .03], [-.31, .032, .036, -.004], [-.16, .05, .056, -.014], [-.05, .043, .047], [.03, .045, .048]]), skin); if (!o.shorts) sh.add(limb([[-.06, .048, .052], [.04, .052, .056]]), shade(o.cloth, .85)); }
    if (o.shoe === "boot") sh.add(limb([[-.4, .038, .043], [-.3, .043, .048], [-.24, .046, .051]]), "#1d1a19");
    j["l" + k] = joint(j.hip, s * .095 * wide, -.06, 0, th); j["s" + k] = joint(j["l" + k], 0, -.42, 0, sh);
    const ft = B();
    const sole = (top, under) => ft.add(limb([[-.072, .052, .125, .05, 2.8], [-.045, .055, .128, .05, 2.6], [-.01, .048, .09, .022], [.04, .04, .046]]), top).add(limb([[-.092, .056, .132, .05, 3], [-.068, .056, .132, .05, 3]]), under);
    if (o.shoe === "sneaker") { sole(o.shoeColor || "#e8e6e0", "#f4f2ec"); ft.add(pipe([[-.03, -.012, .09], [0, -.004, .098], [.03, -.012, .09]], .006, 5), "#c9c6bd"); }
    else if (o.shoe === "boot") sole("#1d1a19", "#0e0c0b");
    else if (o.long && !o.shorts) ft.add(limb([[-.072, .052, .125, .05, 2.8], [-.045, .055, .128, .05, 2.6], [-.01, .048, .09, .022], [.04, .04, .046]]), "#3a2416").add(limb([[-.092, .056, .132, .05, 3], [-.068, .056, .132, .05, 3]]), "#1b120c").add(pipe([[-.03, -.012, .09], [0, -.004, .098], [.03, -.012, .09]], .005, 5), "#d9c9a8");
    else ft.add(limb([[-.072, .045, .11, .045], [-.04, .044, .1, .035], [.02, .03, .034]]), skin).add(limb([[-.092, .054, .128, .048, 2.8], [-.068, .054, .128, .048, 2.8]]), "#5b3b23").add(pipe([[-.045, -.06, .06], [0, -.034, .105], [.045, -.06, .06]], .008, 5), "#3a2416");
    j["p" + k] = joint(j["s" + k], 0, -.4, 0, ft);
  }
  g.scale.setScalar(o.size || 1); g.j = j; g.base = .95; pose(g, REST, 1); return g;
}
// the checked scarf: little red and white squares round the neck and down the front
function krama(t, color = "#a92a32") {
  const lay = (pts, n, wide) => { const curve = new T.CatmullRomCurve3(pts.map(p => new V3(...p))); for (let i = 0; i < n; i++) { const a = curve.getPointAt(i / n), b = curve.getPointAt((i + 1) / n), d = b.clone().sub(a), side = new V3(0, 0, 1).cross(d); if (side.lengthSq() < 1e-8) side.set(1, 0, 0); side.normalize(); for (let q = 0; q < 3; q++) { const m = a.clone().add(b).multiplyScalar(.5).addScaledVector(side, (q - 1) * wide); t.add(BOX, (i + q) % 2 ? color : "#e9dcd2", m.x, m.y, m.z, Math.atan2(d.z, d.y), 0, -Math.atan2(d.x, d.y), wide * 1.04, d.length() * 1.15, .02); } } };
  lay([[0, .545, -.062], [.062, .535, -.03], [.075, .515, .04], [.04, .49, .085], [0, .485, .092], [-.04, .49, .085], [-.075, .515, .04], [-.062, .535, -.03], [0, .545, -.062]], 30, .017);
  for (const s of [-1, 1]) lay([[s * .05, .505, .082], [s * .082, .42, .117], [s * .09, .31, .132], [s * .084, .2, .12], [s * .082, s < 0 ? .12 : .06, .11]], s < 0 ? 14 : 16, .021);
}
// angles: t torso, h head, a arm (x swing, z out), f elbow, l thigh, s knee, p foot, y height
const REST = { tx: 0, ty: 0, tz: 0, hx: 0, aLx: .04, aLz: .075, aRx: .04, aRz: -.075, fL: -.18, fR: -.24, lLx: 0, lRx: 0, lLz: 0, lRz: 0, sL: .03, sR: .03, pL: 0, pR: 0, y: 0, hipx: 0, hipy: 0 };
function pose(g, p, k) {
  const j = g.j, r = (o, a, v) => { o.rotation[a] += ((v || 0) - o.rotation[a]) * k; }, q = n => p[n] === undefined ? REST[n] : p[n];
  r(j.torso, "x", q("tx")); r(j.torso, "y", q("ty")); r(j.torso, "z", q("tz")); r(j.head, "x", q("hx")); r(j.head, "y", -q("ty") * .7); r(j.hip, "x", q("hipx")); r(j.hip, "y", q("hipy"));
  r(j.aL, "x", q("aLx")); r(j.aL, "z", q("aLz")); r(j.aR, "x", q("aRx")); r(j.aR, "z", q("aRz")); r(j.fL, "x", q("fL")); r(j.fR, "x", q("fR"));
  r(j.lL, "x", q("lLx")); r(j.lR, "x", q("lRx")); r(j.lL, "z", q("lLz")); r(j.lR, "z", q("lRz")); r(j.sL, "x", q("sL")); r(j.sR, "x", q("sR")); r(j.pL, "x", q("pL")); r(j.pR, "x", q("pR"));
  j.hip.position.y += (g.base + q("y") - j.hip.position.y) * k;
}
// walking and running: the knee folds as the leg swings forward, the foot lands heel first, hips and shoulders turn against each other
const run = (ph, sp) => {
  const s = Math.sin(ph), c = Math.cos(ph), a = .28 + sp * .55, knee = x => .06 + Math.max(0, x) * (.75 + sp * .9) + .12 * Math.max(0, -x), lLx = s * a, lRx = -s * a, sL = knee(c), sR = knee(-c);
  return { tx: .04 + sp * .2, ty: s * .09, tz: c * .015, hipy: -s * .09, aLx: -s * a * .8, aRx: s * a * .8, aLz: .09, aRz: -.09, fL: -.25 - sp * .9 - Math.max(0, s) * .3, fR: -.25 - sp * .9 - Math.max(0, -s) * .3, lLx, lRx, sL, sR, pL: clamp(-(lLx + sL) * .7, -.5, .4), pR: clamp(-(lRx + sR) * .7, -.5, .4), y: -.035 + Math.abs(c) * .035 * (1 + sp) };
};
const idle = t => ({ tx: Math.sin(t * 1.8) * .018, aLx: .04 + Math.sin(t * 1.8) * .022, hx: Math.sin(t * .7) * .035, y: Math.sin(t * 1.8) * .004 - .004 });
