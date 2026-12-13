import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { dot, rnd, text } from '../simulacijas/zimet';

// Vielas daudzums: ν = m / M, daļiņu skaits N = ν·N_A (N_A = 6,02·10²³ 1/mol).

const VIELAS: Record<string, [string, number, string]> = {
  udens: ['Ūdens H₂O', 18, '#60a5fa'],
  dzelzs: ['Dzelzs Fe', 56, '#94a3b8'],
  ogleklis: ['Ogleklis C', 12, '#334155'],
  zelts: ['Zelts Au', 197, '#facc15'],
};
const NA = 6.02e23;
const zin = (x: number) => {
  const e = Math.floor(Math.log10(x));
  return `${fmt(+(x / 10 ** e).toPrecision(3))}·10${String(e).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])}`;
};

const sim: SimDef = {
  id: 'mols',
  icon: '',
  title: 'Vielas daudzums',
  desc: '',
  theory: '',
  isStatic: true,
  params: [
    { id: 'v', type: 'select', label: 'Viela', options: Object.entries(VIELAS).map(([k, v]) => [k, v[0]]), value: 'udens' },
    { id: 'm', label: 'Masa m', unit: 'g', min: 1, max: 500, step: 1, value: 18 },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const [nos, M, kr] = VIELAS[p.v];
    const nu = p.m / M;
    // katrs punkts ~ 1/20 mola
    const n = Math.min(200, Math.round(nu * 20));
    for (let i = 0; i < n; i++) dot(ctx, 30 + rnd(i) * (W * 0.45), 40 + rnd(i + 300) * (H - 80), 4, kr);
    const x = W * 0.58;
    text(ctx, nos, x, 50, c.text, 15);
    text(ctx, `molmasa M = ${M} g/mol`, x, 76, c.muted, 12);
    text(ctx, `ν = m / M = ${fmt(p.m)} / ${M} = ${fmt(+nu.toFixed(3))} mol`, x, 110, c.accent, 13);
    text(ctx, `N = ν · N_A = ${zin(nu * NA)} daļiņu`, x, 136, c.accent, 13);
    text(ctx, 'katrs punkts ≈ 0,05 mol', 30, H - 12, c.border, 10);
  },
  read: (p) => [['Daļiņu skaits', zin((p.m / VIELAS[p.v][1]) * NA)]],
};
export default sim;
