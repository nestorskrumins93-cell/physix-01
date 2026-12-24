import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, line, text } from '../simulacijas/zimet';

// Dinamometrs: atspere izstiepjas proporcionāli spēkam (F = k·Δl); svars F = m·g atkarīgs no planētas.

const PLAN: Record<string, [string, number]> = {
  zeme: ['Zeme', 9.8],
  menes: ['Mēness', 1.6],
  marss: ['Marss', 3.7],
  jupiters: ['Jupiters', 24.8],
};
const K = 100; // N/m

const sim: SimDef<{ y: number; v: number }> = {
  id: 'atspere',
  icon: '',
  title: 'Dinamometrs un svars',
  desc: '',
  theory: '',
  params: [
    { id: 'm', label: 'Masa m', unit: 'kg', min: 0, max: 2, step: 0.1, value: 0.5 },
    {
      id: 'pl',
      type: 'select',
      label: 'Kur mēra',
      options: Object.entries(PLAN).map(([k, v]) => [k, `${v[0]} (g = ${v[1]} N/kg)`]),
      value: 'zeme',
    },
  ],
  reset: () => ({ y: 0, v: 0 }),
  step(st, p, dt) {
    // atspere iesvārstās un nomierinās pie Δl = mg/k
    const lid = (p.m * PLAN[p.pl][1]) / K;
    st.v += (-(st.y - lid) * 40 - st.v * 3) * dt;
    st.y += st.v * dt;
  },
  isIdle: (st, p) => Math.abs(st.v) < 1e-4 && Math.abs(st.y - (p.m * PLAN[p.pl][1]) / K) < 1e-4,
  draw(ctx, W, _H, p, st, c: Palette) {
    const g = PLAN[p.pl][1];
    const cx = W * 0.3,
      top = 20,
      px = 340; // px uz metru: līdz 50 N ietilpst
    const gar = 50 + st.y * px;
    line(ctx, cx - 40, top, cx + 40, top, c.text, 4);
    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, top);
    for (let i = 0; i <= 16; i++) ctx.lineTo(cx + (i % 2 ? 10 : -10) * (i && i < 16 ? 1 : 0), top + (gar * i) / 16);
    ctx.stroke();
    for (let n = 0; n <= 50; n += 5) {
      const yy = top + 50 + (n / K) * px;
      line(ctx, cx + 30, yy, cx + 38, yy, c.text, 1);
      if (n % 10 === 0) text(ctx, String(n), cx + 42, yy + 4, c.text, 10);
    }
    text(ctx, 'N', cx + 42, top + 40, c.muted, 10);
    line(ctx, cx + 12, top + gar, cx + 34, top + gar, c.bad, 2);
    if (p.m > 0) {
      const s = 18 + p.m * 12;
      ctx.fillStyle = c.accent;
      ctx.fillRect(cx - s / 2, top + gar, s, s);
      arrow(ctx, cx, top + gar + s, cx, top + gar + s + 10 + p.m * g * 2, c.warn, 3);
    }
    text(ctx, PLAN[p.pl][0], W * 0.58, 50, c.text, 16);
    text(ctx, `masa m = ${fmt(p.m)} kg (visur vienāda)`, W * 0.58, 80, c.text, 13);
    text(ctx, `svars F = m · g = ${fmt(p.m)} · ${fmt(g)} = ${fmt(+(p.m * g).toFixed(2))} N`, W * 0.58, 106, c.accent, 13);
    text(ctx, `atspere izstiepjas: Δl = F / k = ${fmt(+(((p.m * g) / K) * 100).toFixed(1))} cm`, W * 0.58, 132, c.muted, 12);
  },
  read: (p) => [['Svars F', `${fmt(+(p.m * PLAN[p.pl][1]).toFixed(2))} N`]],
};
export default sim;
