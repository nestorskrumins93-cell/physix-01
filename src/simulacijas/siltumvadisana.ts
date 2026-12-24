import { icon } from '../core/icons';
import { fmt } from '../core/store';
import type { Palette, SimDef, SimEqFn } from '../types';
import { dot, text } from './zimet';

// Siltuma pārnese: siltumvadīšana stienī (ar vaska piestiprinātām naglām) un konvekcija traukā.

const MAT: Record<string, [string, number, number]> = {
  // nosaukums, siltumvadītspēja W/(m·K), relatīvais siltuma izplatīšanās ātrums
  vars: ['Varš', 400, 1],
  alumins: ['Alumīnijs', 240, 0.85],
  terauds: ['Tērauds', 50, 0.12],
  stikls: ['Stikls', 1, 0.02],
  koks: ['Koks', 0.15, 0.006],
};
const N = 30; // stieņa daļu skaits
const NAGLAS = [5, 10, 15, 20, 25];
const krasaT = (t: number) => `hsl(${Math.round(230 - 230 * Math.min(1, Math.max(0, (t - 20) / 80)))},80%,52%)`;

type St = { T: number[]; krit: number[]; laiks: number; dalinas: number[] };

const sim: SimDef<St> = {
  id: 'siltumvadisana',
  icon: icon('thermodynamics', 24),
  title: 'Siltumvadīšana un konvekcija',
  desc: 'Sildi stieni no viena gala un skaties, cik ātri nokrīt ar vasku pielīmētās naglas. Konvekcijas režīmā vēro, kā silts ūdens ceļas augšup.',
  theory: 'labi vadītāji: metāli · slikti vadītāji: stikls, koks, gaiss · konvekcija: silts paceļas, auksts nolaižas',
  free: true,
  bezLaika: true,
  params: [
    {
      id: 'rezims',
      type: 'select',
      label: 'Siltuma pārneses veids',
      options: [
        ['vadisana', 'Siltumvadīšana stienī'],
        ['konvekcija', 'Konvekcija ūdenī'],
      ],
      value: 'vadisana',
    },
    { id: 'mat', type: 'select', label: 'Stieņa materiāls', options: Object.entries(MAT).map(([k, v]) => [k, v[0]]), value: 'vars' },
    { id: 'P', label: 'Sildītāja jauda (konvekcijai)', unit: '%', min: 0, max: 100, step: 5, value: 60 },
  ],
  reset: () => ({
    T: Array(N).fill(20),
    krit: NAGLAS.map(() => 0),
    laiks: 0,
    dalinas: Array.from({ length: 48 }, (_, i) => (i * 2.399) % (2 * Math.PI)),
  }),
  step(st, p, dt) {
    st.laiks += dt;
    if (p.rezims === 'konvekcija') {
      st.dalinas = st.dalinas.map((a) => a - dt * 1.6 * (p.P / 100));
      return;
    }
    // siltuma vienādojums: katra daļa tuvojas kaimiņu vidējai temperatūrai
    const r = 40 * MAT[p.mat][2] * dt;
    const n = Math.max(1, Math.ceil(r / 0.4));
    for (let k = 0; k < n; k++) {
      st.T[0] = 100;
      const v = [...st.T];
      for (let i = 1; i < N - 1; i++) st.T[i] = v[i] + (r / n) * (v[i - 1] - 2 * v[i] + v[i + 1]);
      st.T[N - 1] = st.T[N - 2];
    }
    NAGLAS.forEach((i, j) => {
      if (st.T[i] > 50 || st.krit[j]) st.krit[j] += dt;
    });
  },
  draw(ctx, W, _H, p, st, c: Palette) {
    if (p.rezims === 'konvekcija') {
      const x0 = W / 2 - 130,
        w = 260,
        y0 = 30,
        h = 170;
      ctx.fillStyle = 'rgba(59,130,246,0.15)';
      ctx.fillRect(x0, y0, w, h);
      ctx.strokeStyle = c.text;
      ctx.lineWidth = 2;
      ctx.strokeRect(x0, y0, w, h);
      // divi cirkulācijas loki: vidū uz augšu, malās uz leju
      st.dalinas.forEach((a, i) => {
        const pa = i % 2 ? -1 : 1;
        const r = 0.55 + (0.35 * ((i * 7) % 5)) / 5;
        const x = W / 2 + pa * (w / 4) * (1 - r * Math.cos(a));
        const y = y0 + h / 2 + (h / 2 - 12) * r * Math.sin(a);
        dot(ctx, x, y, 4, p.P ? krasaT(20 + 80 * (0.5 + 0.5 * Math.cos(a - 0.6))) : krasaT(20));
      });
      ctx.fillStyle = c.bad;
      ctx.globalAlpha = p.P / 100;
      ctx.fillRect(W / 2 - 40, y0 + h + 6, 80, 8);
      ctx.globalAlpha = 1;
      text(ctx, 'Sildītājs', W / 2, y0 + h + 30, c.muted, 11, 'center');
      text(ctx, 'sarkans – silts ūdens, zils – auksts', W / 2, 18, c.muted, 11, 'center');
      return;
    }
    const x0 = 60,
      w = W - 100,
      y = 90,
      dx = w / N;
    st.T.forEach((t, i) => {
      ctx.fillStyle = krasaT(t);
      ctx.fillRect(x0 + i * dx, y, dx + 0.5, 20);
    });
    ctx.strokeStyle = c.text;
    ctx.strokeRect(x0, y, w, 20);
    // liesma pie kreisā gala
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.moveTo(x0 - 24, y + 70);
    ctx.quadraticCurveTo(x0 - 48, y + 40, x0 - 20, y + 10 + 4 * Math.sin(st.laiks * 9));
    ctx.quadraticCurveTo(x0 + 6, y + 40, x0 - 24, y + 70);
    ctx.fill();
    NAGLAS.forEach((i, j) => {
      const nx = x0 + (i + 0.5) * dx;
      const ny = y + 22 + Math.min(120, 0.5 * 600 * st.krit[j] ** 2);
      ctx.fillStyle = '#f5e6b8';
      ctx.fillRect(nx - 5, ny, 10, 6);
      ctx.fillStyle = c.muted;
      ctx.fillRect(nx - 1.5, ny + 6, 3, 22);
    });
    text(ctx, `${MAT[p.mat][0]} · laiks ${fmt(Math.round(st.laiks))} s`, x0, 40, c.text, 14);
    text(ctx, 'naglas pielīmētas ar vasku; vasks kūst pie 50 °C', x0, 60, c.muted, 11);
  },
  isIdle: (st, p) => p.rezims === 'vadisana' && st.krit.every((k) => k > 1),
  read(p, st) {
    if (p.rezims === 'konvekcija')
      return [
        ['Sildītāja jauda', `${p.P}%`],
        ['Plūsma', p.P ? 'silts ūdens ceļas vidū, auksts grimst malās' : 'nav sildīšanas – nav plūsmas'],
      ];
    return [
      ['Materiāls', MAT[p.mat][0]],
      ['Siltumvadītspēja λ', `${fmt(MAT[p.mat][1])} W/(m·K)`],
      ['Nokritušas naglas', `${st.krit.filter((k) => k > 0).length} no ${NAGLAS.length}`],
      ['Gala temperatūra', `${fmt(Math.round(st.T[N - 1]))} °C`],
    ];
  },
};
export default sim;

export const formulas: SimEqFn = (p) =>
  p.rezims === 'konvekcija'
    ? [['Konvekcija', 'silts šķidrums → mazāks blīvums → ceļas augšup', 'notiek tikai šķidrumos un gāzēs']]
    : [['Siltumvadītspēja', 'jo lielāka λ, jo ātrāk siltums izplatās', `${MAT[p.mat][0]}: λ = ${fmt(MAT[p.mat][1])} W/(m·K)`]];
