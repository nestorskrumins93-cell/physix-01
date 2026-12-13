import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { dot, line, text } from '../simulacijas/zimet';

// Transformators: U₂/U₁ = N₂/N₁; elektropārvadē augsts spriegums samazina strāvu un zudumus vados (P = I²R).

const sim: SimDef<{ t: number }> = {
  id: 'transformators',
  icon: '',
  title: 'Transformators',
  desc: '',
  theory: '',
  params: [
    { id: 'U1', label: 'Primārais spriegums U₁', unit: 'V', min: 10, max: 400, step: 10, value: 230 },
    { id: 'N1', label: 'Primārie vijumi N₁', unit: '', min: 10, max: 1000, step: 10, value: 500 },
    { id: 'N2', label: 'Sekundārie vijumi N₂', unit: '', min: 10, max: 1000, step: 10, value: 50 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const U2 = (p.U1 * p.N2) / p.N1;
    const cx = W * 0.4,
      cy = H / 2;
    // serde
    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 14;
    ctx.strokeRect(cx - 90, cy - 70, 180, 140);
    // tinumi: vijumu skaits zīmējumā proporcionāls N
    const tinums = (x: number, N: number, kr: string) => {
      const n = Math.max(2, Math.round(N / 50));
      for (let i = 0; i < n; i++) {
        const y = cy - 55 + (110 * (i + 0.5)) / n;
        ctx.strokeStyle = kr;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(x, y, 16, 4, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    };
    tinums(cx - 90, p.N1, c.bad);
    tinums(cx + 90, p.N2, c.good);
    // mainīgā magnētiskā plūsma serdē
    for (let i = 0; i < 6; i++) {
      const k = (st.t * 0.4 + i / 6) % 1;
      const [x, y] =
        k < 0.25
          ? [cx - 90 + 720 * k, cy - 70]
          : k < 0.5
            ? [cx + 90, cy - 70 + 560 * (k - 0.25)]
            : k < 0.75
              ? [cx + 90 - 720 * (k - 0.5), cy + 70]
              : [cx - 90, cy + 70 - 560 * (k - 0.75)];
      dot(ctx, x, y, 3, c.accent);
    }
    line(ctx, cx - 140, cy - 30, cx - 106, cy - 30, c.bad, 2);
    line(ctx, cx + 106, cy - 30, cx + 140, cy - 30, c.good, 2);
    text(ctx, `U₁ = ${fmt(p.U1)} V`, cx - 145, cy - 40, c.bad, 13, 'right');
    text(ctx, `N₁ = ${p.N1}`, cx - 145, cy - 20, c.muted, 11, 'right');
    text(ctx, `U₂ = ${fmt(+U2.toPrecision(4))} V`, cx + 145, cy - 40, c.good, 13);
    text(ctx, `N₂ = ${p.N2}`, cx + 145, cy - 20, c.muted, 11);
    text(
      ctx,
      p.N2 > p.N1 ? 'paaugstinošs transformators' : p.N2 < p.N1 ? 'pazeminošs transformators' : 'spriegums nemainās',
      cx,
      22,
      c.text,
      13,
      'center',
    );
    text(ctx, `U₂ / U₁ = N₂ / N₁ = ${fmt(+(p.N2 / p.N1).toPrecision(3))}`, cx, H - 16, c.accent, 13, 'center');
  },
  read: (p) => [
    ['Sekundārais spriegums U₂', `${fmt(+((p.U1 * p.N2) / p.N1).toPrecision(4))} V`],
    ['Strāva mainās', `${fmt(+(p.N1 / p.N2).toPrecision(3))} reizes (pretēji spriegumam)`],
  ],
};
export default sim;
