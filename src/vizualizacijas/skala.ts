import { fmt } from '../core/store';
import type { Palette, SimDef } from '../types';
import { line, text } from '../simulacijas/zimet';

// Mērinstrumenta skala: iedaļas vērtība = (blakus skaitļu starpība) / iedaļu skaits starp tiem.

const INSTR: Record<string, { nos: string; vien: string; no: number; lidz: number; solis: number }> = {
  termometrs: { nos: 'Termometrs', vien: '°C', no: -20, lidz: 50, solis: 10 },
  cilindrs: { nos: 'Mērcilindrs', vien: 'mL', no: 0, lidz: 100, solis: 20 },
  dinamometrs: { nos: 'Dinamometrs', vien: 'N', no: 0, lidz: 10, solis: 2 },
  lineals: { nos: 'Lineāls', vien: 'cm', no: 0, lidz: 10, solis: 1 },
};
const merijums = (p: any) => {
  const s = INSTR[p.instr],
    ied = s.solis / Number(p.n);
  const v = s.no + ((s.lidz - s.no) * p.v) / 100;
  return { s, ied, v: Math.round(v / ied) * ied };
};

const sim: SimDef = {
  id: 'skala',
  icon: '',
  title: 'Mērinstrumenta skala',
  desc: '',
  theory: '',
  isStatic: true,
  params: [
    { id: 'instr', type: 'select', label: 'Instruments', options: Object.entries(INSTR).map(([k, v]) => [k, v.nos]), value: 'termometrs' },
    {
      id: 'n',
      type: 'select',
      label: 'Iedaļas starp skaitļiem',
      options: [
        ['2', '2'],
        ['5', '5'],
        ['10', '10'],
      ],
      value: '5',
    },
    { id: 'v', label: 'Rādījums', unit: '%', min: 0, max: 100, step: 1, value: 55 },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const { s, ied, v } = merijums(p);
    const n = Number(p.n);
    const dalas = ((s.lidz - s.no) / s.solis) * n;
    const horiz = p.instr === 'lineals';
    const a = horiz ? 40 : H - 30,
      b = horiz ? W * 0.62 : 30,
      x0 = horiz ? 0 : 120;
    const poz = (val: number) => a + ((b - a) * (val - s.no)) / (s.lidz - s.no);
    if (horiz) {
      ctx.fillStyle = 'rgba(253,230,138,0.6)';
      ctx.fillRect(30, 80, W * 0.62, 50);
      ctx.fillStyle = c.accent;
      ctx.fillRect(40, 140, poz(v) - 40, 14);
      text(ctx, 'mērāmais priekšmets', 40, 172, c.muted, 11);
    } else {
      ctx.strokeStyle = c.text;
      ctx.lineWidth = 2;
      ctx.strokeRect(x0 - 14, 20, 28, H - 40);
      ctx.fillStyle = p.instr === 'termometrs' ? c.bad : p.instr === 'cilindrs' ? 'rgba(59,130,246,0.55)' : c.warn;
      if (p.instr === 'dinamometrs') ctx.fillRect(x0 - 14, poz(v) - 2, 28, 4);
      else ctx.fillRect(x0 - 12, poz(v), 24, a - poz(v) + 8);
    }
    for (let i = 0; i <= dalas; i++) {
      const val = s.no + (i * s.solis) / n,
        q = poz(val),
        liels = i % n === 0;
      if (horiz) {
        line(ctx, q, 80, q, 80 + (liels ? 22 : 12), c.text, 1);
        if (liels) text(ctx, fmt(val), q, 118, c.text, 12, 'center');
      } else {
        line(ctx, x0 + 14, q, x0 + 14 + (liels ? 16 : 8), q, c.text, 1);
        if (liels) text(ctx, fmt(val), x0 + 36, q + 4, c.text, 12);
      }
    }
    const tx = horiz ? 40 : 240;
    text(ctx, s.nos, tx, horiz ? 30 : 50, c.text, 15);
    text(ctx, `Iedaļas vērtība = ${fmt(s.solis)} / ${p.n} = ${fmt(+ied.toPrecision(3))} ${s.vien}`, tx, horiz ? 200 : 90, c.accent, 13);
    text(ctx, `Rādījums: ${fmt(+v.toPrecision(4))} ${s.vien}`, tx, horiz ? 224 : 118, c.text, 15);
    text(ctx, `Mērījuma kļūda ≈ ± ${fmt(+(ied / 2).toPrecision(3))} ${s.vien} (puse iedaļas)`, tx, horiz ? 246 : 144, c.muted, 11);
  },
  read: (p) => {
    const { s, ied, v } = merijums(p);
    return [
      ['Iedaļas vērtība', `${fmt(+ied.toPrecision(3))} ${s.vien}`],
      ['Rādījums', `${fmt(+v.toPrecision(4))} ${s.vien}`],
    ];
  },
};
export default sim;
