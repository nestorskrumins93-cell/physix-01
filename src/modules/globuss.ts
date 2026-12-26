// Zemeslode: pagriežas tā, lai izvēlētā vieta nonāk centrā (tur CSS zīmē punktu)
import { getPalette } from '../core/store';
import { arrow } from '../simulacijas/zimet';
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

/** Fonā lēni griežas; uz() atskaņo pagriezienu līdz vietai, ar menes – pēc tam tālina līdz Mēnesim un atpakaļ. */
export function globuss(kaste: HTMLElement): { uz: (platums: number, garums: number, menes?: boolean) => void; fona: () => void; beigt: CleanupFn } {
  const ctx = kaste.querySelector('canvas')!.getContext('2d')!;
  const R = 384;
  ctx.canvas.width = ctx.canvas.height = 800;
  ctx.translate(400, 400);
  let p0 = 30 * rad,
    g0 = 20 * rad,
    raf = 0,
    pirms = 0,
    cels: { p: number; g: number; dp: number; dg: number; ms: number; menes: boolean } | null = null;

  /** tuv – tuvinājums: 1 = Zeme aizpilda attēlu, 0,4 = redzams arī Mēness */
  const zimet = (tuv = 1, lenkis = 0) => {
    const c = getPalette();
    const r = R * tuv;
    ctx.clearRect(-400, -400, 800, 800);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.fillStyle = ctx.strokeStyle = c.accent;
    ctx.globalAlpha = 0.12;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.6;
    ctx.stroke();
    for (const [p, g] of ZEME) {
      const [x, y, z] = proj(p, g, p0, g0);
      if (z <= 0) continue;
      ctx.globalAlpha = 0.25 + 0.75 * z;
      const d = (5 + 7 * z) * tuv;
      ctx.fillRect(x * r - d / 2, -y * r - d / 2, d, d);
    }
    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0, (0.65 - tuv) * 6)); // Mēness parādās, kad tam attēlā ir vieta
    ctx.rotate(lenkis);
    ctx.beginPath();
    ctx.arc(2.2 * r, 0, 0.27 * r, 0, 7);
    ctx.fillStyle = c.muted;
    ctx.fill();
    ctx.scale(2.5, 2.5); // bultas ir veidotas mazākam audeklam
    const q = r / 2.5;
    arrow(ctx, 1.05 * q, 0, 1.43 * q, 0, c.warn, 4);
    arrow(ctx, 1.88 * q, 0, 1.5 * q, 0, c.warn, 4);
    ctx.restore();
  };
  const kadrs = (t: number) => {
    if (!cels && t - pirms < 30) return (raf = requestAnimationFrame(kadrs)); // fonā pietiek ar 30 kadriem sekundē
    const dt = Math.min(50, t - (pirms || t));
    pirms = t;
    raf = 0;
    const mierigi = mazKustibas();
    let beidzas = mierigi;
    if (cels) {
      cels.ms += dt;
      const k = mierigi ? 1 : Math.min(1, cels.ms / 500);
      const e = k * k * (3 - 2 * k);
      p0 = cels.p + cels.dp * e;
      g0 = cels.g + cels.dg * e;
      kaste.classList.toggle('klat', k === 1);
      beidzas ||= k === 1 && !cels.menes;
      const s = Math.max(0, cels.ms - 500) / 1000;
      if (cels.menes && k === 1) zimet(mierigi ? 0.4 : 0.7 + 0.3 * Math.cos((s * Math.PI) / 2), -0.5 - s * 0.15);
      else zimet();
    } else {
      if (!mierigi) g0 -= dt * 0.0001;
      zimet();
    }
    if (!beidzas) raf = requestAnimationFrame(kadrs);
  };
  const sakt = () => {
    pirms = 0;
    raf ||= requestAnimationFrame(kadrs);
  };
  addEventListener('fz:theme', sakt);
  sakt();
  return {
    uz(platums, garums, menes = false) {
      cels = { p: p0, g: g0, dp: platums * rad - p0, dg: isakais(garums * rad - g0), ms: 0, menes };
      sakt();
    },
    fona() {
      cels = null;
      sakt();
    },
    beigt() {
      cancelAnimationFrame(raf);
      removeEventListener('fz:theme', sakt);
    },
  };
}
