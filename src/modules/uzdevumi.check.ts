// Pārbaude: npx tsx src/modules/uzdevumi.check.ts [temata sākums, piem., 8. vai 11.2]
// Katra šablona risinājumu izrēķina no jauna: izteiksmei solī jāsakrīt ar tās rezultātu, pēdējam solim – ar atbildi.
import assert from 'node:assert';
import { gaidamie, skaitli } from './atbildes';
import { SABLONI } from './uzdevumi';

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const FN: Record<string, (x: number) => number> = {
  R: Math.sqrt,
  S: (x) => Math.sin((x * Math.PI) / 180),
  A: (x) => (Math.asin(x) * 180) / Math.PI,
};
/** "√(2 · 9,8 · 5)" -> 9,9; NaN, ja tā nav tikai skaitļu izteiksme. */
function vertiba(t: string): number {
  const js = t
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/−/g, '-')
    .replace(/[·×]/g, '*')
    .replace(/:/g, '/')
    .replace(/π/g, String(Math.PI))
    .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (p) => `**(${[...p].map((c) => (c === '⁻' ? '-' : SUP.indexOf(c))).join('')})`)
    .replace(/√\(/g, 'R(')
    .replace(/arcsin\(/g, 'A(')
    .replace(/sin\(/g, 'S(')
    .replace(/°/g, '');
  if (!/^[\d.\s*/+\-()RSA]+$/.test(js)) return NaN;
  try {
    return new Function('R', 'S', 'A', `return ${js}`)(FN.R, FN.S, FN.A);
  } catch {
    return NaN;
  }
}
const tuvu = (a: number, b: number) => Math.abs(a - b) <= Math.abs(b) * 0.02 + 1e-12;
assert.ok(tuvu(vertiba('√(2 · 9,8 · 5)'), 9.9) && tuvu(vertiba('6 · 10⁻² / 2'), 0.03) && tuvu(vertiba('arcsin(sin(30°))'), 30));
assert.ok(Number.isNaN(vertiba('m · g')));

const kludas = new Set<string>();
const sakums = process.argv[2] ?? '';
SABLONI.forEach(([temats, gen], nr) => {
  if (!temats.startsWith(sakums)) return;
  for (let i = 0; i < 300; i++) {
    const { q, a, risin = [] } = gen();
    const slikti = (k: string) => kludas.add(`#${nr} ${temats} "${q.slice(0, 40)}…": ${k}`);
    if (risin.length < 2) return slikti('vajag vismaz 2 soļus');
    let aprekini = 0;
    for (const s of risin) {
      if (/NaN|undefined|Infinity|\de[+-]?\d|\d\.\d/.test(s)) return slikti(`nederīgs skaitlis: ${s}`);
      const posmi = s.split(/[=≈]/).map((x) => x.trim().replace(/[.;]$/, ''));
      for (let k = 1; k < posmi.length; k++) {
        const izt = posmi[k - 1].replace(/^.*: /, '');
        if (!/[·×/+√(⁰-⁹²³]|\d\s*[−-]\s*\d/.test(izt)) continue;
        const v = vertiba(izt);
        if (Number.isNaN(v)) continue;
        aprekini++;
        const rez = skaitli(posmi[k])[0];
        if (!tuvu(rez, v)) return slikti(`${izt} = ${v}, nevis ${posmi[k]}`);
      }
    }
    if (!aprekini) return slikti('nevienā solī nav skaitļu izteiksmes ar rezultātu');
    // atbildes skaitļiem jābūt risinājumā, pēdējam – pēdējā solī
    const atb = gaidamie(a).map((d) => d[0]);
    const ir = (t: string, x: number) => skaitli(t).some((y) => tuvu(y, x));
    if (!atb.every((x) => ir(risin.join('; '), x)) || !ir(risin.at(-1)!, atb.at(-1)!)) return slikti(`pēdējais solis nedod atbildi ${a}: ${risin.at(-1)}`);
  }
});
if (kludas.size) {
  console.error([...kludas].join('\n'));
  process.exit(1);
}
console.log('uzdevumi ok');
