import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { asis, dot, likne, line, rnd, text } from '../simulacijas/zimet';

// Mērījumu nenoteiktība un datu apstrāde: atkārtoti mērījumi izkliedējas; vidējā vērtība un nenoteiktība
// Δx = lielākā novirze no vidējā; relatīvā ε = Δx / x̄. Grafikā punkti ar kļūdu joslām un taisne caur tiem.

const PATIESA = 1.42; // piem., svārsta periods, s

const sim: SimDef = {
  id: 'merijumi',
  icon: '',
  title: 'Mērījumi un nenoteiktība',
  desc: '',
  theory: '',
  isStatic: true,
  params: [
    {
      id: 'rez',
      type: 'select',
      label: 'Režīms',
      options: [
        ['atkartoti', 'Atkārtoti mērījumi'],
        ['grafiks', 'Dati grafikā'],
      ],
      value: 'atkartoti',
    },
    { id: 'n', label: 'Mērījumu skaits', unit: '', min: 3, max: 20, step: 1, value: 6 },
    { id: 'izkl', label: 'Izkliede (mērītāja precizitāte)', unit: '%', min: 1, max: 20, step: 1, value: 5 },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const s = (p.izkl / 100) * PATIESA;
    if (p.rez === 'grafiks') {
      // s = v·t dati ar kļūdām; taisne caur koordinātu sākumu ar mazāko kvadrātu metodi
      const v = 2;
      const pts = Array.from({ length: p.n }, (_, i) => [(i + 1) * 0.5, v * (i + 1) * 0.5 * (1 + (rnd(i) - 0.5) * 2 * (p.izkl / 100))]);
      const k = pts.reduce((a, [x, y]) => a + x * y, 0) / pts.reduce((a, [x]) => a + x * x, 0);
      const tMax = (p.n + 1) * 0.5;
      const uz = asis(ctx, 50, 24, W - 90, H - 60, tMax, 0, v * tMax * 1.2, 't, s', 's, m', c);
      likne(ctx, [uz(0, 0), uz(tMax, k * tMax)], c.accent, 1.5);
      for (const [x, y] of pts) {
        const dy = y * (p.izkl / 100);
        line(ctx, ...uz(x, y - dy), ...uz(x, y + dy), c.muted, 1.5);
        dot(ctx, ...uz(x, y), 4, c.bad);
      }
      text(ctx, `slīpums = ātrums v ≈ ${fmt(+k.toFixed(2))} m/s`, 60, 40, c.text, 13);
      return;
    }
    const x = Array.from({ length: p.n }, (_, i) => +(PATIESA + (rnd(i + 7) - 0.5) * 2 * s).toFixed(2));
    const vid = x.reduce((a, b) => a + b, 0) / x.length;
    const dx = Math.max(...x.map((v) => Math.abs(v - vid))); // lielākā novirze no vidējā
    const lo = PATIESA * 0.75,
      hi = PATIESA * 1.25;
    const X = (v: number) => 40 + ((v - lo) / (hi - lo)) * (W - 80);
    line(ctx, 40, H / 2, W - 40, H / 2, c.border, 1);
    ctx.fillStyle = 'rgba(96,165,250,0.18)';
    ctx.fillRect(X(vid - dx), H / 2 - 30, X(vid + dx) - X(vid - dx), 60);
    x.forEach((v, i) => dot(ctx, X(v), H / 2 - 18 + (i % 4) * 12, 5, c.bad));
    line(ctx, X(vid), H / 2 - 40, X(vid), H / 2 + 40, c.accent, 2);
    text(ctx, x.map((v) => fmt(v)).join('; ') + ' s', 16, 22, c.muted, 11);
    text(
      ctx,
      `x̄ = ${fmt(+vid.toFixed(3))} s, Δx = ${fmt(+dx.toFixed(3))} s, ε = ${fmt(+((dx / vid) * 100).toFixed(1))}%`,
      16,
      H - 34,
      c.text,
      13,
    );
    text(ctx, `rezultāts: T = (${fmt(+vid.toFixed(2))} ± ${fmt(+dx.toFixed(2))}) s`, 16, H - 12, c.accent, 13);
  },
  read: (p) => [['Mērījumu skaits', String(p.n)]],
};
export default sim;
