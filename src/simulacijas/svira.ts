import { icon } from '../core/icons';
import { fmt, sk } from '../core/store';
import type { Palette, SimDef, SimEqFn } from '../types';
import { arrow, dot, line, text } from './zimet';

// Vienkāršie mehānismi: svira (spēka momentu līdzsvars) un trīši (nekustīgs, kustīgs, polispasts).

const G = 9.81;
const MAX_LENKIS = 0.14; // svira atduras pret zemi (5 m gals 50 px virs zemes)
const PACELT = 1; // cik metrus trīši paceļ kravu
const N_TRISIS: Record<string, [string, number]> = {
  nekustigs: ['Nekustīgs trīsis', 1],
  kustigs: ['Kustīgs trīsis', 2],
  polispasts: ['Polispasts (2 kustīgi)', 4],
};
const momenti = (p: any) => [p.m1 * G * p.l1, p.m2 * G * p.l2];

type St = { lenkis: number; w: number; h: number };

const sim: SimDef<St> = {
  id: 'svira',
  icon: icon('mechanics', 24),
  title: 'Svira un trīši',
  desc: 'Novieto atsvarus uz sviras un vēro, kā tā sagāžas vai nonāk līdzsvarā. Trīšu režīmā redzi, kā kustīgs trīsis samazina spēku, bet jāvelk garāka virve.',
  theory: 'M = F·l · līdzsvars: F₁·l₁ = F₂·l₂ · kustīgs trīsis: F = m·g / 2',
  bezLaika: true,
  params: [
    {
      id: 'rezims',
      type: 'select',
      label: 'Mehānisms',
      options: [
        ['svira', 'Svira'],
        ['trisis', 'Trīši'],
      ],
      value: 'svira',
    },
    { id: 'm1', label: 'Kreisā masa m₁', unit: 'kg', min: 0, max: 1000, step: 0.5, value: 4 },
    { id: 'l1', label: 'Kreisais plecs l₁', unit: 'm', min: 0, max: 5, step: 0.1, value: 1 },
    { id: 'm2', label: 'Labā masa m₂', unit: 'kg', min: 0, max: 1000, step: 0.5, value: 2 },
    { id: 'l2', label: 'Labais plecs l₂', unit: 'm', min: 0, max: 5, step: 0.1, value: 1.5 },
    { id: 'tr', type: 'select', label: 'Trīšu veids', options: Object.entries(N_TRISIS).map(([k, v]) => [k, v[0]]), value: 'kustigs' },
    { id: 'm', label: 'Ceļamā masa m', unit: 'kg', min: 0, max: 10000, step: 1, value: 50 },
  ],
  reset: () => ({ lenkis: 0, w: 0, h: 0 }),
  step(st, p, dt) {
    if (p.rezims === 'trisis') {
      st.h = Math.min(PACELT, st.h + 0.35 * dt);
      return;
    }
    // svira griežas no momentu starpības; līdzsvarā svārstības norimst līdz horizontālam stāvoklim
    const [M1, M2] = momenti(p);
    const I = p.m1 * p.l1 ** 2 + p.m2 * p.l2 ** 2 + 0.5;
    const lidzsvars = Math.abs(M1 - M2) < 1e-9 ? 1 : 0;
    st.w += (((M2 - M1) / I) * 0.25 - st.lenkis * 4 * lidzsvars - st.w * 1.5) * dt;
    st.lenkis += st.w * dt;
    if (Math.abs(st.lenkis) > MAX_LENKIS) {
      st.lenkis = Math.sign(st.lenkis) * MAX_LENKIS;
      st.w *= Math.abs(st.w) < 0.03 ? 0 : -0.3; // atsitiens pret zemi, līdz norimst
    }
  },
  isIdle: (st, p) => (p.rezims === 'trisis' ? st.h >= PACELT : Math.abs(st.w) < 1e-4 && (st.lenkis !== 0 || momenti(p)[0] === momenti(p)[1])),
  draw(ctx, W, H, p, st, c: Palette) {
    if (p.rezims === 'svira') {
      const [M1, M2] = momenti(p);
      const cx = W / 2,
        cy = 130,
        sc = Math.min(70, (W / 2 - 40) / 5);
      line(ctx, 20, cy + 50, W - 20, cy + 50, c.border, 2);
      ctx.fillStyle = c.muted;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - 20, cy + 50);
      ctx.lineTo(cx + 20, cy + 50);
      ctx.fill();
      const pt = (l: number): [number, number] => [cx + l * sc * Math.cos(st.lenkis), cy + l * sc * Math.sin(st.lenkis)];
      line(ctx, ...pt(-5), ...pt(5), c.text, 6);
      for (let i = -5; i <= 5; i++) dot(ctx, ...pt(i), 2, c.border);
      const svars = Math.sin(-st.w * 0.8) * 14; // atsvari iešūpojas, kad svira kustas
      (
        [
          [-p.l1, p.m1, c.bad, M1],
          [p.l2, p.m2, c.accent, M2],
        ] as [number, number, string, number][]
      ).forEach(([l, m, col, M]) => {
        if (!m) return;
        const [x, y] = pt(l);
        const s = 14 + Math.min(26, Math.sqrt(m) * 4);
        line(ctx, x, y, x + svars, y + 20, c.muted, 1.5);
        ctx.fillStyle = col;
        ctx.fillRect(x + svars - s / 2, y + 20, s, s);
        arrow(ctx, x + svars, y + 20 + s, x + svars, y + 32 + s + Math.min(40, M / 3), c.warn, 2);
        text(ctx, `${fmt(m)} kg`, x + svars + s / 2 + 6, y + 34, c.text, 12);
      });
      // momentu loki ap atbalsta punktu
      const loks = (kreisais: boolean, M: number, col: string) => {
        if (!M) return;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 26, kreisais ? -2.6 : -1.24, kreisais ? -1.9 : -0.54);
        ctx.stroke();
      };
      loks(true, M1, c.bad);
      loks(false, M2, c.accent);
      text(
        ctx,
        Math.abs(M1 - M2) < 1e-9 ? 'Līdzsvars: M₁ = M₂' : M1 > M2 ? 'Svira griežas pa kreisi (M₁ > M₂)' : 'Svira griežas pa labi (M₂ > M₁)',
        cx,
        24,
        c.text,
        14,
        'center',
      );
      return;
    }
    // trīši: n virves zari tur kravu; virve jāizvelk n reizes garāka nekā krava paceļas
    const n = N_TRISIS[p.tr][1];
    const top = 28,
      r = 12,
      px = 90,
      kx = W / 2 - 40;
    const kravaY = 200 - st.h * px;
    const izvilkts = n * st.h * px;
    const xs = Array.from({ length: n + 1 }, (_, i) => kx - (n - 1) * r + i * 2 * r);
    line(ctx, kx - 80, top, kx + 140, top, c.text, 4);
    const ritenis = (x: number, y: number) => {
      ctx.strokeStyle = c.text;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      const a = izvilkts / r; // ritenis griežas līdzi virvei
      line(ctx, x - r * Math.cos(a), y - r * Math.sin(a), x + r * Math.cos(a), y + r * Math.sin(a), c.muted, 1.5);
      dot(ctx, x, y, 2.5, c.text);
    };
    const yAug = top + 22,
      yApak = kravaY - 14;
    // augšējie (nekustīgie) un apakšējie (kustīgie) riteņi savieno blakus esošos virves zarus
    for (let i = n % 2 ? 0 : 1; i < n; i += 2) ritenis((xs[i] + xs[i + 1]) / 2, yAug);
    if (n > 1) for (let i = 0; i < n; i += 2) ritenis((xs[i] + xs[i + 1]) / 2, yApak);
    for (let i = 0; i < n; i++) line(ctx, xs[i], i === 0 && n > 1 ? top : yAug, xs[i], n > 1 ? yApak : kravaY, c.warn, 2);
    if (n > 1) line(ctx, xs[0], kravaY - 2, xs[n - 1], kravaY - 2, c.text, 3);
    // brīvais gals, ko velk
    const roka = Math.min(H - 60, yAug + 50 + izvilkts); // brīvais gals redzams arī garai virvei
    line(ctx, xs[n], yAug, xs[n], roka, c.warn, 2);
    arrow(ctx, xs[n], roka, xs[n], roka + 36, c.good, 3);
    text(ctx, `F = ${sk((p.m * G) / n)} N`, xs[n] + 8, roka + 26, c.text, 13);
    ctx.fillStyle = c.muted;
    ctx.fillRect(kx - 30, kravaY, 60, 40);
    text(ctx, `${fmt(p.m)} kg`, kx, kravaY + 25, '#fff', 13, 'center');
    text(
      ctx,
      `krava pacelta ${fmt(+st.h.toFixed(2))} m · virve izvilkta ${fmt(+(n * st.h).toFixed(2))} m`,
      W - 16,
      H - 14,
      c.muted,
      12,
      'right',
    );
  },
  read(p, st) {
    if (p.rezims === 'svira') {
      const [M1, M2] = momenti(p);
      return [
        ['Kreisais moments M₁', `${sk(M1)} N·m`],
        ['Labais moments M₂', `${sk(M2)} N·m`],
        ['Līdzsvaram vajag l₂', p.m2 ? `${sk((p.m1 * p.l1) / p.m2)} m` : '—'],
      ];
    }
    const n = N_TRISIS[p.tr][1];
    return [
      ['Kravas svars', `${sk(p.m * G)} N`],
      ['Vajadzīgais spēks F', `${sk((p.m * G) / n)} N`],
      ['Krava pacelta', `${fmt(+st.h.toFixed(2))} m`],
      ['Virve izvilkta', `${fmt(+(n * st.h).toFixed(2))} m`],
    ];
  },
};
export default sim;

export const formulas: SimEqFn = (p) => {
  if (p.rezims === 'svira') {
    const [M1, M2] = momenti(p);
    return [
      ['Kreisais moments', 'M₁ = m₁·g·l₁', `M₁ = ${fmt(p.m1)} · 9,81 · ${fmt(p.l1)} = ${sk(M1)} N·m`],
      ['Labais moments', 'M₂ = m₂·g·l₂', `M₂ = ${fmt(p.m2)} · 9,81 · ${fmt(p.l2)} = ${sk(M2)} N·m`],
      ['Līdzsvara nosacījums', 'M₁ = M₂', Math.abs(M1 - M2) < 1e-9 ? 'izpildās' : 'neizpildās'],
    ];
  }
  const n = N_TRISIS[p.tr][1];
  return [
    ['Vajadzīgais spēks', `F = m·g / ${n}`, `F = ${fmt(p.m)} · 9,81 / ${n} = ${sk((p.m * G) / n)} N`],
    ['Mehānikas zelta likums', 'cik reizes iegūst spēkā, tik zaudē ceļā', `virve s = ${n} · h`],
  ];
};
