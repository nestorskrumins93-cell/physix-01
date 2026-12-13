import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { text } from '../simulacijas/zimet';

// Kurināmais: sadegot izdalās Q = q·m; salīdzina kurināmos pēc siltuma un CO₂ izmešiem.

const K: [string, number, number, string][] = [
  // nosaukums, īpatnējais sadegšanas siltums MJ/kg, CO₂ kg uz kg
  ['Malka', 10, 1.8, '#b07a43'],
  ['Kūdra', 14, 1.6, '#7c5a3a'],
  ['Akmeņogles', 27, 2.4, '#374151'],
  ['Dabasgāze', 44, 2.7, '#60a5fa'],
  ['Benzīns', 46, 3.1, '#f59e0b'],
  ['Ūdeņradis', 120, 0, '#a78bfa'],
];

const sim: SimDef = {
  id: 'kurinamais',
  icon: '',
  title: 'Kurināmais',
  desc: '',
  theory: '',
  isStatic: true,
  params: [{ id: 'm', label: 'Sadedzinātā masa m', unit: 'kg', min: 0.5, max: 20, step: 0.5, value: 2 }],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const max = 120 * p.m;
    const bw = (W - 80) / K.length;
    K.forEach(([nos, q, co2, kr], i) => {
      const Q = q * p.m;
      const h = ((H - 90) * Q) / max;
      const x = 50 + i * bw;
      ctx.fillStyle = kr;
      ctx.fillRect(x, H - 50 - h, bw * 0.6, h);
      text(ctx, `${fmt(Q)} MJ`, x + bw * 0.3, H - 56 - h, c.text, 11, 'center');
      text(ctx, nos, x + bw * 0.3, H - 32, c.text, 11, 'center');
      text(ctx, `CO₂ ${fmt(+(co2 * p.m).toFixed(1))} kg`, x + bw * 0.3, H - 14, co2 ? c.muted : c.good, 10, 'center');
    });
    text(ctx, `Q = q · m, sadedzinot ${fmt(p.m)} kg`, 14, 20, c.text, 13);
  },
  read: (p) => [
    ['Malka', `${fmt(10 * p.m)} MJ`],
    ['Dabasgāze', `${fmt(44 * p.m)} MJ`],
  ],
};
export default sim;
