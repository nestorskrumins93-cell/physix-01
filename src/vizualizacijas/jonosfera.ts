import type { Palette, SimDef } from '../types';
import { dot, text } from '../simulacijas/zimet';

// Radioviļņi ap Zemi: garie un vidējie viļņi apliecas ap Zemi, īsie atstarojas no jonosfēras,
// ultraīsie (UĪV, TV, mobilie) iet cauri jonosfērai – vajag tiešu redzamību vai satelītu.

const VEIDI: Record<string, [string, string]> = {
  gari: ['Garie viļņi', 'apliecas ap Zemes virsmu'],
  isi: ['Īsie viļņi', 'atstarojas no jonosfēras – sasniedz citus kontinentus'],
  uiv: ['Ultraīsie viļņi', 'iet cauri jonosfērai – vajag tiešu redzamību vai satelītu'],
};

const sim: SimDef<{ t: number }> = {
  id: 'jonosfera',
  icon: '',
  title: 'Radioviļņi ap Zemi',
  desc: '',
  theory: '',
  params: [{ id: 'v', type: 'select', label: 'Viļņi', options: Object.entries(VEIDI).map(([k, v]) => [k, v[0]]), value: 'isi' }],
  isStatic: true,
  reset: () => ({ t: 0 }),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const cx = W / 2,
      cy = H + 330,
      R = 400,
      Rj = 460;
    ctx.fillStyle = 'rgba(167,139,250,0.15)';
    ctx.beginPath();
    ctx.arc(cx, cy, Rj + 18, Math.PI, 2 * Math.PI);
    ctx.arc(cx, cy, Rj, 2 * Math.PI, Math.PI, true);
    ctx.fill();
    text(ctx, 'jonosfēra', cx, cy - Rj - 24, c.muted, 11, 'center');
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    const a0 = -Math.PI / 2 - 0.55;
    const pt = (a: number, r: number): [number, number] => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    dot(ctx, ...pt(a0, R + 6), 6, c.warn);
    text(ctx, 'raidītājs', ...pt(a0, R + 22), c.text, 11, 'center');
    ctx.strokeStyle = c.warn;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (p.v === 'gari') {
      for (let i = 0; i <= 50; i++) {
        const a = a0 + 1.1 * 1 * (i / 50);
        const [x, y] = pt(a, R + 10);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
    } else {
      // zigzags: uz augšu līdz jonosfērai, atstarojas un atpakaļ
      const lecs = 0.37;
      const [sx, sy] = pt(a0, R);
      ctx.moveTo(sx, sy);
      for (let j = 1; j <= 6; j++) {
        const augsa = j % 2 === 1;
        if (p.v === 'uiv' && augsa) {
          ctx.lineTo(...pt(a0 + lecs / 2, Rj + 90));
          break;
        }
        ctx.lineTo(...pt(a0 + (lecs / 2) * j, augsa ? Rj : R));
      }
    }
    ctx.stroke();
    const [nos, apr] = VEIDI[p.v];
    text(ctx, `${nos}: ${apr}`, 16, 22, c.text, 13);
  },
  read: (p) => [['Izplatīšanās', VEIDI[p.v][1]]],
};
export default sim;
