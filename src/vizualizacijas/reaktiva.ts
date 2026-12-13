import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, dot, text } from '../simulacijas/zimet';

// Trešais Ņūtona likums un impulsa nezūdamība: divi slidotāji atgrūžas – spēki vienādi un pretēji,
// m₁v₁ = m₂v₂ (vieglākais aizslīd ātrāk). Raķete – izmet gāzes vienā virzienā, pati kustas pretēji.

const sim: SimDef<{ t: number }> = {
  id: 'reaktiva',
  icon: '',
  title: 'Darbība un pretdarbība',
  desc: '',
  theory: '',
  params: [
    { id: 'm1', label: 'Kreisā masa m₁', unit: 'kg', min: 20, max: 120, step: 5, value: 80 },
    { id: 'm2', label: 'Labā masa m₂', unit: 'kg', min: 20, max: 120, step: 5, value: 40 },
    { id: 'F', label: 'Grūšanas spēks', unit: 'N', min: 50, max: 500, step: 10, value: 200 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st) => st.t > 4,
  draw(ctx, W, H, p, st, c: Palette) {
    const dt = 0.5; // grūšanas ilgums, s
    const imp = p.F * dt; // spēka impulss
    const v1 = imp / p.m1,
      v2 = imp / p.m2;
    const t = Math.max(0, st.t - 0.5);
    const cx = W / 2,
      y = H / 2 + 10;
    const x1 = cx - 30 - v1 * t * 20,
      x2 = cx + 30 + v2 * t * 20;
    dot(ctx, x1, y, 10 + p.m1 / 10, c.accent);
    dot(ctx, x2, y, 10 + p.m2 / 10, c.bad);
    if (st.t < 0.5) {
      arrow(ctx, cx, y - 30, cx - 40, y - 30, c.good, 3);
      arrow(ctx, cx, y - 30, cx + 40, y - 30, c.good, 3);
      text(ctx, 'F₁₂ = −F₂₁', cx, y - 40, c.text, 12, 'center');
    } else {
      arrow(ctx, x1, y - 30, x1 - v1 * 15, y - 30, c.accent, 2);
      arrow(ctx, x2, y - 30, x2 + v2 * 15, y - 30, c.bad, 2);
    }
    text(ctx, `${p.m1} kg: v = ${fmt(+v1.toFixed(2))} m/s`, x1, y + 40, c.accent, 12, 'center');
    text(ctx, `${p.m2} kg: v = ${fmt(+v2.toFixed(2))} m/s`, x2, y + 40, c.bad, 12, 'center');
    text(ctx, `impulsi vienādi: m₁v₁ = m₂v₂ = ${fmt(imp)} kg·m/s (kopā 0)`, 16, 22, c.text, 13);
  },
  read: (p) => [['Ātrumu attiecība v₂/v₁', fmt(+(p.m1 / p.m2).toFixed(2))]],
};
export default sim;
