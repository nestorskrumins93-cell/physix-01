import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, dot, text } from '../simulacijas/zimet';

// Kustība pa riņķa līniju: ātrums vērsts pa pieskari, centrtieces paātrinājums a = v²/r – uz centru;
// periods T = 2πr/v, frekvence f = 1/T, leņķiskais ātrums ω = 2π/T.

const sim: SimDef<{ t: number }> = {
  id: 'rinkis',
  icon: '',
  title: 'Kustība pa riņķa līniju',
  desc: '',
  theory: '',
  params: [
    { id: 'r', label: 'Rādiuss r', unit: 'm', min: 0.5, max: 5, step: 0.1, value: 2 },
    { id: 'v', label: 'Ātrums v', unit: 'm/s', min: 0.5, max: 10, step: 0.5, value: 3 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const cx = W * 0.32,
      cy = H / 2,
      R = 30 + p.r * 18;
    const om = p.v / p.r;
    const fi = om * st.t * 0.5; // palēnināts 2 reizes
    ctx.strokeStyle = c.border;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    dot(ctx, cx, cy, 3, c.text);
    const x = cx + R * Math.cos(fi),
      y = cy - R * Math.sin(fi);
    dot(ctx, x, y, 9, c.accent);
    arrow(ctx, x, y, x - Math.sin(fi) * (20 + p.v * 6), y - Math.cos(fi) * (20 + p.v * 6), c.good, 3);
    const a = (p.v * p.v) / p.r;
    arrow(ctx, x, y, x - Math.cos(fi) * Math.min(R - 10, 10 + a * 2), y + Math.sin(fi) * Math.min(R - 10, 10 + a * 2), c.bad, 3);
    const T = (2 * Math.PI * p.r) / p.v;
    const tx = W * 0.62;
    text(ctx, 'zaļš – ātrums (pa pieskari)', tx, 40, c.good, 12);
    text(ctx, 'sarkans – paātrinājums (uz centru)', tx, 58, c.bad, 12);
    text(ctx, `a = v²/r = ${fmt(+a.toFixed(2))} m/s²`, tx, 96, c.text, 13);
    text(ctx, `T = 2πr/v = ${fmt(+T.toFixed(2))} s`, tx, 120, c.text, 13);
    text(ctx, `f = 1/T = ${fmt(+(1 / T).toFixed(2))} Hz`, tx, 144, c.text, 13);
    text(ctx, `ω = v/r = ${fmt(+om.toFixed(2))} rad/s`, tx, 168, c.text, 13);
  },
  read: (p) => [['Centrtieces paātrinājums', `${fmt(+((p.v * p.v) / p.r).toFixed(2))} m/s²`]],
};
export default sim;
