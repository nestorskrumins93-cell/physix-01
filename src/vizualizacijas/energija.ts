import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, dot, line, text } from '../simulacijas/zimet';

// Mehāniskā enerģija: bumba ripo pa kalnu – E_p = mgh pāriet E_k = mv²/2; bez berzes kopējā enerģija nemainās,
// ar berzi daļa pārvēršas siltumā Q = μ·m·g·s_horizontāli. Režīmā "darbs": A = F·s·cos α, P = A/t.

const G = 9.8;
const forma = (x: number) => 0.5 + 0.5 * Math.cos(x * Math.PI); // kalna profils 0…1, x = 0…2

type St = { x: number; dir: number; Q: number; t: number };

const sim: SimDef<St> = {
  id: 'energija',
  icon: '',
  title: 'Mehāniskā enerģija',
  desc: '',
  theory: '',
  params: [
    {
      id: 'rez',
      type: 'select',
      label: 'Režīms',
      options: [
        ['kalns', 'Enerģijas pārvērtības'],
        ['darbs', 'Darbs un jauda'],
      ],
      value: 'kalns',
    },
    { id: 'm', label: 'Masa m', unit: 'kg', min: 1, max: 50, step: 1, value: 2 },
    { id: 'h', label: 'Augstums h / ceļš s', unit: 'm', min: 1, max: 20, step: 1, value: 5 },
    { id: 'mu', label: 'Berze μ (%) / leņķis α (°)', unit: '', min: 0, max: 60, step: 5, value: 0 },
  ],
  reset: () => ({ x: 0.02, dir: 1, Q: 0, t: 0 }),
  step(st, p, dt) {
    st.t += dt;
    if (p.rez !== 'kalns') return;
    const E0 = p.m * G * p.h;
    for (let i = 0; i < 20; i++) {
      const h = dt / 20;
      const y = p.h * forma(st.x);
      const v = Math.sqrt(Math.max(0, (2 * (E0 - st.Q - p.m * G * y)) / p.m));
      const slip = -0.5 * Math.PI * Math.sin(st.x * Math.PI); // dy/dx metros (x metros = x·h)
      const dxm = (st.dir * v * h) / Math.hypot(1, slip);
      const jx = Math.max(0, Math.min(2, st.x + dxm / p.h));
      const jQ = st.Q + (p.mu / 100) * p.m * G * Math.abs(dxm);
      // ja enerģijas nepietiek, lai uzkāptu, bumba apgriežas
      if (E0 - jQ < p.m * G * p.h * forma(jx) || jx === 0 || jx === 2) st.dir = -st.dir;
      else {
        st.x = jx;
        st.Q = jQ;
      }
    }
  },
  isIdle: (st, p) => p.rez === 'kalns' && p.mu > 0 && p.m * G * p.h - st.Q < 0.01 * p.m * G * p.h,
  draw(ctx, W, H, p, st, c: Palette) {
    if (p.rez === 'darbs') {
      // klucis velk ar spēku F leņķī α; P = A/t
      const F = p.m * 5,
        a = (p.mu * Math.PI) / 180;
      const t = Math.min(st.t, 4);
      const x = 40 + (t / 4) * (W - 160);
      line(ctx, 20, H - 40, W - 20, H - 40, c.muted, 2);
      ctx.fillStyle = c.accent;
      ctx.fillRect(x, H - 80, 60, 40);
      arrow(ctx, x + 60, H - 60, x + 60 + 70 * Math.cos(a), H - 60 - 70 * Math.sin(a), c.good, 3);
      const A = F * p.h * Math.cos(a);
      text(ctx, `A = F·s·cos α = ${fmt(F)} · ${fmt(p.h)} · cos ${p.mu}° = ${fmt(+A.toFixed(1))} J`, 16, 22, c.text, 13);
      text(ctx, `jauda P = A/t = ${fmt(+(A / 4).toFixed(1))} W (t = 4 s)`, 16, 44, c.muted, 12);
      return;
    }
    const w = W * 0.6;
    const X = (x: number) => 30 + (x / 2) * w,
      Y = (x: number) => H - 30 - forma(x) * (H - 80);
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(i / 50), Y(i / 50));
    ctx.stroke();
    dot(ctx, X(st.x), Y(st.x) - 9, 9, c.bad);
    const E0 = p.m * G * p.h,
      Ep = p.m * G * p.h * forma(st.x),
      Ek = Math.max(0, E0 - Ep - st.Q);
    const bx = W * 0.7,
      bh = H - 70;
    (
      [
        ['E_p', Ep, c.accent],
        ['E_k', Ek, c.good],
        ['siltums', st.Q, c.warn],
      ] as [string, number, string][]
    ).forEach(([n, e, kr], i) => {
      ctx.fillStyle = kr;
      ctx.fillRect(bx + i * 46, 30 + bh - (bh * e) / E0, 34, (bh * e) / E0);
      text(ctx, n, bx + i * 46 + 17, H - 20, kr, 11, 'center');
    });
    text(ctx, p.mu ? 'ar berzi daļa enerģijas pārvēršas siltumā' : 'bez berzes E_p + E_k = const', 16, 20, c.text, 13);
    text(ctx, `E₀ = mgh = ${fmt(Math.round(E0))} J`, 16, 40, c.muted, 12);
  },
  read: (p) => [['Sākuma enerģija mgh', `${fmt(Math.round(p.m * G * p.h))} J`]],
};
export default sim;
