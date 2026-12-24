import { icon } from '../core/icons';
import type { Palette, SimDef, SimEqFn } from '../types';
import { dot, krasa, line, PI, text } from './zimet';

// kuras gaismas daļas (sarkanā, zaļā, zilā) laiž cauri filtrs vai atstaro priekšmets
const KRASU_DALAS: Record<string, number[]> = {
  nav: [1, 1, 1],
  balts: [1, 1, 1],
  melns: [0, 0, 0],
  sarkans: [1, 0, 0],
  zals: [0, 1, 0],
  zils: [0, 0, 1],
  dzeltens: [1, 1, 0],
  ciana: [0, 1, 1],
  purpurs: [1, 0, 1],
};

function krasasNosaukums([r, g, b]: number[]): string {
  const m = Math.max(r, g, b);
  if (m < 0.05) return 'melna';
  const t = 0.35 * m;
  const k = `${+(r > t)}${+(g > t)}${+(b > t)}`;
  const tums = m < 0.5 ? 'tumši ' : '';
  if (k === '111') return Math.min(r, g, b) > 0.8 * m ? (m > 0.6 ? 'balta' : 'pelēka') : tums + 'gaiša';
  if (k === '110') return tums + (Math.min(r, g) < 0.75 * Math.max(r, g) ? (r > g ? 'oranža' : 'dzeltenzaļa') : 'dzeltena');
  return (
    tums +
    ({ '100': 'sarkana', '010': 'zaļa', '001': 'zila', '011': 'ciāna (zilganzaļa)', '101': 'purpursarkana' } as Record<string, string>)[k]
  );
}

const sim: SimDef = {
  id: 'krasas',
  icon: icon('optics', 24),
  title: 'Krāsu redze',
  desc: 'Jauc sarkanu, zaļu un zilu gaismu, pieliec filtru un apgaismo priekšmetu — redzi, kādu krāsu uztver acs.',
  theory: 'sarkans + zaļš = dzeltens · sarkans + zils = purpursarkans · zaļš + zils = ciāna · visas trīs = balts',
  free: true,
  bezLaika: true,
  isStatic: true,
  params: [
    { id: 'R', label: 'Sarkanā lampa', unit: '%', min: 0, max: 100, step: 1, value: 100 },
    { id: 'G', label: 'Zaļā lampa', unit: '%', min: 0, max: 100, step: 1, value: 100 },
    { id: 'B', label: 'Zilā lampa', unit: '%', min: 0, max: 100, step: 1, value: 0 },
    {
      id: 'filtrs',
      type: 'select',
      label: 'Krāsu filtrs',
      options: [
        ['nav', 'Nav filtra'],
        ['sarkans', 'Sarkans'],
        ['zals', 'Zaļš'],
        ['zils', 'Zils'],
        ['dzeltens', 'Dzeltens'],
        ['ciana', 'Ciāna'],
        ['purpurs', 'Purpursarkans'],
      ],
      value: 'nav',
    },
    {
      id: 'prieksmets',
      type: 'select',
      label: 'Priekšmets',
      options: [
        ['balts', 'Balts'],
        ['sarkans', 'Sarkans'],
        ['zals', 'Zaļš'],
        ['zils', 'Zils'],
        ['dzeltens', 'Dzeltens'],
        ['melns', 'Melns'],
      ],
      value: 'balts',
    },
  ],
  reset: () => ({}),
  step() {},
  calc(p) {
    const lampas = [p.R / 100, p.G / 100, p.B / 100];
    const f = KRASU_DALAS[p.filtrs];
    const o = KRASU_DALAS[p.prieksmets];
    const pecFiltra = lampas.map((v, i) => v * f[i]);
    return { lampas, pecFiltra, redz: pecFiltra.map((v, i) => v * o[i]) };
  },
  draw(ctx, W, H, p, _st, c: Palette) {
    const r = this.calc!(p);
    // ekrāns ar trim lampām (aditīvā jaukšana)
    const ew = Math.min(W * 0.44, H - 24);
    ctx.fillStyle = '#0b0d12';
    ctx.fillRect(12, 12, ew, H - 24);
    const cx = 12 + ew / 2;
    const cy = 12 + (H - 24) / 2 - 8;
    const rr = ew * 0.24;
    ctx.globalCompositeOperation = 'lighter';
    [
      [-0.6, -0.4],
      [0.6, -0.4],
      [0, 0.62],
    ].forEach(([dx, dy], i) => {
      const v = [0, 0, 0];
      v[i] = r.lampas[i];
      dot(ctx, cx + dx * rr, cy + dy * rr, rr, krasa(v));
    });
    ctx.globalCompositeOperation = 'source-over';
    text(ctx, 'Lampu gaisma uz ekrāna', cx, H - 22, '#e8ecf4', 13, 'center');
    // ceļš: lampas → filtrs → priekšmets → acs
    const x0 = 24 + ew + 16;
    const xs = (k: number) => x0 + (W - 24 - x0) * k;
    const y = H * 0.34;
    const yAcs = H * 0.72;
    const stars = (x1: number, y1: number, x2: number, y2: number, v: number[]) => {
      if (Math.max(...v) < 0.02) {
        ctx.setLineDash([4, 6]);
        line(ctx, x1, y1, x2, y2, c.muted, 1);
        ctx.setLineDash([]);
      } else line(ctx, x1, y1, x2, y2, krasa(v), 6);
    };
    stars(xs(0.06), y, xs(0.36), y, r.lampas);
    stars(xs(0.42), y, xs(0.74), y, r.pecFiltra);
    stars(xs(0.82), y + 26, xs(0.82), yAcs - 26, r.redz);
    dot(ctx, xs(0.06), y, 13, c.border);
    dot(ctx, xs(0.06), y, 10, krasa(r.lampas.map((v: number) => Math.max(v, 0.15))));
    text(ctx, 'Lampas', xs(0.06), y - 22, c.text, 12, 'center');
    const f = KRASU_DALAS[p.filtrs];
    ctx.fillStyle = p.filtrs === 'nav' ? 'rgba(180,190,210,0.15)' : krasa(f, 0.55);
    ctx.fillRect(xs(0.36), y - 34, xs(0.42) - xs(0.36), 68);
    ctx.strokeStyle = c.border;
    ctx.strokeRect(xs(0.36), y - 34, xs(0.42) - xs(0.36), 68);
    text(ctx, 'Filtrs', xs(0.39), y - 42, c.text, 12, 'center');
    dot(ctx, xs(0.82), y, 27, c.border);
    dot(ctx, xs(0.82), y, 25, krasa(r.redz));
    text(ctx, 'Priekšmets', xs(0.82), y - 34, c.text, 12, 'center');
    // acs
    const ax = xs(0.82);
    ctx.fillStyle = '#f4f6fa';
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ax, yAcs + 8, 34, 18, 0, 0, PI * 2);
    ctx.fill();
    ctx.stroke();
    dot(ctx, ax, yAcs + 8, 13, krasa(r.redz.map((v: number) => Math.max(v, 0.12))));
    dot(ctx, ax, yAcs + 8, 5, '#000');
    text(ctx, `Acs redz: ${krasasNosaukums(r.redz)}`, ax, yAcs + 46, c.text, 14, 'center');
    // konusiņi
    const nos = ['L (sarkanais)', 'M (zaļais)', 'S (zilais)'];
    const bh = H * 0.32;
    r.redz.forEach((v: number, i: number) => {
      const bx = xs(0.06) + i * 38;
      const by = H - 30;
      ctx.strokeStyle = c.border;
      ctx.strokeRect(bx, by - bh, 24, bh);
      const k = [0, 0, 0];
      k[i] = 1;
      ctx.fillStyle = krasa(k);
      ctx.fillRect(bx, by - bh * v, 24, bh * v);
      text(ctx, nos[i][0], bx + 12, by + 16, c.text, 12, 'center');
    });
    text(ctx, 'Acs konusiņi', xs(0.06), H - 30 - bh - 10, c.text, 12);
  },
  read(p) {
    const r = this.calc!(p);
    const proc = (v: number) => `${Math.round(v * 100)}%`;
    return [
      ['Lampu gaismas krāsa', krasasNosaukums(r.lampas)],
      ['Pēc filtra', krasasNosaukums(r.pecFiltra)],
      ['Acs redz', krasasNosaukums(r.redz)],
      ['Konusiņi L / M / S', r.redz.map(proc).join(' / ')],
    ];
  },
};
export default sim;

export const formulas: SimEqFn = (p) => {
  const nos = ['sarkanā', 'zaļā', 'zilā'];
  const iesl = [p.R, p.G, p.B].map((v, i) => (v > 0 ? `${nos[i]} ${v}%` : '')).filter(Boolean);
  return [
    ['Gaismas saskaitīšana', 'krāsa = sarkanā + zaļā + zilā', iesl.length ? iesl.join(' + ') : 'visas lampas izslēgtas → tumsa'],
    ['Filtrs', 'laiž cauri tikai savas krāsas gaismu', p.filtrs === 'nav' ? 'filtra nav' : 'pārējās krāsas filtrs aiztur'],
    [
      'Priekšmets',
      'atstaro savu krāsu, pārējo absorbē',
      p.prieksmets === 'melns' ? 'melns absorbē visu gaismu' : 'acs redz tikai atstaroto gaismu',
    ],
  ];
};
