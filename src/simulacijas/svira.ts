import { icon } from '../core/icons';
import { fmt } from '../core/store';
import type { Palette, SimDef, SimEqFn } from '../types';
import { arrow, dot, line, text } from './zimet';

// Vienkāršie mehānismi: svira (spēka momentu līdzsvars) un trīši (nekustīgs, kustīgs, polispasts).

const G = 9.81;
const sk = (x: number) => fmt(+x.toPrecision(4));
const N_TRISIS: Record<string, [string, number]> = {
  nekustigs: ['Nekustīgs trīsis', 1],
  kustigs: ['Kustīgs trīsis', 2],
  polispasts: ['Polispasts (2 kustīgi)', 4],
};
const momenti = (p: any) => [p.m1 * G * p.l1, p.m2 * G * p.l2];

const sim: SimDef = {
  id: 'svira',
  icon: icon('scale', 24),
  title: 'Svira un trīši',
  desc: 'Novieto atsvarus uz sviras un atrodi līdzsvaru. Trīšu režīmā redzi, cik reizes kustīgs trīsis samazina vajadzīgo spēku.',
  theory: 'M = F·l · līdzsvars: F₁·l₁ = F₂·l₂ · kustīgs trīsis: F = m·g / 2',
  free: true,
  bezLaika: true,
  isStatic: true,
  params: [
    {
      id: 'rezims',
      type: 'select',
      label: 'Mehānisms',
      options: [
        ['svira', 'Svira'],
        ['trisis', 'Trīši'],
      ],
      value: 'svira',
    },
    { id: 'm1', label: 'Kreisā masa m₁', unit: 'kg', min: 0, max: 1000, step: 0.5, value: 4 },
    { id: 'l1', label: 'Kreisais plecs l₁', unit: 'm', min: 0, max: 5, step: 0.1, value: 1 },
    { id: 'm2', label: 'Labā masa m₂', unit: 'kg', min: 0, max: 1000, step: 0.5, value: 2 },
    { id: 'l2', label: 'Labais plecs l₂', unit: 'm', min: 0, max: 5, step: 0.1, value: 1.5 },
    { id: 'tr', type: 'select', label: 'Trīšu veids', options: Object.entries(N_TRISIS).map(([k, v]) => [k, v[0]]), value: 'kustigs' },
    { id: 'm', label: 'Ceļamā masa m', unit: 'kg', min: 0, max: 10000, step: 1, value: 50 },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    if (p.rezims === 'svira') {
      const [M1, M2] = momenti(p);
      const lenkis = Math.max(-0.25, Math.min(0.25, ((M2 - M1) / (Math.max(M1, M2) || 1)) * 0.25));
      const cx = W / 2,
        cy = 130,
        sc = Math.min(70, (W / 2 - 40) / 5);
      // atbalsts
      ctx.fillStyle = c.muted;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - 20, cy + 50);
      ctx.lineTo(cx + 20, cy + 50);
      ctx.fill();
      const pt = (l: number): [number, number] => [cx + l * sc * Math.cos(lenkis), cy + l * sc * Math.sin(lenkis)];
      line(ctx, ...pt(-5), ...pt(5), c.text, 6);
      for (let i = -5; i <= 5; i++) dot(ctx, ...pt(i), 2, c.border);
      (
        [
          [-p.l1, p.m1, c.bad],
          [p.l2, p.m2, c.accent],
        ] as [number, number, string][]
      ).forEach(([l, m, col]) => {
        if (!m) return;
        const [x, y] = pt(l);
        const s = 14 + Math.min(26, Math.sqrt(m) * 4);
        line(ctx, x, y, x, y + 20, c.muted, 1.5);
        ctx.fillStyle = col;
        ctx.fillRect(x - s / 2, y + 20, s, s);
        text(ctx, `${fmt(m)} kg`, x, y + 36 + s, c.text, 12, 'center');
      });
      text(
        ctx,
        Math.abs(M1 - M2) < 1e-9 ? 'Līdzsvars: M₁ = M₂' : M1 > M2 ? 'Svira griežas pa kreisi (M₁ > M₂)' : 'Svira griežas pa labi (M₂ > M₁)',
        cx,
        24,
        c.text,
        14,
        'center',
      );
      return;
    }
    // trīši: n virves zari tur kravu, tāpēc vajag n reizes mazāku spēku
    const n = N_TRISIS[p.tr][1];
    const top = 30,
      kx = W / 2,
      ky = 170;
    line(ctx, kx - 120, top, kx + 120, top, c.text, 4);
    const zari = Array.from({ length: n }, (_, i) => kx - (n - 1) * 12 + i * 24);
    zari.forEach((x) => line(ctx, x, top, x, ky - 10, c.warn, 2));
    if (n > 1) {
      ctx.strokeStyle = c.text;
      ctx.lineWidth = 2;
      ctx.strokeRect(zari[0] - 8, ky - 14, zari[n - 1] - zari[0] + 16, 10);
    }
    const vx = n === 1 ? kx + 24 : zari[n - 1] + 40;
    line(ctx, n === 1 ? zari[0] : zari[n - 1], top, vx, top, c.warn, 2);
    line(ctx, vx, top, vx, top + 90, c.warn, 2);
    arrow(ctx, vx, top + 90, vx, top + 130, c.good, 3);
    text(ctx, `F = ${sk((p.m * G) / n)} N`, vx + 8, top + 120, c.text, 13);
    ctx.fillStyle = c.muted;
    ctx.fillRect(kx - 30, ky, 60, 40);
    text(ctx, `${fmt(p.m)} kg`, kx, ky + 25, '#fff', 13, 'center');
    text(ctx, `kravu tur ${n} virves zar${n === 1 ? 's' : 'i'}`, 20, H - 14, c.muted, 12);
  },
  read(p) {
    if (p.rezims === 'svira') {
      const [M1, M2] = momenti(p);
      return [
        ['Kreisais moments M₁', `${sk(M1)} N·m`],
        ['Labais moments M₂', `${sk(M2)} N·m`],
        ['Līdzsvaram vajag l₂', p.m2 ? `${sk((p.m1 * p.l1) / p.m2)} m` : '—'],
      ];
    }
    const n = N_TRISIS[p.tr][1];
    return [
      ['Kravas svars', `${sk(p.m * G)} N`],
      ['Vajadzīgais spēks F', `${sk((p.m * G) / n)} N`],
      ['Lai paceltu par 1 m, jāvelk', `${n} m virves`],
    ];
  },
};
export default sim;

export const formulas: SimEqFn = (p) => {
  if (p.rezims === 'svira') {
    const [M1, M2] = momenti(p);
    return [
      ['Kreisais moments', 'M₁ = m₁·g·l₁', `M₁ = ${fmt(p.m1)} · 9,81 · ${fmt(p.l1)} = ${sk(M1)} N·m`],
      ['Labais moments', 'M₂ = m₂·g·l₂', `M₂ = ${fmt(p.m2)} · 9,81 · ${fmt(p.l2)} = ${sk(M2)} N·m`],
      ['Līdzsvara nosacījums', 'M₁ = M₂', Math.abs(M1 - M2) < 1e-9 ? 'izpildās' : 'neizpildās'],
    ];
  }
  const n = N_TRISIS[p.tr][1];
  return [['Vajadzīgais spēks', `F = m·g / ${n}`, `F = ${fmt(p.m)} · 9,81 / ${n} = ${sk((p.m * G) / n)} N`]];
};
