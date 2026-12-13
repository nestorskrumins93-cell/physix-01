import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, text } from '../simulacijas/zimet';

// Siltumstarojums: tumša virsma absorbē vairāk starojuma un sasilst ātrāk nekā gaiša vai spīdīga.

const VIRSMAS: [string, string, number][] = [
  ['Melna', '#111827', 0.95],
  ['Balta', '#f3f4f6', 0.25],
  ['Spīdīga (folija)', '#cbd5e1', 0.08],
];
const temp = (t: number, k: number, P: number) => 20 + 40 * (P / 100) * k * (1 - Math.exp(-t / 6));

const sim: SimDef<{ t: number }> = {
  id: 'starojums',
  icon: '',
  title: 'Siltumstarojums',
  desc: '',
  theory: '',
  params: [{ id: 'P', label: 'Lampas stiprums', unit: '%', min: 0, max: 100, step: 5, value: 80 }],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st) => st.t > 30,
  draw(ctx, W, H, p, st, c: Palette) {
    const lx = 40,
      ly = H / 2;
    ctx.fillStyle = `rgba(248,113,113,${0.3 + (0.7 * p.P) / 100})`;
    ctx.beginPath();
    ctx.arc(lx, ly, 22, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'sildlampa', lx, ly + 40, c.muted, 11, 'center');
    VIRSMAS.forEach(([nos, kr, k], i) => {
      const x = W * 0.35 + i * W * 0.2,
        y = 60;
      for (let j = 0; j < 3 && p.P; j++) {
        const f = ((st.t * 0.8 + j / 3) % 1) * (x - lx - 40);
        arrow(
          ctx,
          lx + 26 + f,
          ly + (y + 55 - ly) * (f / (x - lx)),
          lx + 40 + f,
          ly + (y + 55 - ly) * ((f + 14) / (x - lx)),
          'rgba(248,113,113,0.7)',
          2,
        );
      }
      ctx.fillStyle = kr;
      ctx.strokeStyle = c.text;
      ctx.fillRect(x - 25, y, 50, 110);
      ctx.strokeRect(x - 25, y, 50, 110);
      const T = temp(st.t, k, p.P);
      ctx.fillStyle = c.bad;
      ctx.fillRect(x - 3, y + 100 - (T - 15) * 1.4, 6, (T - 15) * 1.4);
      text(ctx, nos, x, y + 130, c.text, 12, 'center');
      text(ctx, `${fmt(+T.toFixed(1))} °C`, x, y + 150, c.accent, 13, 'center');
    });
    text(ctx, 'tumšas virsmas absorbē starojumu, gaišas un spīdīgas – atstaro', W / 2, 20, c.text, 12, 'center');
  },
  read: (p, st) => VIRSMAS.map(([nos, , k]) => [nos, `${fmt(+temp(st.t, k, p.P).toFixed(1))} °C`] as [string, string]),
};
export default sim;
