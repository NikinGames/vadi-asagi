// Kedi bunny hop: dümdüz kare malzemeler, kedinin gözünden. Fizik bfizik.js, zemin karo.js.
import * as THREE from 'three';
import { F, yeni, hizi, adim } from './bfizik.js?v=12291703';
import { T, OLAY, AD, PARCA, dokular, gokYap, zeminYap, malzeme } from './karo.js?v=12291703';

const $ = s => document.querySelector(s), telefon = matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches; document.body.classList.toggle('tel', telefon);
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), yum = (dt, k) => 1 - Math.exp(-dt * k);
const oku = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, yazd = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* gizli pencere */ } };
const ayar = { has: 2, fov: 100, ses: true, ...oku('bhopAyar', {}) }; let rekor = oku('bhopRekor', { hiz: 0, seri: 0 });

/* ---------- ses: gerçek kayıtlar + rüzgâr. müzik yok ---------- */
const SES = { pop: 8, in: 2, kup: 2, catir: 4, tus: 10, ez: 4, bal: 2 }, tampon = {}, sonSes = {}; let ac, ana, ruz, ruzS, saat = -1;
function sesKur() {
  ac = new (window.AudioContext || window.webkitAudioContext)(); ana = ac.createGain(); ana.gain.value = ayar.ses ? 3 : 0;
  const sk = ac.createDynamicsCompressor(), lp = ac.createBiquadFilter(); sk.threshold.value = -10; sk.ratio.value = 7; sk.attack.value = .002; lp.type = 'lowpass'; lp.frequency.value = 7500; ana.connect(lp).connect(sk).connect(ac.destination);
  const n = ac.sampleRate * 3 | 0, b = ac.createBuffer(1, n, ac.sampleRate), q = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l += .12 * (Math.random() * 2 - 1 - l); q[i] = l * 2; } for (let i = 0; i < 4000; i++) { const k = i / 4000; q[n - 4000 + i] = q[n - 4000 + i] * (1 - k) + q[i] * k; }
  const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 4000 / ac.sampleRate; ruzS = ac.createBiquadFilter(); ruzS.type = 'bandpass'; ruzS.Q.value = .5; ruzS.frequency.value = 300; ruz = ac.createGain(); ruz.gain.value = 0; s.connect(ruzS).connect(ruz).connect(ana); s.start();
}
function sesAc() { if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; } try { sesKur(); } catch { return; } for (const k in SES) for (let i = 1; i <= SES[k]; i++) { const ad = `${k}${i}`; fetch(`ses/${ad}.wav`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => tampon[ad] = b).catch(() => console.warn('ses yok', ad)); } }
setInterval(() => { if (!ac || document.hidden || ac.state !== 'running') { saat = -1; return; } if (ac.currentTime === saat) { const e = ac; sesKur(); e.close().catch(() => {}); saat = -1; } else saat = ac.currentTime; }, 2000); /* ses aygıtı koparsa yeniden kur */
const calinan = [];
function cal(ad, g = 1, h = 1, gec = 0) { calinan.push(ad); if (calinan.length > 400) calinan.splice(0, 200); let no = 1 + Math.random() * SES[ad] | 0; if (no === sonSes[ad]) no = no % SES[ad] + 1; sonSes[ad] = no; const b = tampon[ad + no]; if (!ac || !b) return; const s = ac.createBufferSource(), k = ac.createGain(); s.buffer = b; s.playbackRate.value = h * (.93 + .15 * Math.random()); k.gain.value = g; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.random() * .5 - .25; s.connect(k).connect(p).connect(ana); } else s.connect(k).connect(ana); s.start(ac.currentTime + gec); }
function citir(kac, sure, g, h) { for (let i = 0; i < kac; i++) { const t = sure * ((i + Math.random()) / kac) ** 1.5; cal('catir', g * (.35 + .65 * Math.random()) * (1 - .7 * t / sure), h * (.8 + .5 * Math.random()), .02 + t); } }
function tok(g, f) { if (!ac || ac.state !== 'running') return; const o = ac.createOscillator(), k = ac.createGain(), t = ac.currentTime; o.frequency.setValueAtTime(f * 2.1, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); k.gain.setValueAtTime(.0001, t); k.gain.exponentialRampToValueAtTime(.26 * g, t + .006); k.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(k).connect(ana); o.start(t); o.stop(t + .18); }
const INIS = [
  () => { cal('ez', 1.15, .85); tok(1, 62); }, () => { cal('bal', .7, .9); citir(4, .2, .3, .8); tok(.7, 70); }, () => { cal('ez', .5, .72); tok(1, 66); }, () => { cal('catir', .7, .85); citir(9, .34, .5, 1.05); tok(.7, 80); },
  () => { cal('catir', .95, .75); citir(9, .36, .5, .85); tok(.9, 72); }, () => { cal('ez', .35, 1.25); tok(.9, 74); }, () => { cal('ez', .7, .7); cal('bal', .4, .8, .05); tok(.8, 60); }, () => { cal('catir', .85, .9); citir(6, .3, .45, .95); tok(.8, 76); },
  () => { cal('catir', .8, 1.05); citir(8, .32, .5, 1.1); cal('ez', .35, 1.1, .05); }, () => { cal('catir', .75, 1.1); citir(8, .32, .5, 1.15); cal('ez', .45, 1.15, .04); }, () => { cal('catir', .75, 1); citir(8, .32, .5, 1.1); cal('ez', .5, 1.25, .04); }, () => { cal('ez', .9, 1.05); cal('bal', .3, 1.1, .04); tok(.6, 64); },
  () => { for (let i = 0; i < 3; i++) cal('pop', .8 - i * .15, .8 + i * .07, i * .045); tok(.5, 78); }, () => { for (let i = 0; i < 6; i++) cal('pop', .75 * (1 - i * .1), 1.05 + Math.random() * .3, i * .03 + Math.random() * .02); }, () => { for (let i = 0; i < 3; i++) cal('tus', 1 - i * .2, .92, i * .035); tok(.5, 82); }, () => { cal('catir', .9, .7); citir(7, .34, .45, .8); tok(.9, 70); }
];

/* ---------- görüntü ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); document.body.prepend(renderer.domElement); const tuv = renderer.domElement;
const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(74, 1, 1.5, 9000), gun = new THREE.Vector3(-.5, .62, -.6).normalize(), gokT = gokYap(renderer, gun); kamera.rotation.order = 'YXZ'; sahne.add(kamera);
{ const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { g: { value: gokT } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}', fragmentShader: 'varying vec3 d;uniform sampler2D g;void main(){vec3 n=normalize(d);gl_FragColor=vec4(textureLod(g,vec2(atan(n.z,n.x)*.1591549+.5,asin(n.y)*.3183099+.5),0.).rgb,1.);\n#include <colorspace_fragment>\n}' }), o = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), m); o.frustumCulled = false; o.renderOrder = 5; sahne.add(o); }
sahne.add(new THREE.HemisphereLight('#dcebff', '#c8a088', 1.9)); const gi = new THREE.DirectionalLight('#fff0d4', 2.2); gi.position.copy(gun); sahne.add(gi);
let pr = Math.min(devicePixelRatio || 1, telefon ? 1.25 : 1.5); const boyut = () => { renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight); kamera.aspect = innerWidth / innerHeight; }; addEventListener('resize', boyut); boyut();

/* kırıntılar: iniş yönünde öne saçılır, koşarken önünde görürsün */
const PN = telefon ? 60 : 150, pM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial(), PN), pL = Array.from({ length: PN }, () => ({ t: 9 })), rk = new THREE.Color(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(); let pS = 0; pM.frustumCulled = false; for (let i = 0; i < PN; i++) pM.setColorAt(i, rk.set('#fff')); sahne.add(pM);
function sac(m, guc) { const R = PARCA[m]; if (!R) return; const yumusak = m === 0 || m === 1 || m === 5 || m === 6 || m === 11, n = (yumusak ? 9 : 20) * (telefon ? .5 : 1) | 0; for (let i = 0; i < n; i++) { const no = pS++ % PN, s = pL[no], a = Math.random() * 6.283, h = 40 + Math.random() * 130; s.t = 0; s.x = p.x + Math.cos(a) * 14; s.y = 2; s.z = p.z + Math.sin(a) * 14; s.vx = p.vx * (.75 + .45 * Math.random()) + Math.cos(a) * h; s.vz = p.vz * (.75 + .45 * Math.random()) + Math.sin(a) * h; s.vy = (120 + Math.random() * 150) * guc; s.b = (yumusak ? 1.5 : 1) * (.7 + 1.7 * Math.random() ** 2); s.yas = yumusak ? 1 : .35 + .4 * Math.random(); s.a = a; s.w = 4 + Math.random() * 12; pM.setColorAt(no, rk.set(R[i % R.length])); } pM.instanceColor.needsUpdate = true; }
function parcaAdim(dt) { for (let i = 0; i < PN; i++) { const s = pL[i]; if (s.t > 1.1) { if (s.t !== 9) { s.t = 9; M4.makeScale(0, 0, 0); pM.setMatrixAt(i, M4); } continue; } s.t += dt; s.vy -= 620 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.y < s.b && s.vy < 0) { s.y = s.b; s.vy *= -.35; s.vx *= .6; s.vz *= .6; } const k = s.b * (1 - cl((s.t - .8) / .3, 0, 1)) + 1e-4; M4.compose(V1.set(s.x - oi * T, s.y, s.z - oj * T), Q.setFromEuler(EU.set(s.a + s.t * s.w, s.a * 2, s.t * s.w * .7)), V2.set(k, k * s.yas, k)); pM.setMatrixAt(i, M4); } pM.instanceMatrix.needsUpdate = true; }

/* patiler: gri kedi, beyaz çorap, pembe tırnak ucu yok */
const pati = [-1, 1].map(yn => { const g = new THREE.Group(), gri = new THREE.MeshLambertMaterial({ color: '#8f8787' }), koyu = new THREE.MeshLambertMaterial({ color: '#7b7374' }), bey = new THREE.MeshLambertMaterial({ color: '#f7f1ec' }), cizgi = new THREE.MeshLambertMaterial({ color: '#c9b9b4' }), kure = new THREE.SphereGeometry(1, 20, 14); const ek = (m, x, y, z, a, b, c) => { const o = new THREE.Mesh(kure, m); o.position.set(x, y, z); o.scale.set(a, b, c); g.add(o); return o; };
  ek(gri, 0, -1.5, 11, 3.7, 3.5, 15); for (let i = 0; i < 3; i++) ek(koyu, 0, -1.42, 3.5 + i * 3.4, 3.72, 3.52, .7); ek(bey, 0, -.5, -4.6, 5.3, 3.7, 5); for (let i = 0; i < 4; i++) { const u = i - 1.5; ek(bey, u * 2.7, -.75 - Math.abs(u) * .4, -9 + Math.abs(u) * 1.1, 1.62, 2.3, 3); if (i < 3) ek(cizgi, (i - 1) * 2.7, .55 - Math.abs(i - 1) * .5, -9.1 + Math.abs(i - 1) * .7, .26, .8, 1.9); } g.userData.yn = yn; kamera.add(g); return g; });

/* ---------- oyun ---------- */
const p = yeni(), once = { x: 0, y: 0, z: 0 }; let yaw = 0, pitch = -.2, yawOnce = 0, oyunda = false, hazir = false, zemin = null, oi = 0, oj = 0, birik = 0, sonT = 0, zmn = 0, enHiz = 0, inisYay = 0, inisV = 0, hopSure = 9, oncekiHopHiz = 0, kazanc = 0, sonIz = 0, fovS = 0, karE = 16, karN = 0, yavas = 0, hopSay = 0; const olaylar = [], tus = new Set(), dok = { id: null, x: 0, y: 0, yon: 0, hiz: 0 };
p.x = T / 2; p.z = T / 2;
function olay(guc, dalga, geri = 1, x = p.x, z = p.z) { olaylar.push({ x, z, t: zmn, g: guc, d: dalga, k: geri }); if (olaylar.length > OLAY) olaylar.shift(); }
function indi(v) { /* ön patiler gözün önüne basar: ezilmeyi zıplarken görürsün */ const h = hizi(p), on = h > 30 ? Math.min(190, 36 + h * .12) / h : 0, x = p.x + p.vx * on, z = p.z + p.vz * on, m = malzeme(Math.floor(x / T), Math.floor(z / T)); olay(1, 520 + h * 1.05, 1, x, z); INIS[m](); sac(m, 1); inisV -= 62; hopSure = 0; return m; }
const girdi = { f: 0, s: 0, z: 0, yaw: 0 };
function gir() { girdi.f = (tus.has('KeyW') || tus.has('ArrowUp') ? 1 : 0) - (tus.has('KeyS') || tus.has('ArrowDown') ? 1 : 0); girdi.s = (tus.has('KeyD') || tus.has('ArrowRight') ? 1 : 0) - (tus.has('KeyA') || tus.has('ArrowLeft') ? 1 : 0); girdi.z = tus.has('Space') || teker > 0 ? 1 : 0; if (telefon) { girdi.f = 1; girdi.z = 1; girdi.s = Math.abs(dok.hiz) > .35 ? -Math.sign(dok.hiz) : 0; } }
let teker = 0; const DT = 1 / 128;
function fizik(dt) {
  birik = Math.min(birik + dt, .1); const n = Math.floor(birik / DT), y0 = yawOnce; if (!n) return;
  for (let i = 1; i <= n; i++) { birik -= DT; zmn += DT; teker -= DT; once.x = p.x; once.y = p.y; once.z = p.z; girdi.yaw = y0 + (yaw - y0) * i / n; /* fare dönüşü adımlara yayılır: kare hızından bağımsız */ gir(); adim(p, girdi, DT);
    if (p.zipladi) { teker = 0; const v = hizi(p); kazanc = v - oncekiHopHiz; oncekiHopHiz = v; hopSay++; } if (p.indi) indi(p.indi);
    const v = hizi(p); if (p.yerde && !girdi.z && v > 40 && Math.hypot(p.x - sonIz.x || 1e3, p.z - sonIz.z || 0) > 46) { sonIz = { x: p.x, z: p.z }; olay(.5, 300, .55); const m = malzeme(Math.floor(p.x / T), Math.floor(p.z / T)); m === 12 || m === 13 ? cal('pop', .4, 1) : m === 14 ? cal('tus', .5, 1) : [3, 4, 7, 8, 9, 10, 15].includes(m) ? cal('catir', .3, 1.1) : cal('ez', .3, 1.2); }
    inisV += (-inisYay * 260 - inisV * 21) * DT; inisYay += inisV * DT; hopSure += DT; }
  yawOnce = yaw; const v = hizi(p); if (v > enHiz) enHiz = v;
}
const gN = $('#hiz b'), gB = $('#bar i'), gS = $('#hiz span'), gU = $('#ust'); let yazT = 0, hizG = 0;
function yazi(dt) { const v = hizi(p); hizG += (v - hizG) * yum(dt, 18); if ((yazT += dt) < .05) return; yazT = 0; gN.textContent = Math.round(hizG); gN.style.color = v < 300 ? '#fff' : kazanc > 4 ? '#b8f59a' : kazanc < -8 ? '#ffb09c' : '#fff'; gB.style.width = Math.min(100, v / 20) + '%'; gS.textContent = p.seri > 1 ? `${p.seri} zıplayış` : ''; if (enHiz > rekor.hiz + 1 && v > 300 || p.seri > rekor.seri) { rekor = { hiz: Math.max(rekor.hiz, Math.round(enHiz)), seri: Math.max(rekor.seri, p.seri) }; kirli = true; } gU.innerHTML = `En hızlı ${Math.round(rekor.hiz)}<br>En uzun seri ${rekor.seri}`; }
let kirli = false; setInterval(() => { if (kirli) { kirli = false; yazd('bhopRekor', rekor); } }, 1500);
/* ipucu: yalnız gerektiğinde, öğrenince susar */
const ipE = $('#ipucu'); let ipT = 0, ogrendi = oku('bhopOgrendi', false); function ipucu(dt) { ipT += dt; let y = ''; if (!ogrendi && !telefon) { if (hopSay < 3) y = 'W ve Boşluk basılı tut'; else if (hizi(p) < 620) y = Math.floor(ipT / 4) % 2 ? 'Havadayken D basılı, fareyi sağa çevir' : 'Havadayken A basılı, fareyi sola çevir'; else { ogrendi = true; yazd('bhopOgrendi', true); } } if (y && ipE.textContent !== y) ipE.textContent = y; ipE.style.opacity = y ? 1 : 0; }
function ciz(dt) {
  const a = oyunda ? birik / DT : 1, x = once.x + (p.x - once.x) * a, y = once.y + (p.y - once.y) * a, z = once.z + (p.z - once.z) * a, v = hizi(p), ni = Math.floor(x / T), nj = Math.floor(z / T);
  if (ni !== oi || nj !== oj || !ciz.bir) { ciz.bir = 1; oi = ni; oj = nj; zemin.yaz(oi, oj); }
  const rx = x - oi * T, rz = z - oj * T, U = zemin.U; kamera.position.set(rx, F.goz + y + inisYay, rz); kamera.rotation.set(pitch, yaw, 0);
  fovS += (cl((v - 280) / 1300, 0, 1) - fovS) * yum(dt, 5); const yat = (ayar.fov + 14 * fovS) * Math.PI / 180; kamera.fov = cl(2 * Math.atan(Math.tan(yat / 2) / Math.max(kamera.aspect, 1.1)) * 57.29578, 40, 100); kamera.updateProjectionMatrix();
  U.uKedi.value.set(rx, rz, y, 0); U.uYon.value.set(-Math.sin(yaw), -Math.cos(yaw)); for (let i = 0; i < OLAY; i++) { const e = olaylar[i], q = U.uOl.value[i], r = U.uOlY.value[i]; if (!e) { q.w = 0; continue; } q.set(e.x - oi * T, e.z - oj * T, zmn - e.t, e.g); r.set(e.d, e.k * (olaylar.length === OLAY ? cl((i + .5) / 2, 0, 1) : 1)); }
  parcaAdim(oyunda ? dt : 0);
  for (const g of pati) { const yn = g.userData.yn, hava = p.yerde ? 0 : 1, vur = Math.exp(-hopSure * 9) * (hopSure < 5 ? 1 : 0), kos = p.yerde ? Math.sin(zmn * v * .055 + (yn > 0 ? 0 : 3.14)) * cl(v / 280, 0, 1) : 0, uz = hava * cl(-p.vy / 300, -.6, 1), k = yum(dt, 16), hx = yn * (13.5 + 1.5 * uz), hy = -20.5 + 2.4 * uz - 4.5 * vur + kos * 1.4 + inisYay * .12, hz = -31 - 4 * uz - 3 * vur + kos * 3.5; g.position.x += (hx - g.position.x) * k; g.position.y += (hy - g.position.y) * k; g.position.z += (hz - g.position.z) * k; g.rotation.set(.3 + .2 * uz - .22 * vur, -yn * .13, 0); g.scale.set(1 + .14 * vur, 1 - .2 * vur, 1); }
  if (ruz) { const k = cl((v - 260) / 1500, 0, 1), t = ac.currentTime; ruz.gain.setTargetAtTime(oyunda ? .5 * k ** 1.2 : 0, t, .12); ruzS.frequency.setTargetAtTime(260 + 900 * k, t, .15); }
  renderer.render(sahne, kamera);
}
/* yavaşlarsa çözünürlüğü düşürür, kareyi değil */
function uyar(ms) { if (ms > 120) return; karE += (ms - karE) * .05; if (++karN < 90) return; if (karE > 20.5 && pr > .7) { pr = Math.max(.7, pr * .86); boyut(); karN = 0; } }
function dongu(t) { requestAnimationFrame(dongu); const ms = t - sonT; sonT = t; if (!zemin) return; const dt = Math.min(ms / 1000, .1); if (telefon) dok.hiz *= Math.exp(-dt * 7); if (oyunda) { fizik(dt); yazi(dt); ipucu(dt); uyar(ms); } ciz(dt); }

/* ---------- kumanda ---------- */
const menu = $('#menu'), oyna = $('#oyna'), kilit = () => document.pointerLockElement === tuv;
function basla() { if (!hazir) return; sesAc(); if (telefon) { ac_(); return; } let s; try { s = tuv.requestPointerLock({ unadjustedMovement: true }); } catch { s = null; } s?.catch?.(e => { if (e.name === 'NotSupportedError') tuv.requestPointerLock(); else bekle(); }); }
/* kilit reddi: ilkinde tekrar dene (Esc'ten hemen sonra tarayıcı izin vermez), ikincide kilitsiz başla */ let kilitsiz = false, red = 0, redT = -1e9; function bekle() { if (oyunda || performance.now() - redT < 300) return; redT = performance.now(); if (++red > 1) { kilitsiz = true; ac_(); return; } oyna.textContent = 'Bir saniye sonra tekrar tıkla'; setTimeout(() => oyna.textContent = 'Devam et', 1300); }
function ac_() { oyunda = true; menu.style.display = 'none'; yawOnce = yaw; birik = 0; oyna.textContent = 'Devam et'; oyna.blur(); }
function dur() { if (!oyunda) return; oyunda = false; tus.clear(); teker = 0; menu.style.display = 'flex'; }
document.addEventListener('pointerlockchange', () => { if (kilit()) { kilitsiz = false; red = 0; if (!oyunda) ac_(); } else dur(); }); tuv.addEventListener('click', () => { if (oyunda && kilitsiz) basla(); }); document.addEventListener('pointerlockerror', bekle);
menu.addEventListener('click', e => { if (e.target === menu || e.target === oyna) basla(); });
document.addEventListener('mousemove', e => { if (!oyunda || !(kilit() || kilitsiz)) return; const x = e.movementX, y = e.movementY; if (Math.abs(x) > 900 || Math.abs(y) > 900) return; /* tarayıcının ara sıra yolladığı sahte sıçrama */ bak(x, y, ayar.has * .022 * Math.PI / 180); });
const bak = (x, y, k) => { yaw -= x * k; pitch = cl(pitch - y * k, -1.54, 1.54); };
addEventListener('keydown', e => { if (!oyunda) return; if (e.code === 'Escape') { dur(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; if (!e.repeat) { tus.add(e.code); if (e.code === 'KeyR') { p.vx = p.vz = 0; p.seri = 0; enHiz = 0; } } e.preventDefault(); });
addEventListener('keyup', e => tus.delete(e.code)); addEventListener('blur', () => { tus.clear(); if (telefon) dur(); }); addEventListener('wheel', e => { if (!oyunda) return; e.preventDefault(); teker = .09; }, { passive: false }); addEventListener('contextmenu', e => e.preventDefault());
tuv.addEventListener('pointerdown', e => { if (!telefon || dok.id !== null) return; dok.id = e.pointerId; dok.x = e.clientX; dok.y = e.clientY; }); addEventListener('pointermove', e => { if (e.pointerId !== dok.id || !oyunda) return; const x = e.clientX - dok.x, y = e.clientY - dok.y; dok.x = e.clientX; dok.y = e.clientY; const k = ayar.has * .0026; bak(x, y * .6, k); dok.hiz = cl(dok.hiz + -x * k * 9, -3, 3); }); for (const o of ['pointerup', 'pointercancel']) addEventListener(o, e => { if (e.pointerId === dok.id) dok.id = null; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { dur(); ac?.suspend?.(); } else ac?.resume?.(); });
for (const k of ['has', 'fov']) { const e = $('#' + k), o = e.nextElementSibling, y = () => { ayar[k] = +e.value; o.textContent = k === 'has' ? ayar.has.toFixed(1) : ayar.fov; yazd('bhopAyar', ayar); }; e.value = ayar[k]; y(); e.addEventListener('input', y); }
const sesB = $('#ses'), sesY = () => sesB.textContent = ayar.ses ? 'Sesi kapat' : 'Sesi aç'; sesY(); sesB.addEventListener('click', () => { ayar.ses = !ayar.ses; yazd('bhopAyar', ayar); if (ana) ana.gain.value = ayar.ses ? 3 : 0; sesY(); });

dokular(telefon ? 256 : 512, k => oyna.textContent = `Hazırlanıyor ${Math.round(k * 100)}%`).then(d => { zemin = zeminYap(d, gokT, gun, telefon); sahne.add(zemin.g); hazir = true; oyna.disabled = false; oyna.textContent = 'Oyna'; });
requestAnimationFrame(dongu);
window.__b = { p, tus, ayar, F, olaylar, calinan, renderer, zmn: () => zmn, basla: ac_, dur, bak: (y, q) => { yaw = y; if (q !== undefined) pitch = q; }, yaw: () => yaw, kon: (x, z) => { p.x = once.x = x; p.z = once.z = z; }, vur: () => indi(300), malzeme, T, AD, durum: () => ({ hiz: Math.round(hizi(p)), seri: p.seri, kare: +karE.toFixed(1), pr: +pr.toFixed(2), hazir, oyunda, cagri: renderer.info.render.calls, ucgen: renderer.info.render.triangles }) };
