// Elle boyanmış görünüm: fırça dokusu, boyanmış gökyüzü ve dağlar, mor-mavi gölgeli malzeme, yaprak kümeleri, fırça süzgeci.
import * as THREE from 'three';
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
export const rast = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const gur = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j), r = (a, b) => rast(a * 57 + b * 113); return mix(mix(r(i, j), r(i + 1, j), u), mix(r(i, j + 1), r(i + 1, j + 1), u), v) - .5; };
const kat = (x, y, n = 4) => { let t = 0, a = 1; for (let i = 0; i < n; i++) { t += gur(x, y) * a; x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return t; };
export const GL = h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const rgb = h => { h = parseInt(h.slice(1), 16); return [h >> 16, h >> 8 & 255, h & 255]; }, kar = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = c => `rgb(${c.map(v => Math.round(v)).join()})`;
const tuval = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };

/* tek fırça darbesi: kenarı pürüzlü leke */
function darbe(g, x, y, r, en, aci, t) { const c = Math.cos(aci), s = Math.sin(aci), n = 9; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = r * (.72 + .45 * rast(t * 7.3 + i * 1.9)), px = Math.cos(a) * k, py = Math.sin(a) * k * en; i ? g.lineTo(x + px * c - py * s, y + px * s + py * c) : g.moveTo(x + px * c - py * s, y + px * s + py * c); } g.closePath(); g.fill(); }

/* döşenebilir fırça dokusu (gri) */
export const fircaT = (() => { const N = 512, c = tuval(N, N, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, N, N); for (let i = 0; i < 1500; i++) { const x = rast(i) * N, y = rast(i + .3) * N, r = 10 + rast(i + .6) * 26, v = 70 + rast(i + .9) * 116 | 0; g.fillStyle = `rgba(${v},${v},${v},.55)`; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) if (x + dx > -50 && x + dx < N + 50 && y + dy > -50 && y + dy < N + 50) darbe(g, x + dx, y + dy, r, .42, .5 + rast(i + .2) * .9, i); } }); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; })();

/* ---------- boyanmış gökyüzü ve uzak dağlar ---------- */
export function gokYap(kucuk) {
  const W = kucuk ? 2048 : 4096, H = W / 2, K = W / 4096, ust = 75, alt = -15, yer = e => (ust - e) / (ust - alt) * H, pd = W / 200;           // -100..100 derece yatay
  const c = tuval(W, H, g => {
    const gr = g.createLinearGradient(0, 0, 0, yer(0)); [[0, '#3f7fd2'], [.35, '#5b9ae2'], [.65, '#8fbff0'], [.86, '#cfe0f2'], [1, '#ffe9d6']].forEach(a => gr.addColorStop(...a)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // gökte geniş, belli belirsiz fırça izleri
    g.globalAlpha = .07; for (let i = 0; i < 1400; i++) { g.fillStyle = rast(i) > .5 ? '#ffffff' : '#2f6cc4'; darbe(g, rast(i + .1) * W, rast(i + .2) * yer(8), (40 + rast(i + .3) * 90) * K, .3, -.25 + rast(i + .4) * .4, i); } g.globalAlpha = 1;
    // tek tük ince bulutlar
    for (let i = 0; i < 46; i++) { const x = rast(i + 5) * W, y = yer(26 + rast(i + 6) * 44), n = 5 + rast(i) * 9; for (let j = 0; j < n; j++) { g.fillStyle = `rgba(255,${236 + rast(j) * 14 | 0},${228 + rast(j + i) * 20 | 0},.62)`; darbe(g, x + (j - n / 2) * 21 * K, y + (rast(i * 9 + j) - .5) * 22 * K, (9 + rast(i + j * 3) * 20) * K, .36, -.2, i * 31 + j); } }
    // kümülüs: topak alanından ışık hesapla, darbelerle boya
    const isik = rgb('#fffaf0'), krem = rgb('#fde6de'), leyl = rgb('#c3c8ea'), mavi = rgb('#86a6e0');
    const bulut = (az, el, en, boy, tohum) => {
      const T = [], cx = (az + 100) * pd, cy = yer(el); const n = 34; for (let i = 0; i < n; i++) { const v = Math.pow(rast(tohum + i), 1.25), yay = (1 - v * .78) * (.75 + .25 * Math.sin(v * 9 + tohum)); T.push([cx + (rast(tohum + i + .3) - .5) * 2 * en * yay * pd, cy - v * boy * pd, (.12 + rast(tohum + i + .7) * .12) * (1.25 - v * .5) * Math.min(en, boy * 1.1) * pd]); }
      const D = []; T.forEach(([x, y, r], k) => { const m = Math.min(420, 40 + r * r * .035 / (K * K)); for (let i = 0; i < m; i++) { const a = rast(k * 97 + i + tohum) * 6.283, q = Math.sqrt(rast(k * 53 + i * 1.7 + tohum)) * 1.04, nx = Math.cos(a) * q, ny = Math.sin(a) * q; D.push([x + nx * r, y + ny * r * .86, nx, ny, r, q, k * 1000 + i]); } });
      D.sort((a, b) => (a[4] * .3 - a[1] * .15) - (b[4] * .3 - b[1] * .15) + (rast(a[6]) - rast(b[6])) * 60 * K);
      for (const [x, y, nx, ny, r, q, t] of D) { const yuks = clamp((cy - y) / (boy * pd), 0, 1), del = kat(x / (62 * K) + tohum, y / (62 * K)); let l = .52 + nx * .42 - ny * .5 + (yuks - .4) * .35 + del * .55; let k = l > .62 ? kar(krem, isik, ss(.62, .85, l)) : l > .32 ? kar(leyl, krem, ss(.32, .55, l)) : kar(mavi, leyl, ss(.02, .3, l)); if (yuks < .22) k = kar(k, rgb('#f6dcd8'), (.22 - yuks) * 2.6); g.fillStyle = css(k); darbe(g, x, y, (7 + rast(t) * 15) * K * (q > .9 ? .62 : 1), .72, rast(t + .5) * 3.14, t); }
    };
    [[-88, 2, 26, 20, 11], [-52, 3, 20, 30, 23], [-20, 2, 22, 15, 37], [12, 2, 17, 23, 41], [44, 2, 26, 44, 59], [82, 2, 24, 26, 73]].forEach(a => bulut(...a)); for (let i = 0; i < 9; i++) bulut(-92 + i * 23, 0, 17, 7 + rast(i) * 4, 200 + i * 13);
    // dağ sıraları: uzaktan yakına, sırtların güneşe bakan yüzü aydınlık
    const dag = (tb, yk, olc, tohum, ac, ko, pus, karli) => { const sirt = x => { const u = x / (pd * olc); return tb + yk * (1 - Math.abs(gur(u + tohum, 3)) * 2) * (.55 + .9 * (gur(u * .37 + tohum, 8) + .5)) + kat(u * 3 + tohum, 5, 3) * yk * .24; }; const A = rgb(ac), B = rgb(ko), PU = rgb(pus), ad = 5 * K; g.fillStyle = css(kar(B, PU, .4)); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += ad) g.lineTo(x, yer(sirt(x))); g.lineTo(W, H); g.fill();
      const adet = 15000; for (let i = 0; i < adet; i++) { const x = rast(tohum + i) * W, e0 = sirt(x), q = Math.pow(rast(tohum + i + .37), .8), e = mix(e0 - .25, -4, q), y = yer(e), u = x / (pd * olc), dn = (e0 - e) / yk; const f = kat(u * 2.4 + dn * 1.1 + tohum, dn * 1.6 + u * .5, 3) * 1.25 + (sirt(x - 9 * K) - sirt(x + 9 * K)) * 1.1 * (1 - q); let k = kar(B, A, ss(-.14, .2, f + (rast(i + .8) - .5) * .16)); if (karli && dn < .3 + f * .28) k = f > -.02 ? [255, 250, 246] : [168, 188, 228]; k = kar(k, PU, ss(.1, 1, q) * .62); g.fillStyle = css(k); darbe(g, x, y, (6 + rast(i + .1) * 11) * K, .42, f > 0 ? .95 : 2.2, i); } };
    dag(6, 11, 17, 3.1, '#c3d0ec', '#93a8d6', '#d5dcee', true); dag(2.5, 8.5, 12, 9.4, '#a5cbc4', '#6d95b4', '#c4d7e4', false); dag(-1, 6.5, 8, 14.2, '#96c987', '#4f8b86', '#b5d6cf', false);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: { value: t }, uG: PALET.gok, uD: PALET.doy }, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;uniform vec3 uG;uniform float uD;varying vec3 v;void main(){vec3 d=normalize(v);float a=atan(d.x,-d.z)*57.29578,e=asin(d.y)*57.29578;gl_FragColor=vec4(texture2D(t,vec2(a/200.+.5,clamp((e+15.)/90.,.002,.998))).rgb,1.);float l=dot(gl_FragColor.rgb,vec3(.3,.6,.1));gl_FragColor.rgb=mix(vec3(l),gl_FragColor.rgb,uD)*uG;}' })); m.renderOrder = -10; m.frustumCulled = false; return m;
}

/* ---------- ortak malzeme ---------- */
export const zaman = { value: 0 }, kediP = { value: new THREE.Vector3() };
/* bölüm renkleri: değerler oyun içinde yumuşakça değişir */
const R3 = (...a) => ({ value: a.map(h => new THREE.Color(h)) });
export const PALET = { cim: R3('#4f9e4a', '#8ccb4d', '#cfe36a', '#3f8a55'), yap: R3('#5fae4e', '#7cc04a', '#4a9a58'), cam: R3('#3f8a5c', '#4f9a5a', '#367a5e'), cic: R3('#ffc4d4', '#ffd9de', '#f9a9c4'), uc: R3('#ffd3dc', '#e8f59a'), gok: { value: new THREE.Color('#ffffff') }, isik: { value: new THREE.Color('#ffffff') }, doy: { value: 1 } };
export const ORTAK = `uniform vec3 uC[4];
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 cimen(vec2 p){float a=vn(p*.05)+.35*vn(p*.17+7.)-.17,b=vn(p*.32+31.);vec3 c=mix(uC[0],uC[1],smoothstep(.25,.62,a));c=mix(c,uC[2],smoothstep(.62,.95,a+b*.25));return mix(c,uC[3],smoothstep(.62,.9,b)*.45);}
float bulutG(vec2 p,float t){return smoothstep(.2,.38,vn(p*.022+vec2(t*.03,t*.012))*.75+.25*vn(p*.07+t*.05));}`;
const RUZGAR = `vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
wp=modelMatrix*wp;float hh=max(0.,position.y);float es=sin(uT*1.7+wp.x*.28+wp.z*.2)*.5+sin(uT*.6+wp.x*.07)*.5;wp.x+=es*.22*hh+sin(uT*4.3+wp.z)*.03*hh;wp.z+=es*.08*hh;vec2 ay=wp.xz-uK.xz;float ez=(1.-smoothstep(.3,1.7,length(ay)))*(1.-smoothstep(1.,3.,abs(wp.y-uK.y)));wp.xz+=normalize(ay+.001)*ez*.75*hh;wp.y-=ez*.62*hh;
vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`;
const YAPRAK = `vec4 wp=vec4(transformed,1.);float olc=1.;
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;olc=length(instanceMatrix[0].xyz);
#endif
wp=modelMatrix*wp;wp.x+=sin(uT*1.3+wp.x*.3+wp.y*.5)*.09;wp.y+=sin(uT*1.9+wp.z)*.04;
vec4 mvPosition=viewMatrix*wp;mvPosition.xy+=kose*olc;gl_Position=projectionMatrix*mvPosition;`;
/* tip: '' | 'yer' | 'ot' | 'yaprak'.  parlak: 0..1 */
export function boyaM({ tip = '', parlak = 0, tuy = 0, kat = 0, palet = null, ...o } = {}) {
  const m = new THREE.MeshLambertMaterial(o);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: zaman, uK: kediP, uF: { value: fircaT }, uC: PALET.cim }); if (palet) s.uniforms.uP = palet;
    s.vertexShader = `uniform float uT;uniform vec3 uK;varying vec3 vW;varying float vH;${tip === 'yaprak' ? 'attribute vec2 kose;' : ''}\n` + s.vertexShader.replace('#include <project_vertex>', (tip === 'ot' ? RUZGAR : tip === 'yaprak' ? YAPRAK : '#include <project_vertex>') + `
vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vW=(modelMatrix*wq).xyz;vH=position.y;`);
    if (kat) s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', `vO=position;vec3 transformed=position+normal*${(kat * .085).toFixed(4)}+vec3(0.,-${(kat * kat * .035).toFixed(4)},0.);`);
    s.fragmentShader = `${kat ? 'varying vec3 vO;' : ''}${palet ? 'uniform vec3 uP[3];' : ''}uniform float uT;uniform vec3 uK;uniform sampler2D uF;varying vec3 vW;varying float vH;\n` + s.fragmentShader.replace('#include <common>', '#include <common>\n' + ORTAK)
      .replace('#include <color_fragment>', `#include <color_fragment>${kat ? `\n{vec3 q=vO*vec3(21.,17.,21.),c=floor(q),f=fract(q)-.5;float r=h21(c.xy+c.z*17.3);if(length(f)>.62*(1.-${kat.toFixed(3)}*(.55+.45*r)))discard;diffuseColor.rgb*=.86+.3*${kat.toFixed(3)}*r+.08*${kat.toFixed(3)};}` : ''}
float fr=texture2D(uF,vec2(vW.x+vW.z*.35,vW.z-vW.y*1.3+vW.x*.12)*.085).r,fr2=texture2D(uF,vec2(vW.x-vW.y*.4,vW.z+vW.y)*.31).r;
${tip === 'yer' ? `vec3 yol=mix(${GL('#d9b98a')},${GL('#f3dfb0')},smoothstep(.35,.65,fr));vec3 kaya=mix(${GL('#99979f')},${GL('#d8c9b4')},smoothstep(.2,.8,texture2D(uF,vec2(vW.x+vW.z,vW.y*1.7)*.022).r*.75+vn(vec2(vW.x-vW.z,vW.y*2.2)*.16)*.4-.08));vec3 cz=cimen(vW.xz+(fr-.5)*7.);cz*=.86+.28*fr2;float yk=smoothstep(.42,.6,vColor.r+(fr-.5)*.55);float ky=smoothstep(.4,.62,vColor.g+(fr2-.5)*.4);diffuseColor.rgb=mix(mix(cz,yol,yk),kaya,ky);` : tip === 'ot' ? `vec3 cz=cimen(vW.xz);diffuseColor.rgb=mix(cz*.72,cz*1.25+${GL('#2a2f08')},clamp(vH*1.15,0.,1.));` : tip === 'yaprak' ? 'diffuseColor.rgb=texture2D(map,vMapUv).rgb*(uP[0]*vColor.r+uP[1]*vColor.g+uP[2]*vColor.b);' : tip === 'duz' ? '' : 'diffuseColor.rgb*=.93+.14*fr2;'}`)
      .replace(/vec3 outgoingLight = [^;]+;/, `
float dl=max(.001,dot(diffuseColor.rgb,vec3(.3333))),isik=dot(reflectedLight.directDiffuse,vec3(.3333))/dl;
isik*=mix(.42,1.,bulutG(vW.xz,uT));float bt=smoothstep(.16,.42,isik+(fr-.5)*.32+(fr2-.5)*.14);
${tip === 'kedi' ? 'bt=smoothstep(.0,.8,isik);vec3 gk=diffuseColor.rgb*vec3(.98,.93,.98)+vec3(.03,.026,.034),ik=diffuseColor.rgb*vec3(1.42,1.36,1.27);' : 'vec3 gk=diffuseColor.rgb*vec3(.50,.60,.80)+vec3(.014,.022,.05),ik=diffuseColor.rgb*vec3(1.24,1.14,.93);'}
vec3 outgoingLight=mix(gk,ik,bt)+totalEmissiveRadiance;
vec3 Vv=normalize(vViewPosition);float kn=pow(1.-clamp(dot(normal,Vv),0.,1.),3.);
${tip === '' ? `outgoingLight+=kn*${GL('#a9c4ff')}*${(.16 + tuy * .3).toFixed(2)};` : ''}
${parlak ? `{vec3 Hv=normalize(Vv+directionalLights[0].direction);float sp=pow(max(0.,dot(normal,Hv)),46.);outgoingLight+=smoothstep(.25,.6,sp+(fr2-.5)*.3)*bt*${parlak.toFixed(2)}*vec3(1.,.97,.88);}` : ''}`)
      .replace('#include <fog_fragment>', `${tip === 'yaprak' || tip === 'agac' ? 'vec3 ka=uK+vec3(0.,1.6,0.)-cameraPosition;float kt=dot(vW-cameraPosition,ka)/dot(ka,ka);if(kt<.93){float kr=distance(vW,cameraPosition+ka*max(kt,0.));if(kr<mix(2.2,3.6,fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)))discard;}' : ''}float fz=1.-exp(-max(0.,vFogDepth-22.)*.0085);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(${GL('#a9c6ea')},${GL('#dfe6ee')},smoothstep(40.,210.,vFogDepth)),fz*.86);`);
  }; m.customProgramCacheKey = () => tip + parlak + '_' + tuy + '_' + kat + !!palet; return m;
}
export const yaprakGolge = t => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: .45 }); m.onBeforeCompile = s => { s.uniforms.uT = zaman; s.vertexShader = 'uniform float uT;attribute vec2 kose;\n' + s.vertexShader.replace('#include <project_vertex>', YAPRAK); }; return m; };

/* yaprak kümesi dokusu: pürüzlü kenarlı fırça lekesi */
export const yaprakT = (() => { const N = 256, c = tuval(N, N, g => { for (let i = 0; i < 230; i++) { const a = rast(i) * 6.283, q = Math.sqrt(rast(i + .4)), x = N / 2 + Math.cos(a) * q * 92, y = N / 2 + Math.sin(a) * q * 92, v = 205 + rast(i + .7) * 50 - (y / N) * 26 | 0; g.fillStyle = `rgb(${v},${v},${v})`; darbe(g, x, y, q > .8 ? 11 + rast(i) * 9 : 20, .58, a + .6, i); } const im = g.getImageData(0, 0, N, N), p = im.data; for (let i = 0; i < p.length; i += 4) if (p[i + 3] < 8) p[i] = p[i + 1] = p[i + 2] = 215; g.putImageData(im, 0, 0); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = false; return t; })();
/* topaklar: [x,y,z,r] listesi → kameraya bakan yaprak kartları, normaller taç küresinden */
export function tacYap(T, kart, orta, tohum = 1) { const P = [], N = [], K = [], U = [], C = [], I = [], n = new THREE.Vector3(); T.forEach(([x, y, z, r], k) => { for (let i = 0; i < kart; i++) { const t = tohum + k * 31 + i * 3.7, a = rast(t) * 6.283, u = rast(t + .3) * 2 - 1, q = Math.sqrt(1 - u * u), dx = Math.cos(a) * q, dz = Math.sin(a) * q, px = x + dx * r * .62, py = y + u * r * .5, pz = z + dz * r * .62; n.set(px - orta[0], (py - orta[1]) * 1.1, pz - orta[2]).normalize().multiplyScalar(.55).add(new THREE.Vector3(dx, u, dz).multiplyScalar(.75)).normalize(); const b = r * (.62 + rast(t + .8) * .25), d = rast(t + .5) * 6.283, cl = .86 + rast(t + .6) * .24 + u * .08, v0 = P.length / 3; for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(px, py, pz); N.push(n.x, n.y, n.z); K.push((cx * Math.cos(d) - cy * Math.sin(d)) * b, (cx * Math.sin(d) + cy * Math.cos(d)) * b); U.push(cx * .5 + .5, cy * .5 + .5); C.push(cl, cl, cl); } I.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3); } }); const g = new THREE.BufferGeometry(); for (const [ad, d, b] of [['position', P, 3], ['normal', N, 3], ['kose', K, 2], ['uv', U, 2], ['color', C, 3]]) g.setAttribute(ad, new THREE.Float32BufferAttribute(d, b)); g.setIndex(I); return g; }

/* ---------- aşağıdaki vadi ---------- */
export function vadiYap() {
  const g = new THREE.PlaneGeometry(1500, 1300, 150, 130).rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({ uniforms: { uC: PALET.cim, uT: zaman, uF: { value: fircaT }, uO: { value: new THREE.Vector2() }, uG: { value: new THREE.Vector3() } }, vertexShader: ORTAK + `uniform vec2 uO;varying vec3 vW;varying float vD;varying vec3 vN;float nehir(float z){return 170.+60.*sin(z*.008)+26.*sin(z*.021);}float yk(vec2 p){float n=abs(p.x-nehir(p.y));return (vn(p*.012)*34.+vn(p*.035)*11.)*smoothstep(8.,120.,n)+smoothstep(260.,620.,abs(p.x-nehir(p.y)))*70.;}
void main(){vec3 p=position;vec2 w=p.xz+uO;p.y+=yk(w);float e=3.;vN=normalize(vec3(yk(w-vec2(e,0.))-yk(w+vec2(e,0.)),2.*e,yk(w-vec2(0.,e))-yk(w+vec2(0.,e))));vW=vec3(w.x,p.y,w.y);vec4 mv=modelViewMatrix*vec4(p,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: ORTAK + `uniform sampler2D uF;uniform vec3 uG;uniform float uT;varying vec3 vW;varying float vD;varying vec3 vN;float nehir(float z){return 170.+60.*sin(z*.008)+26.*sin(z*.021);}
void main(){vec2 p=vW.xz;float fr=texture2D(uF,p*.012).r,f2=texture2D(uF,p*.045).r;vec3 c=cimen(p*.3+(fr-.5)*12.);float tar=vn(floor(p*.018+vec2(0.,vn(p*.004)*2.)));c=mix(c,${GL('#e6d87c')},step(.72,tar)*.55);float or=smoothstep(.5,.6,vn(p*.02+40.)+(f2-.5)*.55);float l=smoothstep(.45,.75,dot(normalize(vN),uG)+(fr-.5)*.4)*mix(.25,1.,bulutG(p*.6,uT));vec3 a=mix(uC[3]*vec3(.4,.5,.55),uC[1]*.7,smoothstep(.42,.6,f2));c=mix(c,a,or);c=mix(c*vec3(.42,.58,.82)+vec3(.01,.02,.05),c*vec3(1.14,1.06,.9),l);float n=abs(p.x-nehir(p.y))+(f2-.5)*7.;float su=1.-smoothstep(15.,17.,n);vec3 sr=mix(${GL('#4f93cf')},${GL('#bfe3f2')},smoothstep(.45,.62,texture2D(uF,p*vec2(.03,.008)+uT*.004).r));c=mix(c,${GL('#f2e6c4')},(1.-smoothstep(17.,22.,n))*.8);c=mix(c,sr,su);float s=1.-exp(-max(0.,vD-60.)*.0021);c=mix(c,mix(${GL('#8fbfd0')},${GL('#bcd9dc')},smoothstep(200.,800.,vD)),s*.88);gl_FragColor=vec4(c,1.);}` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

/* ---------- fırça süzgeci (Kuwahara) ve renk ---------- */
export function sonYap(renderer, telefon) {
  const h = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: telefon ? 2 : 4, depthTexture: new THREE.DepthTexture(4, 4) }), R = telefon ? 2 : 3;
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: h.texture }, z: { value: h.depthTexture }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, ad: { value: 1 }, uI: PALET.isik }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform vec3 uI;uniform sampler2D t,z;uniform vec2 px,nf;uniform float ad;varying vec2 v;
vec3 al(vec2 o){return sqrt(clamp(texture2D(t,v+o*px*ad).rgb,0.,4.));}
void main(){float d=texture2D(z,v).r,m=nf.x*nf.y/(nf.y-(nf.y-nf.x)*d),k=smoothstep(17.,42.,m);vec3 c=al(vec2(0.));
if(k>.01){vec3 en=c;float ev=1e9;for(int q=0;q<4;q++){vec2 y=vec2(q==0||q==2?-1.:1.,q<2?-1.:1.);vec3 s=vec3(0.),s2=vec3(0.);for(int i=0;i<=${R};i++)for(int j=0;j<=${R};j++){vec3 a=al(vec2(float(i),float(j))*y);s+=a;s2+=a*a;}s/=${((R + 1) ** 2).toFixed(1)};s2=abs(s2/${((R + 1) ** 2).toFixed(1)}-s*s);float g=s2.r+s2.g+s2.b;if(g<ev){ev=g;en=s;}}c=mix(c,en,k);}
c*=c;float l=dot(c,vec3(.25,.65,.1));c=mix(vec3(l),c,1.1);vec2 o=v-.5;c*=1.-dot(o,o)*.28;c*=uI;c+=vec3(.10,.075,.03)*uI*smoothstep(.9,.0,distance(v,vec2(.95,1.)))*.7;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
  const s = new THREE.Scene(), k = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); const b = new THREE.Vector2();
  return { boyut() { renderer.getDrawingBufferSize(b); h.setSize(b.x, b.y); m.uniforms.px.value.set(1 / b.x, 1 / b.y); m.uniforms.ad.value = Math.max(.8, b.y / 900); }, ciz(sahne, kamera) { m.uniforms.nf.value.set(kamera.near, kamera.far); renderer.setRenderTarget(h); renderer.render(sahne, kamera); const r = { ...renderer.info.render }; renderer.setRenderTarget(null); renderer.render(s, k); return r; } };
}
