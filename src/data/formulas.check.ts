// Pārbaude: npx tsx src/data/formulas.check.ts
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { APZIMEJUMI, FORMULAS, LIELUMI, SADALAS, atrisini, lielumi } from './formulas';
import { KURSI } from './kursi-saraksts';
import { VIETAS } from './vietas';

const tuvu = (a: number, b: number) => abs(a - b) <= 1e-6 * Math.max(abs(a), abs(b));
const { abs } = Math;

let aprekini = 0;
const lietoti = new Set<string>();
for (const [sad, , tex, cels, ...apr] of FORMULAS) {
  const [id, nr] = cels.split('/');
  assert.ok(SADALAS[sad] && +nr < KURSI.find((k) => k[0] === id)![3], `${tex}: nav nodarbības ${cels}`);
  for (const a of apr) {
    const l = lielumi(a);
    l.forEach((x) => lietoti.add(x.id));
    assert.equal(a[1].length, l.length - 1, `${tex}: lielumu skaits`);
    // nejaušas vērtības -> pirmais lielums -> katru lielumu atrod atpakaļ
    const mazs = l.some((x) => x.id === 'hP');
    let x: number[];
    do {
      x = l.map((z) => z.konst ?? (z.mv === '°' ? 10 + 70 * Math.random() : (1 + 8 * Math.random()) * (mazs ? { J: 1e-19, Hz: 1e15 }[z.mv] ?? 1 : z.periodisks ? 0.1 : 1)));
      x[0] = a[1](...x.slice(1));
    } while (!isFinite(x[0]) || (x[0] < 0 && !l[0].negativs));
    l.forEach((z, i) => {
      const y = atrisini(a, i, x);
      aprekini++;
      if (z.periodisks) assert.ok(tuvu(a[1](...x.map((v, j) => (j === i ? y[0] : v)).slice(1)), x[0]) && y[0] <= x[i] * 1.000001, `${tex}: ${z.id}`);
      else assert.ok(y.some((u) => tuvu(u, x[i])), `${tex}: ${z.id} = ${x[i]}, atrada ${y}`);
    });
  }
}
assert.deepEqual(Object.keys(LIELUMI).filter((k) => !lietoti.has(k)), [], 'nelietoti lielumi');

// katram apzīmējumam ir vismaz viena formula
const nosaukumi = FORMULAS.flatMap(([, , , , ...a]) => a.flatMap(lielumi).map((l) => l.nos));
assert.ok(APZIMEJUMI.every((z) => nosaukumi.includes(z[1])));

// globuss: katras formulas nodarbībai ir tieši viena vieta un nav lieku
assert.deepEqual(VIETAS.flatMap((v) => v[4]).sort(), [...new Set(FORMULAS.map((x) => x[3]))].sort(), 'vietas uz globusa');

// konstanšu tabulās katra TeX slīpsvītra ir dubultota (viena \\ pazūd, un lapā redzams "cdot")
assert.doesNotMatch(readFileSync('src/modules/formulas.ts', 'utf8'), /(?<!\\)\\(text|cdot|frac)/);

const f = (tex: string, i = 0) => FORMULAS.find((x) => x[2].startsWith(tex))![4 + i] as (typeof FORMULAS)[0][4];
const vienads = (a: number[], b: number[]) => assert.ok(a.length === b.length && a.every((x, i) => abs(x - b[i]) < 1e-6), `${a} ≠ ${b}`);
const _ = NaN;
vienads(atrisini(f('x = x_0'), 3, [15, 0, 20, _, -10]), [1, 3]); // augšup un lejup
vienads(atrisini(f('x = x_0'), 3, [5, 0, 10, _, -10]), [1]); // augstākais punkts
vienads(atrisini(f('a_x'), 2, [3, 0.3, _, 0.1]), [0]); // nulle bez noapaļošanas kļūdas
vienads(atrisini(f('n_1'), 3, [1, 1.5, 60, _]), []); // pilnīgā iekšējā atstarošanās
vienads(atrisini(f('I = \\frac{\\mathcal{E}}'), 3, [4, 10, 5, _]), []); // iekšējā pretestība nevar būt negatīva
vienads(atrisini(f('F_\\text{b}'), 1, [0, _, 0]), []); // der jebkura vērtība
vienads(atrisini(f('A = Fs'), 3, [-10, 10, 2, _]), [120]);
vienads(atrisini(f('D =', 1), 1, [0.1, _, 0.05]), [-0.1]); // lupa: šķietams attēls
vienads(atrisini(f('Z ='), 2, [Math.hypot(4, 0.02), 4, _, 7.4]), [7.38, 7.42]); // divas ļoti tuvas saknes
console.log(`${FORMULAS.length} formulas, ${aprekini} aprēķini kārtībā`);
