import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, line, text } from '../simulacijas/zimet';

// Sadursmes: impulss saglabājas vienmēr; elastīgā sadursmē saglabājas arī kinētiskā enerģija,
// neelastīgā ratiņi saķeras un daļa enerģijas pārvēršas siltumā.

export function pec(p: any): [number, number] {
  const { m1, m2, v1 } = p;
  if (p.veids === 'neel') {
    const u = (m1 * v1) / (m1 + m2);
    return [u, u];
  }
  return [((m1 - m2) * v1) / (m1 + m2), (2 * m1 * v1) / (m1 + m2)];
}
// pārbaude: vienādas masas elastīgi – apmainās ar ātrumiem
console.assert(pec({ m1: 1, m2: 1, v1: 2, veids: 'el' }).join() === '0,2');

const sim: SimDef<{ t: number }> = {
  id: 'sadursmes',
  icon: '',
  title: 'Sadursmes',
  desc: '',
  theory: '',
  params: [
    {
      id: 'veids',
      type: 'select',
      label: 'Sadursme',
      options: [
        ['el', 'Elastīga'],
        ['neel', 'Neelastīga (saķeras)'],
      ],
      value: 'el',
    },
    { id: 'm1', label: 'Masa m₁ (kustas)', unit: 'kg', min: 1, max: 10, step: 1, value: 2 },
    { id: 'm2', label: 'Masa m₂ (stāv)', unit: 'kg', min: 1, max: 10, step: 1, value: 2 },
    { id: 'v1', label: 'Ātrums v₁', unit: 'm/s', min: 1, max: 6, step: 0.5, value: 3 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st) => st.t > 6,
  draw(ctx, W, H, p, st, c: Palette) {
    const [u1, u2] = pec(p);
    const k = 40; // px uz metru
    const w1 = 30 + p.m1 * 4,
      w2 = 30 + p.m2 * 4;
    const sad = 2.5 / p.v1; // laiks līdz sadursmei (2,5 m atstarpe)
    const y = H / 2 + 20;
    let x1: number, x2: number;
    if (st.t < sad) {
      x1 = 40 + p.v1 * st.t * k;
      x2 = 40 + w1 + 2.5 * k;
    } else {
      const t = st.t - sad;
      x1 = 40 + 2.5 * k + u1 * t * k;
      x2 = 40 + w1 + 2.5 * k + u2 * t * k;
    }
    line(ctx, 0, y + 25, W, y + 25, c.muted, 2);
    ctx.fillStyle = c.accent;
    ctx.fillRect(x1, y - 25, w1, 45);
    ctx.fillStyle = c.bad;
    ctx.fillRect(x2, y - 25, w2, 45);
    const v1t = st.t < sad ? p.v1 : u1,
      v2t = st.t < sad ? 0 : u2;
    if (v1t) arrow(ctx, x1 + w1 / 2, y - 35, x1 + w1 / 2 + v1t * 12, y - 35, c.text, 2);
    if (v2t) arrow(ctx, x2 + w2 / 2, y - 35, x2 + w2 / 2 + v2t * 12, y - 35, c.text, 2);
    const p0 = p.m1 * p.v1,
      E0 = (p.m1 * p.v1 ** 2) / 2;
    const E1 = (p.m1 * u1 ** 2 + p.m2 * u2 ** 2) / 2;
    text(ctx, `impulss: pirms ${fmt(p0)} = pēc ${fmt(+(p.m1 * u1 + p.m2 * u2).toFixed(2))} kg·m/s`, 16, 22, c.text, 13);
    text(
      ctx,
      `E_k: pirms ${fmt(+E0.toFixed(1))} J, pēc ${fmt(+E1.toFixed(1))} J${p.veids === 'neel' ? ` (siltumā ${fmt(+(E0 - E1).toFixed(1))} J)` : ''}`,
      16,
      42,
      c.muted,
      12,
    );
  },
  read: (p) => {
    const [u1, u2] = pec(p);
    return [
      ['Ātrums pēc: m₁', `${fmt(+u1.toFixed(2))} m/s`],
      ['m₂', `${fmt(+u2.toFixed(2))} m/s`],
    ];
  },
};
export default sim;
