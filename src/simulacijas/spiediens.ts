import { icon } from '../core/icons';
import { fmt } from '../core/store';
import type { Palette, SimDef, SimEqFn } from '../types';
import { arrow, dot, line, rnd, text } from './zimet';

// Spiediens: cietu ķermeņu spiediens, šķidruma spiediens dziļumā, savienotie trauki un hidrauliskais celtnis.

const G = 9.81;
const RHO: Record<string, [string, number, string]> = {
  udens: ['Ūdens', 1000, 'rgba(59,130,246,0.5)'],
  juras: ['Jūras ūdens', 1030, 'rgba(20,150,170,0.5)'],
  ella: ['Eļļa', 900, 'rgba(234,179,8,0.5)'],
  dzivsudrabs: ['Dzīvsudrabs', 13600, 'rgba(180,185,195,0.7)'],
};
const sk = (x: number) => fmt(+x.toPrecision(4));
const pa = (x: number) => (x >= 1e4 ? `${sk(x / 1000)} kPa` : `${sk(x)} Pa`);
const F2 = (p: any) => (p.F * p.S2) / p.S;

const sim: SimDef = {
  id: 'spiediens',
  icon: icon('mechanics', 24),
  title: 'Spiediens un hidraulika',
  desc: 'Salīdzini spiedienu uz dažādiem laukumiem, mēri šķidruma spiedienu dziļumā un pacel auto ar hidraulisko celtni.',
  theory: 'p = F / S · p = ρ·g·h · F₂ / F₁ = S₂ / S₁',
  free: true,
  bezLaika: true,
  params: [
    {
      id: 'rezims',
      type: 'select',
      label: 'Režīms',
      options: [
        ['ciets', 'Ciets ķermenis uz virsmas'],
        ['skidrums', 'Spiediens šķidrumā un savienotie trauki'],
        ['hidraulika', 'Hidrauliskais celtnis'],
      ],
      value: 'ciets',
    },
    { id: 'F', label: 'Spēks F (F₁ celtnim)', unit: 'N', min: 0, max: 1e6, step: 10, value: 600 },
    { id: 'S', label: 'Laukums S (S₁ celtnim)', unit: 'cm²', min: 0.1, max: 1e5, step: 1, value: 200 },
    { id: 'S2', label: 'Lielā virzuļa laukums S₂', unit: 'cm²', min: 0.1, max: 1e5, step: 10, value: 4000 },
    {
      id: 'sk',
      type: 'select',
      label: 'Šķidrums',
      options: Object.entries(RHO).map(([k, v]) => [k, `${v[0]} (${v[1]} kg/m³)`]),
      value: 'udens',
    },
    { id: 'h', label: 'Dziļums h', unit: 'm', min: 0, max: 11000, step: 0.5, value: 10 },
  ],
  reset: () => ({ t: 0 }),
  step(st, _p, dt) {
    st.t += dt;
  },
  isIdle: (st) => st.t > 6,
  draw(ctx, W, H, p, st, c: Palette) {
    const t = st.t;
    if (p.rezims === 'ciets') {
      // klucis nokrīt uz sniega un iegrimst jo dziļāk, jo lielāks spiediens
      const plat = Math.max(8, Math.min(W * 0.6, Math.sqrt(p.S) * 6));
      const iegrimst = Math.min(60, ((p.F / p.S) * 1e4) / 2000);
      const y = 150;
      const kritiens = t < 0.5 ? -40 * (1 - (t / 0.5) ** 2) : iegrimst * (1 - Math.exp(-(t - 0.5) * 2));
      ctx.fillStyle = 'rgba(235,240,250,0.85)';
      ctx.fillRect(0, y, W, H - y);
      if (t > 0.5 && t < 1.4)
        for (let i = 0; i < 14; i++) {
          const k = (t - 0.5) / 0.9,
            puse = i % 2 ? 1 : -1;
          dot(ctx, W / 2 + puse * (plat / 2 + 40 * k * rnd(i)), y - 30 * k * rnd(i + 20) + 40 * k * k, 2.5 * (1 - k) + 0.5, '#f1f5ff');
        }
      ctx.fillStyle = c.muted;
      ctx.fillRect(W / 2 - plat / 2, y - 50 + kritiens, plat, 50);
      arrow(ctx, W / 2, 30 + Math.min(0, kritiens), W / 2, y - 55 + kritiens, c.warn, 3);
      text(ctx, `F = ${sk(p.F)} N`, W / 2 + 10, 40, c.text, 13);
      text(ctx, `p = ${pa((p.F / p.S) * 1e4)}`, W / 2, H - 14, '#1e293b', 15, 'center');
      text(ctx, 'mazāks laukums → lielāks spiediens → dziļāk iegrimst sniegā', 14, 20, c.muted, 11);
      return;
    }
    if (p.rezims === 'skidrums') {
      const [, rho, kr] = RHO[p.sk];
      // savienotie trauki: sākumā līmeņi atšķiras, tad šķidrums pārplūst un līmeņi izlīdzinās
      const x0 = 30,
        y0 = 40,
        hT = 170,
        lim = y0 + 60;
      const novirze = 30 * Math.cos(t * 3) * Math.exp(-t * 0.9);
      ctx.fillStyle = kr;
      ctx.fillRect(x0, lim - novirze, 60, y0 + hT - lim + novirze);
      ctx.fillRect(x0 + 140, lim + 2 * novirze, 30, y0 + hT - lim - 2 * novirze);
      ctx.fillRect(x0 + 60, y0 + hT - 20, 80, 20);
      for (let i = 0; i < 5; i++) {
        const k = (t * 0.8 + i / 5) % 1; // plūsmas daļiņas savienojuma caurulē
        dot(ctx, x0 + 60 + 80 * (novirze > 0 ? k : 1 - k), y0 + hT - 10, Math.abs(novirze) > 2 ? 2.5 : 0, c.text);
      }
      ctx.strokeStyle = c.text;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0, y0 + hT);
      ctx.lineTo(x0 + 170, y0 + hT);
      ctx.lineTo(x0 + 170, y0);
      ctx.moveTo(x0 + 60, y0);
      ctx.lineTo(x0 + 60, y0 + hT - 20);
      ctx.lineTo(x0 + 140, y0 + hT - 20);
      ctx.lineTo(x0 + 140, y0);
      ctx.stroke();
      text(ctx, 'Savienotie trauki', x0 + 85, y0 - 10, c.text, 12, 'center');
      // spiediena mērītājs nolaižas līdz dziļumam h
      const sx = W * 0.55,
        sh = 170,
        hMax = Math.max(10, p.h * 1.25);
      const hTagad = p.h * Math.min(1, t / 2.5);
      ctx.fillStyle = kr;
      ctx.fillRect(sx, y0, 120, sh);
      const dy = y0 + (hTagad / hMax) * sh;
      line(ctx, sx + 60, y0 - 10, sx + 60, dy, c.muted, 1);
      line(ctx, sx - 10, dy, sx + 130, dy, c.warn, 2);
      text(ctx, `h = ${sk(hTagad)} m`, sx + 136, dy + 4, c.warn, 12);
      text(ctx, `p = ${pa(rho * G * hTagad)}`, sx + 136, dy + 20, c.text, 12);
      const garums = 8 + 22 * (hTagad / hMax);
      for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2])
        arrow(
          ctx,
          sx + 60 + (8 + garums) * Math.cos(a),
          dy + (8 + garums) * Math.sin(a),
          sx + 60 + 8 * Math.cos(a),
          dy + 8 * Math.sin(a),
          c.warn,
          2,
        );
      text(ctx, 'spiediens darbojas uz visām pusēm', sx + 60, y0 + sh + 18, c.muted, 11, 'center');
      return;
    }
    // hidrauliskais celtnis: mazais virzulis iet uz leju, lielais paceļas S₁/S₂ reizes mazāk
    const s1 = Math.max(10, Math.min(60, Math.sqrt(p.S) * 3)),
      s2 = Math.max(20, Math.min(220, Math.sqrt(p.S2) * 3));
    const x1 = 40,
      x2 = W - 60 - s2,
      y = 120;
    const d1 = 60 * Math.min(1, t / 2.5),
      d2 = (d1 * p.S) / p.S2;
    ctx.fillStyle = 'rgba(234,179,8,0.45)';
    ctx.fillRect(x1, y + d1, s1, 90 - d1);
    ctx.fillRect(x2, y - d2, s2, 90 + d2);
    ctx.fillRect(x1, y + 70, x2 - x1, 20);
    ctx.strokeStyle = c.border;
    ctx.strokeRect(x1, y - 70, s1, 160);
    ctx.strokeRect(x2, y - 40, s2, 130);
    ctx.fillStyle = c.muted;
    ctx.fillRect(x1, y + d1 - 10, s1, 10);
    ctx.fillRect(x2, y - d2 - 10, s2, 10);
    const kravaPlat = Math.min(s2 - 10, 90);
    ctx.fillStyle = c.accent;
    ctx.fillRect(x2 + s2 / 2 - kravaPlat / 2, y - d2 - 40, kravaPlat, 30);
    text(ctx, `${sk(F2(p) / G)} kg`, x2 + s2 / 2, y - d2 - 20, '#fff', 12, 'center');
    arrow(ctx, x1 + s1 / 2, y + d1 - 70, x1 + s1 / 2, y + d1 - 12, c.warn, 3);
    text(ctx, `F₁ = ${sk(p.F)} N`, x1 + s1 + 8, y + d1 - 50, c.text, 13);
    text(ctx, `F₂ = ${sk(F2(p))} N`, x2 - 8, y - d2 - 50, c.text, 13, 'right');
    text(
      ctx,
      `mazais virzulis ↓ ${fmt(+(d1 / 4).toFixed(1))} cm · lielais ↑ ${fmt(+(d2 / 4).toFixed(2))} cm · spēks ${sk(p.S2 / p.S)} reizes lielāks`,
      W / 2,
      H - 12,
      c.muted,
      12,
      'center',
    );
  },
  read(p) {
    if (p.rezims === 'ciets')
      return [
        ['Spiediens p', pa((p.F / p.S) * 1e4)],
        ['Laukums', `${sk(p.S / 1e4)} m²`],
      ];
    if (p.rezims === 'skidrums')
      return [
        ['Hidrostatiskais spiediens', pa(RHO[p.sk][1] * G * p.h)],
        ['Kopā ar atmosfēru', pa(RHO[p.sk][1] * G * p.h + 101325)],
      ];
    return [
      ['Spiediens šķidrumā', pa((p.F / p.S) * 1e4)],
      ['Lielā virzuļa spēks F₂', `${sk(F2(p))} N`],
      ['Var pacelt masu', `${sk(F2(p) / G)} kg`],
    ];
  },
};
export default sim;

export const formulas: SimEqFn = (p) => {
  if (p.rezims === 'ciets') return [['Spiediens', 'p = F / S', `p = ${sk(p.F)} / ${sk(p.S / 1e4)} = ${pa((p.F / p.S) * 1e4)}`]];
  if (p.rezims === 'skidrums')
    return [['Šķidruma spiediens', 'p = ρ·g·h', `p = ${RHO[p.sk][1]} · 9,81 · ${sk(p.h)} = ${pa(RHO[p.sk][1] * G * p.h)}`]];
  return [
    ['Paskāla likums', 'p₁ = p₂ → F₁/S₁ = F₂/S₂', `${sk(p.F)} / ${sk(p.S)} = F₂ / ${sk(p.S2)}`],
    ['Lielā virzuļa spēks', 'F₂ = F₁·S₂ / S₁', `F₂ = ${sk(p.F)} · ${sk(p.S2)} / ${sk(p.S)} = ${sk(F2(p))} N`],
  ];
};
