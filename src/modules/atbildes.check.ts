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
console.log('atbildes ok');
