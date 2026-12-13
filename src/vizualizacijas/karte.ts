import type { SimDef } from '../types';
import { isSimLocked } from '../modules/paywall';
import { sims } from '../modules/sims';

// Kura vizualizācija rādāma nodarbības solī: pirmā rinda, kuras atslēgvārds atrodas soļa tekstā;
// ja neviena neder, meklē pēc nodarbības nosaukuma. Trešais elements – sākuma vērtības.

const faili = import.meta.glob<{ default: SimDef<any> }>(['./*.ts', '!./karte.ts', '!./mini.ts'], { eager: true });
const VIZ = Object.values(faili)
  .map((m) => m.default)
  .filter(Boolean);

export const KARTE: [RegExp, string, Record<string, any>?][] = [
  // 8.1 Fizika un mērījumi
  [/kurai grupai pieder|ko pēta fizika|fizikas noz|dabas parādīb/i, 'jomas'],
  [/hipotēz|pētījum|izpētes/i, 'petijums'],
  [/arhimēd|F_A|\bpeld\b|peld, ja|ķermeņu peldēšan|\bgrimst\b|izpeld/i, 'arhimeds'],
  [/blīvum|ρ = m/i, 'blivums'],
  [/termometr|temperatūras sensor/i, 'skala', { instr: 'termometrs' }],
  [/iedaļ/i, 'skala'],
  [/mērcilindr|tilpum\S* mērī|V₂ − V₁/i, 'mercilindrs'],
  [/svar(i|us|iem)\b|masu mēr|masas mērīš|tarē|atsvar/i, 'svari'],
  [/mērinstrumenta skal|mērinstrument|lineāl/i, 'skala'],
  [/priedēk|pārveido\S* mērvienīb/i, 'priedekli'],
  // 8.2 Skaņa
  [/atbalss|eholokāc|sonār|ultraskaņ|skaņas ātrum|radiolokāc|radar/i, 'atbalss'],
  [/\bstīg|mūzikas instrument|kamerton/i, 'stiga'],
  [/svārst(?!ību kontūr)/i, 'svarsts'],
  [/skaņ|troks|decibel|\bdB\b|skaļum|frekvenc/i, 'skana'],
  // 8.3 Gaisma
  [/raupj|izkliedēta atstar/i, 'spogulis', { rez: 'raupja' }],
  [/plakan\S* spogu|attēls spogul|periskop/i, 'spogulis', { rez: 'attels' }],
  [/spogu|atstaroš|atstarotāj|krišanas leņķ/i, 'spogulis'],
  [/\bacs\b|acī|tīklen|tuvredz|tālredz|brill|redzes/i, 'acs'],
  [/izkliedētājlēc/i, 'lecas', { rez: 'izkliedeja' }],
  [/lēc|fokus|optisk\S* stiprum|dioptrij|dptr/i, 'lecas'],
  [/laušan|lūst/i, 'lecas', { rez: 'lauzana' }],
  [/krās|varavīksn/i, 'krasas'],
  [/mēness aptumsum/i, 'enas', { rez: 'menesa' }],
  [/aptumsum/i, 'enas', { rez: 'saules' }],
  [/ēn[aā]s?\b|pusēn|gaismas avot|izplatās taisn/i, 'enas'],
  // 8.4 Siltums
  [/konvekc/i, 'siltumvadisana', { rezims: 'konvekcija' }],
  [/siltumvadīš|siltumvadītāj|siltumizolāc|siltināš|siltuma pārnes|apdegum|apsaldēj|siltums un drošīb/i, 'siltumvadisana'],
  [/siltumstarojum|siltuma starojum|tumš\S* virsm/i, 'starojums'],
  [/izplešan/i, 'izplesanas'],
  [/kurināmais|sadegšanas siltum|izmeš/i, 'kurinamais'],
  [/kalorimetr|siltuma bilanc|siltuma daudzuma mērīš|sajauc/i, 'bilance'],
  [/siltuma procesu grafik|horizontāl\S* posm|jaukti siltuma|ledus/i, 'sildisana'],
  [/kušan|sacietēš|vārīš|iztvaikoš|kondensāc|Q = c|siltumietilp|siltuma daudzum/i, 'sildisana'],
  // 8.5 Kustība
  [/bremz|reakcijas laik|apstāšanās ceļ|inerc|drošības jost|satiksm|braucot|kustība un drošīb/i, 'bremzesana'],
  [
    /vienmērīg|s = v|trajektor|km\/h|mehāniskā kustīb|kustības grafik|vidējais ātrum|ātruma aprēķin|paātrināt|pārvietojum|ceļa grafik/i,
    'motion',
  ],
  // 8.6 Spēks un spiediens
  [/hidraul/i, 'spiediens', { rezims: 'hidraulika' }],
  [/savienot|spiedien\S* šķidrum|šķidrum\S* spiedien|ρ ?· ?g ?· ?h|ρgh/i, 'spiediens', { rezims: 'skidrums' }],
  [/(?<!gaismas )spiedien|p = F/i, 'spiediens'],
  [/svira|trīs(is|i)\b|spēka moment/i, 'svira'],
  [/dinamometr|atsper|deformāc|svars|smaguma spēk|F = m ?· ?g|N\/kg|huka|elastības spēk/i, 'atspere'],
  [/rezultējoš|saskait\S* spēk|kopspēk|berz|(?<!ampēra |lorenca )\bspēk(s|a|u|i|am|ā|us)\b/i, 'speki'],
  // elektrība, gāzes, mitrums (lietotnes simulācijas)
  [/kondensator|kapacitāt/i, 'elektriskais-lauks', { rezims: 'kond' }],
  [/kulona|elektriskā lauka|elektriskais lauks|elektrizāc|elektrostat|dielektriķ/i, 'elektriskais-lauks'],
  [
    /strāv(?!a vakuum|a gāz|a šķidrum)|spriegum|pretestīb|slēgum|oma likum|ampērmetr|voltmetr|elektroenerģ|elektriskā jauda|drošinātāj/i,
    'circuit',
  ],
  [
    /gāzes darb|termodinamikas likum|adiabāt|izoproces|iekšējā enerģij|siltuma mašīn|siltuma dzinēj|izoterm|izobār|izohor|gāzu likum|stāvokļa vienādojum|ideāl\S* gāz/i,
    'gaze-cilindra',
  ],
  [/mitrum|piesātināt|nokrišņ/i, 'mitrums'],
  // vispārīgi
  [/gaisma dabā/i, 'enas'],
  [/temperatūr|siltumkustīb|molekul|agregātstāvokl|kelvin|vielas uzbūv/i, 'dalinas'],
  [/mērvienīb|fizikāl\S* lielum|cm²|m²|m³/i, 'priedekli'],
];

/** Vizualizācija un tās sākuma vērtības solim ar doto tekstu nodarbībā ar doto nosaukumu.
 *  Priekšroka nodarbības tēmai: no rindām, kas atbilst nosaukumam, ņem to, kas atbilst arī soļa tekstam,
 *  citādi pirmo no tām; ja nosaukums nevienai neatbilst (kopsavilkumi), izvēlas pēc soļa teksta. */
export function izvelies(teksts: string, nos: string): [SimDef<any>, Record<string, any>] | null {
  const derigs = KARTE.filter(([, id]) => VIZ.some((v) => v.id === id) || sims.some((s) => s.id === id && !isSimLocked(s)));
  const temas = derigs.filter(([re]) => re.test(nos));
  // pēc soļa teksta vien izvēlas tikai kopsavilkumos, kur nosaukums tēmu nenosaka
  const kopsavilkums = /kopsavilkum|pārbaudes darb|jaukti|atkārto/i.test(nos);
  const r = temas.find(([re]) => re.test(teksts)) ?? temas[0] ?? (kopsavilkums ? derigs.find(([re]) => re.test(teksts)) : undefined);
  if (!r) return null;
  const sim = VIZ.find((v) => v.id === r[1]) ?? sims.find((s) => s.id === r[1])!;
  return [sim, r[2] ?? {}];
}
