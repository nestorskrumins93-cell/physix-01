// Pārbaude: npx tsx src/modules/atbildes.check.ts
import assert from 'node:assert';
import { aprekini, parbaude } from './atbildes';

for (const [t, v] of [['0.2 * 900', 180], ['2+3*4', 14], ['(2+3)*4', 20], ['8-3-2', 3], ['12/2/3', 2], ['2*10**(-3)', 0.002], ['2**3**2', 512], ['-3+5', 2], ['+6', 6], ['.5*4', 2]] as const)
  assert.ok(Math.abs(aprekini(t) - v) < 1e-9, t);
for (const t of ['2*', '(2+3', '2 3', '2+)', '1.2.3', '']) assert.ok(Number.isNaN(aprekini(t)), t);

assert.ok(parbaude('0,2 · 900', '180 N'));
assert.ok(parbaude('F = 0,2 · 900', '180 N'));
assert.ok(!parbaude('0,2 · 800', '180 N'));
assert.ok(parbaude('3 · 10⁻²', '0,03 m'));
// atbilde ar "=": der abi pieraksti, bet ne izteiksmes skaitļi; [atbilde, pareizi, nepareizi]
for (const [atb, der, neder] of [
  ['2,75 h = 2 h 45 min', ['2,75', '2,75 h', '2 h 45 min', '2 stundas un 45 minūtes', '220/80'], ['2', '45', '2 h 30 min']],
  ['3 h', ['3 h = 180 min'], ['3 h 30 min']],
  ['3000 m = 3 km', ['3000', '3 km', '5 · 600'], ['300']],
  ['V = 200', ['200', 'V = 200'], ['20']],
  ['V = 200 cm³, ρ = 8 g/cm³ = 8000 kg/m³', ['8', '8000'], ['200']],
  ['0,2 · 900 = 180 N', ['180', '0,2 · 900'], ['900', '0,2']],
  ['s = 1500 · 0,02 / 2 = 15 m', ['15'], ['1500']],
  ['400 m; 0,35 kg', ['400; 0,35'], ['400', '0,35']],
  ['4,5 · 10⁴', ['4,5*10^4', '4,5 x 10^4', '4.5E4', '45 000'], ['4,5', '4,5*10^3']],
  ['3 · 10⁻³', ['3*10^-3', '3 · 10^(-3)', '0,003'], ['3*10^3']],
  ['A = P · t', ['A=P*t', 'a = pt'], ['A = P/t']],
  ['F₁ · l₁ = F₂ · l₂', ['F1*l1 = F2*l2'], ['F1*l2 = F2*l1']],
  ['m/s²', ['m/s2', 'm/s^2'], ['m/s']],
] as const) {
  for (const x of der) assert.ok(parbaude(x, atb), `${x} der atbildei ${atb}`);
  for (const x of neder) assert.ok(!parbaude(x, atb), `${x} neder atbildei ${atb}`);
}
console.log('atbildes ok');
