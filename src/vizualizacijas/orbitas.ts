import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { dot, text } from '../simulacijas/zimet';

// Saules sistēma: planētas riņķo ap Sauli; tālākām planētām garāks gads (Keplera 3. likums: T² ~ a³).

const PLANETAS: [string, number, number, string][] = [
  // nosaukums, attālums AU, rādiuss zīmējumā, krāsa
  ['Merkurs', 0.39, 3, '#a8a29e'],
  ['Venera', 0.72, 4, '#fcd34d'],
  ['Zeme', 1, 4.5, '#3b82f6'],
  ['Marss', 1.52, 3.5, '#ef4444'],
  ['Jupiters', 5.2, 8, '#f59e0b'],
  ['Saturns', 9.58, 7, '#eab308'],
  ['Urāns', 19.2, 5.5, '#67e8f9'],
  ['Neptūns', 30.1, 5.5, '#6366f1'],
];
const gads = (a: number) => a ** 1.5; // Zemes gados

const sim: SimDef<{ t: number }> = {
  id: 'orbitas',
  icon: '',
  title: 'Saules sistēma',
  desc: '',
  theory: '',
  params: [
    {
      id: 'kuras',
      type: 'select',
      label: 'Rādīt',
      options: [
        ['iekseja', 'Iekšējās planētas'],
        ['visas', 'Visas planētas'],
      ],
      value: 'iekseja',
    },
    { id: 'atr', label: 'Laika ātrums', unit: 'gadi/s', min: 0.1, max: 20, step: 0.1, value: 0.5 },
  ],
  reset: () => ({ t: 0 }),
  step(st, p, dt) {
    st.t += dt * p.atr;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const pl = p.kuras === 'iekseja' ? PLANETAS.slice(0, 4) : PLANETAS;
    const cx = W * 0.4,
      cy = H / 2;
    const maxA = pl.at(-1)![1];
    const R = (a: number) => (p.kuras === 'iekseja' ? (a / maxA) * (H / 2 - 16) : (Math.sqrt(a) / Math.sqrt(maxA)) * (H / 2 - 16));
    dot(ctx, cx, cy, 12, '#fde047');
    for (const [, a, r, kr] of pl) {
      ctx.strokeStyle = c.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R(a), 0, Math.PI * 2);
      ctx.stroke();
      const fi = (2 * Math.PI * st.t) / gads(a);
      dot(ctx, cx + R(a) * Math.cos(fi), cy - R(a) * Math.sin(fi), r, kr);
    }
    let y = 30;
    text(ctx, 'Planēta: gads', W * 0.72, y, c.muted, 11);
    for (const [nos, a, , kr] of pl) {
      y += 18;
      text(ctx, `${nos}: ${fmt(+gads(a).toPrecision(3))} g.`, W * 0.72, y, kr, 12);
    }
    text(ctx, `pagājis: ${fmt(+st.t.toFixed(1))} Zemes gadi`, 16, H - 12, c.text, 12);
    if (p.kuras === 'visas') text(ctx, 'attālumi saspiesti', 16, 20, c.muted, 11);
  },
  read: () => [['Keplera 3. likums', 'T² / a³ = const']],
};
export default sim;
