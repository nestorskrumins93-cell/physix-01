import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Apstāšanās ceļš = reakcijas ceļš + bremzēšanas ceļš; pasažieris inerces dēļ turpina kustību, ja nav piesprādzējies.

const CELS: Record<string, [string, number]> = { sauss: ['Sauss asfalts', 7], slapjs: ['Slapjš asfalts', 4.5], ledus: ['Ledus', 1.5] };
export const celi = (p: any) => {
  const v = p.v / 3.6,
    a = CELS[p.cels][1];
  return { v, a, sr: v * p.tr, sb: (v * v) / (2 * a) };
};
// pārbaude: 50 km/h, 1 s, sauss → reakcijas ceļš 13,9 m
console.assert(Math.abs(celi({ v: 50, tr: 1, cels: 'sauss' }).sr - 13.89) < 0.01);

const sim: SimDef<{ t: number }> = {
  id: 'bremzesana',
  icon: '',
  title: 'Apstāšanās ceļš',
  desc: '',
  theory: '',
  params: [
    { id: 'v', label: 'Ātrums', unit: 'km/h', min: 10, max: 130, step: 5, value: 50 },
    { id: 'tr', label: 'Reakcijas laiks', unit: 's', min: 0.5, max: 2.5, step: 0.1, value: 1 },
    { id: 'cels', type: 'select', label: 'Ceļš', options: Object.entries(CELS).map(([k, v]) => [k, v[0]]), value: 'sauss' },
    {
      id: 'josta',
      type: 'select',
      label: 'Drošības josta',
      options: [
        ['ja', 'Piesprādzējies'],
        ['ne', 'Nav piesprādzējies'],
      ],
      value: 'ja',
    },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st, p) => {
    const { v, a } = celi(p);
    return st.t > p.tr + v / a + 1.5;
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const { v, a, sr, sb } = celi(p);
    const kop = sr + sb;
    const k = (W - 120) / Math.max(kop, 40);
    const tb = Math.max(0, st.t - p.tr);
    const s = st.t < p.tr ? v * st.t : sr + Math.min(sb, v * tb - (a * tb * tb) / 2);
    const brauc = st.t < p.tr + v / a;
    const y = H - 70;
    line(ctx, 10, y + 20, W - 10, y + 20, c.muted, 2);
    ctx.fillStyle = 'rgba(250,204,21,0.35)';
    ctx.fillRect(30, y + 24, sr * k, 10);
    ctx.fillStyle = 'rgba(239,68,68,0.35)';
    ctx.fillRect(30 + sr * k, y + 24, sb * k, 10);
    text(ctx, `reakcija ${fmt(+sr.toFixed(1))} m`, 30, y + 50, '#ca8a04', 11);
    text(ctx, `bremzēšana ${fmt(+sb.toFixed(1))} m`, 30 + sr * k, y + 64, c.bad, 11);
    const x = 30 + s * k;
    ctx.fillStyle = c.accent;
    ctx.fillRect(x - 60, y - 10, 60, 28);
    ctx.fillRect(x - 46, y - 26, 34, 18);
    // pasažieris: bez jostas pēc bremzēšanas sākuma turpina uz priekšu
    const izkrit = p.josta === 'ne' && st.t > p.tr ? Math.min(22, (st.t - p.tr) * 40) : 0;
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(x - 28 + izkrit, y - 18 - izkrit * 0.3, 6, 0, Math.PI * 2);
    ctx.fill();
    text(
      ctx,
      brauc ? (st.t < p.tr ? 'vadītājs pamana briesmas…' : 'bremzē…') : `apstājās pēc ${fmt(+kop.toFixed(1))} m`,
      14,
      22,
      c.text,
      14,
    );
    if (p.josta === 'ne' && st.t > p.tr) text(ctx, 'inerce: pasažieris turpina kustību uz priekšu!', 14, 44, c.bad, 12);
  },
  read: (p) => {
    const { sr, sb } = celi(p);
    return [
      ['Reakcijas ceļš', `${fmt(+sr.toFixed(1))} m`],
      ['Bremzēšanas ceļš', `${fmt(+sb.toFixed(1))} m`],
      ['Apstāšanās ceļš', `${fmt(+(sr + sb).toFixed(1))} m`],
    ];
  },
};
export default sim;
