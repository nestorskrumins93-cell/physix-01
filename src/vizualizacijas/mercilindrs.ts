import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Tilpuma mērīšana: ķermeni iegremdē mērcilindrā, ūdens līmenis paceļas par ķermeņa tilpumu.

const sim: SimDef<{ t: number }> = {
  id: 'mercilindrs',
  icon: '',
  title: 'Tilpuma mērīšana',
  desc: '',
  theory: '',
  params: [
    { id: 'V1', label: 'Ūdens sākumā V₁', unit: 'mL', min: 10, max: 70, step: 2, value: 40 },
    { id: 'Vk', label: 'Ķermeņa tilpums', unit: 'cm³', min: 2, max: 30, step: 2, value: 16 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st) => st.t > 3,
  draw(ctx, W, H, p, st, c: Palette) {
    const x = W * 0.3,
      w = 70,
      y0 = 20,
      h = H - 40;
    const poz = (v: number) => y0 + h - (h * v) / 100;
    const k = Math.min(1, Math.max(0, (st.t - 0.6) / 1.2)); // ķermenis grimst
    const V = p.V1 + p.Vk * k;
    ctx.fillStyle = 'rgba(59,130,246,0.4)';
    ctx.fillRect(x, poz(V), w, y0 + h - poz(V));
    const s = Math.cbrt(p.Vk) * 9;
    const kermY = y0 - s + (poz(0) - 4 - s - (y0 - s)) * Math.min(1, st.t / 1.8);
    ctx.fillStyle = '#8b93a1';
    ctx.fillRect(x + w / 2 - s / 2, kermY, s, s);
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y0, w, h);
    for (let v = 0; v <= 100; v += 2) line(ctx, x + w, poz(v), x + w + (v % 10 ? 6 : 12), poz(v), c.text, 1);
    for (let v = 0; v <= 100; v += 20) text(ctx, String(v), x + w + 16, poz(v) + 4, c.text, 11);
    line(ctx, x - 20, poz(p.V1), x, poz(p.V1), c.muted, 1);
    text(ctx, `V₁ = ${p.V1} mL`, x - 24, poz(p.V1) + 4, c.muted, 11, 'right');
    if (k > 0.99) {
      line(ctx, x - 20, poz(V), x, poz(V), c.accent, 1.5);
      text(ctx, `V₂ = ${V} mL`, x - 24, poz(V) + 4, c.accent, 11, 'right');
    }
    text(ctx, 'V = V₂ − V₁', W * 0.62, 70, c.text, 16);
    text(ctx, k > 0.99 ? `V = ${V} − ${p.V1} = ${fmt(p.Vk)} cm³` : 'iegremdē ķermeni…', W * 0.62, 100, c.accent, 15);
    text(ctx, '1 mL = 1 cm³', W * 0.62, 130, c.muted, 12);
    text(ctx, 'Nolasi pie ūdens virsmas apakšējās malas', W * 0.62, 152, c.muted, 11);
  },
  read: (p) => [
    ['V₂', `${p.V1 + p.Vk} mL`],
    ['Ķermeņa tilpums', `${p.Vk} cm³`],
  ],
};
export default sim;
