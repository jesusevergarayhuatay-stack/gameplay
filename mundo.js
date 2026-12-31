// La maqueta: terreno de láminas cortadas, casas, mina, clima y figuras.
import * as THREE from 'three';

const PASO = .55, ANCHO = 64, FONDO = 44;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const suave = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
let sem = 7;
const azar = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };

/* ---------- ruido y relieve ---------- */
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
function ruido(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = suave(0, 1, x - i), v = suave(0, 1, y - j);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
const fbm = (x, y) => ruido(x, y) * .55 + ruido(x * 2.1, y * 2.1) * .3 + ruido(x * 4.3, y * 4.3) * .15;
const nivel = n => n * PASO + .12;
const VIA_Z = x => 13 + Math.sin(x * .12) * 1.6;
const RIO_X = z => 5 + Math.sin(z * .22) * 2.4 + z * .12;
const CANAL = [[1.5, -9], [-1.5, -6.5], [-3.5, -3], [-7, -.4], [-9.5, 2.2], [-13, 4], [-18, 4.8]];

const LLANOS = [ // x, z, radio, nivel
  { x: -13, z: -2, r: 6, n: 7 }, { x: 1.5, z: 3.5, r: 4.2, n: 5 }, { x: 21, z: 5.5, r: 5.5, n: 4 },
  { x: -23, z: -9, r: 3, n: 13 }, { x: 11, z: -7, r: 3.4, n: 10 }, { x: 13, z: 10, r: 3, n: 3 }, { x: -6, z: 9, r: 2.6, n: 4 }
];
const LAGUNA = { x: 3, z: -11, r: 3.6, n: 11 }, TAJO = { x: 20, z: -11 };

function alto(x, z) {
  const t = clamp((22 - z) / FONDO);
  let h = .9 + 7.2 * Math.pow(t, 1.45) + (fbm(x * .11 + 9, z * .11) - .5) * 3.4;
  const sierra = suave(-9, -20, z);
  h += sierra * (3.4 + 13 * Math.pow(fbm(x * .085 + 3, 1.7), 1.6) + 2.2 * ruido(x * .32, z * .3));
  h += suave(8, 22, Math.abs(x)) * suave(8, -8, z) * 1.6;
  const rio = Math.abs(x - RIO_X(z));
  if (z > -8) h -= 1.5 * suave(2.6, .5, rio) * suave(-8, -4, z);
  for (const p of LLANOS) h = mix(h, nivel(p.n), suave(p.r * 1.45, p.r * .85, Math.hypot(x - p.x, z - p.z)));
  h = mix(h, nivel(LAGUNA.n) - .9, suave(LAGUNA.r * 1.35, LAGUNA.r * .8, Math.hypot((x - LAGUNA.x) * .85, z - LAGUNA.z)));
  const dt = Math.hypot(x - TAJO.x, (z - TAJO.z) * 1.15);
  h = mix(h, nivel(13), suave(9.5, 6.6, dt));
  h -= 4.6 * suave(6.2, 1.4, dt);
  h = mix(h, nivel(3), suave(3, 1.35, Math.abs(z - VIA_Z(x))) * (1 - suave(2.4, .9, rio) * .55));
  return Math.max(h, .3);
}
const piso = (x, z) => Math.floor(alto(x, z) / PASO) * PASO;

/* ---------- taller: junta piezas en una sola malla ---------- */
class Taller {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  pon(geo, color, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
    if (this.base) m.premultiply(this.base);
    const nm = new THREE.Matrix3().getNormalMatrix(m), P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Color(color);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z); this.u.push((v.x + v.y) * .3, (v.z + v.y) * .3);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(c.r, c.g, c.b);
    }
    return this;
  }
  en(x, y, z, ry = 0, s = 1) { this.base = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s)); return this; }
  fuera() { this.base = null; return this; }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    return g;
  }
  malla(mat, sombra = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = sombra; m.receiveShadow = true; return m; }
}

const caja = new THREE.BoxGeometry(1, 1, 1), cil = new THREE.CylinderGeometry(1, 1, 1, 14), disco = new THREE.CylinderGeometry(1, 1, 1, 48), cono = new THREE.ConeGeometry(1, 1, 9), bola = new THREE.SphereGeometry(1, 16, 12), copa = new THREE.IcosahedronGeometry(1, 1);
const techo = (() => { const s = new THREE.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(0, 1); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g; })();
const torno = pts => new THREE.LatheGeometry((pts[0][1] > pts[pts.length - 1][1] ? [...pts].reverse() : pts).map(p => new THREE.Vector2(p[0], p[1])), 18);

function textura(tam, pinta, rep = 1) {
  const c = document.createElement('canvas'); c.width = c.height = tam; pinta(c.getContext('2d'), tam);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const papel = () => textura(256, (x, n) => {
  x.fillStyle = '#f4f1ec'; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 5200; i++) { const v = 205 + azar() * 50 | 0; x.fillStyle = `rgba(${v},${v - 4},${v - 10},.5)`; x.fillRect(azar() * n, azar() * n, 1 + azar() * 2, 1); }
  for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(120,100,80,${.05 + azar() * .1})`; x.beginPath(); const a = azar() * n, b = azar() * n; x.moveTo(a, b); x.quadraticCurveTo(a + azar() * 20, b + azar() * 8, a + azar() * 34 - 10, b + azar() * 20 - 10); x.stroke(); }
});

/* ---------- terreno: láminas de cartón cortadas por curvas de nivel ---------- */
function terreno(det) {
  const nx = Math.round(ANCHO * det), nz = Math.round(FONDO * det), H = new Float32Array((nx + 1) * (nz + 1));
  const X = i => -ANCHO / 2 + i * ANCHO / nx, Z = j => -FONDO / 2 + j * FONDO / nz, id = (i, j) => j * (nx + 1) + i;
  let max = 0;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) max = Math.max(max, H[id(i, j)] = alto(X(i), Z(j)));
  // sombra de contacto: compara con el promedio del entorno
  const S = new Float32Array(H.length), R = Math.round(det * 1.5);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    let a = 0, n = 0;
    for (let v = -R; v <= R; v += R) for (let u = -R; u <= R; u += R) { const p = clamp(i + u, 0, nx), q = clamp(j + v, 0, nz); a += H[id(p, q)]; n++; }
    S[id(i, j)] = clamp(1 - (a / n - H[id(i, j)]) * .5, .5, 1.08);
  }
  const P = [], N = [], C = [], U = [], col = new THREE.Color(), otro = new THREE.Color();
  const pal = ['#5f7a3f', '#6f8a45', '#87984b', '#a3a254', '#bba355', '#c39a56', '#bd8850', '#b0744a', '#9c6549', '#8a5c4e', '#7d5a58', '#76606a', '#7a6c7c', '#8a8092', '#a29cab', '#c4c1cc', '#eceaf0'].map(c => new THREE.Color(c));
  const canto = new THREE.Color('#e2c49a');
  const tinte = (x, y, z, k) => {
    const f = clamp(y / PASO / 24 * 15, 0, 15.99), i = Math.floor(f); col.copy(pal[i]).lerp(pal[i + 1], f - i);
    const dt = Math.hypot(x - TAJO.x, (z - TAJO.z) * 1.15);
    if (dt < 9) col.lerp(otro.set(Math.floor(y / PASO) % 2 ? '#d8a878' : '#c58a62'), suave(9, 6.5, dt) * .85);
    return col.multiplyScalar(k * (.9 + fbm(x * .5, z * .5) * .22));
  };
  const v = (x, y, z, nX, nY, nZ, c, uu, vv) => { P.push(x, y, z); N.push(nX, nY, nZ); C.push(c.r, c.g, c.b); U.push(uu, vv); };
  const niveles = Math.ceil(max / PASO);
  for (let L = 0; L <= niveles; L++) {
    const y = L * PASO, sig = y + PASO;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].map(([a, b]) => ({ x: X(a), z: Z(b), h: H[id(a, b)], s: S[id(a, b)] }));
      const lo = Math.min(q[0].h, q[1].h, q[2].h, q[3].h), hi = Math.max(q[0].h, q[1].h, q[2].h, q[3].h);
      if (hi < y || lo >= sig) continue;
      const pol = [], corte = [];
      for (let k = 0; k < 4; k++) {
        const a = q[k], b = q[(k + 1) % 4], da = a.h >= y, db = b.h >= y;
        if (da) pol.push(a);
        if (da !== db) { const t = (y - a.h) / (b.h - a.h || 1e-6), c = { x: mix(a.x, b.x, t), z: mix(a.z, b.z, t), s: mix(a.s, b.s, t) }; pol.push(c); corte.push(c); }
      }
      for (let k = 1; k < pol.length - 1; k++) for (const p of [pol[0], pol[k], pol[k + 1]]) v(p.x, y, p.z, 0, 1, 0, tinte(p.x, y, p.z, p.s), p.x * .16, p.z * .16);
      if (corte.length === 2 && L > 0) {
        let [a, b] = corte; const gx = q[3].h + q[2].h - q[0].h - q[1].h, gz = q[1].h + q[2].h - q[0].h - q[3].h, l = Math.hypot(gx, gz) || 1, NX = -gx / l, NZ = -gz / l;
        if ((b.x - a.x) * NZ - (b.z - a.z) * NX < 0) [a, b] = [b, a];
        const w = (p, yy, k) => { const c = tinte(p.x, y, p.z, 1); c.lerp(canto, .34).multiplyScalar(k); v(p.x, yy, p.z, NX, 0, NZ, c, (p.x + p.z) * .5, yy * 1.4); };
        w(a, y, 1); w(b, y - PASO, .62); w(b, y, 1); w(a, y, 1); w(a, y - PASO, .62); w(b, y - PASO, .62);
      }
    }
  }
  // cantos de la maqueta
  const borde = (ax, az, bx, bz, nX, nZ, n) => {
    for (let k = 0; k < n; k++) {
      const x0 = mix(ax, bx, k / n), z0 = mix(az, bz, k / n), x1 = mix(ax, bx, (k + 1) / n), z1 = mix(az, bz, (k + 1) / n), h = piso((x0 + x1) / 2 * .9999, (z0 + z1) / 2 * .9999);
      for (let y = -PASO; y < h - .01; y += PASO) {
        const t = tinte(x0, Math.max(0, y), z0, 1).lerp(canto, .3), a = t.clone(), b = t.clone().multiplyScalar(.66);
        v(x0, y + PASO, z0, nX, 0, nZ, a, k * .1, y); v(x0, y, z0, nX, 0, nZ, b, k * .1, y); v(x1, y, z1, nX, 0, nZ, b, k * .1, y);
        v(x0, y + PASO, z0, nX, 0, nZ, a, k * .1, y); v(x1, y, z1, nX, 0, nZ, b, k * .1, y); v(x1, y + PASO, z1, nX, 0, nZ, a, k * .1, y);
      }
    }
  };
  const a = ANCHO / 2, b = FONDO / 2;
  borde(-a, b, a, b, 0, 1, nx); borde(a, b, a, -b, 1, 0, nz); borde(-a, -b, -a, b, -1, 0, nz);
  const g = new THREE.BufferGeometry();
  for (const [k, d, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', U, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(d, n));
  return g;
}

/* ---------- cintas: vía, río, canal ---------- */
function curva(pts, n) { return new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1]))).getSpacedPoints(n); }
function cinta(ps, ancho, yf) {
  const p = [], u = [], ix = []; let largo = 0;
  ps.forEach((c, i) => {
    const a = ps[Math.max(0, i - 1)], b = ps[Math.min(ps.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, y = yf(c, i);
    if (i) largo += Math.hypot(c.x - ps[i - 1].x, c.z - ps[i - 1].z);
    p.push(c.x - dz / l * ancho / 2, y, c.z + dx / l * ancho / 2, c.x + dz / l * ancho / 2, y, c.z - dx / l * ancho / 2); u.push(0, largo * .35, 1, largo * .35);
    if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); g.computeVertexNormals(); }
  return g;
}

/* ---------- figuras ---------- */
const PIEL = { eul: '#a8653f', wil: '#b06c44', ren: '#d39a72', tom: '#9a5b3b', fid: '#c08358', nel: '#a96a45', pol: '#a5683f', sal: '#c48a62', tu: '#b97a52' };
function figura(q) {
  const t = new Taller(), g = new THREE.Group(), piel = PIEL[q];
  const cuerpo = (c, d) => { t.pon(torno([[0, 0], [.3, 0], [.31, .06], [.27, .5], [.3, .62], [.33, 1.02], [.26, 1.2], [.1, 1.27], [0, 1.27]]), c); t.pon(cil, d, 0, .29, 0, 0, .335, .54, .325); };
  const brazo = (l, c, ax = .25, az = .2) => { t.pon(new THREE.CapsuleGeometry(.085, .42, 4, 10), c, l * .36, .88, .04, 0, 1, 1, 1, -ax, l * az); t.pon(bola, piel, l * (.36 + az * .28), .6, .04 + ax * .3, 0, .085, .09, .085); };
  const pelo = (c, y = 1.62) => t.pon(bola, c, 0, y, -.05, 0, .3, .29, .3);
  t.pon(disco, '#2c2233', 0, .02, 0, 0, .5, .07, .5);
  if (q === 'eul') {
    t.pon(torno([[0, 0], [.52, .02], [.54, .08], [.44, .4], [.27, .72], [0, .74]]), '#a3195b'); t.pon(torno([[.545, .09], [.55, .13], [.525, .2], [.515, .2]]), '#ffd23f'); t.pon(torno([[.5, .24], [.5, .28], [.475, .33], [.46, .32]]), '#19a7a0');
    t.pon(torno([[.28, .7], [.36, .84], [.36, 1.05], [.24, 1.22], [0, 1.27]]), '#1f7f86'); t.pon(torno([[.37, .82], [.4, .88], [.38, .95], [.36, .95]]), '#f4a261');
    t.pon(copa, '#e4572e', 0, .98, -.3, 0, .3, .3, .2); brazo(1, '#1f7f86', .5); brazo(-1, '#1f7f86', .5);
    pelo('#241a20'); for (const l of [1, -1]) t.pon(new THREE.CapsuleGeometry(.05, .42, 3, 8), '#241a20', l * .22, 1.2, .12, 0, 1, 1, 1, -.1);
    t.pon(cil, '#5a3521', 0, 1.78, 0, 0, .44, .05, .44); t.pon(torno([[0, .27], [.2, .27], [.27, .1], [.28, 0]]), '#6b4128', 0, 1.79); t.pon(cil, '#ffd23f', 0, 1.83, 0, 0, .283, .05, .283);
    t.pon(cil, '#7a4a28', .5, .8, .22, 0, .025, 1.6, .025); for (const y of [1.2, 1.4]) t.pon(cil, '#e8e8ee', .5, y, .22, 0, .035, .06, .035);
  } else if (q === 'wil') {
    cuerpo('#d8432f', '#2d3a5c'); t.pon(new THREE.TorusGeometry(.2, .08, 8, 16), '#b83324', 0, 1.22, -.05, 0, 1, 1, 1, Math.PI / 2 - .3); brazo(1, '#d8432f', .9); brazo(-1, '#d8432f', .1);
    t.pon(caja, '#ffb703', 0, .95, -.34, 0, .42, .5, .2); t.pon(caja, '#1a1522', .43, .72, .34, 0, .1, .17, .025); pelo('#1c1418', 1.66);
    t.pon(torno([[0, .3], [.14, .27], [.29, .08], [.31, -.06], [.3, -.06]]), '#1d3557', 0, 1.7); t.pon(torno([[.305, -.06], [.325, 0], [.31, .06]]), '#ffb703', 0, 1.72); t.pon(bola, '#d8432f', 0, 2.03, 0, 0, .07, .07, .07);
  } else if (q === 'ren') {
    cuerpo('#e9eef2', '#33415c'); t.pon(torno([[.325, .6], [.35, .68], [.36, 1.02], [.28, 1.2], [.2, 1.24]]), '#f97316'); for (const y of [.78, .95]) t.pon(torno([[.362, 0], [.37, .03], [.364, .07]]), '#f2ffd0', 0, y);
    brazo(1, '#e9eef2', .7); brazo(-1, '#e9eef2', .7); t.pon(caja, '#2a9d8f', -.18, .78, .38, .2, .34, .42, .04, -.25);
    pelo('#4a2618', 1.6); t.pon(new THREE.CapsuleGeometry(.09, .3, 4, 8), '#4a2618', 0, 1.42, -.27); t.pon(torno([[0, .27], [.17, .24], [.29, .08], [.31, 0]]), '#fdfdfd', 0, 1.7); t.pon(cil, '#fdfdfd', 0, 1.7, .05, 0, .33, .03, .37); t.pon(caja, '#e6e6ee', 0, 1.9, 0, 0, .06, .12, .4);
  } else if (q === 'tom') {
    cuerpo('#2b6f9e', '#6b5b4b'); t.pon(torno([[.325, .62], [.345, .7], [.35, 1.02], [.27, 1.19]]), '#c9b48a'); brazo(1, '#2b6f9e', .5); brazo(-1, '#2b6f9e', .5);
    for (const l of [1, -1]) t.pon(caja, '#a8935f', l * .17, .85, .32, l * .3, .15, .16, .05); t.pon(cil, '#fafafa', .45, .8, .25, 0, .035, 1.5, .035); for (let i = 0; i < 6; i++) t.pon(cil, '#e63946', .45, .2 + i * .24, .25, 0, .038, .1, .038);
    pelo('#6d6670', 1.62); t.pon(torno([[0, .24], [.2, .2], [.3, .05], [.3, 0]]), '#2b6f9e', 0, 1.71); t.pon(cil, '#2b6f9e', 0, 1.72, .24, 0, .2, .03, .2); t.pon(bola, '#6d6670', 0, 1.47, .27, 0, .12, .04, .04);
  } else if (q === 'fid') {
    cuerpo('#3b2a4a', '#2a1f36'); t.pon(bola, '#3b2a4a', 0, .82, .08, 0, .34, .3, .31); t.pon(caja, '#ffffff', 0, 1.06, .285, 0, .15, .26, .05, -.25); t.pon(caja, '#c1121f', 0, 1.0, .33, 0, .06, .3, .03, -.18);
    t.pon(new THREE.TorusGeometry(.36, .04, 6, 20), '#c1121f', 0, .86, 0, -Math.PI / 2, 1, 1, 1, -.93); brazo(1, '#3b2a4a', 1.2, .5); brazo(-1, '#3b2a4a', .2);
    t.pon(torno([[.29, -.12], [.31, 0], [.27, .1]]), '#8b8590', 0, 1.6, -.04);
  } else if (q === 'nel') {
    cuerpo('#6a4c93', '#4b3869'); t.pon(torno([[0, 0], [.44, .02], [.42, .3], [.28, .7], [0, .72]]), '#6a4c93'); t.pon(new THREE.SphereGeometry(.45, 14, 10, .7, 1.75, .9, 1.5), '#fff3d6', 0, .52, .02, 0, .97, 1.15, 1); t.pon(caja, '#e76f51', 0, .5, .44, 0, .2, .13, .04);
    brazo(1, '#6a4c93', .9); brazo(-1, '#6a4c93', .3); pelo('#33222a', 1.64); t.pon(bola, '#33222a', 0, 1.9, -.12, 0, .15, .14, .15); t.pon(new THREE.TorusGeometry(.13, .03, 6, 14), '#e63975', 0, 1.82, -.1, 0, 1, 1, 1, Math.PI / 2);
    t.pon(torno([[0, 0], [.17, 0], [.21, .16], [.19, .16]]), '#c98f4a', .42, .6, .36); for (const [a, b, c] of [[0, 0, '#e63946'], [.08, .05, '#f4a261'], [-.07, .05, '#8ab17d']]) t.pon(bola, c, .42 + a, .76, .36 + b, 0, .075, .075, .075);
  } else if (q === 'pol') {
    cuerpo('#55653f', '#3c4a30'); t.pon(torno([[.325, .62], [.35, .7], [.355, 1.02], [.27, 1.2]]), '#2f3b2a'); brazo(1, '#55653f', .3); brazo(-1, '#55653f', .8); t.pon(caja, '#ffffff', -.16, .76, .38, .2, .28, .34, .03, -.3); t.pon(caja, '#ffd23f', .14, 1.0, .345, 0, .1, .1, .03);
    pelo('#221a1a', 1.62); t.pon(torno([[0, .2], [.27, .19], [.34, .12], [.3, 0]]), '#3c4a30', 0, 1.74); t.pon(disco, '#1a1f16', 0, 1.74, .17, 0, .25, .03, .2);
  } else if (q === 'sal') {
    cuerpo('#e6f5f2', '#2f8f83'); t.pon(torno([[.33, .5], [.345, .56], [.34, .6]]), '#2f8f83'); brazo(1, '#e6f5f2', .7); brazo(-1, '#e6f5f2', .5); t.pon(caja, '#2f8f83', .13, 1.0, .325, 0, .035, .12, .03); t.pon(caja, '#2f8f83', .13, 1.0, .325, 0, .12, .035, .03); t.pon(caja, '#ffd9a0', -.16, .74, .38, .2, .28, .36, .03, -.3); for (const l of [1, -1]) t.pon(new THREE.CapsuleGeometry(.07, .24, 3, 8), '#3a2320', l * .235, 1.42, -.03);
    pelo('#3a2320', 1.63); t.pon(bola, '#3a2320', 0, 1.62, -.3, 0, .14, .17, .13); t.pon(torno([[0, .16], [.22, .14], [.3, 0]]), '#2f8f83', 0, 1.77);
  } else {
    cuerpo('#f5f2ea', '#3a3f58'); t.pon(torno([[.325, .6], [.35, .68], [.355, 1.02], [.27, 1.2]]), '#0f8f8a'); brazo(1, '#f5f2ea', .8); brazo(-1, '#f5f2ea', .6); t.pon(caja, '#ffffff', -.2, .72, .37, .2, .28, .34, .04, -.5); pelo('#2a1c1c', 1.66); t.pon(new THREE.CapsuleGeometry(.035, 1, 3, 6), '#6b4128', 0, .92, .33, 0, 1, .7, 1, 0, .75);
  }
  t.pon(cil, piel, 0, 1.28, 0, 0, .1, .16, .1); t.pon(bola, piel, 0, 1.54, .02, 0, .27, .28, .26); t.pon(bola, piel, 0, 1.51, .285, 0, .045, .05, .05);
  for (const l of [1, -1]) { t.pon(bola, piel, l * .265, 1.52, 0, 0, .04, .065, .05); t.pon(bola, '#fffaf2', l * .1, 1.57, .235, 0, .05, .055, .035); t.pon(bola, '#1b1220', l * .098, 1.57, .262, 0, .03, .038, .02); t.pon(bola, '#d9755c', l * .17, 1.47, .2, 0, .045, .03, .03); }
  if (q === 'fid' || q === 'tu') for (const l of [1, -1]) t.pon(new THREE.TorusGeometry(.075, .012, 6, 16), '#2c2233', l * .1, 1.57, .275);
  const m = t.malla(MAT.figura); g.add(m);
  const osc = new THREE.MeshStandardMaterial({ color: q === 'tom' || q === 'fid' ? '#6d6670' : '#221619', roughness: .9 }), boca = new THREE.MeshStandardMaterial({ color: '#6b2430', roughness: .8 });
  const cejas = [1, -1].map(l => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(.014, .075, 3, 6), osc); c.position.set(l * .1, 1.665, .252); g.add(c); return c; });
  const bocas = { bien: [Math.PI, Math.PI, .055], normal: [0, Math.PI, .05], mal: [0, Math.PI, .05] }, bm = {};
  for (const k in bocas) { const b = new THREE.Mesh(k === 'normal' ? new THREE.CapsuleGeometry(.012, .07, 3, 6) : new THREE.TorusGeometry(bocas[k][2], .013, 6, 12, Math.PI), boca); b.position.set(0, k === 'bien' ? 1.435 : k === 'mal' ? 1.375 : 1.4, .238); if (k === 'normal') b.rotation.z = Math.PI / 2; if (k === 'bien') b.rotation.z = Math.PI; if (q === 'tom') b.position.z += .01; g.add(b); bm[k] = b; }
  g.userData.animo = a => { cejas.forEach((c, i) => { const l = i ? -1 : 1; c.rotation.z = Math.PI / 2 + l * (a === 'mal' ? .5 : a === 'bien' ? -.18 : 0); c.position.y = 1.665 + (a === 'bien' ? .02 : a === 'mal' ? -.012 : 0); }); for (const k in bm) bm[k].visible = k === a; };
  g.userData.animo('normal');
  return g;
}

/* ---------- materiales ---------- */
const MAT = {};
const HORAS = {
  amanecer: { sol: '#ffb489', i: 2.3, pos: [-26, 13, 14], cielo: '#8a86c9', suelo: '#7a4a5a', hi: 1.0, a: '#2c2550', b: '#d9718a', luz: .8 },
  manana: { sol: '#ffe2b0', i: 3.5, pos: [-20, 24, 16], cielo: '#bfe3f5', suelo: '#8d7650', hi: 1.35, a: '#2a8fa3', b: '#ffd9a0', luz: 0 },
  dia: { sol: '#fff0d6', i: 3.3, pos: [-15, 30, 16], cielo: '#b5d8ee', suelo: '#85684c', hi: 1.25, a: '#2f7f9c', b: '#cfe3da', luz: 0 },
  tarde: { sol: '#ffa75e', i: 3.1, pos: [27, 14, 13], cielo: '#a99bd0', suelo: '#85513d', hi: 1.0, a: '#59356e', b: '#f0945e', luz: .5 },
  noche: { sol: '#8fa6ff', i: 1.25, pos: [-16, 24, 10], cielo: '#4a55a0', suelo: '#2a2036', hi: .85, a: '#0d1030', b: '#33366f', luz: 1 }
};
export const CAMARAS = {
  portada: [[-1, 5, -1], [30, 21, 40]], general: [[0, 4.5, -.5], [4, 32, 43]], mapa: [[-3, 5, -1.5], [0, 40, 45]],
  canal: [[-6, 5.4, .5], [3.5, 10.5, 13.5]], mina: [[13, 7.6, -7.6], [6, 15, 8]], pueblo: [[20.2, 3.6, 5.6], [15, 8.5, 18]],
  comunidad: [[-12.4, 5.2, -.6], [-6.5, 10, 12]], lluvia: [[-22, 9, -8.3], [-14, 13.5, 3]], bodega: [[12.6, 3, 10.6], [18, 6.8, 20.5]],
  comisaria: [[17.6, 3.5, 7.8], [22.6, 7.4, 18.2]], salud: [[25, 3.6, 9.2], [20.5, 7.8, 20.5]],
  plaza: [[-13, 5, .2], [-19.5, 9.5, 11]], via: [[-1, 2.6, 13.6], [5.5, 8, 26]], mesa: [[1.5, 4, 3.6], [4.2, 9.6, 12.6]], chacras: [[-11, 3.8, 6.5], [-3.5, 9.5, 20]]
};
const POS = { // dónde está cada figura en su lugar
  canal: { eul: [-5.4, 2.6, .5] }, comunidad: { eul: [-11.6, 1.9, .35], wil: [-13.4, 2.1, .5] }, plaza: { eul: [-13.4, 2, -.4], wil: [-11.6, 2.3, -.6] }, mina: { ren: [12.6, -5.4, -.3], wil: [9.8, -5.2, .1] },
  pueblo: { fid: [19.6, 8.2, -.4], eul: [21.3, 8.4, -.5] }, lluvia: { tom: [-21.6, -7.2, .6], wil: [-23.4, -7, .6] }, bodega: { nel: [12.6, 12, .5] }, via: { wil: [-1.8, 15, .2], ren: [1.2, 15.2, .1], nel: [1.2, 15.2, .1], eul: [-3.9, 14.9, .3] },
  comisaria: { pol: [17, 8.6, .4], eul: [18.6, 8.5, .3], wil: [18.6, 8.5, .3] }, salud: { sal: [24.2, 10.6, -.3] },
  chacras: { eul: [-10.6, 8.5, .4], wil: [-8.8, 8.3, .3] }, general: {}, portada: {}, mapa: {}
};
const SILLAS = [['eul', Math.PI * 1.18], ['ren', Math.PI * 1.82], ['wil', Math.PI * .93], ['tom', Math.PI * 1.5], ['fid', Math.PI * 2.07], ['nel', Math.PI * 1.36]];

export function crearMundo(lienzo) {
  const movil = matchMedia('(pointer:coarse)').matches, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let calidad = movil ? 1 : 2;
  const R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  const viento = { value: new THREE.Vector2(0, 1) };
  const E = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .5, 600);
  E.fog = new THREE.FogExp2('#88a', .006);
  const tx = papel();
  MAT.carton = new THREE.MeshStandardMaterial({ vertexColors: true, map: tx, roughness: .94, bumpMap: tx, bumpScale: 1.2 });
  MAT.obra = new THREE.MeshStandardMaterial({ vertexColors: true, map: tx, roughness: .82 });
  MAT.figura = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 });
  MAT.luz = new THREE.MeshStandardMaterial({ color: '#3a2a20', emissive: '#ffb347', emissiveIntensity: 0, roughness: .6 });

  /* fondo y mesa */
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(180, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform vec3 a,b;void main(){float h=clamp(p.y*1.5+.42,0.,1.);gl_FragColor=vec4(mix(b,a,smoothstep(0.,1.,h)),1.);}' }));
  E.add(cielo);
  const madera = textura(512, (x, n) => {
    x.fillStyle = '#6d4632'; x.fillRect(0, 0, n, n);
    for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${azar() > .5 ? '40,20,14' : '170,115,80'},${.05 + azar() * .13})`; x.lineWidth = .6 + azar() * 2.2; const y = azar() * n; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(n * .3, y + azar() * 14 - 7, n * .7, y + azar() * 14 - 7, n, y); x.stroke(); }
    for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(25,10,8,.55)'; x.fillRect(0, i * n / 4, n, 2.5); }
  }, 7);
  const mesaM = new THREE.Mesh(new THREE.CircleGeometry(150, 48), new THREE.MeshStandardMaterial({ map: madera, roughness: .62, color: '#c9a48f' })); mesaM.rotation.x = -Math.PI / 2; mesaM.position.y = -2.2; mesaM.receiveShadow = true; E.add(mesaM);
  const marco = new Taller();
  for (const [x, z, sx, sz] of [[0, FONDO / 2 + .6, ANCHO + 2.4, 1.2], [0, -FONDO / 2 - .6, ANCHO + 2.4, 1.2], [ANCHO / 2 + .6, 0, 1.2, FONDO], [-ANCHO / 2 - .6, 0, 1.2, FONDO]]) marco.pon(caja, '#4c2a35', x, -1, z, 0, sx, 2.4, sz);
  marco.pon(caja, '#d8b26a', -24, -.8, FONDO / 2 + 1.23, 0, 9, 1.1, .06); E.add(marco.malla(MAT.obra));
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(8.6, .9), new THREE.MeshStandardMaterial({ roughness: .5, map: (() => { const c = document.createElement('canvas'); c.width = 688; c.height = 72; const x = c.getContext('2d'); x.fillStyle = '#d8b26a'; x.fillRect(0, 0, 688, 72); x.fillStyle = '#3a1f28'; x.font = '700 38px Georgia,serif'; x.textAlign = 'center'; x.fillText('Ankaruma · escala 1:2000', 344, 49); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() })); placa.position.set(-24, -.8, FONDO / 2 + 1.27); E.add(placa);

  const suelo = new THREE.Mesh(terreno(movil ? 2.1 : 2.8), MAT.carton); suelo.receiveShadow = suelo.castShadow = true; E.add(suelo);

  /* agua */
  const txAgua = textura(128, (x, n) => { x.fillStyle = '#2fb5bd'; x.fillRect(0, 0, n, n); for (let i = 0; i < 46; i++) { x.strokeStyle = `rgba(${azar() > .4 ? '225,255,250' : '10,90,120'},${.15 + azar() * .35})`; x.lineWidth = 1 + azar() * 2; const a = azar() * n, y = azar() * n; x.beginPath(); x.moveTo(a, y); x.quadraticCurveTo(a + 5, y + 14, a + azar() * 8 - 4, y + 18 + azar() * 24); x.stroke(); } });
  const mAgua = new THREE.MeshStandardMaterial({ map: txAgua, roughness: .18, metalness: .1, emissive: '#0c5560', emissiveIntensity: .35 });
  const rioP = []; for (let z = -7; z <= 22; z += .3) rioP.push({ x: RIO_X(z), z });
  const rio = new THREE.Mesh(cinta(rioP, 1.5, c => Math.max(piso(c.x, c.z), piso(c.x + .7, c.z), piso(c.x - .7, c.z), piso(c.x, c.z - .3)) + .1), mAgua); rio.receiveShadow = true; E.add(rio);
  const lag = new THREE.Mesh(new THREE.CircleGeometry(4.6, 40), mAgua.clone()); lag.rotation.x = -Math.PI / 2; lag.position.set(LAGUNA.x, nivel(LAGUNA.n) - .32, LAGUNA.z); lag.material.map = txAgua.clone(); lag.material.map.repeat.set(2.4, 2.4); lag.material.color.set('#8fd0d8'); E.add(lag);
  const cp = curva(CANAL, 110), cy = cp.map(p => alto(p.x, p.z)); for (let k = 0; k < 14; k++) for (let i = 1; i < cy.length - 1; i++) cy[i] = (cy[i - 1] + cy[i] * 2 + cy[i + 1]) / 4;
  for (let i = cy.length - 1; i >= 0; i--) { let m = 0; for (const u of [-.6, 0, .6]) for (const v of [-.6, 0, .6]) m = Math.max(m, piso(cp[i].x + u, cp[i].z + v)); cy[i] = Math.max(cy[i], m + .08, i < cy.length - 1 ? cy[i + 1] + .004 : 0); }
  const obra = new Taller(), bosque = new Taller(), copas = [];
  for (let i = 0; i < cp.length - 1; i++) {
    const a = cp[i], b = cp[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z), r = Math.atan2(b.x - a.x, b.z - a.z), x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, y = (cy[i] + cy[i + 1]) / 2, roto = i > 66 && i % 9 === 4;
    obra.pon(caja, '#8f8a86', x, y - .05, z, r, 1, .14, l * 1.08); for (const k of [1, -1]) if (!(roto && k === 1)) obra.pon(caja, i % 2 ? '#c9c2b8' : '#b9b1a8', x + Math.cos(r) * .46 * k, y + .12, z - Math.sin(r) * .46 * k, r, .13, .34, l * 1.06);
    if (roto) { obra.pon(copa, '#8b5a3c', x + Math.cos(r) * .8, y - .04, z - Math.sin(r) * .8, 0, .5, .06, .4); obra.pon(caja, '#a9a199', x + Math.cos(r) * .85, y + .05, z - Math.sin(r) * .8, .7, .14, .14, .3); }
    const p = piso(x, z); if (i % 6 === 0 && y - p > .25) obra.pon(caja, '#7d6a5c', x, (y + p) / 2 - .1, z, r, .5, y - p, .22);
  }
  const canal = new THREE.Mesh(cinta(cp, .78, (c, i) => cy[i] + .1), mAgua); canal.receiveShadow = true; E.add(canal);
  const canalY = cy.map(y => y + .04);

  /* vía y puente */
  const vp = []; for (let x = -32; x <= 32; x += .5) vp.push({ x, z: VIA_Z(x) });
  const txVia = textura(128, (x, n) => { x.fillStyle = '#58505a'; x.fillRect(0, 0, n, n); for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(${azar() > .5 ? '120,110,115' : '40,34,42'},.4)`; x.fillRect(azar() * n, azar() * n, 2, 2); } x.fillStyle = '#ffd23f'; x.fillRect(n / 2 - 3, 0, 6, n * .55); x.fillStyle = '#e8e2dc'; x.fillRect(5, 0, 4, n); x.fillRect(n - 9, 0, 4, n); });
  const via = new THREE.Mesh(cinta(vp, 1.9, () => PASO * 3 + .07), new THREE.MeshStandardMaterial({ map: txVia, roughness: .9 })); via.receiveShadow = true; E.add(via);
  { const x = RIO_X(VIA_Z(6)), z = VIA_Z(x), y = PASO * 3; obra.pon(caja, '#a89b90', x, y - .08, z, 0, 5, .2, 2.3); for (const k of [1, -1]) { obra.pon(caja, '#efe7da', x, y + .38, z + k * 1.1, 0, 5, .1, .1); for (let i = -2; i <= 2; i++) obra.pon(caja, '#efe7da', x + i, y + .2, z + k * 1.1, 0, .1, .4, .1); } }

  /* casas */
  const vent = new Taller();
  const casa = (x, z, r, s = 1, muro = '#d9b48a', tejas = '#b5452f', y = piso(x, z)) => {
    obra.en(x, y, z, r, s); vent.en(x, y, z, r, s);
    obra.pon(caja, '#8f7d70', 0, .08, 0, 0, 1.75, .18, 1.32).pon(caja, muro, 0, .6, 0, 0, 1.6, 1, 1.15);
    obra.pon(techo, tejas, 0, 1.06, 0, Math.PI / 2, 1.45, .62, 1.86); for (let i = -4; i <= 4; i++) for (const k of [1, -1]) obra.pon(caja, i % 2 ? '#cf5b3d' : '#a63d2a', i * .2, 1.36, k * .37, 0, .1, .05, .86, k * .71);
    obra.pon(caja, '#5b3423', -.35, .45, .585, 0, .32, .68, .04).pon(caja, '#f2e6d2', .35, .68, .58, 0, .42, .4, .04); vent.pon(caja, '#fff', .35, .68, .6, 0, .32, .3, .04);
    obra.fuera(); vent.fuera();
  };
  const M = ['#d9b48a', '#e8cfa6', '#c98f68', '#efe0c4', '#8ec1c0', '#e0a0a0'];
  [[-16.5, -4.5, .5], [-13.6, -5.4, .1], [-10.6, -4.8, -.35], [-17.6, -1.4, 1.1], [-8.8, -2.6, -.8], [-16.4, 1.8, .8], [-20.5, 1.2, .6], [-18.8, -7.4, .4], [-24, 3.4, .9], [-7.4, -6.6, -.3]].forEach((c, i) => casa(...c, .95 + (i % 3) * .09, M[i % 4]));
  casa(-13, -2.2, .05, 1.35, '#f3e7cf', '#8e2f4e'); // local comunal
  [[17.6, 3.2, .3], [20.4, 2, 0], [23.4, 2.8, -.3], [25.6, 5, -.9], ].forEach((c, i) => casa(...c, 1.02, M[(i + 2) % 6]));
  { // municipalidad con arcos
    const x = 21, z = 4.9, y = piso(x, z + 1); obra.en(x, y, z); vent.en(x, y, z);
    obra.pon(caja, '#f6ead2', 0, .95, 0, 0, 3.4, 1.9, 1.4).pon(caja, '#a3195b', 0, 1.95, 0, 0, 3.6, .14, 1.6).pon(caja, '#f6ead2', 0, 2.35, 0, 0, .8, .8, .8).pon(cono, '#a3195b', 0, 3.05, 0, Math.PI / 4, .66, .6, .66);
    for (let i = -2; i <= 2; i++) { obra.pon(cil, '#e8d3b0', i * .72, .5, .9, 0, .08, 1, .08); if (i < 2) vent.pon(caja, '#fff', i * .72 + .36, 1.4, .71, 0, .3, .42, .03); } obra.pon(caja, '#e8d3b0', 0, 1.05, .85, 0, 3.4, .12, .4); vent.pon(cil, '#fff', 0, 2.4, .41, 0, .17, .04, .17, Math.PI / 2); obra.fuera(); vent.fuera();
  }
  const servicio = (x, z, r, muro, franja) => { obra.en(x, piso(x, z), z, r); vent.en(x, piso(x, z), z, r); obra.pon(caja, muro, 0, .75, 0, 0, 2.3, 1.5, 1.5).pon(caja, franja, 0, .28, 0, 0, 2.34, .5, 1.54).pon(caja, franja, 0, 1.55, 0, 0, 2.5, .14, 1.7).pon(caja, '#3a2f3a', -.6, .5, .78, 0, .5, 1, .04); vent.pon(caja, '#fff', .45, .95, .76, 0, .8, .45, .03); };
  servicio(16.6, 6.2, .15, '#f3efe2', '#4a6b3f'); obra.pon(cil, '#c9c2b8', 1.35, 1.2, .8, 0, .03, 2.4, .03).pon(caja, '#ffffff', .1, 1.32, .79, 0, .9, .2, .03).fuera(); vent.fuera(); // comisaría
  servicio(25, 7.6, -.25, '#ffffff', '#2f8f83'); obra.pon(caja, '#2f8f83', 0, 2.0, .5, 0, .2, .66, .1).pon(caja, '#2f8f83', 0, 2.0, .5, 0, .66, .2, .1).fuera(); vent.fuera(); // centro de salud
  { // capilla
    const x = -10.2, z = .2, y = piso(x, z); obra.en(x, y, z, -.5, .9); obra.pon(caja, '#fbf5e8', 0, .6, 0, 0, 1.1, 1.2, 1.7).pon(techo, '#b5452f', 0, 1.2, 0, 0, 1.35, .6, 1.9).pon(caja, '#fbf5e8', 0, 1.1, .8, 0, .6, 2.2, .5).pon(cono, '#b5452f', 0, 2.45, .8, Math.PI / 4, .5, .5, .5).pon(caja, '#5b3423', 0, .4, 1.06, 0, .3, .75, .04).fuera();
  }
  { // bodega
    const x = 13, z = 9.6, y = piso(x, z); obra.en(x, y, z, .12, 1.15); vent.en(x, y, z, .12, 1.15);
    obra.pon(caja, '#19a7a0', 0, .65, 0, 0, 2.2, 1.3, 1.4).pon(caja, '#f3e7cf', 0, 1.36, 0, 0, 2.4, .12, 1.6).pon(caja, '#a3195b', 0, 1.62, .62, 0, 1.9, .42, .08); for (let i = 0; i < 8; i++) obra.pon(caja, i % 2 ? '#fff3d6' : '#e4572e', -.98 + i * .28, 1.12, 1, 0, .28, .05, .75, .3);
    vent.pon(caja, '#fff', .25, .72, .71, 0, 1.1, .5, .03); obra.pon(caja, '#8a5a3a', .25, .42, .85, 0, 1.3, .1, .35); for (const [a, c] of [[-.8, '#e63946'], [-.55, '#ffd23f']]) obra.pon(caja, c, a, .16, 1.05, .1, .22, .3, .22); for (let i = 0; i < 5; i++) obra.pon(bola, ['#e63946', '#f4a261', '#8ab17d', '#ffd23f', '#e4572e'][i], -.1 + i * .17, .52, .87, 0, .07, .07, .07); obra.fuera(); vent.fuera();
  }
  { // estación de lluvias
    const x = -23, z = -9, y = piso(x, z); obra.en(x, y, z); obra.pon(caja, '#d6d0c6', 0, .05, 0, 0, 3.4, .1, 2.6); obra.pon(cil, '#e9eef2', .6, .55, .4, 0, .2, 1, .2).pon(cil, '#2b6f9e', .6, 1.05, .4, 0, .23, .08, .23); for (const [a, b] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) obra.pon(caja, '#fff', -.7 + a, .4, -.2 + b, 0, .05, .8, .05); for (let i = 0; i < 5; i++) obra.pon(caja, '#fff', -.7, .82 + i * .12, -.2, 0, .74, .06, .74); obra.pon(techo, '#e9eef2', -.7, 1.42, -.2, 0, .95, .2, .95); obra.pon(cil, '#c9c2b8', 1.35, 1.3, -.7, 0, .035, 2.6, .035); obra.fuera();
  }
  { // mina: caseta, talleres, faja
    const x = 11, z = -7.6, y = piso(x, z); obra.en(x, y, z, .15); vent.en(x, y, z, .15);
    obra.pon(caja, '#e9eef2', 0, .7, 0, 0, 2.3, 1.4, 1.5).pon(caja, '#f97316', 0, 1.45, 0, 0, 2.5, .13, 1.7); vent.pon(caja, '#fff', .5, .85, .76, 0, .7, .4, .03); obra.pon(caja, '#33415c', -.5, .55, .76, 0, .5, 1, .04);
    for (const k of [0, .55]) obra.pon(cil, '#2b8fa3', -1.7 - k, .4, .2, 0, .17, 2.4, .17, Math.PI / 2); obra.pon(cil, '#dfe5e8', 2, .8, -.4, 0, .65, 1.6, .65).pon(cono, '#c3ccd1', 2, 1.75, -.4, 0, .7, .35, .7); obra.fuera(); vent.fuera();
    const Y = nivel(13) - .12; obra.en(27.5, Y, -12, -.4); obra.pon(caja, '#c3ccd1', 0, .9, 0, 0, 2.6, 1.8, 1.8).pon(techo, '#f97316', 0, 1.8, 0, 0, 2.8, .5, 2).fuera(); obra.pon(caja, '#f97316', 25, Y + 1, -13.6, .5, 4.4, .14, .35, 0, .3); for (let i = 0; i < 3; i++) obra.pon(cono, ['#b98a5c', '#c79b6b', '#a87a52'][i], 22 + i * 1.8, Y + .5, -18 + i * .7, 0, 1.3, 1.5, 1.3);
  }
  const camion = (t, c) => { t.pon(caja, '#2c2233', 0, .3, 0, 0, .62, .14, 1.6).pon(caja, c, 0, .62, .52, 0, .6, .56, .5).pon(caja, '#bfe3f5', 0, .72, .78, 0, .5, .24, .03).pon(caja, '#e8d3b0', 0, .68, -.28, 0, .68, .6, 1.02); for (const a of [-.55, .5]) for (const k of [1, -1]) t.pon(cil, '#1a1522', k * .32, .2, a, 0, .2, .12, .2, 0, Math.PI / 2); };
  for (const [a, r] of [[.6, 2.2], [2.6, 3.7], [4.4, 5]]) { const x = TAJO.x + Math.cos(a) * r, z = TAJO.z + Math.sin(a) * r * .87; obra.en(x, piso(x, z), z, -a, .72); camion(obra, '#ffb703'); obra.fuera(); }

  /* casa de la mesa: toldo de escuela */
  { const y = piso(1.5, 3.5); obra.en(1.5, y, 3.5); obra.pon(disco, '#e8d9bd', 0, .05, 0, 0, 3.3, .12, 3.3).pon(disco, '#7a4a28', 0, .62, 0, 0, 1.25, .1, 1.25).pon(disco, '#5b3423', 0, .32, 0, 0, .2, .55, .2).pon(disco, '#a3195b', 0, .69, 0, 0, .7, .03, .7).pon(disco, '#19a7a0', 0, .705, 0, 0, .5, .03, .5);
    for (const [a, c] of [[.3, '#fff'], [2.1, '#fff3d6'], [4, '#fff']]) obra.pon(caja, c, Math.cos(a) * .95, .7, Math.sin(a) * .95, a, .22, .015, .3); obra.fuera(); casa(-1.6, .9, .4, 1.1, '#f4d58d', '#1f7f86', y); }

  /* árboles, piedras, llamas, muros */
  const libre = (x, z, m = 1) => Math.abs(z - VIA_Z(x)) > 1.6 * m && Math.abs(x - RIO_X(z)) > 1.8 && !LLANOS.some(p => Math.hypot(x - p.x, z - p.z) < p.r) && Math.hypot(x - TAJO.x, z - TAJO.z) > 9 && Math.hypot(x - LAGUNA.x, z - LAGUNA.z) > 5.2 && !cp.some(c => Math.hypot(c.x - x, c.z - z) < 1.2) && !(x > -21 && x < -4 && z > 4.6 && z < 12) && !(x > -10 && x < 8 && z > 13) && !(x > -9 && x < .5 && z > 0 && z < 8) && !(x > -26 && x < -15 && z > -8 && z < 1.5) && !(x > 10 && x < 20 && z > 11) && !(x > 15 && z > 7) && !(x > 8 && x < 18 && z > -5 && z < 1);
  const arbol = (x, z, s) => { const y = piso(x, z), n0 = bosque.p.length / 3; bosque.pon(cil, '#7b5a45', x, y + .5 * s, z, 0, .06 * s, 1 * s, .06 * s); const c = ['#3f7d52', '#55924f', '#2f6b57', '#7ba05b'][azar() * 4 | 0]; bosque.pon(copa, c, x, y + 1.25 * s, z, azar() * 6, .5 * s, .72 * s, .5 * s); bosque.pon(copa, c, x + .22 * s, y + .95 * s, z + .1, azar() * 6, .34 * s, .4 * s, .34 * s);  for (let k = n0; k < bosque.p.length / 3; k++) copas.push(Math.max(0, bosque.p[k * 3 + 1] - y - .3)); };
  for (let i = 0, n = 0; i < 900 && n < (movil ? 95 : 150); i++) { const x = azar() * 62 - 31, z = azar() * 40 - 19; if (libre(x, z) && alto(x, z) < 8.2 && fbm(x * .2 + 40, z * .2) > .47) { arbol(x, z, .7 + azar() * .75); n++; } }
  for (let i = 0; i < 130; i++) { const x = azar() * 62 - 31, z = azar() * 42 - 21; if (libre(x, z)) { const s = .12 + azar() * .3; obra.pon(copa, ['#8d8480', '#a59a92', '#75696e'][i % 3], x, piso(x, z) + s * .4, z, azar() * 6, s, s * .7, s * .9); } }
  for (let i = 0; i < 90; i++) { const x = azar() * 60 - 30, z = azar() * 26 - 12; if (libre(x, z)) obra.pon(cono, '#d9b957', x, piso(x, z) + .16, z, 0, .13, .36, .13); }
  const llama = (x, z, r, c) => { obra.en(x, piso(x, z), z, r, .8); obra.pon(bola, c, 0, .55, 0, 0, .23, .22, .38).pon(new THREE.CapsuleGeometry(.08, .4, 3, 8), c, 0, .85, .34, 0, 1, 1, 1, .15).pon(bola, c, 0, 1.12, .43, 0, .1, .09, .15); for (const a of [1, -1]) { obra.pon(cono, c, a * .05, 1.24, .37, 0, .03, .12, .03); for (const b of [.2, -.2]) obra.pon(cil, c, a * .11, .2, b, 0, .045, .42, .045); } obra.pon(caja, '#e63975', 0, .74, 0, 0, .3, .04, .3).fuera(); };
  [[-24.6, 7.4, .4, '#f3ead8'], [-23.4, 8.3, 1.2, '#b98a5c'], [-25.8, 8.6, -.4, '#efe0c4'], [-22.4, 6.9, 2.4, '#8b5a3c'], [-3, -9.5, 1, '#f3ead8'], [-4.2, -10.2, .2, '#c9a27a']].forEach(a => llama(...a));

  /* autos en la vía, banderas */
  const autos = ['#e63946', '#ffd23f', '#2b8fa3'].map((c, i) => { const t = new Taller(); if (i === 1) camion(t, c); else t.pon(caja, c, 0, .35, 0, 0, .58, .3, 1.2).pon(caja, '#dff1f5', 0, .6, -.05, 0, .5, .26, .6).pon(caja, c, 0, .75, -.05, 0, .52, .05, .62).pon(cil, '#1a1522', .27, .2, .38, 0, .15, .1, .15, 0, Math.PI / 2).pon(cil, '#1a1522', -.27, .2, .38, 0, .15, .1, .15, 0, Math.PI / 2).pon(cil, '#1a1522', .27, .2, -.38, 0, .15, .1, .15, 0, Math.PI / 2).pon(cil, '#1a1522', -.27, .2, -.38, 0, .15, .1, .15, 0, Math.PI / 2); const m = t.malla(MAT.figura); m.userData.x = -26 + i * 15; E.add(m); return m; });
  { const m = bosque.malla(MAT.arbol = MAT.obra.clone()); m.geometry.setAttribute('peso', new THREE.Float32BufferAttribute(copas, 1)); MAT.arbol.onBeforeCompile = h => { h.uniforms.viento = viento; h.vertexShader = 'attribute float peso;uniform vec2 viento;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat fz=position.x*.45+position.z*.3;transformed.x+=peso*(sin(viento.x*1.3+fz)*.045+sin(viento.x*3.1+fz*2.)*.015)*viento.y;transformed.z+=peso*sin(viento.x*1.1+fz*1.4)*.028*viento.y;'); }; E.add(m); }
  E.add(obra.malla(MAT.obra)); E.add(vent.malla(MAT.luz, false));

  /* chacras */
  const plantas = []; for (let f = 0; f < 11; f++) for (let i = 0; i < 26; i++) { const x = -19.6 + i * .56, z = 6 + f * .52; if (Math.abs(z - VIA_Z(x)) < 1.7 || Math.hypot(x + 6, z - 9) < 1.6) continue; plantas.push([x + azar() * .1, z + azar() * .1, .7 + azar() * .5]); }
  const siembra = new THREE.InstancedMesh(new THREE.SphereGeometry(.2, 6, 5).scale(1, 1.5, 1), new THREE.MeshStandardMaterial({ roughness: .9 }), plantas.length); siembra.castShadow = siembra.receiveShadow = true; E.add(siembra);
  const surco = new Taller(); plantas.forEach(p => surco.pon(caja, '#7a4c35', p[0], piso(p[0], p[1]) + .03, p[1], 0, .58, .08, .26)); E.add(surco.malla(MAT.obra, false));

  /* gente y bloqueo */
  const N = 44, G = { b: new THREE.InstancedMesh(torno([[0, 0], [.2, 0], [.21, .05], [.15, .5], [.13, .66], [0, .7]]), new THREE.MeshStandardMaterial({ roughness: .7 }), N), c: new THREE.InstancedMesh(new THREE.SphereGeometry(.125, 10, 8), new THREE.MeshStandardMaterial({ color: '#a8653f', roughness: .6 }), N), s: new THREE.InstancedMesh(torno([[0, .15], [.09, .14], [.11, .03], [.22, .01], [.22, 0], [0, 0]]), new THREE.MeshStandardMaterial({ roughness: .8 }), N) };
  const rop = ['#a3195b', '#e4572e', '#1f7f86', '#ffb703', '#6a4c93', '#2d6a4f', '#d62828', '#f3e7cf'], tm = new THREE.Color();
  const gente = Array.from({ length: N }, (_, i) => { G.b.setColorAt(i, tm.set(rop[i % 8])); G.s.setColorAt(i, tm.set(['#5a3521', '#efe0c4', '#2c2233', '#a3195b'][i % 4])); const a = azar() * 6.28, r = 1.2 + azar() * 3; return { cx: -13.6 + Math.cos(a) * r, cz: .2 + Math.sin(a) * r * .32, vx: -6 + (i % 11) * .82 + azar() * .4, vz: VIA_Z(-2) + (Math.floor(i / 11) - 1.4) * .72 + azar() * .3, f: azar() * 6.28, k: i / N, p: 0 }; });
  for (const k in G) { G[k].castShadow = true; G[k].frustumCulled = false; E.add(G[k]); }
  const pied = Array.from({ length: 46 }, (_, i) => ({ x: 2.6 + azar() * 1.1, z: VIA_Z(3) - 1.2 + (i % 23) * .105, s: .13 + azar() * .2, y: i > 22 ? .2 : 0, r: azar() * 6 })), pm = new THREE.InstancedMesh(copa, new THREE.MeshStandardMaterial({ color: '#8d8480', roughness: .95 }), 46); pm.castShadow = true; pm.frustumCulled = false; E.add(pm);
  const pt = new Taller(); pt.pon(torno([[0, 0], [.2, 0], [.21, .05], [.18, .5], [.15, .7], [0, .74]]), '#4a5a38').pon(bola, '#a8653f', 0, .84, 0, 0, .125, .13, .125).pon(torno([[0, .13], [.12, .1], [.15, 0]]), '#2f3b2a', 0, .88).pon(caja, '#cfe6ea', 0, .46, .24, 0, .36, .52, .03);
  const guardia = new THREE.InstancedMesh(pt.geo(), MAT.figura, 12); guardia.castShadow = true; guardia.frustumCulled = false; E.add(guardia);
  const fogata = new THREE.PointLight('#ff8a3c', 0, 13, 1.6); fogata.position.set(-6.4, 3.4, VIA_Z(-6.4) + 1.7); E.add(fogata);
  const lampara = new THREE.PointLight('#ffc27a', 0, 14, 1.5); lampara.position.set(-13, 7.4, 1.6); E.add(lampara);
  const llamaF = new THREE.Mesh(new THREE.ConeGeometry(.2, .6, 7), new THREE.MeshBasicMaterial({ color: '#ffb04a' })); llamaF.position.set(-6.4, 2, VIA_Z(-6.4) + 1.7); E.add(llamaF);
  const banderas = [[-3.4, .9], [-1, -1], [.8, 1], [2, -1.1]].map(([x, d], i) => { const g = new THREE.Group(), y = PASO * 3, pl = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.3, 6), MAT.madera ||= new THREE.MeshStandardMaterial({ color: '#7a4a28' })); pl.position.y = 1.15; const t = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .65, 8, 1), new THREE.MeshStandardMaterial({ color: ['#e63975', '#ffd23f', '#19a7a0', '#ffffff'][i], side: THREE.DoubleSide, roughness: .8 })); t.position.set(.56, 1.95, 0); t.castShadow = pl.castShadow = true; g.add(pl, t); g.position.set(x, y, VIA_Z(x) + d); g.userData.t = t; E.add(g); return g; });

  /* nubes de algodón colgadas con hilo */
  const mNube = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1, emissive: '#fff', emissiveIntensity: .12 }), mHilo = new THREE.LineBasicMaterial({ color: '#fff', transparent: true, opacity: .28 });
  const nubes = Array.from({ length: 9 }, (_, i) => { const t = new Taller(); for (let k = 0; k < 7; k++) t.pon(bola, '#fff', (k - 3) * .75 + azar() * .4, Math.sin(k / 6 * Math.PI) * .7 + azar() * .3, azar() * 1.2 - .6, 0, .75 + azar() * .5, .6 + azar() * .4, .8 + azar() * .3); const m = new THREE.Mesh(t.geo(), mNube); m.castShadow = true; const g = new THREE.Group(); g.add(m, new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([[-1, .8], [-1, 40], [1.2, .8], [1.2, 40]].map(p => new THREE.Vector3(p[0], p[1], 0))), mHilo)); g.userData = { x: -26 + i * 6.6, z: -13 + (i * 7 % 5) * 3.2, y: 15.5 + (i * 5 % 4) * 1.2, e: i < 4 ? 0 : (i - 3) / 6 }; E.add(g); return g; });

  /* lluvia y neblina */
  const nl = movil ? 420 : 800, lp = new Float32Array(nl * 6), ls = new Float32Array(nl * 2); for (let i = 0; i < nl; i++) { const x = azar() * 60 - 30, y = azar() * 18, z = azar() * 40 - 20; lp.set([x, y, z, x + .1, y + .75, z], i * 6); ls[i * 2] = ls[i * 2 + 1] = azar(); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('s', new THREE.BufferAttribute(ls, 1));
  const lluvia = new THREE.LineSegments(lg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: 'attribute float s;uniform float t,k;varying float a;void main(){vec3 p=position;float b=mod(p.y-t*(15.+s*7.),18.);bool top=mod(float(gl_VertexID),2.)>.5;float y0=mod((top?p.y-.75:p.y)-t*(15.+s*7.),18.);p.y=y0+(top?.75:0.);p.x-=p.y*.13;a=step(s,k)*.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying float a;void main(){if(a<.01)discard;gl_FragColor=vec4(.78,.86,1.,a);}' })); lluvia.frustumCulled = false; E.add(lluvia);
  const txN = textura(128, (x, n) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.clearRect(0, 0, n, n); x.fillStyle = g; x.fillRect(0, 0, n, n); });
  const niebla = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: txN, transparent: true, opacity: 0, depthWrite: false, color: '#dfe6ee' })); m.scale.set(24, 7, 1); m.userData.x = -30 + i * 5.5; m.position.set(m.userData.x, 3.5 + i % 3 * 1.3, -9 + (i * 5 % 7) * 3.6); E.add(m); return m; });

  const humos = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: txN, transparent: true, opacity: 0, depthWrite: false, color: '#f1efe8' })); m.scale.set(4.4, 3, 1); m.userData.x = -1 + i * .95; E.add(m); return m; });

  /* luces */
  const sol = new THREE.DirectionalLight('#fff', 3); sol.castShadow = true; Object.assign(sol.shadow.camera, { left: -37, right: 37, top: 30, bottom: -28, near: 1, far: 110 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .05; sol.shadow.radius = 3; sol.shadow.mapSize.set(movil ? 1536 : 2560, movil ? 1536 : 2560); E.add(sol, sol.target);
  const hemi = new THREE.HemisphereLight('#fff', '#888', 1), relleno = new THREE.DirectionalLight('#ffd9c0', .45); relleno.position.set(10, 14, 34); E.add(hemi, relleno);

  /* personajes */
  const F = {}; for (const q of ['eul', 'wil', 'ren', 'tom', 'fid', 'nel', 'pol', 'sal', 'tu']) { F[q] = figura(q); F[q].visible = false; F[q].userData.y = 0; E.add(F[q]); }
  const foco = new THREE.SpotLight('#ffe3b8', 0, 16, .3, .8, 1.2); E.add(foco, foco.target);
  const anillo = new THREE.Mesh(new THREE.RingGeometry(.62, .76, 36), new THREE.MeshBasicMaterial({ color: '#ff3d7f', transparent: true, opacity: .9, depthWrite: false })); anillo.rotation.x = -Math.PI / 2; anillo.visible = false; E.add(anillo);

  /* ---------- estado que se interpola ---------- */
  const O = { tension: .4, agua: .3, verde: .25, gente: 0, bloqueo: 0, niebla: 0, lluvia: 0, policia: 0, humo: 0 }, A = { ...O }, H = { sol: new THREE.Color(), cielo: new THREE.Color(), suelo: new THREE.Color(), a: new THREE.Color(), b: new THREE.Color(), pos: new THREE.Vector3(), i: 3, hi: 1, luz: 0 };
  let hora = 'amanecer', lugar = 'portada', mesa = 0, habla = null, brinco = 0, sombraT = 0, listo = false, calma = 0;
  const obj = { a: new THREE.Vector3(...CAMARAS.portada[0]), p: new THREE.Vector3(...CAMARAS.portada[1]) }, act = { a: obj.a.clone(), p: obj.p.clone() }, giro = { x: 0, y: 0, ox: 0, oy: 0 };
  let desvio = { x: 0, y: 0 }, dv = { x: 0, y: 0 };
  const c1 = new THREE.Color(), gris = new THREE.Color('#4b4a66'), brasa = new THREE.Color('#c23a35'), tibio = new THREE.Color('#ffc78a'), nublado = new THREE.Color(), M4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), eu = new THREE.Euler();

  function ubicar() {
    for (const q in F) F[q].visible = false;
    if (lugar === 'mesa') {
      const y = piso(1.5, 3.5) + .1, van = mesa <= 2 ? ['eul', 'ren'] : mesa === 5 ? ['eul', 'ren', 'wil', 'tom', 'fid'] : ['eul', 'ren', 'wil', 'tom', 'fid', 'nel'];
      for (const [q, a] of SILLAS) if (van.includes(q)) { const f = F[q]; f.visible = true; f.position.set(1.5 + Math.cos(a) * 2.05, y, 3.5 + Math.sin(a) * 2.05); f.userData.ry = Math.atan2(-Math.cos(a), -Math.sin(a)) * .45 + .12; f.userData.y = y; }
      const t = F.tu; t.visible = true; t.position.set(1.5 + Math.cos(.95) * 2.25, y, 3.5 + Math.sin(.95) * 2.25); t.userData.ry = Math.PI + .75; t.userData.y = y;
    } else if (habla && POS[lugar]) { const p = POS[lugar][habla]; if (p) { const f = F[habla]; f.visible = true; f.userData.y = piso(p[0], p[1]); f.position.set(p[0], f.userData.y, p[1]); f.userData.ry = p[2]; } }
  }

  /* ---------- salida con foco de maqueta ---------- */
  const blanco = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 });
  const fin = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: blanco.texture }, r: { value: new THREE.Vector2() }, f: { value: .5 }, k: { value: 1 }, z: { value: 0 }, s: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D t;uniform vec2 r;uniform float f,k,z,s;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){float d=smoothstep(.16,.62,abs(u.y-f))*k;vec3 c=texture2D(t,u).rgb;
      if(d>.02){vec3 a=c;float w=1.;for(int i=0;i<12;i++){float n=float(i),g=n*2.4,q=sqrt((n+.6)/12.)*d*11.;a+=min(texture2D(t,u+vec2(cos(g),sin(g))*q*r).rgb,vec3(3.));w+=1.;}c=a/w;}
      float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(.92,.95,1.1),s*.42);
      vec2 e=u-.5;c*=1.-dot(e,e)*(.75+s*.5);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(h(u*vec2(917.,613.)+z)-.5)*.022;}` }));
  fin.frustumCulled = false; const E2 = new THREE.Scene(); E2.add(fin); const c2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  let W = 1, Ht = 1;
  function medir() {
    W = lienzo.clientWidth || innerWidth; Ht = lienzo.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, [.8, 1.25, 1.6][calidad]);
    R.setPixelRatio(dpr); R.setSize(W, Ht, false); blanco.samples = calidad ? 4 : 0; blanco.setSize(W * dpr | 0, Ht * dpr | 0); fin.material.uniforms.r.value.set(1 / (W * .9), 1 / (Ht * .9)); cam.aspect = W / Ht; cam.updateProjectionMatrix();
  }
  addEventListener('resize', medir);

  /* arrastrar para mirar alrededor */
  let ag = null; lienzo.addEventListener('pointerdown', e => { ag = { x: e.clientX, y: e.clientY, gx: giro.ox, gy: giro.oy }; lienzo.setPointerCapture(e.pointerId); });
  lienzo.addEventListener('pointermove', e => { if (ag) { giro.ox = clamp(ag.gx - (e.clientX - ag.x) * .004, -.8, .8); giro.oy = clamp(ag.gy + (e.clientY - ag.y) * .003, -.25, .35); } });
  for (const k of ['pointerup', 'pointercancel']) lienzo.addEventListener(k, () => ag = null);

  function pintaSiembra() { plantas.forEach((p, i) => { const s = p[2] * mix(.32, 1.2, A.verde); M4.compose(v1.set(p[0], piso(p[0], p[1]) + .06 + s * .22, p[1]), qt.identity(), v2.set(s, s, s)); siembra.setMatrixAt(i, M4); siembra.setColorAt(i, c1.set('#a8843f').lerp(tm.set(i % 7 ? '#4fa046' : '#d05a8a'), suave(.2, .85, A.verde + (hash(i, 3) - .5) * .2))); }); siembra.instanceMatrix.needsUpdate = true; if (siembra.instanceColor) siembra.instanceColor.needsUpdate = true; }
  function pintaPiedras() { pied.forEach((p, i) => { const v = clamp(A.bloqueo * 2.4 - i / 46 * 1.4), orilla = A.bloqueo < .5; M4.compose(v1.set(orilla ? p.x + (i % 7) * .22 : p.x, PASO * 3 + .15 + p.y * v, orilla ? VIA_Z(3) + 1.35 + (i % 3) * .22 : p.z), qt.setFromAxisAngle(v2.set(.3, 1, .2).normalize(), p.r), v2.set(p.s * v + .0001, p.s * v * .85 + .0001, p.s * v + .0001)); pm.setMatrixAt(i, M4); }); pm.instanceMatrix.needsUpdate = true; }
  const enfoque = new THREE.Vector3(); let cerca = 1, fz = 1, tri = 0, vVerde = -1, vBloq = -1, vAgua = -1;

  function cuadro(dt, t) {
    const s = 1 - Math.exp(-dt * 1.6), sc = 1 - Math.exp(-dt * (quieto ? 30 : 2.1));
    for (const k in A) A[k] = mix(A[k], O[k], s);
    const T = clamp(A.tension), hh = HORAS[hora], tor = suave(.45, 1, T) * (1 - calma), cal = suave(.42, .1, T) * (hora === 'noche' ? .1 : .24), rojo = suave(.74, 1, T) * (1 - calma);
    nublado.copy(gris).lerp(brasa, rojo * .95);
    const tono = (d, base, calor, nube) => d.lerp(c1.set(base).lerp(tibio, cal * calor).lerp(nublado, tor * nube), s);
    tono(H.sol, hh.sol, 1, .5); tono(H.cielo, hh.cielo, .7, .55); tono(H.suelo, hh.suelo, .5, .2); tono(H.a, hh.a, .35, .62); tono(H.b, hh.b, .8, .74);
    H.pos.lerp(v1.set(...hh.pos), s); H.i = mix(H.i, hh.i * (1 - tor * .5), s); H.hi = mix(H.hi, hh.hi, s); H.luz = mix(H.luz, Math.max(hh.luz, tor * .55), s);
    sol.color.copy(H.sol); sol.intensity = H.i; sol.position.copy(H.pos); hemi.color.copy(H.cielo); hemi.groundColor.copy(H.suelo); hemi.intensity = H.hi;
    cielo.material.uniforms.a.value.copy(H.a); cielo.material.uniforms.b.value.copy(H.b); E.fog.color.copy(H.b).lerp(H.a, .35); E.fog.density = (mix(.0036, .015, A.niebla) + T * .0018) / fz;
    MAT.luz.emissiveIntensity = H.luz * 1.7; lampara.intensity = hora === 'noche' ? 46 * H.luz : 0;
    const noche = hora === 'noche' && A.bloqueo > .5; fogata.intensity = mix(fogata.intensity, noche ? 75 + Math.sin(t * 9) * 8 + Math.sin(t * 23) * 5 : 0, .15); llamaF.visible = fogata.intensity > 3; llamaF.scale.y = 1 + Math.sin(t * 13) * .15;
    txAgua.offset.y = -t * .32; viento.value.set(quieto ? 0 : t, .8 + T * 2.2); mAgua.emissiveIntensity = .32 + Math.sin(t * 1.7) * .07; lag.material.map.offset.set(Math.sin(t * .1) * .05, -t * .015); O.lluvia = calma ? 0 : suave(.6, .95, O.tension);
    lluvia.visible = A.lluvia > .02; lluvia.material.uniforms.t.value = t; lluvia.material.uniforms.k.value = A.lluvia;
    niebla.forEach((n, i) => { n.material.opacity = A.niebla * .4; n.visible = A.niebla > .02; n.position.x = n.userData.x + Math.sin(t * .08 + i) * 4; });
    mNube.color.set('#ffffff').lerp(c1.set('#5d5b78'), suave(.35, .95, T) * (1 - calma)); mNube.emissiveIntensity = mix(.2, .02, T);
    nubes.forEach((n, i) => { const u = n.userData, baja = calma && i > 1 ? 22 : u.e ? (1 - suave(u.e * .75 - .12, u.e * .75 + .15, T)) * 22 : 0; n.position.set(u.x + Math.sin(t * .06 + i * 2) * 2.2, mix(n.position.y || 38, u.y + baja - T * 1.6 + Math.sin(t * .4 + i) * .15, s), u.z); n.visible = n.position.y < 33; });
    if (Math.abs(vVerde - A.verde) > .008) { vVerde = A.verde; pintaSiembra(); }
    if (Math.abs(vBloq - A.bloqueo) > .008) { vBloq = A.bloqueo; pintaPiedras(); }
    if (Math.abs(vAgua - A.agua) > .008) { vAgua = A.agua; const p = canal.geometry.attributes.position; cp.forEach((c, i) => { const a = cp[Math.max(0, i - 1)], b = cp[Math.min(cp.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), an = .39 * clamp(A.agua * 1.25 - (i / cp.length) * (1 - A.agua) * .55, .03, 1), y = canalY[i] + A.agua * .14; p.setXYZ(i * 2, c.x - dz / l * an, y, c.z + dx / l * an); p.setXYZ(i * 2 + 1, c.x + dz / l * an, y, c.z - dx / l * an); }); if (canal.geometry.boundingSphere) canal.geometry.computeBoundingSphere(); p.needsUpdate = true; }
    const ng = A.gente * N;
    gente.forEach((g, i) => { const enVia = A.bloqueo > .5 || (A.bloqueo > .2 && i % 3 === 0) ? 1 : 0; g.p = mix(g.p, enVia, s * .6); const vis = clamp(ng - i), x = mix(g.cx, g.vx, g.p), z = mix(g.cz, g.vz, g.p), an = Math.abs(enVia - g.p) > .03, y = (g.p > .98 ? PASO * 3 + .07 : g.p < .02 ? piso(x, z) : Math.max(piso(x, z), 0)) + Math.abs(Math.sin(t * (an ? 8 : 2.4 + T * 3) + g.f)) * (an ? .12 : .02 + T * .07);
      qt.setFromEuler(eu.set(0, g.p > .5 ? Math.sin(g.f) * .5 : g.f, Math.sin(t * 2 + g.f) * .04)); const e = vis * 1.25 + .0001; for (const [m, dy] of [[G.b, 0], [G.c, .78], [G.s, .85]]) { M4.compose(v1.set(x, y + dy * e, z), qt, v2.set(e, e, e)); m.setMatrixAt(i, M4); } });
    for (const k in G) G[k].instanceMatrix.needsUpdate = true;
    guardia.visible = A.policia > .02; if (guardia.visible) { for (let i = 0; i < 12; i++) { const e = clamp(A.policia * 12 - i) * 1.3 + .0001; M4.compose(v1.set(5 + (i % 2) * .8, PASO * 3 + .07, VIA_Z(5) - 2.2 + Math.floor(i / 2) * .74 + Math.sin(t * 1.5 + i) * .02), qt.setFromAxisAngle(v2.set(0, 1, 0), -Math.PI / 2 + .35), v2.set(e, e, e)); guardia.setMatrixAt(i, M4); } guardia.instanceMatrix.needsUpdate = true; }
    humos.forEach((h, i) => { h.visible = A.humo > .02; h.material.opacity = A.humo * (.42 + Math.sin(t * .7 + i * 2) * .14); h.position.set(h.userData.x + Math.sin(t * .3 + i) * .6, 2.5 + i % 3 * .5 + Math.sin(t * .5 + i) * .2, VIA_Z(2) - 1.6 + (i * 3 % 5) * .6); });
    banderas.forEach((b, i) => { const v = clamp(A.bloqueo * 3 - i * .4); b.visible = v > .02; b.scale.setScalar(v || .001); const p = b.userData.t.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(t * (4 + T * 5) + p.getX(k) * 4 + i) * .13 * (p.getX(k) + .55)); p.needsUpdate = true; });
    autos.forEach((a, i) => { const x = a.userData.x, para = A.bloqueo > .5 && x < 9 + i * 2 && x > 1 + i * 2; if (!para) a.userData.x -= dt * 2.6 * (1 - A.bloqueo * .4); if (a.userData.x < -31) a.userData.x = 31; const X = a.userData.x, esc = suave(31, 28, Math.abs(X)); a.visible = !(A.bloqueo > .5 && X < 3) && !(A.bloqueo > .15 && A.gente > .3) && esc > .02; a.scale.setScalar(esc || .001); a.position.set(X, PASO * 3 + .07, VIA_Z(X) - .45); a.rotation.y = -Math.PI / 2 + Math.cos(X * .12) * .19; });
    brinco = Math.max(0, brinco - dt * 2.2);
    const hf = habla && F[habla]?.visible ? F[habla] : null;
    for (const q in F) if (F[q].visible) {
      const f = F[q], u = f.userData, h = q === habla, k = q.charCodeAt(0) + q.charCodeAt(1), e = lugar === 'mesa' ? 1 : 1.3, mv = quieto ? 0 : 1;
      u.enf = mix(u.enf || 0, h ? 1 : 0, 1 - Math.exp(-dt * 5));
      f.position.y = u.y + Math.abs(Math.sin(brinco * Math.PI * 2)) * .1 * brinco * (h ? 1 : 0);
      const resp = Math.sin(t * 1.9 + k) * .011 * mv; f.scale.set(e * (1 - resp * .5), e * (1 + resp), e * (1 - resp * .5));
      let mira = 0; if (hf && !h && lugar === 'mesa') { mira = Math.atan2(hf.position.x - f.position.x, hf.position.z - f.position.z) - u.ry; mira = Math.atan2(Math.sin(mira), Math.cos(mira)); mira = clamp(mira, -.45, .45); }
      u.mira = mix(u.mira || 0, mira, 1 - Math.exp(-dt * 3));
      f.rotation.set(u.enf * (.055 + Math.sin(t * 3.1) * .03 * mv), u.ry + u.mira + u.enf * Math.sin(t * 1.4) * .07 * mv, Math.sin(t * .9 + k * 1.7) * .016 * mv + u.enf * Math.sin(t * 2.2) * .022 * mv);
    }
    foco.intensity = mix(foco.intensity, hf ? mix(16, 34, clamp(H.luz)) : 0, 1 - Math.exp(-dt * 4));
    if (hf) { foco.position.lerp(v1.set(hf.position.x + 1.6, hf.userData.y + 6.5, hf.position.z + 3.4), 1 - Math.exp(-dt * 5)); foco.target.position.lerp(v1.set(hf.position.x, hf.userData.y + 1.1, hf.position.z), 1 - Math.exp(-dt * 5)); }
    if (habla && F[habla]?.visible) { anillo.visible = true; anillo.position.copy(F[habla].position); anillo.position.y = F[habla].userData.y + .1; anillo.scale.setScalar((lugar === 'mesa' ? 1 : 1.3) * (1 + Math.sin(t * 4) * .04)); } else anillo.visible = false;

    const lo = lugar === 'general' || lugar === 'portada' || lugar === 'mapa', ac = hf && !lo ? (lugar === 'mesa' ? .3 : .22) : 0;
    enfoque.lerp(ac ? v1.set(hf.position.x, hf.userData.y + 1.2, hf.position.z).sub(obj.a).multiplyScalar(ac) : v1.set(0, 0, 0), sc * .7); cerca = mix(cerca, ac ? .9 : 1, sc * .6);
    act.a.lerp(v1.copy(obj.a).add(enfoque), sc); act.p.lerp(v1.copy(obj.p).sub(obj.a).multiplyScalar(cerca).add(obj.a).add(enfoque), sc); if (!ag) { giro.ox *= .985; giro.oy *= .985; } giro.x = mix(giro.x, giro.ox + (quieto ? 0 : Math.sin(t * .13) * .035), .12); giro.y = mix(giro.y, giro.oy + (quieto ? 0 : Math.sin(t * .19 + 1) * .012), .12);
    v1.copy(act.p).sub(act.a); const vert = cam.aspect < 1, lejos = lugar === 'general' || lugar === 'portada' || lugar === 'mapa', zoom = !vert ? 1 : lugar === 'mapa' ? 2.95 : lejos ? 1.75 : lugar === 'mesa' ? 1.8 : 1.32; fz = mix(fz, lejos ? Math.max(1, zoom * .8) : 1, sc); v1.multiplyScalar(vert ? zoom : lugar === 'mapa' ? 1.32 * Math.max(1, 1.78 / cam.aspect) : cam.aspect < 1.35 ? 1.18 : 1);
    v1.applyAxisAngle(v2.set(0, 1, 0), giro.x); v2.set(v1.z, 0, -v1.x).normalize(); v1.applyAxisAngle(v2, -giro.y); cam.position.copy(act.a).add(v1); cam.lookAt(act.a); cielo.position.copy(cam.position);
    dv.x = mix(dv.x, desvio.x, sc); dv.y = mix(dv.y, desvio.y, sc); cam.setViewOffset(W, Ht, dv.x * W, dv.y * Ht, W, Ht);
    const u = fin.material.uniforms; u.f.value = .5 + dv.y; u.k.value = calidad ? (lejos ? .55 : 1) : 0; u.z.value = quieto ? 0 : t % 7; u.s.value = tor * (hora === 'noche' ? .35 : 1) * (1 - rojo * .85);
    if ((sombraT -= dt) <= 0) { sombraT = calidad === 2 ? .033 : .1; R.shadowMap.needsUpdate = true; }
    R.setRenderTarget(blanco); R.render(E, cam); tri = R.info.render.triangles; R.setRenderTarget(null); R.render(E2, c2);
  }

  /* retratos: se fotografían las mismas figuras */
  function retratos() {
    const out = {}, e = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, .1, 20), k = new THREE.DirectionalLight('#fff1dc', 3.4), l = new THREE.DirectionalLight('#7fd8ff', 1.6); k.position.set(-2, 3, 4); l.position.set(3, 2, -2); e.add(k, l, new THREE.HemisphereLight('#fff', '#a06a80', 1.5));
    const fondo = { eul: '#19a7a0', wil: '#ffb703', ren: '#3a6ea5', tom: '#8ab17d', fid: '#f4a261', nel: '#ff8fab', pol: '#b9c98f', sal: '#a8ddd3', tu: '#e8e2f5' };
    R.setPixelRatio(1); R.setSize(224, 224, false);
    for (const q in F) { out[q] = {}; const f = F[q], pa = f.parent, vis = f.visible; e.add(f); f.visible = true; f.position.set(0, 0, 0); f.rotation.set(0, -.22, 0); f.scale.setScalar(1); e.background = new THREE.Color(fondo[q]); c.position.set(.12, 1.62, 3); c.lookAt(0, 1.5, 0);
      for (const a of ['bien', 'normal', 'mal']) { f.userData.animo(a); R.render(e, c); const d = document.createElement('canvas'); d.width = d.height = 224; d.getContext('2d').drawImage(lienzo, 0, 0); out[q][a] = d.toDataURL('image/jpeg', .88); } f.userData.animo('normal'); pa.add(f); f.visible = vis; }
    medir(); return out;
  }

  let ant = 0, lento = 0, cuadros = 0, dueño = true;
  function bucle(ms) {
    requestAnimationFrame(bucle); if (!listo || document.hidden) { ant = ms; return; }
    const real = (ms - ant) / 1000, dt = Math.min(.05, real); ant = ms; cuadro(dt, ms / 1000);
    if (dueño && ++cuadros > 40 && real < .5) { lento = mix(lento, real, .04); if (lento > .034 && calidad > 0) { calidad--; lento = 0; cuadros = 0; medir(); } }
  }

  return {
    iniciar() { medir(); H.sol.set(HORAS[hora].sol); H.a.set(HORAS[hora].a); H.b.set(HORAS[hora].b); H.cielo.set(HORAS[hora].cielo); H.suelo.set(HORAS[hora].suelo); H.pos.set(...HORAS[hora].pos); listo = true; requestAnimationFrame(bucle); },
    retratos,
    pon(o) { if (o.hora) hora = o.hora; if (o.mesa !== undefined) { mesa = o.mesa; ubicar(); } calma = o.calma || (o.calma === 0 ? 0 : calma); for (const k in o) if (k in O) O[k] = o[k]; },
    limpia() { calma = 0; mesa = 0; habla = null; Object.assign(O, { tension: .4, agua: .3, verde: .25, gente: 0, bloqueo: 0, niebla: 0, policia: 0, humo: 0 }); ubicar(); },
    ir(l) { lugar = l; habla = null; obj.a.set(...CAMARAS[l][0]); obj.p.set(...CAMARAS[l][1]); giro.ox = giro.oy = 0; ubicar(); },
    habla(q, a) { habla = q; if (F[q]) { F[q].userData.animo(a || 'normal'); brinco = 1; } ubicar(); },
    marco(x, y) { desvio = { x, y }; },
    pantalla(l) { const p = { canal: [-7, 6.4, -.4], mina: [14, 9, -8.5], lluvia: [-23, 10.4, -9], archivo: [-16.5, 7, -4.5], bodega: [13, 4.2, 9.6], asamblea: [-11.4, 5.6, 2] }[l]; v1.set(...p).project(cam); return { x: (v1.x + 1) / 2 * W, y: (1 - v1.y) / 2 * Ht }; },
    calidad(v) { if (v !== undefined) { dueño = false; calidad = v; medir(); } return calidad; },
    info: () => tri
  };
}
