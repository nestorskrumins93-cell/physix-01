import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { text } from '../simulacijas/zimet';

// Kurināmais: sadegot izdalās Q = q·m; liesmas augstums rāda siltumu, zem tās – CO₂ izmeši.

const K: [string, number, number, string][] = [
  // nosaukums, īpatnējais sadegšanas siltums MJ/kg, CO₂ kg uz kg
  ['Malka', 10, 1.8, '#b07a43'],
  ['Kūdra', 14, 1.6, '#7c5a3a'],
  ['Akmeņogles', 27, 2.4, '#374151'],
  ['Dabasgāze', 44, 2.7, '#60a5fa'],
  ['Benzīns', 46, 3.1, '#f59e0b'],
  ['Ūdeņradis', 120, 0, '#a78bfa'],
];

/** Viena liesmas mēle: platums b, augstums h, gals svārstās par s. */
function liesma(ctx: CanvasRenderingContext2D, x: number, y: number, b: number, h: number, s: number, krasa: string): void {
  ctx.fillStyle = krasa;
  ctx.beginPath();
  ctx.moveTo(x + s, y - h);
  ctx.bezierCurveTo(x + b * 0.2, y - h * 0.6, x + b, y - h * 0.4, x + b * 0.5, y);
  ctx.lineTo(x - b * 0.5, y);
  ctx.bezierCurveTo(x - b, y - h * 0.4, x - b * 0.2, y - h * 0.6, x + s, y - h);
  ctx.fill();
}

const sim: SimDef<{ t: number }> = {
  id: 'kurinamais',
  icon: '',
  title: 'Kurināmais',
  desc: '',
  theory: '',
  params: [{ id: 'm', label: 'Sadedzinātā masa m', unit: 'kg', min: 0.5, max: 20, step: 0.5, value: 2 }],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const max = 120 * p.m;
    const bw = (W - 80) / K.length;
    K.forEach(([nos, q, co2, kr], i) => {
      const Q = q * p.m;
      const h = ((H - 110) * Q) / max;
      const x = 50 + i * bw;
      const plivo = 1 + 0.07 * Math.sin(st.t * 9 + i * 2) + 0.05 * Math.sin(st.t * 23 + i);
      const s = bw * 0.08 * Math.sin(st.t * 6 + i * 3);
      liesma(ctx, x + bw * 0.3, H - 50, bw * 0.5, h * plivo, s, kr);
      liesma(ctx, x + bw * 0.3, H - 50, bw * 0.28, h * 0.6 * plivo, s / 2, '#fde68a');
      text(ctx, `${fmt(Q)} MJ`, x + bw * 0.3, H - 60 - h * 1.12, c.text, 11, 'center');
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
