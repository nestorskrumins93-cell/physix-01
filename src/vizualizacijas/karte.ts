import type { SimDef } from '../types';
import { isSimLocked } from '../modules/paywall';
import { sims } from '../modules/sims';

// Kura vizualizācija rādāma nodarbības solī: pirmā rinda, kuras atslēgvārds atrodas soļa tekstā;
// ja neviena neder, meklē pēc nodarbības nosaukuma. Trešais elements – sākuma vērtības.

// vizualizācijas ielādē tikai tad, kad tās solis tiek atvērts; faila nosaukums = vizualizācijas id
const faili = import.meta.glob<{ default: SimDef<any> }>(['./*.ts', '!./karte.ts', '!./mini.ts']);
const ielade = Object.fromEntries(Object.entries(faili).map(([cels, f]) => [cels.slice(2, -3), f]));

export const vizualizacija = async (id: string): Promise<SimDef<any>> => (id in ielade ? (await ielade[id]()).default : sims.find((s) => s.id === id)!);

const KARTE: [RegExp, string, Record<string, any>?][] = [
  // papildus tēmas – pirmās, jo to nosaukumos ir arī vispārīgāku rindu vārdi (inerce, blīvums, spriegums)
  [/junga modul/i, 'atspere'],
  [/inerces moment|impulsa moment/i, 'rinkis'],
  [/strāvas blīvum/i, 'vaditspeja'],
  [/kirhofa/i, 'circuit'],
  [/vienlaicīgi notikum/i, 'relativitate'],
  [/^\d+\. (atvasinājums|integrālis)/i, 'motion'],
  // 12. klase (tēmas ar savām vizualizācijām – pirmās, lai tās neaizēno vispārīgākas rindas)
  [/svārstību kontūr/i, 'lc-konturs'],
  [/maiņstrāvas iegūš|ģenerator|efektīv\S* vērtīb|momentān/i, 'generators'],
  [/transformator|elektroenerģijas pārvad/i, 'transformators'],
  [/viļņu skal|emv veid|infrasarkan|ultraviolet/i, 'emv-skala'],
  [/elektromagnētisko viļņu iegūš|šķērsvil|elektromagnētisk\S* vi[lļ]|viļņa garum/i, 'em-vilnis'],
  [/jonosfēr|ap zemi|kosmiskie sakari/i, 'jonosfera'],
  [/gaismas ātrum|gaismas viļņ/i, 'em-vilnis', { lg: 14.7 }],
  [/lupa|mikroskop|tālskat|teleskop/i, 'lecas', { rez: 'savaceja', F: 10, d: 6 }],
  [/pilnīg\S* iekšēj|robežleņķ|optisk\S* šķiedr|gaismvad/i, 'pilniga'],
  [/dispersij|prizm|varavīksn/i, 'prizma'],
  [/gaismas stiprum|gaismas plūsm|apgaismojum/i, 'apgaismojums'],
  [/difrakcijas režģ/i, 'interference', { rez: 'rezgis' }],
  [/difrakcij/i, 'interference', { rez: 'viena' }],
  [/interferenc|koherent|ņūtona gredzen|plānās kārtiņ/i, 'interference'],
  [/polarizāc|polaroīd/i, 'polarizacija'],
  [/fotoefekt|izejas darb|einšteina vienādojum|gaismas kvant|planka konstant|fotons/i, 'fotoefekts'],
  [/lāzer|inducēt\S* starojum|spontān/i, 'lazers'],
  [/emisijas spektr|absorbcijas spektr|enerģijas līmeņ|spektrālanalīz|atoma spektr/i, 'spektri'],
  [/absolūti melns|vīna likum|siltumstarojums\. luminiscen/i, 'planka'],
  [/rentgen/i, 'emv-skala', { lg: -10 }],
  [/rezerford|kodola atklāš|no kā sastāv atoms/i, 'rezerfords'],
  [/de brojī|elektrona mākon/i, 'debroji'],
  [/pauli|elektronu konfigurāc|kvantu skaitļ|orbitāl|čaul/i, 'caulas'],
  [/pussabrukš|sabrukšanas likum|aktivitāt|absorbētā doz/i, 'pussabruksana'],
  [/alfa|beta|gamma|radioaktivitāt|radioaktīv\S* starojum|daļiņu reģistr/i, 'radioaktivitate'],
  [/ķēdes reakcij|kodolu dalīšan|kodolreaktor|kodolenerģētik|vadāma/i, 'kedes-reakcija'],
  [/saites enerģij|kodoldaļiņ|nuklon|izotop|kodolsintēz|masas defekt/i, 'kodols'],
  [/saules sistēm|planēt|keplera/i, 'orbitas'],
  [/zvaigžņu evolūcij|hercšprung|baltais punduris|pārnov|neitronu zvaigzn|melnais caurum|zvaigznes/i, 'zvaigznes'],
  [/galaktik|habla|visuma izpleš|visuma evolūcij|sarkanā nobīd|lielais sprādzien/i, 'habls'],
  [/lielu ātrumu|relativitāt|laika palēnināš|garuma saīsināš/i, 'relativitate'],
  [/kvark|leptoni|elementārdaļiņ|fermion|bozon|antidaļiņ/i, 'kvarki'],
  // 9.–11. klase
  [/ampēra spēk/i, 'magnetspeks', { rez: 'ampers' }],
  [/lorenca spēk/i, 'magnetspeks', { rez: 'lorencs' }],
  [/elektromotor/i, 'elektromotors'],
  [/pašindukc|induktivitāt|magnētiskā lauka enerģij/i, 'pasindukcija'],
  [/elektromagnētiskā indukcij|indukcijas likum|magnētiskā plūsm|indukcijas strāv/i, 'indukcija'],
  [/magnētiskās īpašīb|feromagnēt|paramagnēt|diamagnēt|kirī|domēn/i, 'domeni'],
  [/magnēt|kompas/i, 'magnetlauks'],
  [/supravadītsp/i, 'vaditspeja', { vide: 'supra', T: 5 }],
  [/elektrolīz|strāva šķidrum|elektrolīt/i, 'vaditspeja', { vide: 'elektrolits' }],
  [/strāva gāz|gāzizlād|izlāde/i, 'vaditspeja', { vide: 'gaze', U: 80 }],
  [/strāva vakuum|termoelektron|elektronstaru/i, 'vaditspeja', { vide: 'vakuums', T: 500 }],
  [/metālu elektrovadītsp/i, 'vaditspeja'],
  [/vadītspējas veidi/i, 'pusvaditaji', { rez: 'tirs' }],
  [/pusvadītāj|diode|tranzistor/i, 'pusvaditaji'],
  [/energoefektivitāt|patēriņ|kW·h/i, 'paterins'],
  [/atjaunojam|energoresurs|vēja turbīn|saules paneļ/i, 'atjaunojamie'],
  [/lādētas daļiņas atomā|atoma uzbūv/i, 'caulas'],
  [/avogadro|vielas daudzum|molmas/i, 'mols'],
  [/kristālisk|amorf/i, 'sildisana', { viela: 'stikls' }],
  [/pasaules uzbūv|ģeocentr|heliocentr/i, 'orbitas'],
  [/visuma izpēt|visuma hierarh/i, 'habls'],
  [/jāmācās fizik/i, 'jomas'],
  [/nenoteiktīb|mērījumu kļūd/i, 'merijumi'],
  [/datu attēloš|grafiks, analīz|eksperimenta dat/i, 'merijumi', { rez: 'grafiks' }],
  [/atskaites sistēm|masas punkt|kustības relativit/i, 'atskaites'],
  [/uz debess ķermeņ/i, 'atspere', { pl: 'menes' }],
  [/horizontāl\S* sviedien/i, 'sviediens', { alfa: 0, h: 20, v0: 10 }],
  [/vertikāl\S* sviedien/i, 'sviediens', { alfa: 90, h: 0, v0: 15 }],
  [/brīvā krišan|ķermeņu brīvā/i, 'sviediens', { v0: 0, h: 20 }],
  [/riņķa līnij|rotācij|centrtieces/i, 'rinkis'],
  [/otrais ņūtona|otrā likuma/i, 'speki'],
  [/trešais ņūtona|reaktīv|darbība un pretdarb|impulsa nezūd/i, 'reaktiva'],
  [/kosmiskie ātrum|mākslīg\S* pavadoņ|pavadoņ/i, 'gravitacija'],
  [/gravitāc|plūdmaiņ/i, 'gravitacija', { rez: 'speks' }],
  [/sadursm/i, 'sadursmes'],
  [/mehāniskais darbs|\d+\. jauda\b|darba un enerģijas/i, 'energija', { rez: 'darbs' }],
  [/potenciālā enerģij|kinētiskā enerģij|mehāniskā enerģij|enerģijas nezūd|lietderības koef|slīpās plaknes/i, 'energija'],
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
    /vienmērīg|s = v|trajektor|km\/h|mehāniskā kustīb|kustības grafik|vidējais ātrum|vidējā ātrum|ātruma aprēķin|paātrinājum|ātruma projekcij|ātruma vienādojum|ceļa uzdevum|ratiņu|paātrināt|pārvietojum|ceļa grafik/i,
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
  [/kulona|elektriskā lauka|elektriskais lauks|elektriskajā lauk|elektrizāc|elektrostat|dielektriķ/i, 'elektriskais-lauks'],
  [
    /strāv(?!a vakuum|a gāz|a šķidrum)|spriegum|pretestīb|slēgum|oma likum|ampērmetr|voltmetr|elektroenerģ|elektriskā jauda|drošinātāj|elektrodzinējspēk|galvanisk|akumulator|jaudas uzdevum/i,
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

export type Izvele = { id: string; sakums: Record<string, any>; ielade: () => Promise<SimDef<any>> };

/** Vizualizācija un tās sākuma vērtības solim ar doto tekstu nodarbībā ar doto nosaukumu.
 *  Priekšroka nodarbības tēmai: no rindām, kas atbilst nosaukumam, ņem to, kas atbilst arī soļa tekstam,
 *  citādi pirmo no tām; ja nosaukums nevienai neatbilst (kopsavilkumi), izvēlas pēc soļa teksta. */
export function izvelies(teksts: string, nos: string): Izvele | null {
  const derigs = KARTE.filter(([, id]) => id in ielade || sims.some((s) => s.id === id && !isSimLocked(s)));
  const temas = derigs.filter(([re]) => re.test(nos));
  const kopsavilkums = /kopsavilkum|pārbaudes darb|jaukti|atkārto/i.test(nos);
  const r = temas.find(([re]) => re.test(teksts)) ?? temas[0] ?? (kopsavilkums ? derigs.find(([re]) => re.test(teksts)) : undefined);
  if (!r) return null;
  const [, id, sakums = {}] = r;
  return { id, sakums, ielade: () => vizualizacija(id) };
}
