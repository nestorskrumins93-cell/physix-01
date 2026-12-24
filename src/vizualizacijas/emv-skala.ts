import type { Palette, SimDef } from '../types';
import { line, text, vilnKrasa, zin } from '../simulacijas/zimet';

// Elektromagnētisko viļņu skala: no radioviļņiem līdz gamma starojumam; izvēlētais viļņa garums un tā lietojums.

const JOSLAS: [string, number, number, string, string][] = [
  // nosaukums, λ no, λ līdz (m), krāsa, lietojums
  ['Radioviļņi', 1e-1, 1e5, '#64748b', 'radio, TV, mobilie sakari'],
  ['Mikroviļņi', 1e-3, 1e-1, '#0ea5e9', 'mikroviļņu krāsns, Wi-Fi, radars'],
  ['Infrasarkanais', 7.6e-7, 1e-3, '#ef4444', 'siltuma kameras, tālvadības pultis'],
  ['Redzamā gaisma', 3.8e-7, 7.6e-7, '#facc15', 'redze, fotosintēze'],
  ['Ultravioletais', 1e-8, 3.8e-7, '#a855f7', 'iedegums, dezinfekcija, D vitamīns'],
  ['Rentgena', 1e-11, 1e-8, '#22d3ee', 'medicīnas uzņēmumi, bagāžas pārbaude'],
  ['Gamma', 1e-15, 1e-11, '#4ade80', 'radioterapija, kodolprocesi'],
];
// kas ir apmēram tikpat liels, cik viļņa garums
const IZMERI: [number, string][] = [
  [4, 'Everests'], [2, 'debesskrāpis'], [0, 'cilvēks'], [-2, 'pirksts'], [-3, 'kniepadatas galviņa'], [-5, 'putekļi'], [-6, 'baktērija'], [-7, 'vīruss'], [-10, 'atoms'], [-14, 'atoma kodols'],
];
// vai Zemes atmosfēra laiž cauri viļņus, kas īsāki par norādīto garumu (m)
const ATMOSFERA: [number, string][] = [
  [3e-7, 'necaurlaidīga'], [1e-6, 'caurlaidīga (optiskais logs)'], [4e-5, 'daļēji caurlaidīga'], [1e-3, 'necaurlaidīga'], [1e-2, 'daļēji caurlaidīga'], [10, 'caurlaidīga (radio logs)'], [Infinity, 'necaurlaidīga'],
];
const josla = (lam: number) => JOSLAS.find(([, a, b]) => lam >= a && lam < b) ?? (lam >= 1e5 ? JOSLAS[0] : JOSLAS[6]);

const sim: SimDef = {
  id: 'emv-skala',
  icon: '',
  title: 'EMV skala',
  desc: '',
  theory: '',
  isStatic: true,
  params: [{ id: 'lg', label: 'Viļņa garums (log₁₀ λ, m)', unit: '', min: -14, max: 4, step: 0.1, value: -6.3 }],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const x0 = 20,
      gar = W - 40,
      y = 70;
    const X = (lg: number) => x0 + ((4 - lg) / 18) * gar; // garie viļņi pa kreisi
    JOSLAS.forEach(([nos, a, b, kr]) => {
      const xa = X(Math.min(4, Math.log10(b))),
        xb = X(Math.max(-14, Math.log10(a)));
      ctx.fillStyle = kr;
      ctx.globalAlpha = 0.75;
      ctx.fillRect(xa, y, xb - xa, 34);
      ctx.globalAlpha = 1;
      if (xb - xa > 40) text(ctx, nos, (xa + xb) / 2, y + 52, c.text, 11, 'center');
    });
    // redzamā gaisma kā varavīksne
    for (let nm = 380; nm < 760; nm += 4) {
      ctx.fillStyle = vilnKrasa(nm);
      const xa = X(Math.log10((nm + 4) * 1e-9)),
        xb = X(Math.log10(nm * 1e-9));
      ctx.fillRect(xa, y, xb - xa + 0.5, 34);
    }
    const lam = 10 ** p.lg;
    const x = X(p.lg);
    line(ctx, x, y - 12, x, y + 46, c.text, 3);
    // vilnis ar atbilstošu "biežumu"
    const viln = Math.max(2, Math.min(40, 2 + (4 - p.lg) * 2.2));
    ctx.strokeStyle = josla(lam)[3];
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 300; i++) {
      const px = x0 + (gar * i) / 300;
      const py = y + 140 + 22 * Math.sin((2 * Math.PI * viln * i) / 300);
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke();
    const [nos, , , , liet] = josla(lam);
    text(ctx, `${nos}: λ = ${zin(lam, 2)} m, f = ${zin(3e8 / lam, 2)} Hz`, x0, 24, c.text, 13);
    text(ctx, `Lieto: ${liet}`, x0, 44, c.muted, 12);
    text(ctx, '← garāki viļņi, mazāka enerģija', x0, H - 10, c.muted, 11);
    text(ctx, 'īsāki viļņi, lielāka enerģija →', W - 20, H - 10, c.muted, 11, 'right');
  },
  read: (p) => [
    ['Josla', josla(10 ** p.lg)[0]],
    ['Līdzīgs izmērs', IZMERI.reduce((a, b) => (Math.abs(b[0] - p.lg) < Math.abs(a[0] - p.lg) ? b : a))[1]],
    ['Atmosfēra', ATMOSFERA.find(([m]) => 10 ** p.lg < m)![1]],
  ],
};
export default sim;
