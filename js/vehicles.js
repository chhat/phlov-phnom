"use strict";
// The handlebar of the motorbike and the tuk-tuk.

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

const ASTRIDE = { lLz: .2, lRz: -.2 };
