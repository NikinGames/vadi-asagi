// Bunny hop fiziği: Source (CS) hareket hesabı. Birim = CS birimi (u), saniye.
export const F = { yurume: 280, yer: 10, surtunme: 4, durma: 100, havaTavan: 30, hava: 1000, yercekimi: 800, zipla: 301.99, azami: 3500, itis: 15, itisTavan: 450, donus: 2.8, goz: 64 };
export const yeni = () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yerde: true, seri: 0, yerSure: 0, indi: 0, zipladi: false });
export const hizi = p => Math.hypot(p.vx, p.vz);
const hizlan = (p, dx, dz, hedef, ivme, dt, tavan) => {
  const ek = Math.min(hedef, tavan) - (p.vx * dx + p.vz * dz); if (ek <= 0) return;
  const a = Math.min(ivme * hedef * dt, ek); p.vx += a * dx; p.vz += a * dz;
};
/* g: { f: ileri-geri, s: sağ-sol, z: zıpla, yaw } */
export function adim(p, g, dt) {
  p.indi = 0; p.zipladi = false;
  const sy = Math.sin(g.yaw), cy = Math.cos(g.yaw); let f = g.f, s = g.s;
  if (p.yerde && g.z) { /* sürtünmeden önce zıpla: hız yerde kaybolmaz */
    p.vy = F.zipla; p.yerde = false; p.zipladi = true; p.seri++; const v = hizi(p);
    if (f > 0 && v < F.itisTavan) { const k = Math.min(F.itis, F.itisTavan - v); p.vx -= sy * k; p.vz -= cy * k; }
  }
  if (p.yerde) {
    p.yerSure += dt; if (p.yerSure > .12) p.seri = 0;
    const v = hizi(p); if (v > 0) { const k = Math.max(0, v - Math.max(v, F.durma) * F.surtunme * dt) / v; p.vx *= k; p.vz *= k; }
  } else {
    p.yerSure = 0;
    if (s && f > 0 && hizi(p) > F.yurume - 5) f = 0; /* W basılı kalsa da strafe bozulmaz */
    const v = hizi(p);
    if (f > 0 && !s && v > 30) { /* yalnız W: hız kaybetmeden baktığın yöne kıvrıl */
      const yon = Math.atan2(-p.vx, -p.vz); let d = g.yaw - yon; d = Math.atan2(Math.sin(d), Math.cos(d));
      const y = yon + Math.max(-F.donus * dt, Math.min(F.donus * dt, d)); p.vx = -Math.sin(y) * v; p.vz = -Math.cos(y) * v;
    }
  }
  const v0 = hizi(p); let dx = -sy * f + cy * s, dz = -cy * f - sy * s; const l = Math.hypot(dx, dz);
  if (l > 0) { dx /= l; dz /= l; if (p.yerde) hizlan(p, dx, dz, F.yurume, F.yer, dt, 1e9); else if (v0 < F.yurume && f > 0) hizlan(p, dx, dz, F.yurume, 4, dt, 1e9); /* yavaşken havada da toparlan: durduğun yerden zıplayınca takılmasın */ else hizlan(p, dx, dz, F.yurume, F.hava, dt, F.havaTavan); }
  const v = hizi(p); if (v > F.azami) { p.vx *= F.azami / v; p.vz *= F.azami / v; }
  p.x += p.vx * dt; p.z += p.vz * dt;
  if (!p.yerde) { p.y += p.vy * dt - F.yercekimi * dt * dt / 2; p.vy -= F.yercekimi * dt; if (p.y <= 0 && p.vy < 0) { p.indi = -p.vy; p.y = 0; p.vy = 0; p.yerde = true; } }
}
