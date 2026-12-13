import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Svārstību kontūrs: enerģija pārplūst no kondensatora elektriskā lauka uz spoles magnētisko lauku un atpakaļ.
// T = 2π√(LC).

const periods = (p: any) => 2 * Math.PI * Math.sqrt(p.L * 1e-3 * p.C * 1e-6);

const sim: SimDef<{ t: number }> = {
  id: 'lc-konturs',
  icon: '',
  title: 'Svārstību kontūrs',
  desc: '',
  theory: '',
  params: [
    { id: 'L', label: 'Induktivitāte L', unit: 'mH', min: 1, max: 100, step: 1, value: 10 },
    { id: 'C', label: 'Kapacitāte C', unit: 'μF', min: 1, max: 100, step: 1, value: 10 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const fi = st.t * Math.PI * 0.6; // palēnināts: viena svārstība ekrānā ~3,3 s
    const q = Math.cos(fi),
      i = Math.sin(fi);
    const x0 = 40,
      x1 = 220,
      y0 = 40,
      y1 = H - 50;
    const kx = x0,
      ky = (y0 + y1) / 2;
    // vadi; kreisajā pusē sprauga kondensatoram
    line(ctx, x0, y0, x1, y0, c.muted, 2);
    line(ctx, x1, y0, x1, y1, c.muted, 2);
    line(ctx, x1, y1, x0, y1, c.muted, 2);
    line(ctx, x0, y0, x0, ky - 6, c.muted, 2);
    line(ctx, x0, ky + 6, x0, y1, c.muted, 2);
    line(ctx, kx - 18, ky - 6, kx + 18, ky - 6, q > 0 ? c.bad : c.accent, 4);
    line(ctx, kx - 18, ky + 6, kx + 18, ky + 6, q > 0 ? c.accent : c.bad, 4);
    ctx.globalAlpha = Math.abs(q);
    for (let k = -12; k <= 12; k += 8) line(ctx, kx + k, ky - 4, kx + k, ky + 4, c.warn, 1.5);
    ctx.globalAlpha = 1;
    // spole labajā pusē ar magnētisko lauku
    for (let k = 0; k < 6; k++) {
      ctx.strokeStyle = c.text;
      ctx.beginPath();
      ctx.ellipse(x1, ky - 40 + k * 16, 14, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = `rgba(96,165,250,${Math.abs(i)})`;
    ctx.lineWidth = 2;
    for (const r of [30, 45]) {
      ctx.beginPath();
      ctx.ellipse(x1, ky, r, 60, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // strāvas virziens
    text(ctx, i > 0.1 ? '↻ strāva' : i < -0.1 ? '↺ strāva' : 'strāva = 0', (x0 + x1) / 2, y0 - 10, c.text, 12, 'center');
    // enerģijas stabiņi
    const bx = W * 0.55,
      bh = H - 100;
    const We = q * q,
      Wm = i * i;
    ctx.fillStyle = c.warn;
    ctx.fillRect(bx, 40 + bh * (1 - We), 50, bh * We);
    ctx.fillStyle = c.accent;
    ctx.fillRect(bx + 80, 40 + bh * (1 - Wm), 50, bh * Wm);
    ctx.strokeStyle = c.border;
    ctx.strokeRect(bx, 40, 50, bh);
    ctx.strokeRect(bx + 80, 40, 50, bh);
    text(ctx, 'W_el', bx + 25, 40 + bh + 18, c.warn, 12, 'center');
    text(ctx, 'W_mag', bx + 105, 40 + bh + 18, c.accent, 12, 'center');
    text(ctx, 'kopējā enerģija nemainās', bx + 65, 26, c.muted, 11, 'center');
    const T = periods(p);
    text(ctx, `T = 2π√(LC) = ${fmt(+(T * 1000).toFixed(2))} ms`, W - 16, H - 14, c.text, 12, 'right');
  },
  read: (p) => [
    ['Periods T', `${fmt(+(periods(p) * 1000).toFixed(2))} ms`],
    ['Frekvence f', `${fmt(Math.round(1 / periods(p)))} Hz`],
  ],
};
export default sim;
