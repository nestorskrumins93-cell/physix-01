// Zemeslode: pagriežas tā, lai izvēlētā vieta nonāk centrā (tur CSS zīmē punktu)
import { getPalette } from '../core/store';
import type { CleanupFn } from '../types';
import { mazKustibas } from './spele';

// 6000 vienmērīgi izkaisīti punkti (Fibonači sfēra), bits 1 = sauszeme; dati: Natural Earth 110m (publiskais domēns)
const MASKA = atob('AACAhJAAEJJCAkLAABgYIAdi7MjMPIl5efntr/2dr7/29v7/ztp9eyt/f++t/L2Vsfs3Ut7OysqZOSkzZ+Tk3JyQn3Nzem7OyO25OT0/p+b23Jyem3Nzcm5Oz8m5OT0np+bk3Jyak1MzOm5OzcmZOTUnJ2ZknIyc01Mzak5GzKk5OTknJ+ZUjJiYURNiIk5OyKkZOTEjJ+TkjJiaURMiekZOyegJMTWjJ2TUjJiSURNyak5NyakJMSWnpuTUlJiSU1BiSkpJySkpNSWnpERUlJKSU1BqCk5JwSkoJQWlpGSUlJICU1JqSkpJgSkpJQWkplCQlJICU1IqCEhNhSEhJRWkpFIQkJoCQlIqCEhJYSEgNQSEopAQkJoCQlAKCAhFISEgBQSEopAQEAICQkAKKAhBISEgJRSEgpJQEBIKQkFLKAgBZaEgJRWEgJJQEAIKQkBJKAoABaGgABUEgIJUVAAKAkABKggABaGoABQEoAJQVAAKAlEBKigABaCoABUUogJQUAQKAFERKioCRaSgCBUQggJQVAQKCEEBKCgGBaSgABUQgwJSUIQKCEEBKCAEBaSgABQQggJQUAAKCEEBKCgERaCgABQQgiJQUACKQEEBKCIERaGgCBQRggJQVASKQkEBKCIARaCICBSVgCJQRASKQgERKCIARaCICBSFoCJQRASKQBERKApCRaAICBSBIiJQBISKQBEQKAJCRKAICBWBIiJQBISKQBEQKAJGRKAICBSBIiBQBISIQBEQKAJEQKAACBGBIiBAAIiAAAEQAAAEQoAAGAAAAiBAAAgAAAEAAAAEAgAAEAAAAgAAAAgEAAAgAAAEAAAAEAgAAAAAAAgAAAAgEAAAAAAAEAAAAEAAAAAAAAAgAAAAAAAAAAAAAEAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAhAAAgpASElpOSUlN7S01p6T8/r+T0/7/f9/Pzf39//');
const N = 6000;
const rad = Math.PI / 180;
const ZEME: [number, number][] = [];
for (let i = 0; i < N; i++)
  if ((MASKA.charCodeAt(i >> 3) >> (i & 7)) & 1) ZEME.push([Math.asin(1 - (2 * i + 1) / N), i * Math.PI * (3 - Math.sqrt(5))]);

/** Ortogrāfiskā projekcija: [x pa labi, y uz augšu, z pret skatītāju] lodei, kuras centrā redzams (p0, g0). */
const proj = (p: number, g: number, p0: number, g0: number): [number, number, number] => {
  const c = Math.cos(p) * Math.cos(g - g0);
  return [Math.cos(p) * Math.sin(g - g0), Math.cos(p0) * Math.sin(p) - Math.sin(p0) * c, Math.sin(p0) * Math.sin(p) + Math.cos(p0) * c];
};
/** Īsākais pagrieziens starp diviem garumiem. */
const isakais = (d: number) => Math.atan2(Math.sin(d), Math.cos(d));
console.assert(proj(1, 0.4, 1, 0.4)[2] > 0.999 && proj(0, 0.1, 0, 0)[0] > 0 && proj(0.1, 0, 0, 0)[1] > 0);
console.assert(Math.abs(isakais(350 * rad) + 10 * rad) < 1e-9);

export function globuss(kaste: HTMLElement): { uz: (platums: number, garums: number) => void; beigt: CleanupFn } {
  const cv = kaste.querySelector('canvas')!;
  const ctx = cv.getContext('2d')!;
  const R = 230;
  cv.width = cv.height = 480;
  ctx.translate(240, 240);
  let p0 = 30 * rad,
    g0 = 20 * rad,
    raf = 0,
    pirms = 0,
    cels: { p: number; g: number; dp: number; dg: number; k: number } | null = null;

  const zimet = () => {
    const c = getPalette();
    ctx.clearRect(-240, -240, 480, 480);
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, 7);
    ctx.fillStyle = c.accent;
    ctx.globalAlpha = 0.12;
    ctx.fill();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.6;
    ctx.stroke();
    for (const [p, g] of ZEME) {
      const [x, y, z] = proj(p, g, p0, g0);
      if (z <= 0) continue;
      ctx.globalAlpha = 0.25 + 0.75 * z;
      const d = 3 + 4 * z;
      ctx.fillRect(x * R - d / 2, -y * R - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
  };
  const kadrs = (t: number) => {
    const dt = Math.min(50, t - (pirms || t));
    pirms = t;
    raf = 0;
    if (cels) {
      cels.k = mazKustibas() ? 1 : Math.min(1, cels.k + dt / 900);
      const e = cels.k * cels.k * (3 - 2 * cels.k);
      p0 = cels.p + cels.dp * e;
      g0 = cels.g + cels.dg * e;
      kaste.classList.toggle('klat', cels.k === 1);
    } else if (!mazKustibas()) g0 -= dt * 0.0002;
    zimet();
    if (cels ? cels.k < 1 : !mazKustibas()) raf = requestAnimationFrame(kadrs);
  };
  const sakt = () => {
    pirms = 0;
    raf ||= requestAnimationFrame(kadrs);
  };
  addEventListener('fz:theme', zimet);
  sakt();
  return {
    uz(platums, garums) {
      cels = { p: p0, g: g0, dp: platums * rad - p0, dg: isakais(garums * rad - g0), k: 0 };
      sakt();
    },
    beigt() {
      cancelAnimationFrame(raf);
      removeEventListener('fz:theme', zimet);
    },
  };
}
