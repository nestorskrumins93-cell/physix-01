import type { Palette, SimDef } from '../types';
import { dot, line, rnd, text } from '../simulacijas/zimet';

// Lāzers: sūknēšana ierosina atomus; fotons izraisa inducēto starojumu – rodas identisks fotons.
// Ja ierosināto atomu ir vairāk nekā neierosināto (inversā apdzīvotība), fotonu skaits starp spoguļiem aug.

const MAX = 60;

const sim: SimDef<{ n: number; t: number }> = {
  id: 'lazers',
  icon: '',
  title: 'Lāzers',
  desc: '',
  theory: '',
  params: [{ id: 'P', label: 'Sūknēšana (ierosināti atomi)', unit: '%', min: 0, max: 100, step: 5, value: 70 }],
  reset: () => ({ n: 1, t: 0 }),
  step(st, p, dt) {
    st.t += dt;
    // pastiprinājums ~ (ierosināti − neierosināti); daļa fotonu iziet caur puscaurspīdīgo spoguli
    st.n = Math.max(0.5, Math.min(MAX, st.n * Math.exp(((2 * p.P) / 100 - 1 - 0.1) * 2 * dt)));
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const x0 = 50,
      x1 = W - 120,
      cy = H / 2;
    line(ctx, x0, cy - 60, x0, cy + 60, c.text, 6);
    line(ctx, x1, cy - 60, x1, cy + 60, 'rgba(203,213,225,0.6)', 6);
    text(ctx, 'spogulis', x0, cy + 80, c.muted, 10, 'center');
    text(ctx, 'pusspogulis', x1, cy + 80, c.muted, 10, 'center');
    // atomi: ierosinātie spīd
    for (let i = 0; i < 40; i++) {
      const ier = rnd(i) < p.P / 100;
      dot(ctx, x0 + 20 + rnd(i + 7) * (x1 - x0 - 40), cy - 45 + rnd(i + 3) * 90, 4, ier ? '#f87171' : c.border);
    }
    // fotoni lido turp un atpakaļ, visi vienā fāzē
    const n = Math.round(st.n);
    for (let i = 0; i < n; i++) {
      const L = x1 - x0;
      const s = (st.t * 300 + rnd(i + 50) * 2 * L) % (2 * L);
      const x = s < L ? x0 + s : x1 - (s - L);
      dot(ctx, x, cy - 40 + rnd(i + 90) * 80, 2.5, '#ef4444');
    }
    // izejošais stars
    const I = st.n / MAX;
    if (I > 0.05) line(ctx, x1 + 4, cy, W - 10, cy, `rgba(239,68,68,${I})`, 2 + 6 * I);
    text(
      ctx,
      p.P > 55 ? 'inversā apdzīvotība – fotonu skaits aug, lāzers spīd' : 'par maz ierosināto atomu – lāzers nespīd',
      16,
      22,
      p.P > 55 ? c.good : c.warn,
      13,
    );
  },
  read: (_p, st) => [['Fotoni rezonatorā', String(Math.round(st.n))]],
};
export default sim;
