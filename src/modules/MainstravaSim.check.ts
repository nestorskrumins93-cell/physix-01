// Pārbaude: npx tsx src/modules/MainstravaSim.check.ts
import assert from 'node:assert';
import { PARAUGI, jaunsStavoklis, simulacijasSolis } from './MainstravaSim';

const palaist = (atslega: string, sekundes: number, U = 12) => {
  const { moduli, vadi } = PARAUGI[atslega].shema();
  const st = jaunsStavoklis();
  for (let t = 0; t < sekundes; t += 0.002) simulacijasSolis(moduli, vadi, st, U, 0.002, 'dc');
  return st;
};
const tuvu = (a: number, b: number, tol = 0.02) => assert.ok(Math.abs(a - b) < tol, `${a} ≠ ${b}`);

// Virknē 6 Ω + 6 Ω pie 12 V → 1 A
tuvu(-palaist('ac-pamata', 0.01).strav.avots, 1);
// Paralēli 6 Ω, 12 Ω, 10 Ω → 1/R = 1/6+1/12+1/10 = 0,35 S → ~4,1 A kopā (ar avota 0,05 Ω), ~2 A caur 6 Ω
const p = palaist('paraleli', 0.01);
tuvu(-p.strav.avots, 12 / (1 / 0.35 + 0.05), 0.05);
tuvu(p.strav.z0, 2, 0.05);
// Kondensators virknē pie DC uzlādējas → strāva izzūd
tuvu(-palaist('rlc', 30).strav.avots, 0, 0.01);
// Diode pretējā virzienā nevada
const d = palaist('diode', 0.01, -12);
tuvu(d.strav.p2 ?? 0, 0, 1e-3);
console.log('MainstravaSim solver ok');
