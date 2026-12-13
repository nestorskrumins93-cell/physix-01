import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, dot, text } from '../simulacijas/zimet';

// Gravitācija: F = G·m₁m₂/r²; Ņūtona lielgabals – horizontāli izšauts lādiņš krīt atpakaļ, riņķo
// (v₁ = √(gR) ≈ 7,9 km/s) vai aizlido (v₂ ≈ 11,2 km/s).

const G = 6.67e-11;
const R_Z = 6.37e6,
  M_Z = 5.97e24;
const V1 = Math.sqrt((G * M_Z) / R_Z);

type St = { x: number; y: number; vx: number; vy: number; cels: [number, number][]; beigas: string };

const sim: SimDef<St> = {
  id: 'gravitacija',
  icon: '',
  title: 'Gravitācija un pavadoņi',
  desc: '',
  theory: '',
  params: [
    {
      id: 'rez',
      type: 'select',
      label: 'Režīms',
      options: [
        ['pavadonis', 'Ņūtona lielgabals'],
        ['speks', 'Divu ķermeņu pievilkšanās'],
      ],
      value: 'pavadonis',
    },
    { id: 'v', label: 'Šāviena ātrums', unit: 'km/s', min: 3, max: 12, step: 0.1, value: 7.9 },
    { id: 'm', label: 'Masas (abām)', unit: 'kg', min: 1, max: 1000, step: 1, value: 100 },
    { id: 'r', label: 'Attālums r', unit: 'm', min: 0.5, max: 10, step: 0.5, value: 1 },
  ],
  reset: (p) => ({ x: 0, y: R_Z * 1.02, vx: p.v * 1000, vy: 0, cels: [], beigas: '' }),
  step(st, p, dt) {
    if (p.rez !== 'pavadonis' || st.beigas) return;
    // skaitliska integrācija; 1 ekrāna sekunde ≈ 15 min
    const h = 30,
      n = Math.round((dt * 900) / h);
    for (let i = 0; i < n; i++) {
      const r = Math.hypot(st.x, st.y);
      const a = (G * M_Z) / (r * r);
      st.vx -= (a * st.x * h) / r;
      st.vy -= (a * st.y * h) / r;
      st.x += st.vx * h;
      st.y += st.vy * h;
      if (r < R_Z) st.beigas = 'nokrita uz Zemes';
      if (r > R_Z * 6) st.beigas = 'aizlidoja prom no Zemes';
      if (st.beigas) break;
    }
    st.cels.push([st.x, st.y]);
    if (st.cels.length > 600) st.cels.shift();
  },
  draw(ctx, W, H, p, st, c: Palette) {
    if (p.rez === 'speks') {
      const F = (G * p.m * p.m) / (p.r * p.r);
      const d = 40 + p.r * 30;
      dot(ctx, W / 2 - d / 2, H / 2, 10 + Math.cbrt(p.m) * 2, c.accent);
      dot(ctx, W / 2 + d / 2, H / 2, 10 + Math.cbrt(p.m) * 2, c.accent);
      arrow(ctx, W / 2 - d / 2, H / 2, W / 2 - d / 2 + 30, H / 2, c.good, 2);
      arrow(ctx, W / 2 + d / 2, H / 2, W / 2 + d / 2 - 30, H / 2, c.good, 2);
      text(ctx, `F = G·m₁m₂/r² = ${fmt(+(F * 1e9).toPrecision(3))}·10⁻⁹ N`, 16, 22, c.text, 13);
      text(ctx, 'tik vāji – tāpēc ikdienā priekšmetu pievilkšanos nemanām', 16, 42, c.muted, 12);
      text(ctx, `Zeme tevi (60 kg) velk ar ${fmt(Math.round(60 * 9.8))} N`, 16, H - 12, c.muted, 12);
      return;
    }
    const k = (H / 2 - 10) / (R_Z * 2.2);
    const cx = W / 2,
      cy = H / 2;
    const P = (x: number, y: number): [number, number] => [cx + x * k, cy - y * k];
    dot(ctx, cx, cy, R_Z * k, '#2563eb');
    ctx.strokeStyle = c.warn;
    ctx.lineWidth = 2;
    ctx.beginPath();
    st.cels.forEach(([x, y], i) => (i ? ctx.lineTo(...P(x, y)) : ctx.moveTo(...P(x, y))));
    ctx.stroke();
    if (!st.beigas || st.beigas.startsWith('nok')) dot(ctx, ...P(st.x, st.y), 4, c.bad);
    const v = p.v * 1000;
    const apr =
      st.beigas ||
      (v < V1 * 0.98 ? 'par lēnu – nokritīs' : v < 11.2e3 ? 'riņķo ap Zemi (pavadonis)' : 'pārsniedz 2. kosmisko ātrumu – aizlidos');
    text(ctx, apr, 16, 22, c.text, 13);
    text(ctx, `1. kosmiskais ātrums v₁ = √(gR) ≈ ${fmt(+(V1 / 1000).toFixed(1))} km/s`, 16, H - 12, c.muted, 11);
  },
  read: (p) => [['Ātrums pret v₁', `${fmt(+((p.v * 1000) / V1).toFixed(2))}·v₁`]],
};
export default sim;
