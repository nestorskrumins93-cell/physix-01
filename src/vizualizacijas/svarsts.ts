import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { dot, line, text } from '../simulacijas/zimet';

// Svārstības: svārsts, periods T un frekvence f = 1/T; skaita pilnās svārstības.

const G = 9.81;
const periods = (L: number) => 2 * Math.PI * Math.sqrt(L / G);

const sim: SimDef<{ t: number }> = {
  id: 'svarsts',
  icon: '',
  title: 'Svārsts',
  desc: '',
  theory: '',
  params: [
    { id: 'L', label: 'Auklas garums L', unit: 'm', min: 0.1, max: 2, step: 0.05, value: 1 },
    { id: 'A', label: 'Amplitūda', unit: '°', min: 5, max: 40, step: 1, value: 20 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, _H, p, st, c: Palette) {
    const T = periods(p.L);
    const fi = ((p.A * Math.PI) / 180) * Math.cos((2 * Math.PI * st.t) / T);
    const cx = W * 0.35,
      cy = 20,
      R = 40 + p.L * 90;
    line(ctx, cx - 50, cy, cx + 50, cy, c.text, 3);
    const x = cx + R * Math.sin(fi),
      y = cy + R * Math.cos(fi);
    line(ctx, cx, cy, x, y, c.muted, 2);
    dot(ctx, x, y, 12, c.accent);
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = c.border;
    ctx.beginPath();
    ctx.arc(cx, cy, R, Math.PI / 2 - (p.A * Math.PI) / 180, Math.PI / 2 + (p.A * Math.PI) / 180);
    ctx.stroke();
    ctx.setLineDash([]);
    const n = Math.floor(st.t / T);
    text(ctx, `t = ${fmt(+st.t.toFixed(1))} s`, W * 0.65, 60, c.text, 16);
    text(ctx, `pilnas svārstības: ${n}`, W * 0.65, 90, c.text, 14);
    text(ctx, `T = t / N = ${fmt(+T.toFixed(2))} s`, W * 0.65, 130, c.accent, 14);
    text(ctx, `f = 1 / T = ${fmt(+(1 / T).toFixed(2))} Hz`, W * 0.65, 156, c.accent, 14);
    text(ctx, 'periods nav atkarīgs no amplitūdas', W * 0.65, 190, c.muted, 11);
  },
  read: (p) => [
    ['Periods T', `${fmt(+periods(p.L).toFixed(2))} s`],
    ['Frekvence f', `${fmt(+(1 / periods(p.L)).toFixed(2))} Hz`],
  ],
};
export default sim;
