import { icon } from '../core/icons';
import { fmt } from '../core/store';
import type { Palette, SimDef, SimEqFn } from '../types';
import { asis, dot, line, likne, text, rnd } from './zimet';

// Gaisa mitrums: piesātināta tvaika blīvums, relatīvais mitrums, rasas punkts un nokrišņi.

/** Piesātināta ūdens tvaika blīvums g/m³ temperatūrā t (°C), Magnusa formula. */
export const piesatinats = (t: number) => (216.7 * 6.112 * Math.exp((17.62 * t) / (243.12 + t))) / (t + 273.15);
/** Rasas punkts: temperatūra, kurā tvaiks ar blīvumu ρ kļūst piesātināts. */
export function rasasPunkts(rho: number): number {
  let lo = -60,
    hi = 60; // piesātinātais blīvums aug ar temperatūru, tāpēc pietiek ar dalīšanu uz pusēm
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2;
    if (piesatinats(m) < rho) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}
// pārbaude: 20 °C piesātināts tvaiks ap 17,3 g/m³, rasas punkts tam pašam blīvumam ir 20 °C
console.assert(Math.abs(piesatinats(20) - 17.3) < 0.2 && Math.abs(rasasPunkts(piesatinats(20)) - 20) < 0.01);

const sim: SimDef = {
  id: 'mitrums',
  icon: icon('thermodynamics', 24),
  title: 'Gaisa mitrums un rasas punkts',
  desc: 'Maini gaisa temperatūru un tvaika daudzumu. Ja gaiss atdziest zem rasas punkta, tvaiks kondensējas – veidojas rasa, migla, mākoņi un nokrišņi.',
  theory: 'φ = ρ / ρ₀ · 100%',
  free: true,
  bezLaika: true,
  isStatic: true,
  params: [
    { id: 't', label: 'Gaisa temperatūra t', unit: '°C', min: -30, max: 45, step: 1, value: 20 },
    { id: 'rho', label: 'Ūdens tvaika blīvums ρ', unit: 'g/m³', min: 0.1, max: 60, step: 0.5, value: 10 },
  ],
  reset: () => ({}),
  step() {},
  draw(ctx, W, H, p, _st, c: Palette) {
    const rho0 = piesatinats(p.t);
    const phi = (p.rho / rho0) * 100;
    const td = rasasPunkts(p.rho);
    // gaisa kaste ar tvaiku un pilieniem
    ctx.strokeStyle = c.text;
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 30, 150, 150);
    const tvaiks = Math.min(60, Math.round(p.rho * 2));
    for (let i = 0; i < tvaiks; i++) dot(ctx, 28 + rnd(i) * 134, 38 + rnd(i + 99) * 134, 2, c.accent);
    if (phi >= 100) {
      ctx.fillStyle = 'rgba(220,225,235,0.35)';
      ctx.fillRect(22, 32, 146, 146);
      for (let i = 0; i < 12; i++) dot(ctx, 30 + rnd(i + 7) * 130, 175 - (i % 3) * 3, 3.5, '#9cc8ff');
    }
    text(ctx, `φ = ${fmt(Math.round(Math.min(phi, 100)))}%`, 95, 205, c.text, 15, 'center');
    text(
      ctx,
      phi >= 100 ? (td < 0 ? 'kondensācija: sarma, sniegs' : 'kondensācija: rasa, migla') : 'tvaiks nepiesātināts',
      95,
      225,
      c.muted,
      11,
      'center',
    );
    // piesātināta tvaika līkne ρ₀(t)
    const uz = asis(ctx, 220, 24, W - 240, H - 60, 75, 0, 60, 't, °C (−30 … 45)', 'ρ, g/m³', c);
    const x = (t: number) => t + 30;
    ctx.fillStyle = 'rgba(96,165,250,0.12)';
    ctx.beginPath();
    ctx.moveTo(...uz(0, 60));
    for (let t = -30; t <= 45; t++) ctx.lineTo(...uz(x(t), Math.min(60, piesatinats(t))));
    ctx.lineTo(...uz(0, 60));
    ctx.fill();
    likne(
      ctx,
      Array.from({ length: 76 }, (_, i) => uz(x(i - 30), Math.min(60, piesatinats(i - 30)))),
      c.accent,
    );
    const [px, py] = uz(x(p.t), p.rho);
    if (td < p.t && td > -30) {
      ctx.setLineDash([4, 4]);
      line(ctx, px, py, uz(x(td), 0)[0], py, c.warn, 1.5);
      line(ctx, uz(x(td), 0)[0], py, uz(x(td), 0)[0], uz(0, 0)[1], c.warn, 1.5);
      ctx.setLineDash([]);
      text(ctx, `rasas punkts ${fmt(Math.round(td))} °C`, uz(x(td), 0)[0] + 4, uz(0, 0)[1] - 6, c.warn, 11);
    }
    dot(ctx, px, py, 5, phi >= 100 ? c.bad : c.good);
    text(ctx, 'virs līknes – pārsātināts (kondensācija)', 228, 40, c.muted, 11);
  },
  read(p) {
    const rho0 = piesatinats(p.t);
    return [
      ['Piesātināta tvaika blīvums ρ₀', `${fmt(+rho0.toFixed(1))} g/m³`],
      ['Relatīvais mitrums φ', p.rho > rho0 ? '100% (lieko tvaiku kondensē)' : `${fmt(Math.round((p.rho / rho0) * 100))}%`],
      ['Rasas punkts', `${fmt(+rasasPunkts(p.rho).toFixed(1))} °C`],
    ];
  },
};
export default sim;

export const formulas: SimEqFn = (p) => {
  const rho0 = piesatinats(p.t);
  return [
    [
      'Relatīvais mitrums',
      'φ = ρ / ρ₀ · 100%',
      `φ = ${fmt(p.rho)} / ${fmt(+rho0.toFixed(1))} · 100% = ${fmt(Math.round((p.rho / rho0) * 100))}%`,
    ],
    ['Rasas punkts', 'temperatūra, kurā ρ₀ = ρ', `ρ₀(${fmt(+rasasPunkts(p.rho).toFixed(1))} °C) = ${fmt(p.rho)} g/m³`],
  ];
};
