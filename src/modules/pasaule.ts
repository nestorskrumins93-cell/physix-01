import { fmt } from '../core/store';
import { skaitli } from './atbildes';

// Atbildes salīdzināšana ar pazīstamām lietām: atrod atbildes skaitli ar mērvienību, pārvērš SI vienībās
// un izvēlas tuvāko piemēru no tabulas (salīdzina pēc reizēm, logaritmiskā skalā).

const VIEN: [string, string, number][] = [
  // mērvienība tekstā, SI vienība, reizinātājs
  ['kW·h', 'J', 3.6e6],
  ['kW h', 'J', 3.6e6],
  ['km/h', 'm/s', 1 / 3.6],
  ['m/s²', 'm/s²', 1],
  ['m/s', 'm/s', 1],
  ['kg/m³', 'kg/m³', 1],
  ['g/cm³', 'kg/m³', 1000],
  ['cm³', 'm³', 1e-6],
  ['dm³', 'm³', 1e-3],
  ['m³', 'm³', 1],
  ['mL', 'm³', 1e-6],
  ['ml', 'm³', 1e-6],
  ['L', 'm³', 1e-3],
  ['l', 'm³', 1e-3],
  ['kN', 'N', 1e3],
  ['MN', 'N', 1e6],
  ['mN', 'N', 1e-3],
  ['N', 'N', 1],
  ['MJ', 'J', 1e6],
  ['kJ', 'J', 1e3],
  ['J', 'J', 1],
  ['MW', 'W', 1e6],
  ['kW', 'W', 1e3],
  ['W', 'W', 1],
  ['MPa', 'Pa', 1e6],
  ['kPa', 'Pa', 1e3],
  ['hPa', 'Pa', 100],
  ['Pa', 'Pa', 1],
  ['GHz', 'Hz', 1e9],
  ['MHz', 'Hz', 1e6],
  ['kHz', 'Hz', 1e3],
  ['Hz', 'Hz', 1],
  ['kV', 'V', 1e3],
  ['mV', 'V', 1e-3],
  ['V', 'V', 1],
  ['kA', 'A', 1e3],
  ['mA', 'A', 1e-3],
  ['A', 'A', 1],
  ['kg', 'kg', 1],
  ['mg', 'kg', 1e-6],
  ['g', 'kg', 1e-3],
  ['km', 'm', 1e3],
  ['cm', 'm', 0.01],
  ['mm', 'm', 1e-3],
  ['μm', 'm', 1e-6],
  ['nm', 'm', 1e-9],
  ['m', 'm', 1],
  ['min', 's', 60],
  ['ms', 's', 1e-3],
  ['h', 's', 3600],
  ['s', 's', 1],
  ['°C', '°C', 1],
];

// pazīstami piemēri SI vienībās (aptuvenas vērtības)
const PIEMERI: Record<string, [number, string][]> = {
  N: [
    [0.01, '1 g smaga papīra saspraude'],
    [1, '100 g šokolādes tāfelītes svars'],
    [1.5, 'ābola svars'],
    [10, '1 kg cukura paciņas svars'],
    [100, '10 kg maisa svars'],
    [700, 'pieauguša cilvēka svars'],
    [15000, 'vieglā auto svars'],
  ],
  kg: [
    [0.001, 'papīra saspraude'],
    [0.15, 'ābols'],
    [1, 'litrs ūdens'],
    [10, 'spainis ūdens'],
    [70, 'pieaudzis cilvēks'],
    [1500, 'vieglā automašīna'],
    [6000, 'Āfrikas zilonis'],
    [150000, 'zilais valis'],
  ],
  m: [
    [1e-9, 'molekula'],
    [1e-6, 'baktērija'],
    [1e-3, 'smilšu grauds'],
    [0.3, 'skolas lineāls'],
    [1.7, 'cilvēka augums'],
    [100, 'futbola laukuma garums'],
    [324, 'Eifeļa torņa augstums'],
    [8849, 'Everesta augstums'],
    [4e7, 'Zemes apkārtmērs'],
    [3.84e8, 'attālums līdz Mēnesim'],
    [1.5e11, 'attālums līdz Saulei'],
  ],
  'm/s': [
    [1.4, 'gājēja ātrums'],
    [5, 'velosipēdista ātrums'],
    [10, 'sprintera ātrums'],
    [14, 'auto pilsētā (50 km/h)'],
    [33, 'auto uz šosejas (120 km/h)'],
    [250, 'pasažieru lidmašīna'],
    [340, 'skaņas ātrums gaisā'],
    [7900, 'pirmais kosmiskais ātrums'],
    [3e8, 'gaismas ātrums'],
  ],
  'm/s²': [
    [1.6, 'brīvās krišanas paātrinājums uz Mēness'],
    [3, 'auto paātrinājums no luksofora'],
    [9.8, 'brīvās krišanas paātrinājums uz Zemes'],
    [30, 'paātrinājums amerikāņu kalniņos'],
  ],
  s: [
    [0.3, 'acu mirkšķināšana'],
    [1, 'viens sirdspuksts'],
    [10, 'sprinta skrējiens 100 m'],
    [2700, 'mācību stunda (45 min)'],
    [86400, 'diennakts'],
    [3.15e7, 'gads'],
  ],
  J: [
    [1, 'ābola pacelšana par 70 cm'],
    [4200, '1 litra ūdens sasildīšana par 1 °C'],
    [3.3e5, '1 kg ledus izkausēšana'],
    [3.6e6, '1 kW·h – viens veļasmašīnas mazgājums'],
    [8.4e6, 'cilvēka dienas uzturs (2000 kcal)'],
    [4.6e7, '1 kg benzīna sadedzināšana'],
  ],
  W: [
    [5, 'LED spuldze'],
    [60, 'klēpjdators'],
    [100, 'cilvēks miera stāvoklī'],
    [800, 'velosipēdista sprints'],
    [2000, 'elektriskā tējkanna'],
    [100000, 'vieglā auto dzinējs'],
    [1e9, 'liela elektrostacija'],
  ],
  Pa: [
    [1, 'papīra lapa uz galda'],
    [1000, 'cilvēks stāv uz sniega ar slēpēm'],
    [20000, 'cilvēks stāv uz grīdas kurpēs'],
    [101325, 'atmosfēras spiediens'],
    [250000, 'gaiss auto riepā'],
    [1.1e8, 'spiediens okeāna dziļākajā vietā'],
  ],
  Hz: [
    [1, 'sirdspuksts'],
    [20, 'zemākā dzirdamā skaņa'],
    [440, 'nots "la"'],
    [20000, 'augstākā dzirdamā skaņa'],
    [1e8, 'FM radio'],
    [2.4e9, 'Wi-Fi'],
    [5e14, 'redzamā gaisma'],
  ],
  V: [
    [1.5, 'AA baterija'],
    [3.7, 'telefona akumulators'],
    [12, 'auto akumulators'],
    [230, 'kontaktligzda'],
    [330000, 'augstsprieguma līnija'],
  ],
  A: [
    [0.02, 'LED spuldze'],
    [0.26, '60 W kvēlspuldze'],
    [9, 'elektriskā tējkanna'],
    [16, 'mājas drošinātājs'],
    [30000, 'zibens'],
  ],
  'm³': [
    [1e-6, 'cukura gabaliņš (1 cm³)'],
    [1e-3, 'litra pudele'],
    [0.01, 'spainis'],
    [0.2, 'vanna'],
    [2500, 'olimpiskais peldbaseins'],
  ],
  'kg/m³': [
    [1.2, 'gaiss'],
    [240, 'korķis'],
    [1000, 'ūdens'],
    [2700, 'alumīnijs'],
    [7800, 'dzelzs'],
    [13600, 'dzīvsudrabs'],
    [19300, 'zelts'],
  ],
  '°C': [
    [-89, 'zemākā izmērītā temperatūra uz Zemes'],
    [-18, 'saldētava'],
    [0, 'ledus kušana'],
    [20, 'istabas temperatūra'],
    [36.6, 'cilvēka ķermenis'],
    [100, 'ūdens vārīšanās'],
    [327, 'svina kušana'],
    [1538, 'dzelzs kušana'],
    [5500, 'Saules virsma'],
  ],
};

const ESC = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const SKAITLIS = '(-?−?\\d[\\d\\s]*(?:[.,]\\d+)?(?:\\s?·\\s?10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)';
const RE = new RegExp(`${SKAITLIS}\\s?(${VIEN.map(([v]) => ESC(v)).join('|')})(?![\\p{L}\\d²³/])`, 'gu');

/** Teikums, kas salīdzina atbildes skaitli ar pazīstamu lietu, vai null. */
export function salidzini(atbilde: string): string | null {
  const visi = [...atbilde.matchAll(RE)];
  const m = visi.at(-1); // pēdējais skaitlis ar mērvienību parasti ir gala atbilde
  if (!m) return null;
  const [, sk, v] = m;
  const n = skaitli(sk)[0];
  const [, si, k] = VIEN.find(([x]) => x === v)!;
  if (n === undefined || !PIEMERI[si]) return null;
  const x = n * k;
  const ka = `${sk.trim()} ${v}`;
  if (si === '°C') {
    const [t, ko] = PIEMERI['°C'].reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a));
    return `${ka} – tuvākais piemērs: ${ko} (${fmt(t)} °C)`;
  }
  if (x <= 0) return null;
  const [ref, ko] = PIEMERI[si].reduce((a, b) => (Math.abs(Math.log(b[0] / x)) < Math.abs(Math.log(a[0] / x)) ? b : a));
  const r = x / ref;
  if (r > 1000 || r < 1e-3) return null; // tik tālu salīdzinājums vairs neko nepasaka
  const reizes = (q: number) => fmt(+q.toPrecision(q < 10 ? 2 : 3));
  if (r > 0.8 && r < 1.25) return `${ka} – apmēram tikpat, cik ${ko}`;
  return `${ka} ir ${r > 1 ? `${reizes(r)} reizes vairāk` : `${reizes(1 / r)} reizes mazāk`} nekā ${ko}`;
}

// pārbaudes
console.assert(salidzini('F = 700 N.') === '700 N – apmēram tikpat, cik pieauguša cilvēka svars');
console.assert(salidzini('1,6·10⁻¹⁴ N') === null);
console.assert(salidzini('Q = 21 000 J = 21 kJ') === '21 kJ ir 5 reizes vairāk nekā 1 litra ūdens sasildīšana par 1 °C');
console.assert(salidzini('Jā, peld.') === null);
