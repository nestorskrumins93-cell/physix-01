import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Speciālā relativitāte: γ = 1/√(1 − v²/c²); kustīgs pulkstenis iet lēnāk, garums kustības virzienā saīsinās.

const gamma = (b: number) => 1 / Math.sqrt(1 - b * b);
// pārbaude: v = 0,6c → γ = 1,25
console.assert(Math.abs(gamma(0.6) - 1.25) < 1e-9);

const sim: SimDef<{ t: number }> = {
  id: 'relativitate',
  icon: '',
  title: 'Lielu ātrumu fizika',
  desc: '',
  theory: '',
  params: [{ id: 'v', label: 'Ātrums v / c', unit: '%', min: 0, max: 99, step: 1, value: 80 }],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, _H, p, st, c: Palette) {
    const x = Math.min(330, W - 170);
    const g = gamma(p.v / 100);
    // divi pulksteņi: miera stāvoklī un kosmosa kuģī
    const pulk = (x: number, y: number, t: number, nos: string) => {
      ctx.strokeStyle = c.text;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 38, 0, Math.PI * 2);
      ctx.stroke();
      const a = t * Math.PI * 0.5 - Math.PI / 2;
      line(ctx, x, y, x + 30 * Math.cos(a), y + 30 * Math.sin(a), c.accent, 3);
      text(ctx, nos, x, y + 56, c.muted, 11, 'center');
      text(ctx, `${fmt(+t.toFixed(1))} s`, x, y + 72, c.text, 12, 'center');
    };
    pulk(80, 80, st.t, 'uz Zemes');
    pulk(220, 80, st.t / g, 'kuģī');
    // kuģis: saīsināts garums
    const L0 = 160;
    const L = L0 / g;
    ctx.fillStyle = c.accent;
    ctx.fillRect(x, 60, L, 30);
    ctx.strokeStyle = c.border;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(x, 60, L0, 30);
    ctx.setLineDash([]);
    text(ctx, 'kuģa garums (punktēts – miera stāvoklī)', x, 50, c.muted, 11);
    text(ctx, `γ = 1/√(1 − v²/c²) = ${fmt(+g.toFixed(3))}`, x, 130, c.text, 14);
    text(ctx, `laiks kuģī iet ${fmt(+g.toFixed(2))} reizes lēnāk`, x, 156, c.muted, 12);
    text(ctx, `garums ${fmt(+g.toFixed(2))} reizes īsāks`, x, 176, c.muted, 12);
  },
  read: (p) => [['γ', fmt(+gamma(p.v / 100).toFixed(3))]],
};
export default sim;
