import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, line, text } from '../simulacijas/zimet';

// Spēku saskaitīšana: divi spēki un berze; rezultējošais spēks nosaka, vai klucis kustas un uz kuru pusi.

const sim: SimDef<{ x: number; v: number }> = {
  id: 'speki',
  icon: '',
  title: 'Rezultējošais spēks',
  desc: '',
  theory: '',
  params: [
    { id: 'F1', label: 'Spēks pa labi F₁', unit: 'N', min: 0, max: 50, step: 1, value: 30 },
    { id: 'F2', label: 'Spēks pa kreisi F₂', unit: 'N', min: 0, max: 50, step: 1, value: 10 },
    { id: 'Fb', label: 'Maksimālā berze', unit: 'N', min: 0, max: 30, step: 1, value: 5 },
  ],
  reset: () => ({ x: 0, v: 0 }),
  step(st, p, dt) {
    const F = p.F1 - p.F2;
    // berze darbojas pretēji kustībai; miera stāvoklī tā neļauj kustēties, ja |F| ≤ Fb
    const kust = st.v !== 0 || Math.abs(F) > p.Fb;
    const Fr = kust ? F - Math.sign(st.v || F) * p.Fb : 0;
    const v0 = st.v;
    st.v += (Fr / 2) * dt * 4;
    if (v0 && Math.sign(st.v) !== Math.sign(v0) && Math.abs(F) <= p.Fb) st.v = 0; // berze apstādina, neliek braukt atpakaļ
    st.x += st.v * dt;
  },
  isIdle: (st, p) => Math.abs(p.F1 - p.F2) <= p.Fb && st.v === 0,
  draw(ctx, W, H, p, st, c: Palette) {
    const F = p.F1 - p.F2;
    const Fr = Math.abs(F) <= p.Fb ? 0 : F - Math.sign(F) * p.Fb;
    const y = H / 2 + 20,
      gar = W - 40;
    const x = 20 + ((((W / 2 + st.x * 8 - 20) % gar) + gar) % gar);
    line(ctx, 10, y + 30, W - 10, y + 30, c.muted, 2);
    ctx.fillStyle = c.accent;
    ctx.fillRect(x - 30, y - 30, 60, 60);
    const k = 3;
    if (p.F1) arrow(ctx, x + 30, y - 10, x + 30 + p.F1 * k, y - 10, c.good, 3);
    if (p.F2) arrow(ctx, x - 30, y - 10, x - 30 - p.F2 * k, y - 10, c.bad, 3);
    if (p.Fb && (st.v || F)) arrow(ctx, x, y + 34, x - Math.sign(st.v || F) * Math.min(p.Fb, Math.abs(F) || p.Fb) * k, y + 34, c.warn, 2);
    if (Fr) arrow(ctx, x, y - 50, x + Fr * k, y - 50, c.text, 4);
    text(ctx, `F₁ = ${p.F1} N`, x + 34, y - 18, c.good, 11);
    text(ctx, `F₂ = ${p.F2} N`, x - 34, y - 18, c.bad, 11, 'right');
    text(ctx, `R = F₁ − F₂ − F_b = ${fmt(Fr)} N`, 14, 22, c.text, 14);
    text(
      ctx,
      Fr
        ? Fr > 0
          ? 'klucis paātrinās pa labi'
          : 'klucis paātrinās pa kreisi'
        : 'spēki līdzsvaroti – klucis paliek mierā (vai kustas vienmērīgi)',
      14,
      44,
      c.muted,
      12,
    );
  },
  read: (p) => {
    const F = p.F1 - p.F2;
    return [['Rezultējošais spēks', `${fmt(Math.abs(F) <= p.Fb ? 0 : F - Math.sign(F) * p.Fb)} N`]];
  },
};
export default sim;
