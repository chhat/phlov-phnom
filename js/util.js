"use strict";
// Small shared helpers: numbers, seeded chance, and joining shapes into one mesh.
const T = THREE, V3 = T.Vector3, $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const pick = (list, r) => list[Math.floor(r * list.length) % list.length];
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (x, y) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b);
}

const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _c = new T.Color();
class Build {
  constructor(jitter = .05) { this.p = []; this.n = []; this.c = []; this.j = jitter; }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(_m.compose(new V3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new V3(sx, sy, sz)));
    const p = g.attributes.position.array, n = g.attributes.normal.array; _c.set(color);
    for (let i = 0; i < p.length; i += 9) {
      const k = 1 + (Math.random() - .5) * 2 * this.j;
      for (let q = 0; q < 9; q++) { this.p.push(p[i + q]); this.n.push(n[i + q]); }
      for (let q = 0; q < 3; q++) this.c.push(_c.r * k, _c.g * k, _c.b * k);
    }
    return this;
  }
  box(color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) { return this.add(BOX, color, x, y, z, rx, ry, rz, w, h, d); }
  // a side view (list of [z, y]) made w wide, with soft edges
  slab(color, pts, w, x = 0, bevel = .06) {
    const s = new T.Shape(pts.map(([z, y]) => new T.Vector2(-z, y)));
    const g = new T.ExtrudeGeometry(s, { depth: Math.max(.01, w - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 6 });
    g.translate(0, 0, -w / 2 + bevel).rotateY(Math.PI / 2); return this.add(g, color, x);
  }
  geo() {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3));
    return g;
  }
  mesh(mat = PAINT, cast = true) { const m = new T.Mesh(this.geo(), mat); m.castShadow = cast; m.receiveShadow = true; return m; }
}
const BOX = new T.BoxGeometry(1, 1, 1), BALL = new T.SphereGeometry(1, 14, 10), ROCK = new T.IcosahedronGeometry(1, 1), LEAF = new T.OctahedronGeometry(1, 1);
const cyl = (a, b, h, n = 8, open = false) => new T.CylinderGeometry(a, b, h, n, 1, open), cone = (r, h, n = 6) => new T.ConeGeometry(r, h, n);

// Everything low sinks into the sea of clouds: the same mist for every material.
T.ShaderChunk.fog_pars_vertex = "#ifdef USE_FOG\n varying float vFogDepth; varying float vFogY;\n#endif";
T.ShaderChunk.fog_vertex = "#ifdef USE_FOG\n vFogDepth=-mvPosition.z; vec4 fw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n fw=instanceMatrix*fw;\n#endif\n vFogY=(modelMatrix*fw).y;\n#endif";
T.ShaderChunk.fog_pars_fragment = "#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying float vFogY; uniform float fogNear; uniform float fogFar;\n#endif";
T.ShaderChunk.fog_fragment = "#ifdef USE_FOG\n float hf=smoothstep(42.,8.,vFogY); gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,vec3(1.),.45),hf*.96); float ff=smoothstep(fogNear,fogFar,vFogDepth); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff);\n#endif";

const PAINT = new T.MeshLambertMaterial({ vertexColors: true });
