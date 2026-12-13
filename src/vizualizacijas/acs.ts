import type { Palette, SimDef } from '../types';
import { dot, line, text } from '../simulacijas/zimet';

// Acs un redzes defekti: stari no tāla priekšmeta fokusējas uz tīklenes, pirms tās (tuvredzība) vai aiz tās (tālredzība).

const sim: SimDef = {
  id: 'acs',
  icon: '',
  title: 'Acs',
  desc: '',
  theory: '',
  isStatic: true,
  params: [
    {
      id: 'redze',
      type: 'select',
      label: 'Redze',
      options: [
        ['normala', 'Normāla'],
        ['tuv', 'Tuvredzība'],
        ['tal', 'Tālredzība'],
      ],
      value: 'tuv',
    },
    {
      id: 'brilles',
      type: 'select',
      label: 'Brilles',
      options: [
        ['ne', 'Bez brillēm'],
        ['ja', 'Ar piemērotām brillēm'],
      ],
      value: 'ne',
    },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const cx = W * 0.62,
      cy = H / 2,
      R = 80;
    const lx = cx - R + 14,
      tikl = cx + R - 4;
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, R - 3, -0.6, 0.6);
    ctx.stroke();
    ctx.fillStyle = 'rgba(147,197,253,0.6)';
    ctx.beginPath();
    ctx.ellipse(lx, cy, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    const labo = p.brilles === 'ja' && p.redze !== 'normala';
    const nobide = labo ? 0 : p.redze === 'tuv' ? -45 : p.redze === 'tal' ? 40 : 0;
    const fokuss = tikl + nobide;
    const bx = lx - 70;
    if (labo) {
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(bx, cy, p.redze === 'tuv' ? 3 : 9, 45, 0, 0, Math.PI * 2);
      ctx.stroke();
      text(ctx, p.redze === 'tuv' ? '− lēca' : '+ lēca', bx, cy - 54, c.accent, 12, 'center');
    }
    for (const y0 of [-24, 0, 24]) {
      // brilles nedaudz izkliedē (−) vai savāc (+) starus pirms acs
      const yL = y0 * (labo ? (p.redze === 'tuv' ? 1.25 : 0.8) : 1);
      line(ctx, 20, cy + y0, labo ? bx : lx, cy + y0, '#facc15', 1.8);
      if (labo) line(ctx, bx, cy + y0, lx, cy + yL, '#facc15', 1.8);
      // stars iet uz fokusu, bet apstājas uz tīklenes, ja fokuss ir aiz tās
      const lidz = Math.min(fokuss, tikl);
      line(ctx, lx, cy + yL, lidz, cy + yL * (1 - (lidz - lx) / (fokuss - lx)), '#facc15', 1.8);
      if (fokuss < tikl) line(ctx, fokuss, cy, tikl, cy - yL * ((tikl - fokuss) / (fokuss - lx)), '#facc15', 1.8);
    }
    dot(ctx, fokuss, cy, 4, c.bad);
    text(ctx, 'tīklene', tikl + 10, cy - 50, '#ef4444', 11);
    text(ctx, 'acs lēca', lx, cy + 46, c.muted, 11, 'center');
    const apraksts =
      p.redze === 'normala'
        ? 'Stari fokusējas uz tīklenes – attēls ass'
        : labo
          ? `Brilles pārvieto fokusu uz tīkleni – attēls ass`
          : p.redze === 'tuv'
            ? 'Tuvredzība: fokuss pirms tīklenes – tāli priekšmeti izplūduši'
            : 'Tālredzība: fokuss aiz tīklenes – tuvi priekšmeti izplūduši';
    text(ctx, apraksts, 14, 20, c.text, 13);
  },
  read: (p) => [['Labo ar', p.redze === 'tuv' ? 'izkliedētājlēcām (−)' : p.redze === 'tal' ? 'savācējlēcām (+)' : 'nav jālabo']],
};
export default sim;
