import type { Palette, SimDef } from '../types';
import { dot, likne, line, text } from '../simulacijas/zimet';

// Zvaigžņu evolūcija Hercšprunga–Rasela diagrammā: zvaigzne dzīvo galvenajā secībā, tad kļūst par milzi
// un beidz kā baltais punduris (kā Saule) vai pārnova → neitronu zvaigzne / melnais caurums (masīvas zvaigznes).

const STADIJAS: Record<string, [string, number, number][]> = {
  // [stadija, log T (K), log L (Saules)]
  saule: [
    ['protozvaigzne', 3.55, 0.5],
    ['galvenā secība', 3.76, 0],
    ['sarkanais milzis', 3.55, 3],
    ['planētu miglājs', 4.8, 3.3],
    ['baltais punduris', 4.3, -2.5],
  ],
  masiva: [
    ['protozvaigzne', 3.7, 3],
    ['galvenā secība', 4.4, 4.2],
    ['sarkanais supermilzis', 3.55, 5.2],
    ['pārnova', 4.3, 9],
    ['neitronu zvaigzne / melnais caurums', 5.2, -1.5],
  ],
};
const IZSKATS = ['#fbbf24', '#fff4d6', '#ef4444', '#a78bfa', '#e0e7ff'];

const sim: SimDef<{ t: number }> = {
  id: 'zvaigznes',
  icon: '',
  title: 'Zvaigžņu evolūcija',
  desc: '',
  theory: '',
  params: [
    {
      id: 'm',
      type: 'select',
      label: 'Zvaigzne',
      options: [
        ['saule', 'Kā Saule (1 M☉)'],
        ['masiva', 'Masīva (20 M☉)'],
      ],
      value: 'saule',
    },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const x0 = 50,
      x1 = W * 0.62,
      y0 = 20,
      y1 = H - 30;
    // HR: temperatūra pieaug pa kreisi, spožums – uz augšu
    const X = (lt: number) => x1 - ((lt - 3.4) / (5.4 - 3.4)) * (x1 - x0);
    const Y = (ll: number) => y1 - ((ll + 4) / (10 + 4)) * (y1 - y0);
    line(ctx, x0, y1, x1, y1, c.muted, 1);
    line(ctx, x0, y0, x0, y1, c.muted, 1);
    text(ctx, '← karstāka', x0, y1 + 16, c.muted, 10);
    text(ctx, 'spožāka ↑', x0 + 4, y0 + 4, c.muted, 10);
    // galvenā secība
    ctx.globalAlpha = 0.15;
    likne(
      ctx,
      [X(3.5), X(3.7), X(4), X(4.5)].map((x, i) => [x, Y([-2.5, -0.5, 1.5, 4.5][i])] as [number, number]),
      c.accent,
      14,
    );
    ctx.globalAlpha = 1;
    const st_ = STADIJAS[p.m];
    const k = Math.min(st_.length - 1, Math.floor(st.t / 1.8));
    likne(
      ctx,
      st_.slice(0, k + 1).map(([, t, l]) => [X(t), Y(l)] as [number, number]),
      c.border,
      1.5,
    );
    const [nos, t, l] = st_[k];
    dot(ctx, X(t), Y(l), k === 3 && p.m === 'masiva' ? 12 : 7, IZSKATS[k]);
    st_.forEach(([n], i) => text(ctx, `${i + 1}. ${n}`, x1 + 20, 40 + i * 20, i === k ? c.accent : i < k ? c.text : c.border, 12));
    text(ctx, nos, X(t) + 10, Y(l) - 8, c.text, 11);
  },
  isIdle: (st) => st.t > 1.8 * 5,
  read: (p) => [['Beigas', p.m === 'saule' ? 'baltais punduris' : 'pārnova → neitronu zvaigzne vai melnais caurums']],
};
export default sim;
