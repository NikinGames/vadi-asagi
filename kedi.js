// Peluş kedi: yumuşak birleşen hacimlerden (SDF) tek parça mesh. Yüz -z yönünde, ayak tabanı y=0.
import * as THREE from 'three';

const len = Math.hypot, mix = (a, b, t) => a + (b - a) * t;
const sat = v => Math.max(0, Math.min(1, v)), ss = (a, b, v) => { v = sat((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const ell = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = len(a, b, d), m = len(a / r[0], b / r[1], d / r[2]); return m < 1e-6 ? -Math.min(...r) : k * (k - 1) / m; };
const cap = (x, y, z, a, b, r) => { const p = [x - a[0], y - a[1], z - a[2]], q = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = sat((p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) / (q[0] ** 2 + q[1] ** 2 + q[2] ** 2)); return len(p[0] - q[0] * h, p[1] - q[1] * h, p[2] - q[2] * h) - r; };
const sm = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };

/* naive surface nets */
function mesh(f, lo, hi, s, color) {
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / s) + 1), [X, Y, Z] = n, id = (i, j, k) => i + X * (j + Y * k);
  const F = new Float32Array(X * Y * Z), V = new Int32Array(X * Y * Z).fill(-1), P = [], C = [], N = [], I = [];
  for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) F[id(i, j, k)] = f(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    const v = []; for (let c = 0; c < 8; c++) v.push(F[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]);
    let x = 0, y = 0, z = 0, m = 0;
    for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += mix(a & 1, b & 1, t); y += mix(a >> 1 & 1, b >> 1 & 1, t); z += mix(a >> 2, b >> 2, t); m++; }
    if (!m) continue;
    const p = [lo[0] + (i + x / m) * s, lo[1] + (j + y / m) * s, lo[2] + (k + z / m) * s], e = .02;
    const g = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)], l = len(...g) || 1;
    V[id(i, j, k)] = P.length / 3; P.push(...p); N.push(g[0] / l, g[1] / l, g[2] / l); C.push(...color(p, [g[0] / l, g[1] / l, g[2] / l]));
  }
  const q = (a, b, c, d, w) => w ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c);
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const a = F[id(i, j, k)] < 0;
    if (a !== F[id(i + 1, j, k)] < 0) q(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], a);
    if (a !== F[id(i, j + 1, k)] < 0) q(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], !a ? false : true);
    if (a !== F[id(i, j, k + 1)] < 0) q(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], a);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  return g;
}
const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const GRI = rgb('#9a9191'), KOYU = rgb('#6f676a'), BEYAZ = rgb('#fbf7f4'), PEMBE = rgb('#efa3a4');
const karis = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const tuy = p => (Math.sin(p[0] * 31 + p[1] * 17) * Math.sin(p[1] * 41 + p[2] * 23) + Math.sin(p[2] * 53 - p[0] * 29)) * .012;

export function kediYap() {
  const govde = (x, y, z) => {
    const ax = Math.abs(x);
    let d = ell(x, y, z, [0, 1.0, .02], [1.06, 1.02, .9]);                 // genis kalca
    d = sm(d, ell(x, y, z, [0, 1.95, -.02], [.99, 1.12, .82]), .5);
    d = sm(d, ell(x, y, z, [0, 3.22, -.02], [.97, .92, .86]), .1);          // bas: belirgin boyun kivrimi
    d = sm(d, ell(ax, y, z, [.3, 2.9, -.46], [.44, .4, .4]), .25);
    d = sm(d, ell(ax, y, z, [.17, 2.8, -.86], [.24, .19, .2]), .12);
    const ey = y - 3.55, ex = ax - .84, c = .5, s = .87;                      // kivrik (fold) kulak
    d = sm(d, ell(ex * c + ey * s, ey * c - ex * s, z + .08, [0, 0, 0], [.13, .24, .2]), .12);
    return sm(d, ell(x, y, z, [0, .62, .86], [.17, .17, .2]), .1);
  };
  const boya = (p, n) => {
    const [x, y, z] = p, ax = Math.abs(x);
    let w = ss(-.28, -.5, z + ax * .16) * ss(2.55, 2.2, y);                       // göğüs ve göbek
    w = Math.max(w, ss(.62, .5, len(ax / 1.15, (y - 2.74) * 1.15)) * ss(-.2, -.45, z)); // ağız çevresi
    w = Math.max(w, ss(.17, .09, ax - (3.3 - y) * .1) * ss(3.62, 3.4, y) * ss(2.7, 2.8, y) * ss(-.3, -.5, z)); // alın akıtması
    if (z > .7 && y < .85) w = Math.max(w, ss(.24, .16, len(x, y - .62)));          // kuyruk ucu
    let c = karis(GRI, BEYAZ, w);
    const cizgi = ss(.1, .75, Math.sin(ax * 13 + .6)) * ss(3.3, 3.75, y) + ss(.35, .9, Math.sin(y * 8.5 + ax * 2.2)) * ss(.5, .9, ax) * ss(2.4, 2.8, y) * .7;
    c = karis(c, KOYU, cizgi * .3 * ss(.15, -.25, z) * (1 - w));
    c = karis(c, KOYU, ss(.45, 1, Math.sin(y * 6 + ax)) * ss(.1, .6, z) * .1);
    if (y > 3.4 && ax > .82 && n[2] < -.75) c = karis(c, PEMBE, .75);
    const t = 1 + tuy(p); return c.map(v => v * t);
  };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const dis = new THREE.Group(), kok = new THREE.Group(), govdeG = new THREE.Group(); dis.add(kok); kok.add(govdeG); kok.scale.setScalar(.81);
  const ekle = (g, m, p) => { const o = new THREE.Mesh(g, m); o.castShadow = true; p.add(o); return o; };
  ekle(mesh(govde, [-1.3, -.1, -1.3], [1.3, 4.5, 1.3], .062, boya), mat, govdeG);
  const kolG = mesh((x, y, z) => sm(cap(x, y, z, [0, 0, 0], [.1, -.62, -.05], .23), ell(x, y, z, [.13, -.82, -.08], [.25, .25, .25]), .1), [-.5, -1.25, -.5], [.6, .4, .5], .05, p => karis(GRI, BEYAZ, ss(-.5, -.62, p[1])).map(v => v * (1 + tuy(p))));
  const ayakG = mesh((x, y, z) => sm(ell(x, y, z, [0, .2, -.1], [.32, .22, .42]), cap(x, y, z, [0, .25, .05], [0, .7, .05], .27), .1), [-.5, -.1, -.7], [.5, 1.1, .5], .05, p => karis(BEYAZ, GRI, ss(.5, .75, p[1])));
  const kol = [], ayak = [];
  for (const k of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(k * .84, 2.05, -.05); const m = ekle(kolG, mat, o); m.scale.x = k; if (k < 0) m.material = Object.assign(mat.clone(), { side: THREE.DoubleSide }); govdeG.add(o); kol.push(o);
    const a = new THREE.Group(); a.position.set(k * .5, .5, .02); ekle(ayakG, mat, a).position.y = -.5; kok.add(a); ayak.push(a);
  }
  const top = new THREE.SphereGeometry(1, 20, 14), goz = new THREE.MeshStandardMaterial({ color: '#15110f', roughness: .12 }), isik = new THREE.MeshBasicMaterial({ color: '#fff' });
  const kure = (m, x, y, z, a, b, c) => { const o = new THREE.Mesh(top, m); o.position.set(x, y, z); o.scale.set(a, b, c); govdeG.add(o); };
  for (const k of [-1, 1]) { kure(goz, k * .33, 3.17, -.82, .125, .145, .09); kure(isik, k * .33 + .04, 3.22, -.9, .04, .045, .02); }
  kure(new THREE.MeshStandardMaterial({ color: '#e58d92', roughness: .6 }), 0, 2.95, -.95, .085, .06, .05);

  let faz = 0, havada = 0;
  return { kok: dis, guncelle(dt, hiz, yerde, vy) {
    faz += hiz * dt * Math.PI / 4;                                   // ölçüm: 0,25 sn'de bir adım (16 birim/sn)
    const y = Math.min(1, hiz / 16), s = Math.sin(faz) * y;
    havada += ((yerde ? 0 : 1) - havada) * (1 - Math.exp(-dt * (yerde ? 9 : 11))); // kollar inişten sonra ~0,2 sn'de iner
    ayak[0].rotation.x = s * .75 * (1 - havada) + havada * .3; ayak[1].rotation.x = -s * .75 * (1 - havada) - havada * .15;
    ayak[0].position.y = .5 + Math.max(0, -Math.cos(faz)) * .22 * y; ayak[1].position.y = .5 + Math.max(0, Math.cos(faz)) * .22 * y;
    for (const i of [0, 1]) { const k = i ? 1 : -1; kol[i].rotation.set((i ? s : -s) * .7 * (1 - havada), 0, k * (.03 + havada * 2.45)); kol[i].scale.y = 1 - havada * .35; }
    govdeG.rotation.set(-.07 * y * (1 - havada), Math.sin(faz) * .06 * y, Math.sin(faz) * .075 * y * (1 - havada));
    govdeG.position.y = Math.abs(Math.cos(faz)) * .1 * y * (1 - havada);
  } };
}
