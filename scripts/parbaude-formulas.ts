// pašpārbaude: katrai formulai aprēķina 1. lielumu, tad atpakaļ izrēķina katru citu un salīdzina
import { FORMULAS, atrisinat, lasitSkaitli } from '../src/modules/formulas';
let kludas = 0, parbaudes = 0;
FORMULAS.forEach((f, i) => f.vien.forEach((eq) => {
  const v = eq.mainigie.map((m) => m.v);
  v[0] = atrisinat(eq, v, 0);
  if (!isFinite(v[0])) { console.log('NAV', i, eq.tex); kludas++; return; }
  eq.mainigie.forEach((m, k) => {
    if (k === 0 || m.v === 0) return;
    parbaudes++;
    const x = atrisinat(eq, v, k);
    const rel = Math.abs(x - m.v) / Math.abs(m.v);
    // leņķi un pārvietošanās var dot citu derīgu sakni; pārbauda, ka vienādojums izpildās
    const xs = v.slice(); xs[k] = x; const [a, b] = eq.f(xs);
    if (!(rel < 1e-6) && !(Math.abs(a - b) <= 1e-9 * (Math.abs(a) + Math.abs(b)))) { console.log('KĻŪDA', i, eq.tex, m.sym, m.v, '->', x); kludas++; }
    else if (!(rel < 1e-6)) console.log('cita sakne', i, eq.tex, m.sym, m.v, '->', x);
  });
}));
const lasa = [['1,6e-19', 1.6e-19], ['1,6·10^-19', 1.6e-19], ['2', 2], ['-3,5', -3.5], ['abc', NaN], ['', NaN]] as const;
lasa.forEach(([s, g]) => { const r = lasitSkaitli(s); if (!(r === g || (isNaN(r) && isNaN(g as number)))) { console.log('LASA', s, r); kludas++; } });
console.log(`formulas: ${FORMULAS.length}, pārbaudes: ${parbaudes}, kļūdas: ${kludas}`);
process.exit(kludas ? 1 : 0);
