import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { arrow, text } from '../simulacijas/zimet';

// Priedēkļu kāpnes: viens lielums pierakstīts ar dažādiem priedēkļiem; katrs pakāpiens ×10 vai ×1000.

const PRIED: [string, string, number][] = [
  ['k', 'kilo', 3],
  ['', '—', 0],
  ['d', 'deci', -1],
  ['c', 'centi', -2],
  ['m', 'mili', -3],
  ['μ', 'mikro', -6],
];
const ziniski = (x: number) => {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9);
  if (e >= -3 && e < 6) return fmt(+x.toPrecision(6));
  const sup = String(e)
    .replace('-', '⁻')
    .replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);
  return `${fmt(+(x / 10 ** e).toPrecision(4))}·10${sup}`;
};

const sim: SimDef = {
  id: 'priedekli',
  icon: '',
  title: 'Priedēkļi',
  desc: '',
  theory: '',
  isStatic: true,
  params: [
    { id: 'x', label: 'Vērtība', unit: '', min: 0.001, max: 1e6, step: 0.001, value: 2.5 },
    {
      id: 'no',
      type: 'select',
      label: 'Dota mērvienībā',
      options: PRIED.map(([s, , e]) => [String(e), `${s}m`]),
      value: '3',
    },
    {
      id: 'v',
      type: 'select',
      label: 'Lielums',
      options: [
        ['m', 'garums (m)'],
        ['g', 'masa (g)'],
        ['L', 'tilpums (L)'],
        ['s', 'laiks (s)'],
      ],
      value: 'm',
    },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const pamata = p.x * 10 ** Number(p.no);
    const h = (H - 30) / PRIED.length;
    PRIED.forEach(([s, nos, e], i) => {
      const y = 20 + i * h,
        x = 40 + i * 36,
        izv = String(e) === p.no;
      ctx.fillStyle = izv ? 'rgba(96,165,250,0.25)' : 'rgba(127,127,127,0.08)';
      ctx.fillRect(x, y, W - x - 40, h - 6);
      text(ctx, `${s}${p.v}`, x + 10, y + h / 2 + 2, izv ? c.accent : c.text, 15);
      text(
        ctx,
        `${nos}${
          e
            ? ` (10${String(e)
                .replace('-', '⁻')
                .replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])})`
            : ' (pamatvienība)'
        }`,
        x + 60,
        y + h / 2 + 2,
        c.muted,
        11,
      );
      text(ctx, `${ziniski(pamata / 10 ** e)} ${s}${p.v}`, W - 50, y + h / 2 + 2, izv ? c.accent : c.text, 14, 'right');
      if (i < PRIED.length - 1) {
        const k = 10 ** (e - PRIED[i + 1][2]);
        arrow(ctx, x + 6, y + h - 6, x + 30, y + h + 4, c.warn, 1.5);
        text(ctx, `×${fmt(k)}`, x - 30, y + h + 2, c.warn, 10);
      }
    });
  },
  read: (p) => [['Pamatvienībā', `${ziniski(p.x * 10 ** Number(p.no))} ${p.v}`]],
};
export default sim;
