// Kare malzemeler: doku üretimi + zemin gölgelendiricisi. Kare kenarı T birim; yükseklik haritası gerçek köşeleri oynatır.
import * as THREE from 'three';
export const T = 160, YAKIN = 3, OLAY = 12, HARITA = 96;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mx = (a, b, t) => a + (b - a) * t;
const hs = (x, y, k = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const gur = (x, y, n, k = 0) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), w = q => ((q % n) + n) % n; return mx(mx(hs(w(i), w(j), k), hs(w(i + 1), w(j), k), a), mx(hs(w(i), w(j + 1), k), hs(w(i + 1), w(j + 1), k), a), b); };
const fb = (x, y, n, k) => gur(x, y, n, k) * .55 + gur(x, y, n * 2, k + 1) * .3 + gur(x, y, n * 4, k + 2) * .15;
/* hücre deseni: [en yakın uzaklık, kenara uzaklık, kimlik] */
const hucre = (x, y, n, k = 0, oyn = .8) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0; for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) { const ci = ((i + q) % n + n) % n, cj = ((j + r) % n + n) % n, px = i + q + .5 + (hs(ci, cj, k) - .5) * oyn, py = j + r + .5 + (hs(ci, cj, k + 7) - .5) * oyn, d = Math.hypot(x - px, y - py); if (d < a) { b = a; a = d; id = hs(ci, cj, k + 3); } else if (d < b) b = d; } return [a, b - a, id]; };
const R = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], karis = (a, b, t) => [mx(a[0], b[0], t), mx(a[1], b[1], t), mx(a[2], b[2], t)];
const C = {}; const r = h => C[h] ||= R(h);
/* her biri (u,v) -> [renk, yükseklik 0..1]. .8 = basılan düzlem */
const DESEN = [
  /* tereyağı: bıçakla sürülmüş dalgalar */ (u, v) => { const y = v + .05 * Math.sin(u * 6.28) + .035 * Math.sin(u * 12.57 + 1), s = Math.pow(.5 + .5 * Math.sin(y * 6.283 * 5), .7), n = fb(u, v, 5, 1); return [karis(r('#f3c94e'), r('#ffe48a'), .25 + .5 * s + .3 * n), .68 + .17 * s + .06 * n]; },
  /* bal peteği */ (u, v) => { const a = 6, b = 6, y = v * b, j = Math.floor(y); let e = 9, e2 = 9, id = 0; for (let q = -1; q < 2; q++) for (let k = -1; k < 2; k++) { const jj = j + q, i = Math.floor(u * a - (jj & 1) * .5) + k, dx = u * a - (i + .5 + (jj & 1) * .5), dy = (y - jj - .5) * .87, d = Math.hypot(dx, dy); if (d < e) { e2 = e; e = d; id = hs((i % a + a) % a, (jj % b + b) % b, 4); } else if (d < e2) e2 = d; } const w = ss(.2, .09, e2 - e), bal = .55 + .2 * id; return [karis(karis(r('#d97a0c'), r('#f7a81e'), id * .8 + e * .5), r('#ffd36b'), w), mx(bal, .88, w)]; },
  /* pankek: kızarmış, kenarı açık, halka izli */ (u, v) => { const d = Math.hypot(u - .5, v - .5), n = fb(u, v, 6, 9), h = hucre(u, v, 11, 5, 1), g = ss(.13, .03, h[0]) * (h[2] > .5 ? 1 : 0); return [karis(karis(r('#c9772e'), r('#a9571e'), n), r('#f2cd8a'), ss(.4, .5, d + n * .07)), .78 + .05 * n - .16 * g + .05 * Math.cos(d * 9)]; },
  /* kızarmış ekmek: gözenekli, kabuklu */ (u, v) => { const n = fb(u, v, 8, 3), h = hucre(u, v, 14, 11, 1), d = Math.max(Math.abs(u - .5), Math.abs(v - .5)), k = ss(.415, .44, d), g = ss(.42, .1, h[0]) * (h[2] > .42 ? 1 : .25); return [karis(karis(karis(r('#f0c17a'), r('#c98338'), ss(.3, .72, n)), r('#a8662a'), g * .55), r('#8a4a1c'), k), .76 + .06 * n - .24 * g * (1 - k) + .1 * k]; },
  /* Dubai çikolatası: 4x4 parça */ (u, v) => { const a = u * 4 % 1, b = v * 4 % 1, d = Math.min(a, 1 - a, b, 1 - b), k = ss(.02, .15, d), i = ss(.22, .26, d), n = gur(u, v, 40, 2); return [karis(r('#3a1c10'), karis(r('#6d3a1f'), r('#7d4526'), n), .35 + .65 * k), .3 + .56 * k - .07 * i]; },
  /* marshmallow: yan yana yumuşak yastıklar */ (u, v) => { const a = u * 3, b = v * 3, x = a % 1 - .5, y = b % 1 - .5, i = hs(a, b, 5), d = Math.pow(Math.pow(Math.abs(x) * 2, 3.2) + Math.pow(Math.abs(y) * 2, 3.2), 1 / 3.2), h = Math.sqrt(Math.max(0, 1 - d * d)); return [karis(r('#e9a9b6'), i > .5 ? r('#fff6f0') : r('#ffd3dc'), ss(0, .5, h)), .25 + .63 * h + .03 * gur(u, v, 30, 6)]; },
  /* karamelli puding */ (u, v) => { const n = fb(u, v, 3, 21), y = Math.max(Math.abs(u - .5), Math.abs(v - .5)) + (n - .5) * .16, k = ss(.4, .375, y); return [karis(r('#ffdf94'), karis(r('#8a3d0c'), r('#b75d16'), n), k), .74 + .1 * k + .02 * n]; },
  /* çilekli çikolata: pembe kaplama, çikolata çizgileri */ (u, v) => { const w = u + v + .04 * Math.sin((u - v) * 12.566), f = w * 4 % 1, k = ss(.36, .3, Math.abs(f - .5) + .16), n = gur(u, v, 24, 3), h = hucre(u, v, 12, 31, 1), p = ss(.16, .1, h[0]) * (h[2] > .6 ? 1 : 0); return [karis(karis(r('#f48aa4'), r('#fba6b9'), n), r('#5a2a18'), k), .77 + .09 * k + .07 * p]; },
  /* şekerli çilek */ (u, v) => { const h = hucre(u, v, 9, 41, .45), c = ss(.17, .1, h[0]), k = ss(.34, .16, h[0]), n = fb(u, v, 5, 8); return [karis(karis(r('#d81f2f'), r('#f2473f'), n), r('#ffd977'), c), .84 - .2 * k + .14 * c + .03 * n]; },
  /* kivi */ (u, v) => { const x = u - .5, y = v - .5, d = Math.hypot(x, y), a = Math.atan2(y, x), t = .5 + .5 * Math.sin(a * 26 + Math.sin(d * 40) * .4), c = ss(.12, .085, d + .012 * Math.sin(a * 5)); const n = 22, ai = Math.floor((a / 6.2832 + .5) * n), am = (ai + .5) / n * 6.2832 - 3.14159, rr = .185 + .05 * hs(ai, 3, 2), sx = Math.cos(am) * rr, sy = Math.sin(am) * rr, dx = x - sx, dy = y - sy, l = dx * Math.cos(am) + dy * Math.sin(am), m = -dx * Math.sin(am) + dy * Math.cos(am), to = ss(1.15, .8, Math.hypot(l / .026, m / .012)); let q = karis(karis(r('#5fae22'), r('#8fce3a'), t * ss(.46, .16, d) + .1), r('#f3f3c4'), c); q = karis(q, r('#241a14'), to); return [q, .77 + .05 * t * ss(.5, .2, d) - .05 * c + .08 * to]; },
  /* mandalina dilimi */ (u, v) => { const x = u - .5, y = v - .5, d = Math.hypot(x, y), a = (Math.atan2(y, x) / 6.2832 + .5) * 10, f = Math.abs(a % 1 - .5), z = ss(.5, .5 - .014 / Math.max(d, .03), f) * ss(.03, .07, d) * ss(.445, .425, d), t = gur(u, v, 34, 12) * .6 + .4 * gur(d, a / 10, 26, 3), k = ss(.468, .48, d); return [karis(karis(r('#fff0cf'), karis(r('#ff8b12'), r('#ffb545'), t), z), r('#ff8412'), k), .68 + .15 * z + .04 * t + .1 * k]; },
  /* çiçekli jöle */ (u, v) => { let q = karis(r('#f5709f'), r('#ff9dbd'), fb(u, v, 3, 14)); for (let i = 0; i < 7; i++) { const cx = [.22, .74, .5, .16, .82, .4, .66][i], cy = [.2, .24, .52, .7, .74, .86, .5][i], R0 = [.12, .1, .13, .1, .12, .08, .07][i], x = u - cx, y = v - cy, d = Math.hypot(x, y) / R0, a = Math.atan2(y, x) + i, p = .62 + .38 * Math.abs(Math.cos(a * 2.5)); q = karis(q, i % 2 ? r('#fff1e0') : r('#ffe9f4'), ss(p, p - .1, d) * .92); q = karis(q, r('#ffc637'), ss(.27, .2, d)); } return [q, .8 + .02 * gur(u, v, 4, 2)]; },
  /* pop-it: 4x4 */ (u, v) => { const a = u * 4 % 1 - .5, b = v * 4 % 1 - .5, d = Math.hypot(a, b) / .4, h = Math.sqrt(Math.max(0, 1 - d * d)), j = Math.floor(v * 4), t = [r('#ff9c8c'), r('#ffb48f'), r('#ffcb98'), r('#ffdfae')][j & 3]; return [karis(t, r('#ffffff'), .12 * h), .5 + .5 * h - .06 * ss(.2, 0, Math.abs(d - 1.08))]; },
  /* baloncuklu naylon: 5x5 */ (u, v) => { const a = u * 5 % 1 - .5, b = v * 5 % 1 - .5, d = Math.hypot(a, b) / .43, h = Math.sqrt(Math.max(0, 1 - d * d)); return [karis(r('#a9cfe0'), r('#e6f5fb'), h * .8 + .15 * gur(u, v, 9, 3)), .46 + .5 * Math.pow(h, .8)]; },
  /* klavye: 4x4 tuş */ (u, v) => { const a = u * 4 % 1, b = v * 4 % 1, d = Math.min(a, 1 - a, b, 1 - b), k = ss(.05, .12, d), i = Math.floor(u * 4), j = Math.floor(v * 4), c = Math.hypot(a - .5, b - .5), t = (i * 3 + j) % 5 === 1 ? r('#8fb7a6') : r('#f6ecd9'); return [karis(r('#4b443f'), t, k), .22 + .66 * k - .08 * ss(.38, .1, c) * k]; },
  /* mumlu küp */ (u, v) => { const n = fb(u, v, 4, 51); return [karis(r('#b7a1d9'), r('#d9c8ef'), n), .79 + .05 * n]; }
];
export const AD = ['tereyağı', 'bal peteği', 'pankek', 'kızarmış ekmek', 'Dubai çikolatası', 'marshmallow', 'karamelli puding', 'çilekli çikolata', 'şekerli çilek', 'kivi', 'mandalina', 'çiçekli jöle', 'pop-it', 'baloncuklu naylon', 'klavye', 'mumlu küp'];
/* A: çökme, yarıçap, geri gelme hızı, titreme | B: kırılma, parlaklık, ışık geçirme, hücre sayısı */
const A = [[17, 40, 0, 0], [8, 32, .12, 0], [9, 38, 2.2, 1.5], [4, 30, 0, 0], [6, 34, 0, 0], [15, 36, 1.7, 1.5], [10, 44, 2.6, 6], [5, 34, 0, 0], [6, 32, 0, 0], [6, 32, 0, 0], [6, 32, 0, 0], [10, 46, 3, 7], [1, 30, .1, 0], [1, 28, 0, 0], [8, 27, 4.5, 0], [8, 36, 0, 0]];
const B = [[0, .55, .5, 0], [.25, 1, .7, 0], [0, .12, .2, 0], [.75, .06, .05, 0], [1, .5, .05, 0], [0, .1, .45, 0], [0, .9, .5, 0], [1, .55, .15, 0], [1, 1, .4, 0], [1, 1, .45, 0], [1, 1, .5, 0], [0, 1, .7, 0], [0, .35, .3, 4], [0, 1, .5, 5], [0, .3, .05, 4], [1, .4, .35, 0]];
/* kırılınca görünen iç */
const IC = ['#ffe48a', '#ffc13a', '#f2cd8a', '#ffe9bd', '#8fb23c', '#ffffff', '#ffdf94', '#7a3f22', '#ff8a7a', '#c9e88a', '#ffd08a', '#ff9dbd', '#ffffff', '#ffffff', '#ffffff', '#ff9f86'];
export const PARCA = [['#ffe07a', '#f6cf58'], ['#ffc13a', '#f08d12'], ['#d98d40', '#f2cd8a'], ['#c98338', '#f0c17a', '#8a4a1c'], ['#5b2e18', '#8fb23c', '#7d4526'], ['#fff6f0', '#ffd3dc'], ['#ffdf94', '#a04a10'], ['#f79ab0', '#5a2a18'], ['#ef3d3d', '#ffc9b8', '#ffffff'], ['#86c832', '#f3f3c4', '#ffffff'], ['#ff981f', '#ffe0a8', '#ffffff'], ['#ff8fb4', '#ffd0e0'], null, null, null, ['#cdb8e6', '#ff9f86']];

export function dokular(N, ilerle) {
  const renk = new Uint8Array(N * N * 16 * 4), veri = new Uint8Array(N * N * 16 * 4), H = new Float32Array(N * N);
  const cat = new Uint8Array(N * N * 2); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, h = hucre(u + .025 * Math.sin(v * 12.566), v, 6, 77, .95); cat[(y * N + x) * 2] = cl(h[1] * 1.6) * 255; cat[(y * N + x) * 2 + 1] = h[2] * 255; }
  const kat = m => {
    const o = m * N * N * 4, f = DESEN[m], jole = m === 6 || m === 11;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x + .5) / N, v = (y + .5) / N, i = y * N + x, q = f(u, v), dx = Math.abs(u - .5), dy = Math.abs(v - .5), kr = .055, a = Math.max(0, dx - .485 + kr), b = Math.max(0, dy - .485 + kr), e = Math.max(dx - .485, dy - .485, Math.hypot(a, b) - kr), k = ss(.004, jole ? -.06 : -.036, e), g = .3 + .7 * ss(.012, -.02, e);
      H[i] = q[1] * k; renk[o + i * 4] = q[0][0] * g; renk[o + i * 4 + 1] = q[0][1] * g; renk[o + i * 4 + 2] = q[0][2] * g; renk[o + i * 4 + 3] = cat[i * 2 + 1];
    }
    const s = N / T * 20 * .5; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, gx = (H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N]) * s, gy = (H[(y + 1) % N * N + x] - H[(y + N - 1) % N * N + x]) * s, l = 1 / Math.sqrt(1 + gx * gx + gy * gy);
      veri[o + i * 4] = H[i] * 255; veri[o + i * 4 + 1] = (-gx * l * .5 + .5) * 255; veri[o + i * 4 + 2] = (-gy * l * .5 + .5) * 255; veri[o + i * 4 + 3] = cat[i * 2];
    }
  };
  const bitir = (d, srgb) => { const t = new THREE.DataArrayTexture(d, N, N, 16); t.format = THREE.RGBAFormat; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
  return (async () => { for (let m = 0; m < 16; m++) { kat(m); ilerle?.((m + 1) / 16); await new Promise(c => setTimeout(c)); } return { renk: bitir(renk, true), veri: bitir(veri, false) }; })();
}

/* dünya: ~14 karelik bölgeler (sofra, çikolata, meyve, oyuncak); bölge içinde dört malzeme, yan yana aynı kare yok */
const BB = 9, bolgeTur = (i, j) => ((i + 2 * j) % 4 + 4) % 4; /* komşu bölgeler hep farklı */
export const bolge = (i, j) => { let e = 1e9, b = 0; const u = i + 4 + (hs(i, j, 5) - .5) * 2.4, v = j + 4 + (hs(i, j, 6) - .5) * 2.4, a = Math.floor(u / BB), c = Math.floor(v / BB); for (let q = -1; q < 2; q++) for (let k = -1; k < 2; k++) { const x = (a + q + .2 + .6 * hs(a + q, c + k, 1)) * BB, y = (c + k + .2 + .6 * hs(a + q, c + k, 2)) * BB, d = (u - x) ** 2 + (v - y) ** 2; if (d < e) { e = d; b = bolgeTur(a + q, c + k); } } return b; };
export const malzeme = (i, j) => bolge(i, j) * 4 + ((i + j) & 1) * 2 + (hs(i, j, 17) < .5 ? 0 : 1);

const ORTAK = `
#define T ${T.toFixed(1)}
#define HM ${HARITA}.
uniform sampler2D uHar; uniform vec4 uA[16], uB[16]; uniform vec4 uOl[${OLAY}]; uniform vec2 uOlY[${OLAY}]; uniform float uYar; uniform vec2 uKay;
vec4 karo(vec2 p){ return texelFetch(uHar, ivec2(mod(floor(p/T)+uKay+.5, HM)), 0); }
vec2 cevir(vec2 f, float r){ f-=.5; if(r>2.5) f=vec2(f.y,-f.x); else if(r>1.5) f=-f; else if(r>.5) f=vec2(-f.y,f.x); return f+.5; }`;
const VS = ORTAK + `
uniform mediump sampler2DArray uVeri; varying vec3 vP; varying vec4 vE; varying float vH;
/* x: çökme, y: basılma (hücre), z: hasar */
vec3 iz(vec2 p, vec4 a, vec4 b){ vec3 o=vec3(0.); vec2 q=b.w>0.?(floor(p/T*b.w)+.5)*T/b.w:p;
  for(int i=0;i<${OLAY};i++){ vec4 e=uOl[i]; if(e.w<=0.) continue; float d=distance(q,e.xy), y=e.z, R=a.y*(.85+.3*e.w), r=d/R;
    float g=1.-exp(-y*24.), geri=exp(-y*a.z), kuv=e.w*uOlY[i].y;
    float f=b.w>0.?-exp(-r*r*1.25):-smoothstep(1.25,.5,r)+.5*exp(-(r-1.5)*(r-1.5)*11.);
    o.x+=a.x*f*g*geri*kuv;
    o.y=max(o.y, smoothstep(1.45,1.05,r)*g*geri*uOlY[i].y);
    float dd=distance(p,e.xy);
    o.x+=a.w*sin(dd*.05-y*17.)*exp(-y*2.4)*exp(-dd*.011)*g*kuv;
    float dal=(dd-y*uOlY[i].x)/62.; o.x+=3.4*exp(-dal*dal)*exp(-y*2.6)*smoothstep(20.,120.,dd)*kuv;
    o.z=max(o.z, b.x*smoothstep(2.7,.55,r)*g*kuv);
  } o.x=max(o.x,-19.); return o; }
void main(){ vec3 w=(modelMatrix*vec4(position,1.)).xyz; vec2 p=w.xz; vec2 k=p; 
#ifdef YAKINDA
  vec2 pc=p-sign(p-(floor(p/T)+.5)*T)*.02; vec4 m=karo(pc); int n=int(m.r*255.+.5); vec4 a=uA[n], b=uB[n];
  float h=textureLod(uVeri, vec3(cevir(fract(pc/T), floor(m.g*255.+.5)), float(n)), 1.5).r;
  float s=1.-smoothstep(uYar*.78,uYar*.98,max(abs(p.x-T*.5),abs(p.y-T*.5)));
  vec3 e=iz(pc,a,b), ex=iz(pc+vec2(2.5,0.),a,b), ez=iz(pc+vec2(0.,2.5),a,b);
  float kenar=smoothstep(.0,.3,h), hh=h; if(b.w>0.&&n!=14) hh=mix(h, min(h,1.-h+.02), e.y);
  w.y=((hh-.8)*20.+e.x*kenar)*s; vE=vec4((ex.x-e.x)/2.5,(ez.x-e.x)/2.5,e.y,e.z)*s; vH=e.x*s;
#else
  vE=vec4(0.); vH=0.;
#endif
  vP=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
const FS = ORTAK + `
uniform mediump sampler2DArray uVeri, uRenk; uniform sampler2D uGok; uniform vec3 uIc[16], uGun, uSis; uniform vec4 uKedi; uniform vec2 uYon; uniform float uUzak;
varying vec3 vP; varying vec4 vE; varying float vH;
vec3 gok(vec3 d, float l){ return textureLod(uGok, vec2(atan(d.z,d.x)*.1591549+.5, asin(clamp(d.y,-1.,1.))*.3183099+.5), l).rgb; }
void main(){ vec2 p=vP.xz;
#ifndef YAKINDA
  if(max(abs(p.x-T*.5),abs(p.y-T*.5))<uYar-.5) discard;
#endif
  vec4 m=karo(p); int n=int(m.r*255.+.5); float r=floor(m.g*255.+.5); vec4 b=uB[n]; vec2 u=p/T, dx=dFdx(u), dy=dFdy(u), f=cevir(fract(u),r); vec3 k=vec3(f,float(n));
  vec4 v=textureGrad(uVeri,k,dx,dy), c=textureGrad(uRenk,k,dx,dy);
  vec2 g=(v.gb*2.-1.); if(r>2.5) g=vec2(-g.y,g.x); else if(r>1.5) g=-g; else if(r>.5) g=vec2(g.y,-g.x);
  vec3 al=c.rgb*(.93+.14*m.b); float bas=vE.z, has=vE.w;
  if(b.w>0.){ if(n!=14) g*=1.-1.75*bas; al*=1.-.16*bas; }
  al=mix(al,al*al*1.05+al*.12,.55*smoothstep(-2.,-14.,vH)); float ac=0.; if(has>.02){ float gen=.05+.2*has; ac=smoothstep(gen,gen*.45,v.a)*smoothstep(.05,.3,has); float dus=step(c.a,has*.5-.08); ac=max(ac,dus);
    float a1=c.a*6.2832*7.; g+=vec2(cos(a1),sin(a1))*.34*has*(1.-ac)*smoothstep(gen,gen+.12,v.a);
    vec3 ic=uIc[n]*(.72+.4*fract(c.a*13.)); al=mix(al,ic*(dus>.5?1.:.7),ac); }
  vec3 N=normalize(vec3(g.x-vE.x*1.15, sqrt(max(.05,1.-dot(g,g))), g.y-vE.y*1.15)), E=cameraPosition-vP; float uz=length(E); E/=uz;
  float nl=dot(N,uGun), sss=b.z; float dif=mix(max(nl,0.), clamp((nl+.45)/1.45,0.,1.), .35+.65*sss);
  float ao=mix(.55,1.,smoothstep(.1,.7,v.r))*(1.-.5*smoothstep(-1.,-15.,vH));
  vec2 q=p-uKedi.xy; float bo=1.+uKedi.z*.007; vec2 yn=uYon; vec2 kq=vec2(dot(q,vec2(-yn.y,yn.x)),dot(q,yn))/bo; 
  float gl=min(length(kq/vec2(15.,24.)), min(length((kq-vec2(0.,24.))/vec2(12.,11.)), min(length((kq-vec2(-8.,32.))/vec2(4.,8.)),length((kq-vec2(8.,32.))/vec2(4.,8.)))));
  float golge=1.-.5*smoothstep(1.15,.72,gl)/bo;
  vec3 isik=vec3(1.,.93,.8)*1.02*dif*golge+mix(vec3(.62,.5,.44),vec3(.6,.74,.92),N.y*.5+.5)*.62*ao*mix(1.,golge,.4);
  vec3 o=al*isik+al*al*sss*.22;
  vec3 H=normalize(E+uGun); float gs=b.y*(1.-ac*.8), us=mix(18.,140.,gs); o+=vec3(1.,.95,.85)*pow(max(dot(N,H),0.),us)*gs*1.1*golge;
  float fr=.03+.97*pow(1.-max(dot(N,E),0.),5.); vec3 y=reflect(-E,N); y.y=abs(y.y); o+=(gok(y,3.5)-.25)*fr*gs*.42;
  float si=1.-exp(-pow(uz/uUzak,2.6)*3.2); vec3 ud=normalize(vP-cameraPosition); ud.y=max(ud.y,.004); o=mix(o,gok(ud,2.),clamp(si,0.,1.));
  gl_FragColor=vec4(o,1.); 
  #include <colorspace_fragment>
}`;
/* gökyüzü bir kez çizilir; hem arka plan hem parlak karelerin yansıması */
export function gokYap(renderer, gun) {
  const hedef = new THREE.WebGLRenderTarget(2048, 1024, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, depthBuffer: false });
  const m = new THREE.ShaderMaterial({ depthTest: false, uniforms: { uGun: { value: gun } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u; uniform vec3 uGun;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+3.1;a*=.5;}return s;}
void main(){float a=(u.x-.5)*6.2831853,b=(u.y-.5)*3.1415927;vec3 d=vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b));float y=max(d.y,0.);
vec3 c=mix(vec3(.86,.80,.70),vec3(.42,.66,.90),smoothstep(0.,.22,y));c=mix(c,vec3(.13,.36,.74),smoothstep(.15,.9,y));
float g=max(dot(d,uGun),0.);c+=vec3(1.,.75,.42)*pow(g,7.)*.22;
vec3 q=vec3(d.x,d.y*2.4,d.z)*3.1;float f=fb(q+fb(q*1.7)*.55),k=smoothstep(.50,.66,f)*smoothstep(.03,.13,d.y)*smoothstep(1.,.5,d.y);
float ic=smoothstep(.5,.8,fb(q+uGun*.35));c=mix(c,mix(vec3(1.,.97,.92),vec3(.66,.71,.84),ic*.8),k*.92);
c+=vec3(1.,.9,.7)*(smoothstep(.9988,.9994,g)*2.+pow(g,260.)*.7);gl_FragColor=vec4(c,1.);}` });
  const s = new THREE.Scene(), k = new THREE.Camera(), o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.frustumCulled = false; s.add(o); renderer.setRenderTarget(hedef); renderer.render(s, k); renderer.setRenderTarget(null); m.dispose(); return hedef.texture;
}
export function zeminYap({ renk, veri }, gok, gun, telefon) {
  const har = new Uint8Array(HARITA * HARITA * 4), ht = new THREE.DataTexture(har, HARITA, HARITA); ht.magFilter = ht.minFilter = THREE.NearestFilter;
  const yk = telefon ? 2 : YAKIN, sg = telefon ? 20 : 40, kat = 2 * yk + 1, UZ = (HARITA / 2 - 2) * T;
  const U = { uHar: { value: ht }, uVeri: { value: veri }, uRenk: { value: renk }, uGok: { value: gok }, uGun: { value: gun }, uSis: { value: new THREE.Vector3() }, uKedi: { value: new THREE.Vector4() }, uYon: { value: new THREE.Vector2(0, -1) }, uUzak: { value: UZ }, uYar: { value: kat * T / 2 }, uKay: { value: new THREE.Vector2() }, uA: { value: A.map(a => new THREE.Vector4(...a)) }, uB: { value: B.map(a => new THREE.Vector4(...a)) }, uIc: { value: IC.map(c => { const q = new THREE.Color(c); return new THREE.Vector3(q.r, q.g, q.b); }) }, uOl: { value: Array.from({ length: OLAY }, () => new THREE.Vector4()) }, uOlY: { value: Array.from({ length: OLAY }, () => new THREE.Vector2(600, 1)) } };
  const mat = t => new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, defines: t ? { YAKINDA: 1 } : {} });
  const g = new THREE.Group(), a = new THREE.Mesh(new THREE.PlaneGeometry(kat * T, kat * T, kat * sg, kat * sg).rotateX(-Math.PI / 2), mat(true)), b = new THREE.Mesh(new THREE.PlaneGeometry(UZ * 2, UZ * 2).rotateX(-Math.PI / 2), mat(false));
  a.position.set(T / 2, 0, T / 2); a.frustumCulled = b.frustumCulled = false; b.renderOrder = 1; g.add(a, b);
  /* oi,oj: kedinin karesi; harita onun çevresine yazılır */
  const Y = HARITA / 2, md = v => ((v % HARITA) + HARITA) % HARITA; let bi = null, bj = 0; /* halka harita: yalnız yeni giren sıra hesaplanır */
  const koy = (x, z) => { const m = malzeme(x, z), o = (md(z) * HARITA + md(x)) * 4; har[o] = m; har[o + 1] = m === 12 || m === 14 ? 0 : Math.floor(hs(x, z, 23) * 4); har[o + 2] = hs(x, z, 29) * 255; har[o + 3] = 255; };
  const yaz = (oi, oj) => {
    if (bi === null || Math.abs(oi - bi) + Math.abs(oj - bj) > 20) { for (let j = 0; j < HARITA; j++) for (let i = 0; i < HARITA; i++) koy(oi + i - Y, oj + j - Y); }
    else { for (let i = bi; i !== oi;) { const y = Math.sign(oi - i); i += y; const x = y > 0 ? i + Y - 1 : i - Y; for (let j = 0; j < HARITA; j++) koy(x, bj + j - Y); } for (let j = bj; j !== oj;) { const y = Math.sign(oj - j); j += y; const z = y > 0 ? j + Y - 1 : j - Y; for (let i = 0; i < HARITA; i++) koy(oi + i - Y, z); } }
    bi = oi; bj = oj; U.uKay.value.set(md(oi), md(oj)); ht.needsUpdate = true;
  };
  return { g, U, yaz };
}
