// Atbilžu pārbaude nodarbību jautājumiem

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';

// Visi skaitļi tekstā: "0,35", "20 000", "1,8·10²", "6·10⁻²", "−3"; "2 h 45 min" ir viens skaitlis 2,75
export function skaitli(t: string): number[] {
  t = t
    .replace(/−/g, '-')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/(\d+)\s*(?:h|st)[\p{L}\s.]*([0-5]?\d)\s*min/gu, (_, h: string, m: string) => String(+h + +m / 60))
    .replace(/\s?[·×*]\s?10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, p: string) => 'e' + [...p].map((c) => (c === '⁻' ? '-' : SUP.indexOf(c))).join(''))
    .replace(/\s?[·×*x]\s?10\^\(?(-?\d+)\)?/g, 'e$1')
    .replace(/(^|[^\d.e])10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, p: string, x: string) => p + '1e' + [...x].map((c) => (c === '⁻' ? '-' : SUP.indexOf(c))).join(''));
  return (t.match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/gi) || []).map(Number);
}

// Izteiksme ar + - * / ** un iekavām; NaN, ja tā nav pareiza (eval un Function vietnē bloķē CSP)
export function aprekini(t: string): number {
  const z: (string | undefined)[] = t.match(/\d*\.?\d+|\*\*|[-+*/()]/g) || [];
  const loceklis = (): number => {
    const x = z.shift();
    if (x === '-') return -pakape();
    if (x === '+') return pakape();
    if (x !== '(') return Number(x);
    const v = summa();
    return z.shift() === ')' ? v : NaN;
  };
  const pakape = (): number => {
    const a = loceklis();
    return z[0] === '**' ? (z.shift(), a ** pakape()) : a;
  };
  const reizinajums = (): number => {
    let a = pakape();
    while (z[0] === '*' || z[0] === '/') a = z.shift() === '*' ? a * pakape() : a / pakape();
    return a;
  };
  const summa = (): number => {
    let a = reizinajums();
    while (z[0] === '+' || z[0] === '-') a = z.shift() === '+' ? a + reizinajums() : a - reizinajums();
    return a;
  };
  const v = summa();
  return z.length ? NaN : v;
}

// Skolēna ievade: izteiksme ("0,2 · 900"), rezultāts pēc "=" un visi skaitļi
function ievadesSkaitli(t: string): number[] {
  const visi = skaitli(t);
  const izt = t
    .split(/[=≈]/)
    .pop()!
    .replace(/,/g, '.')
    .replace(/[·×x]/g, '*')
    .replace(/:/g, '/')
    .replace(/(\d)([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/g, (_, d, p: string) => d + '**(' + [...p].map((c) => (c === '⁻' ? '-' : SUP.indexOf(c))).join('') + ')')
    .replace(/[\p{L}°³²%/]+$/u, '')
    .trim();
  if (/^[\d.\s*/+\-()]+$/.test(izt) && /[*/+]/.test(izt)) {
    const v = aprekini(izt);
    if (isFinite(v)) visi.push(v);
  }
  return visi;
}

// Gaidāmie skaitļi pa daļām. Daļas atdala ";" (visas jāatbild): "400 m; 0,35 kg" -> [[400],[0.35]].
// Daļā ar "=" der tikai pēdējais posms un tajā katra puse, kas ir viens lielums, nevis izteiksme:
// "V = 200, ρ = 8 = 8000" -> [[8,8000]], "3000 m = 3 km" -> [[3000,3]], "0,2 · 900 = 180 N" -> [[180]].
export function gaidamie(pareiza: string): number[][] {
  return pareiza
    .split(';')
    .flatMap((dala) => {
      const posmi = dala.split(/,(?!\d)/).filter((p) => skaitli(p).length);
      const izvele = /[=≈]/.test(dala) ? posmi.slice(-1) : posmi;
      return izvele.map((p) => {
        const d = p.split(/[=≈]/);
        return d.length > 1 ? d.filter((x) => /^\s*[−-]?\d/.test(x) && skaitli(x).length === 1).flatMap(skaitli) : skaitli(p);
      });
    })
    .filter((s) => s.length);
}

const vardi = (t: string) => t.toLowerCase().match(/\p{L}+/gu) || [];
const sakne = (v: string) => (v.length > 5 ? v.slice(0, Math.max(4, v.length - 2)) : v);

// Cik daļa no atbildes svarīgajiem vārdiem ir skolēna atbildē (salīdzina vārdu sākumus)
function vardiTrapa(atbilde: string, pareiza: string): { kopa: number; dala: number } {
  const mani = vardi(atbilde).map(sakne);
  const svarigi = vardi(pareiza)
    .filter((v) => v.length > 3)
    .map(sakne);
  if (!svarigi.length) return { kopa: 0, dala: 0 };
  const trapi = svarigi.filter((v) => mani.some((m) => m.startsWith(v) || (v.startsWith(m) && m.length > 3))).length;
  return { kopa: svarigi.length, dala: trapi / svarigi.length };
}

const tuvu = (u: number, e: number) => Math.abs(u - e) <= Math.abs(e) * 0.03 + 1e-12;

// true: pareizi; false: nesakrīt
export function parbaude(atbilde: string, pareiza: string): boolean {
  const seg = gaidamie(pareiza);
  const v = vardiTrapa(atbilde, pareiza);
  const tirs = (t: string) => t.normalize('NFKC').toLowerCase().replace(/[\s.,;:·×*^_]/g, ''); // "F₁ · l₁" un "F1*l1" ir viens un tas pats
  if (!seg.length && !v.kopa) return tirs(atbilde) === tirs(pareiza); // formula, piem. "α = β"
  if (v.kopa >= 3 && v.dala >= 0.6) return true; // paskaidrojums vārdiem
  if (seg.length) {
    const u = ievadesSkaitli(atbilde);
    const skOk = seg.every((s) => s.some((e) => u.some((x) => tuvu(x, e))));
    const tikaiSkaitli = !/\p{L}{3,}/u.test(atbilde);
    return skOk && (!v.kopa || v.dala >= 0.5 || tikaiSkaitli);
  }
  return v.kopa > 0 && v.dala >= 0.6;
}

// Vai atbilde ir tikai skaitliska (bez vārdiem, kas jāuzraksta)
export const tikaiSkaitliska = (pareiza: string) => gaidamie(pareiza).length > 0 && !vardiTrapa('', pareiza).kopa;
