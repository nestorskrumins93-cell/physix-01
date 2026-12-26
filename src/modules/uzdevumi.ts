// Eksāmenu uzdevumi ar dzīves situācijām: skaitļi katru reizi citi, formula nav pateikta,
// parasti vajag 2–3 soļus vai mērvienību pārveidošanu. Katrs uzdevums piesaistīts tematam (piem., '8.4').

import { KURSI } from '../data/kursi-saraksts';
import { sup } from '../simulacijas/zimet';

/** risin – risinājuma soļi ar šī uzdevuma skaitļiem; noteikumus pārbauda uzdevumi.check.ts */
export type Uzd = { q: string; a: string; risin?: string[] };
type Sablons = [temats: string, gen: () => Uzd];

const r = (no: number, lidz: number, solis = 1) => no + Math.floor(Math.random() * (Math.round((lidz - no) / solis) + 1)) * solis;
/** Skaitlis latviski: 3 zīmīgie cipari, komats. */
const sk = (x: number, z = 3) => String(+x.toPrecision(z)).replace('.', ',');
/** Ļoti lieli vai mazi skaitļi formā a·10ⁿ. */
const zin = (x: number) => {
  const e = Math.floor(Math.log10(Math.abs(x)));
  return `${sk(x / 10 ** e)}·10${sup(e)}`;
};
const G = 9.8;

export const SABLONI: Sablons[] = [
  // ---------- 8. klase ----------
  [
    '8.1',
    () => {
      const n = r(20, 60, 5),
        a = r(1, 3),
        mk = r(100, 300, 10);
      const mk1 = n * a ** 3 * 2.7;
      return {
        q: `Kastē ir ${n} alumīnija kubiņi ar malu ${a} cm. Tukša kaste sver ${mk} g. Cik sver kaste ar kubiņiem? (ρ alumīnijam 2,7 g/cm³)`,
        a: `m = ${sk(mk + mk1)} g`,
        risin: [
          'Kubiņu masu atrod no blīvuma un tilpuma: m = ρ · V. Pēc tam pieskaita tukšās kastes masu.',
          `Viena kubiņa tilpums: V = ${a}³ = ${a ** 3} cm³`,
          `Visu kubiņu masa: 2,7 · ${a ** 3} · ${n} = ${sk(mk1, 5)} g`,
          `Kopā ar kasti: m = ${sk(mk1, 5)} + ${mk} ≈ ${sk(mk + mk1)} g`,
        ],
      };
    },
  ],
  [
    '8.1',
    () => {
      const m = r(150, 400, 10),
        v1 = r(40, 60, 2),
        v2 = v1 + r(10, 30, 2);
      return {
        q: `Mērcilindrā bija ${v1} mL ūdens. Iegremdējot ${m} g smagu metāla atslēgu, līmenis pakāpās līdz ${v2} mL. Kāds ir metāla blīvums g/cm³?`,
        a: `ρ = ${sk(m / (v2 - v1))} g/cm³`,
        risin: [
          'Iegremdēta atslēga izspiež tik daudz ūdens, cik liels ir tās tilpums. Tāpēc atslēgas tilpums ir abu līmeņu starpība.',
          `V = ${v2} − ${v1} = ${v2 - v1} mL = ${v2 - v1} cm³`,
          `Blīvums ir masa, dalīta ar tilpumu: ρ = m / V = ${m} / ${v2 - v1} ≈ ${sk(m / (v2 - v1))} g/cm³`,
        ],
      };
    },
  ],
  [
    '8.2',
    () => {
      const t = r(3, 12) / 2;
      return {
        q: `Zibens uzplaiksnījumu tu redzi, bet pērkonu dzirdi ${sk(t)} s vēlāk. Cik kilometru attālumā ir negaiss? (skaņa gaisā 340 m/s)`,
        a: `s = ${sk((340 * t) / 1000)} km`,
        risin: [
          'Zibens gaismu redzam gandrīz uzreiz, tāpēc attālumu nosaka skaņas ceļš: s = v · t.',
          `s = 340 · ${sk(t)} = ${sk(340 * t)} m`,
          `Kilometros: s = ${sk(340 * t)} / 1000 = ${sk((340 * t) / 1000)} km`,
        ],
      };
    },
  ],
  [
    '8.2',
    () => {
      const t = r(2, 8) / 10;
      return {
        q: `Kuģa sonārs raida skaņas impulsu uz jūras dibenu un atbalsi uztver pēc ${sk(t)} s. Cik dziļa ir jūra? (skaņa ūdenī 1500 m/s)`,
        a: `h = ${sk((1500 * t) / 2)} m`,
        risin: [
          'Impulss iet līdz dibenam un atpakaļ, tāpēc dziļums ir puse no skaņas ceļa: h = v · t / 2.',
          `Viss skaņas ceļš: s = 1500 · ${sk(t)} = ${sk(1500 * t)} m`,
          `Dziļums: h = ${sk(1500 * t)} / 2 = ${sk((1500 * t) / 2)} m`,
        ],
      };
    },
  ],
  [
    '8.3',
    () => {
      const F = r(8, 20),
        d = r(F + 5, 3 * F);
      return {
        q: `Ar lēcu, kuras fokusa attālums ir ${F} cm, uz ekrāna ${d} cm aiz lēcas iegūst asu sveces attēlu. Cik tālu no lēcas ir svece?`,
        a: `d = ${sk(1 / (1 / F - 1 / d))} cm`,
        risin: [
          'Izmanto lēcas formulu 1/F = 1/d + 1/f, kur d ir attālums no priekšmeta (sveces) līdz lēcai, bet f – no lēcas līdz attēlam uz ekrāna.',
          `Zināms, ka F = ${F} cm un f = ${d} cm. Izsaka nezināmo: 1/d = 1/F − 1/f`,
          `1/d = 1/${F} − 1/${d} ≈ ${sk(1 / F - 1 / d, 4)} cm⁻¹`,
          `d = 1 / ${sk(1 / F - 1 / d, 4)} ≈ ${sk(1 / (1 / F - 1 / d))} cm`,
        ],
      };
    },
  ],
  [
    '8.3',
    () => {
      const D = -r(1, 5) / 2;
      return {
        q: `Brillēm uzrakstīts ${sk(D)} dioptrijas. Kāds ir lēcas fokusa attālums centimetros un kāda redzes problēma tiek labota?`,
        a: `F = ${sk(100 / D)} cm; tuvredzība`,
        risin: [
          'Dioptrijās norāda lēcas optisko stiprumu D = 1 / F, kur F ir metros. Tāpēc F = 1 / D.',
          'Mīnusa zīme nozīmē, ka tā ir izkliedētājlēca. Tuvredzīgā acī attēls veidojas tīklenes priekšā, un izkliedētājlēca to pārbīda uz tīkleni. Tātad tiek labota tuvredzība.',
          `F = 1 / (${sk(D)}) ≈ ${sk(1 / D, 4)} m`,
          `Centimetros: F = ${sk(1 / D, 4)} · 100 ≈ ${sk(100 / D)} cm`,
        ],
      };
    },
  ],
  [
    '8.4',
    () => {
      const V = r(10, 18) / 10,
        t1 = r(10, 20),
        P = r(18, 24, 2) * 100;
      const Q = 4200 * V * (100 - t1);
      return {
        q: `Elektriskajā tējkannā ir ${sk(V)} L ūdens ar ${t1} °C. Tējkannas jauda ${P} W, bet 20% siltuma aiziet apkārtnē. Pēc cik minūtēm ūdens sāks vārīties?`,
        a: `t = ${sk(Q / (0.8 * P) / 60)} min`,
        risin: [
          `Ūdens jāuzsilda no ${t1} °C līdz 100 °C, un tam vajag siltumu Q = c · m · Δt. 1 L ūdens masa ir 1 kg, tāpēc m = ${sk(V)} kg.`,
          `Q = 4200 · ${sk(V)} · (100 − ${t1}) = ${sk(Q, 6)} J`,
          `20% siltuma aiziet apkārtnē, tāpēc ūdeni silda tikai 80% jaudas: 0,8 · ${P} = ${sk(0.8 * P, 4)} W`,
          `Laiks ir siltums, dalīts ar jaudu: t = ${sk(Q, 6)} / ${sk(0.8 * P, 4)} ≈ ${sk(Q / (0.8 * P), 4)} s`,
          `Minūtēs: t = ${sk(Q / (0.8 * P), 4)} / 60 ≈ ${sk(Q / (0.8 * P) / 60)} min`,
        ],
      };
    },
  ],
  [
    '8.4',
    () => {
      const m = r(100, 500, 50),
        t = r(5, 20);
      const kg = m / 1000;
      return {
        q: `Cik kilodžoulu siltuma vajag, lai ${m} g ledus ar −${t} °C pārvērstu ūdenī ar 20 °C? (c ledum 2100, c ūdenim 4200 J/(kg·°C), λ = 334 kJ/kg)`,
        a: `Q = ${sk((kg * (2100 * t + 334000 + 4200 * 20)) / 1000)} kJ`,
        risin: [
          `Siltumu vajag trīs posmos: ledu uzsilda līdz 0 °C, izkausē un iegūto ūdeni uzsilda līdz 20 °C. Masa ir ${sk(kg)} kg.`,
          `Ledus sildīšana: Q₁ = c · m · Δt = 2100 · ${sk(kg)} · ${t} = ${sk(2100 * kg * t, 6)} J`,
          `Kausēšana 0 °C temperatūrā: Q₂ = λ · m = 334000 · ${sk(kg)} = ${sk(334000 * kg, 6)} J`,
          `Ūdens sildīšana: Q₃ = c · m · Δt = 4200 · ${sk(kg)} · 20 = ${sk(4200 * kg * 20, 6)} J`,
          `Kopā kilodžoulos: Q = (${sk(2100 * kg * t, 6)} + ${sk(334000 * kg, 6)} + ${sk(4200 * kg * 20, 6)}) / 1000 ≈ ${sk((kg * (2100 * t + 334000 + 4200 * 20)) / 1000)} kJ`,
        ],
      };
    },
  ],
  [
    '8.5',
    () => {
      const s1 = r(5, 15),
        v1 = r(10, 15),
        s2 = r(5, 15),
        v2 = r(18, 30);
      return {
        q: `Velosipēdists pirmos ${s1} km brauc kalnā ar ${v1} km/h, bet nākamos ${s2} km no kalna ar ${v2} km/h. Kāds ir vidējais ātrums visā ceļā?`,
        a: `v = ${sk((s1 + s2) / (s1 / v1 + s2 / v2))} km/h`,
        risin: [
          'Vidējais ātrums ir viss ceļš, dalīts ar visu laiku: v = s / t. Abu ātrumu vidējais aritmētiskais neder, jo ar katru ātrumu var braukt atšķirīgu laiku.',
          `Laiks kalnā: t₁ = ${s1} / ${v1} ≈ ${sk(s1 / v1, 4)} h`,
          `Laiks no kalna: t₂ = ${s2} / ${v2} ≈ ${sk(s2 / v2, 4)} h`,
          `v = (${s1} + ${s2}) / (${sk(s1 / v1, 4)} + ${sk(s2 / v2, 4)}) ≈ ${sk((s1 + s2) / (s1 / v1 + s2 / v2))} km/h`,
        ],
      };
    },
  ],
  [
    '8.5',
    () => {
      const v = r(36, 90, 6),
        tr = r(8, 15) / 10;
      return {
        q: `Autovadītājs, braucot ar ${v} km/h, pamana šķērsli. Viņa reakcijas laiks ir ${sk(tr)} s. Cik metrus auto nobrauc, pirms vadītājs vispār sāk bremzēt?`,
        a: `s = ${sk((v / 3.6) * tr)} m`,
        risin: [
          'Reakcijas laikā auto vēl nebremzē, tāpēc brauc ar nemainīgu ātrumu: s = v · t. Laiks ir sekundēs, tāpēc ātrumu izsaka metros sekundē.',
          `v = ${v} / 3,6 ≈ ${sk(v / 3.6, 4)} m/s`,
          `s = ${sk(v / 3.6, 4)} · ${sk(tr)} ≈ ${sk((v / 3.6) * tr)} m`,
        ],
      };
    },
  ],
  [
    '8.6',
    () => {
      const F1 = r(20, 60) / 10,
        F2 = +((F1 * r(3, 8)) / 10).toFixed(1);
      return {
        q: `Ķermenis uz dinamometra gaisā rāda ${sk(F1)} N, bet pilnībā iegremdēts ūdenī – ${sk(F2)} N. Kāds ir ķermeņa blīvums?`,
        a: `ρ = ${sk((1000 * F1) / (F1 - F2))} kg/m³`,
        risin: [
          'Ūdenī dinamometrs rāda mazāk, jo ķermeni uz augšu ceļ Arhimēda spēks. Tas ir abu rādījumu starpība.',
          `Arhimēda spēks: ${sk(F1)} − ${sk(F2)} = ${sk(F1 - F2)} N`,
          'Arhimēda spēks ir vienāds ar izspiestā ūdens svaru. Ūdens un ķermeņa tilpums ir vienāds, tāpēc ķermenis ir tik reižu blīvāks par ūdeni, cik reižu tas ir smagāks par izspiesto ūdeni.',
          `Ūdens blīvums ir 1000 kg/m³, tāpēc ρ = 1000 · ${sk(F1)} / ${sk(F1 - F2)} ≈ ${sk((1000 * F1) / (F1 - F2))} kg/m³`,
        ],
      };
    },
  ],
  [
    '8.6',
    () => {
      const m = r(60, 90, 5),
        L = r(15, 20) / 10;
      return {
        q: `Slēpotājs ar masu ${m} kg stāv uz divām slēpēm; katra ir ${sk(L)} m gara un 8 cm plata. Kādu spiedienu viņš rada uz sniegu? (g = 10 N/kg)`,
        a: `p = ${sk((m * 10) / (2 * L * 0.08))} Pa`,
        risin: [
          'Spiediens ir spēks, dalīts ar laukumu: p = F / S. Spēks ir slēpotāja svars, bet laukums – abas slēpes kopā.',
          `F = m · g = ${m} · 10 = ${m * 10} N`,
          `Slēpes platums ir 0,08 m, tāpēc S = 2 · ${sk(L)} · 0,08 = ${sk(2 * L * 0.08)} m²`,
          `p = ${m * 10} / ${sk(2 * L * 0.08)} ≈ ${sk((m * 10) / (2 * L * 0.08))} Pa`,
        ],
      };
    },
  ],
  [
    '8.6',
    () => {
      const m = r(800, 1500, 100),
        S1 = r(2, 6),
        F = r(150, 300, 10);
      return {
        q: `Ar hidraulisko domkratu paceļ ${m} kg smagu auto, mazajam virzulim (${S1} cm²) pieliekot ${F} N spēku. Cik lielam jābūt lielā virzuļa laukumam? (g = 10 N/kg)`,
        a: `S = ${sk((S1 * m * 10) / F)} cm²`,
        risin: [
          'Šķidrums abiem virzuļiem nodod vienādu spiedienu (Paskāla likums): F₁ / S₁ = F₂ / S₂, tāpēc S₂ = S₁ · F₂ / F₁.',
          `Lielajam virzulim jāpaceļ auto svars: F₂ = m · g = ${m} · 10 = ${m * 10} N`,
          `S₂ = ${S1} · ${m * 10} / ${F} ≈ ${sk((S1 * m * 10) / F)} cm²`,
        ],
      };
    },
  ],
  // ---------- 9. klase ----------
  [
    '9.2',
    () => {
      const R1 = r(10, 40, 2),
        U = r(6, 24, 3),
        I = +(U / (R1 + r(10, 40, 2))).toFixed(2);
      return {
        q: `Virknē ar ${R1} Ω rezistoru slēgts nezināms rezistors. Pie ${U} V sprieguma ampērmetrs rāda ${sk(I)} A. Kāda ir nezināmā rezistora pretestība?`,
        a: `R = ${sk(U / I - R1)} Ω`,
        risin: [
          'Virknes slēgumā strāva visur ir vienāda un pretestības saskaitās. Tāpēc vispirms no Oma likuma atrod kopējo pretestību: R = U / I.',
          `Kopējā pretestība: ${U} / ${sk(I)} ≈ ${sk(U / I, 4)} Ω`,
          `Atņem zināmo rezistoru: R = ${sk(U / I, 4)} − ${R1} ≈ ${sk(U / I - R1)} Ω`,
        ],
      };
    },
  ],
  [
    '9.2',
    () => {
      const l = r(10, 50, 5),
        S = r(5, 25, 5) / 10,
        I = r(2, 10);
      return {
        q: `Pagarinātājs ir ${l} m garš vara vads ar ${sk(S)} mm² šķērsgriezumu (ρ = 0,017 Ω·mm²/m). Cik voltu "pazūd" vadā, ja caur to plūst ${I} A?`,
        a: `U = ${sk((I * 0.017 * l) / S)} V`,
        risin: [
          'Arī vadam ir pretestība: R = ρ · l / S. Tāpēc daļa sprieguma paliek uz vada, un to atrod pēc Oma likuma: U = I · R.',
          `Vada pretestība: R = 0,017 · ${l} / ${sk(S)} ≈ ${sk((0.017 * l) / S, 4)} Ω`,
          `U = ${I} · ${sk((0.017 * l) / S, 4)} ≈ ${sk((I * 0.017 * l) / S)} V`,
        ],
      };
    },
  ],
  [
    '9.3',
    () => {
      const R1 = r(20, 60, 5),
        R2 = r(20, 60, 5);
      return {
        q: `Divas lampas ar pretestību ${R1} Ω un ${R2} Ω pieslēgtas paralēli 12 V akumulatoram. Ko rāda ampērmetrs pirms sazarojuma?`,
        a: `I = ${sk(12 / R1 + 12 / R2)} A`,
        risin: [
          'Paralēlā slēgumā uz katras lampas ir viens un tas pats spriegums – 12 V, bet strāvas saskaitās. Ampērmetrs pirms sazarojuma rāda abu strāvu summu.',
          `Pirmā lampa: I₁ = U / R₁ = 12 / ${R1} ≈ ${sk(12 / R1, 4)} A`,
          `Otrā lampa: I₂ = U / R₂ = 12 / ${R2} ≈ ${sk(12 / R2, 4)} A`,
          `I = ${sk(12 / R1, 4)} + ${sk(12 / R2, 4)} ≈ ${sk(12 / R1 + 12 / R2)} A`,
        ],
      };
    },
  ],
  [
    '9.3',
    () => {
      const P = r(10, 25) * 100,
        h = r(2, 6),
        c = r(15, 30) / 100;
      const E = (P / 1000) * h * 30;
      return {
        q: `Sildītājs ar jaudu ${P} W ziemā ieslēgts ${h} stundas dienā. Cik eiro tas izmaksā mēnesī (30 dienas), ja 1 kW·h maksā ${sk(c)} €?`,
        a: `izmaksas = ${sk(E * c)} €`,
        risin: [
          'Patērētā enerģija ir jauda reiz laiks: E = P · t. Tarifs ir par 1 kW·h, tāpēc jaudu izsaka kilovatos, bet laiku – stundās.',
          `P = ${P} / 1000 = ${sk(P / 1000)} kW`,
          `Darbības laiks mēnesī: t = ${h} · 30 = ${h * 30} h`,
          `E = ${sk(P / 1000)} · ${h * 30} = ${sk(E, 4)} kW·h`,
          `Izmaksas: ${sk(E, 4)} · ${sk(c)} ≈ ${sk(E * c)} €`,
        ],
      };
    },
  ],
  [
    '9.4',
    () => {
      const U2 = r(5, 24),
        N1 = r(10, 30) * 100;
      return {
        q: `Telefona lādētājā transformators pārveido 230 V uz ${U2} V. Primārajā tinumā ir ${N1} vijumi. Cik vijumu ir sekundārajā tinumā?`,
        a: `N = ${sk((N1 * U2) / 230)}`,
        risin: [
          'Transformatorā spriegums ir proporcionāls vijumu skaitam: U₁ / U₂ = N₁ / N₂. Cik reižu mazāks ir spriegums, tik reižu mazāk ir vijumu.',
          `Spriegumu attiecība: 230 / ${U2} ≈ ${sk(230 / U2, 4)}`,
          `N₂ = ${N1} / ${sk(230 / U2, 4)} ≈ ${sk((N1 * U2) / 230)}`,
        ],
      };
    },
  ],
  [
    '9.5',
    () => {
      const f = r(88, 108) / 1;
      return {
        q: `Radiostacija raida ${f} MHz frekvencē. Antenai jābūt ceturtdaļu viļņa garumā. Cik gara ir antena?`,
        a: `L = ${sk(3e8 / (f * 1e6) / 4)} m`,
        risin: [
          'Radioviļņi izplatās ar gaismas ātrumu c = 3 · 10⁸ m/s, tāpēc viļņa garums ir λ = c / f.',
          `Frekvence hercos: f = ${f} MHz = ${f} · 10⁶ Hz`,
          `λ = 3 · 10⁸ / (${f} · 10⁶) ≈ ${sk(300 / f, 4)} m`,
          `Antena ir ceturtdaļa no viļņa garuma: L = ${sk(300 / f, 4)} / 4 ≈ ${sk(3e8 / (f * 1e6) / 4)} m`,
        ],
      };
    },
  ],
  [
    '9.5',
    () => {
      const t = r(20, 200, 10);
      return {
        q: `Lidostas radara signāls no lidmašīnas atgriežas pēc ${t} μs. Cik kilometru attālumā ir lidmašīna?`,
        a: `s = ${sk((3e8 * t * 1e-6) / 2 / 1000)} km`,
        risin: [
          'Signāls ar gaismas ātrumu (3 · 10⁸ m/s) iet līdz lidmašīnai un atpakaļ, tāpēc attālums ir puse no signāla ceļa: s = c · t / 2.',
          `Laiks sekundēs: t = ${t} μs = ${t} · 10⁻⁶ s`,
          `Viss signāla ceļš: 3 · 10⁸ · ${t} · 10⁻⁶ = ${300 * t} m`,
          `Attālums: s = ${300 * t} / 2 = ${150 * t} m = ${sk((3e8 * t * 1e-6) / 2 / 1000)} km`,
        ],
      };
    },
  ],
  [
    '9.6',
    () => {
      const [nos, au] = [
        ['Marss', 1.52],
        ['Jupiters', 5.2],
        ['Saturns', 9.58],
        ['Venera', 0.72],
      ][r(0, 3)] as [string, number];
      return {
        q: `${nos} atrodas ${sk(au)} astronomisko vienību attālumā no Saules (1 AU = 150 miljoni km). Cik minūtēs Saules gaisma nonāk līdz tam?`,
        a: `t = ${sk((au * 1.5e11) / 3e8 / 60)} min`,
        risin: [
          'Gaisma izplatās ar nemainīgu ātrumu, tāpēc t = s / c. Attālums ir kilometros, tāpēc ērti ņemt c = 300 000 km/s.',
          `Attālums: s = ${sk(au)} · 150 = ${sk(au * 150, 4)} miljoni km`,
          `t = ${sk(au * 150, 4)} · 10⁶ / 300 000 = ${sk(au * 500, 4)} s`,
          `Minūtēs: t = ${sk(au * 500, 4)} / 60 ≈ ${sk((au * 1.5e11) / 3e8 / 60)} min`,
        ],
      };
    },
  ],
  // ---------- 10. klase ----------
  [
    '10.1',
    () => {
      const t1 = r(0, 15),
        p1 = r(200, 250, 5),
        t2 = r(35, 60);
      return {
        q: `No rīta pie ${t1} °C auto riepā spiediens ir ${p1} kPa. Saulē riepa uzsilst līdz ${t2} °C (tilpums gandrīz nemainās). Kāds kļūst spiediens?`,
        a: `p = ${sk((p1 * (t2 + 273)) / (t1 + 273))} kPa`,
        risin: [
          'Riepas tilpums nemainās, tāpēc spiediens ir proporcionāls absolūtajai temperatūrai: p₁ / T₁ = p₂ / T₂. Temperatūrai jābūt kelvinos.',
          `T₁ = ${t1} + 273 = ${t1 + 273} K`,
          `T₂ = ${t2} + 273 = ${t2 + 273} K`,
          `p₂ = p₁ · T₂ / T₁ = ${p1} · ${t2 + 273} / ${t1 + 273} ≈ ${sk((p1 * (t2 + 273)) / (t1 + 273))} kPa`,
        ],
      };
    },
  ],
  [
    '10.1',
    () => {
      const V = r(10, 50),
        p = r(5, 20) * 100;
      return {
        q: `Metāla balonā ar tilpumu ${V} L ir gāze ar spiedienu ${p} kPa un temperatūru 27 °C. Cik molu gāzes ir balonā?`,
        a: `ν = ${sk((p * 1000 * V * 1e-3) / (8.31 * 300))} mol`,
        risin: [
          'Molu skaitu atrod no ideālas gāzes stāvokļa vienādojuma p · V = ν · R · T, tāpēc ν = p · V / (R · T).',
          `Spiediens p = ${p} · 10³ Pa, tilpums V = ${V} · 10⁻³ m³, jo 1 m³ ir 1000 L.`,
          `Temperatūra kelvinos: T = 27 + 273 = 300 K`,
          `ν = ${p} · 10³ · ${V} · 10⁻³ / (8,31 · 300) ≈ ${sk((p * 1000 * V * 1e-3) / (8.31 * 300))} mol`,
        ],
      };
    },
  ],
  [
    '10.2',
    () => {
      const V1 = r(40, 80, 5),
        t1 = r(50, 70),
        V2 = r(20, 60, 5),
        t2 = r(8, 15);
      return {
        q: `Vannā ielej ${V1} L ūdens ar ${t1} °C un ${V2} L ūdens no krāna ar ${t2} °C. Kāda būs ūdens temperatūra?`,
        a: `t = ${sk((V1 * t1 + V2 * t2) / (V1 + V2))} °C`,
        risin: [
          'Karstais ūdens atdod tikpat daudz siltuma, cik saņem aukstais: c · m₁ · (t₁ − t) = c · m₂ · (t − t₂).',
          'Abās pusēs ir ūdens, tāpēc c saīsinās, un masas vietā var ņemt litrus (1 L ir 1 kg). Izsaka t = (m₁ · t₁ + m₂ · t₂) / (m₁ + m₂).',
          `t = (${V1} · ${t1} + ${V2} · ${t2}) / (${V1} + ${V2}) ≈ ${sk((V1 * t1 + V2 * t2) / (V1 + V2))} °C`,
        ],
      };
    },
  ],
  [
    '10.2',
    () => {
      const T1 = r(400, 600, 20),
        T2 = r(20, 60, 5);
      return {
        q: `Siltuma dzinēja sildītāja temperatūra ir ${T1} °C, dzesētāja – ${T2} °C. Kāda ir lielākā iespējamā lietderība procentos?`,
        a: `η = ${sk((1 - (T2 + 273) / (T1 + 273)) * 100)} %`,
        risin: [
          'Lielākā iespējamā lietderība ir ideālam (Karno) dzinējam: η = 1 − T₂ / T₁, kur T₁ ir sildītāja, bet T₂ – dzesētāja temperatūra kelvinos.',
          `T₁ = ${T1} + 273 = ${T1 + 273} K`,
          `T₂ = ${T2} + 273 = ${T2 + 273} K`,
          `η = 1 − ${T2 + 273} / ${T1 + 273} ≈ ${sk(1 - (T2 + 273) / (T1 + 273), 4)}`,
          `Procentos: η = ${sk(1 - (T2 + 273) / (T1 + 273), 4)} · 100 ≈ ${sk((1 - (T2 + 273) / (T1 + 273)) * 100)} %`,
        ],
      };
    },
  ],
  [
    '10.4',
    () => {
      const k = r(2, 4),
        n = r(2, 3);
      return {
        q: `Divas lādētas lodītes mijiedarbojas. Attālumu starp tām samazina ${k} reizes, bet vienas lodītes lādiņu palielina ${n} reizes. Cik reizes pieaug mijiedarbības spēks?`,
        a: `${k * k * n} reizes`,
        risin: [
          'Izmanto Kulona likumu F = k · q₁ · q₂ / r². Spēks ir proporcionāls katram lādiņam un apgriezti proporcionāls attāluma kvadrātam.',
          `Attālums samazinās ${k} reizes, tāpēc spēks pieaug kvadrātā: ${k}² = ${k * k} reizes`,
          `Viens lādiņš palielinās ${n} reizes, tāpēc spēks pieaug vēl ${n} reizes. Kopā: ${k * k} · ${n} = ${k * k * n} reizes`,
        ],
      };
    },
  ],
  [
    '10.4',
    () => {
      const C = r(100, 500, 50),
        U = r(200, 350, 10),
        t = r(1, 5);
      const W = (C * 1e-6 * U * U) / 2;
      return {
        q: `Fotozibspuldzes kondensators (${C} μF) uzlādēts līdz ${U} V un izlādējas ${t} ms laikā. Kāda ir vidējā izlādes jauda?`,
        a: `P = ${sk(W / (t * 1e-3))} W`,
        risin: [
          'Izlādējoties kondensators atdod uzkrāto enerģiju W = C · U² / 2. Vidējā jauda ir enerģija, dalīta ar laiku: P = W / t.',
          `SI vienībās: C = ${C} · 10⁻⁶ F, t = ${t} · 10⁻³ s`,
          `W = ${C} · 10⁻⁶ · ${U}² / 2 ≈ ${sk(W, 4)} J`,
          `P = ${sk(W, 4)} / (${t} · 10⁻³) ≈ ${sk(W / (t * 1e-3))} W`,
        ],
      };
    },
  ],
  [
    '10.5',
    () => {
      const E = r(9, 12, 3) / 2,
        rr = r(2, 10) / 10,
        R = r(2, 10);
      const I = E / (R + rr);
      return {
        q: `Kabatas lukturī ir baterija ar ${sk(E)} V EDS un ${sk(rr)} Ω iekšējo pretestību; spuldzes pretestība ${R} Ω. Kādu spriegumu rāda voltmetrs uz spuldzes?`,
        a: `U = ${sk((E * R) / (R + rr))} V`,
        risin: [
          'Strāvu nosaka EDS un visa ķēdes pretestība – spuldzes un baterijas iekšējā: I = EDS / (R + r).',
          `I = ${sk(E)} / (${R} + ${sk(rr)}) ≈ ${sk(I, 4)} A`,
          `Voltmetrs rāda tikai spuldzes spriegumu (pārējais zūd baterijas iekšienē): U = I · R = ${sk(I, 4)} · ${R} ≈ ${sk((E * R) / (R + rr))} V`,
        ],
      };
    },
  ],
  [
    '10.6',
    () => {
      const m = r(1, 6),
        I = r(2, 10);
      const t = (m * 1e-3) / (3.3e-7 * I);
      return {
        q: `Rotaslietu pārklāj ar varu, caur vara sulfāta šķīdumu laižot ${I} A strāvu. Cik minūtēs izdalīsies ${m} g vara? (k = 3,3·10⁻⁷ kg/C)`,
        a: `t = ${sk(t / 60)} min`,
        risin: [
          'Elektrolīzē izdalītā masa ir proporcionāla lādiņam (Faradeja likums): m = k · I · t, tāpēc t = m / (k · I).',
          `Masa kilogramos: m = ${m} · 10⁻³ kg`,
          `t = ${m} · 10⁻³ / (3,3 · 10⁻⁷ · ${I}) ≈ ${sk(t, 4)} s`,
          `Minūtēs: t = ${sk(t, 4)} / 60 ≈ ${sk(t / 60)} min`,
        ],
      };
    },
  ],
  [
    '10.7',
    () => {
      const v = r(2, 9) * 1e6,
        B = r(1, 5) / 10;
      const R = (1.67e-27 * v) / (1.6e-19 * B);
      return {
        q: `Protons ar ātrumu ${sk(v / 1e6)}·10⁶ m/s ielido ${sk(B)} T magnētiskajā laukā perpendikulāri līnijām. Kāds ir riņķa rādiuss centimetros? (m = 1,67·10⁻²⁷ kg, q = 1,6·10⁻¹⁹ C)`,
        a: `r = ${sk(R * 100)} cm`,
        risin: [
          'Lorenca spēks ir perpendikulārs ātrumam, tāpēc tas ir centrtieces spēks un protons kustas pa riņķi: q · v · B = m · v² / r.',
          'Izsaka rādiusu: r = m · v / (q · B)',
          `r = 1,67 · 10⁻²⁷ · ${sk(v / 1e6)} · 10⁶ / (1,6 · 10⁻¹⁹ · ${sk(B)}) ≈ ${sk(R, 4)} m`,
          `Centimetros: r = ${sk(R, 4)} · 100 ≈ ${sk(R * 100)} cm`,
        ],
      };
    },
  ],
  // ---------- 11. klase ----------
  [
    '11.2',
    () => {
      const v = r(36, 108, 18),
        s = r(20, 80, 5);
      return {
        q: `Auto, braucot ar ${v} km/h, sāk bremzēt un apstājas ${s} m tālāk. Kāds ir bremzēšanas paātrinājums (modulis)?`,
        a: `a = ${sk((v / 3.6) ** 2 / (2 * s))} m/s²`,
        risin: [
          'Auto beigās apstājas un laiks nav dots, tāpēc der formula bez laika: v₀² = 2 · a · s jeb a = v₀² / (2 · s).',
          `Ātrums metros sekundē: v₀ = ${v} / 3,6 = ${sk(v / 3.6)} m/s`,
          `a = ${sk(v / 3.6)}² / (2 · ${s}) = ${sk((v / 3.6) ** 2 / (2 * s))} m/s²`,
        ],
      };
    },
  ],
  [
    '11.2',
    () => {
      const h = r(5, 45, 5),
        v = r(3, 15),
        t = Math.sqrt((2 * h) / G);
      return {
        q: `No ${h} m augsta tilta horizontāli iemet upē akmeni ar ātrumu ${v} m/s. Cik tālu no tilta tas iekrīt ūdenī?`,
        a: `L = ${sk(v * t)} m`,
        risin: [
          'Kustību sadala divās: vertikāli akmens brīvi krīt (h = g · t² / 2), bet horizontāli lido ar nemainīgu ātrumu (L = v · t).',
          `Krišanas laiku nosaka tikai augstums: t = √(2 · h / g) = √(2 · ${h} / 9,8) = ${sk(t, 4)} s`,
          `Pa šo laiku horizontāli: L = ${v} · ${sk(t, 4)} = ${sk(v * t)} m`,
        ],
      };
    },
  ],
  [
    '11.2',
    () => {
      const v = r(8, 25);
      return {
        q: `Basketbolists izmet bumbu vertikāli augšup ar ${v} m/s. Cik augstu virs izmešanas vietas tā pacelsies un pēc cik sekundēm atgriezīsies?`,
        a: `h = ${sk((v * v) / (2 * G))} m; t = ${sk((2 * v) / G)} s`,
        risin: [
          'Augstākajā punktā ātrums ir 0: visa kinētiskā enerģija kļuvusi par potenciālo, m · v² / 2 = m · g · h, tāpēc h = v² / (2 · g).',
          `h = ${v}² / (2 · 9,8) = ${sk((v * v) / (2 * G))} m`,
          `Ceļoties ātrums katrā sekundē samazinās par 9,8 m/s, tāpēc līdz augšai: t₁ = v / g = ${v} / 9,8 = ${sk(v / G, 4)} s`,
          `Lejup bumba krīt tikpat ilgi, tāpēc t = 2 · ${sk(v / G, 4)} = ${sk((2 * v) / G)} s`,
        ],
      };
    },
  ],
  [
    '11.2',
    () => {
      const rr = r(3, 8),
        n = r(6, 15),
        v = 2 * Math.PI * rr * (n / 60);
      return {
        q: `Karuselis ar ${rr} m rādiusu veic ${n} apgriezienus minūtē. Kāds ir paātrinājums sēdeklim karuseļa malā?`,
        a: `a = ${sk((v * v) / rr)} m/s²`,
        risin: [
          'Kustībā pa riņķi ātruma virziens visu laiku mainās, tāpēc ir centrtieces paātrinājums a = v² / R.',
          `Viens apgrieziens ilgst T = 60 / ${n} = ${sk(60 / n, 4)} s`,
          `Tajā laikā sēdeklis veic visu riņķa līniju: v = 2 · π · R / T = 2 · π · ${rr} / ${sk(60 / n, 4)} = ${sk(v, 4)} m/s`,
          `a = ${sk(v, 4)}² / ${rr} = ${sk((v * v) / rr)} m/s²`,
        ],
      };
    },
  ],
  [
    '11.3',
    () => {
      const m = r(20, 60, 5),
        F = r(150, 300, 10),
        mu = r(2, 4) / 10,
        Fb = mu * m * G;
      return {
        q: `Kasti ar masu ${m} kg velk pa grīdu horizontāli ar ${F} N spēku; berzes koeficients ${sk(mu)}. Ar kādu paātrinājumu kaste kustas?`,
        a: `a = ${sk((F - Fb) / m)} m/s²`,
        risin: [
          'Paātrinājumu rada visu spēku summa (otrais Ņūtona likums). Berze vērsta pretī kustībai, tāpēc a = (F − Fb) / m.',
          `Uz horizontālas grīdas balsta reakcija ir vienāda ar m · g, tāpēc Fb = μ · m · g = ${sk(mu)} · ${m} · 9,8 = ${sk(Fb, 4)} N`,
          `a = (${F} − ${sk(Fb, 4)}) / ${m} = ${sk((F - Fb) / m)} m/s²`,
        ],
      };
    },
  ],
  [
    '11.3',
    () => {
      const m1 = r(40, 80, 5),
        m2 = r(20, 40, 5),
        v = r(1, 4);
      return {
        q: `Slidotājs (${m1} kg) un slidotāja (${m2} kg) stāv uz ledus un atgrūžas. Slidotājs aizslīd ar ${v} m/s. Ar kādu ātrumu aizslīd slidotāja?`,
        a: `v = ${sk((m1 * v) / m2)} m/s`,
        risin: [
          'Slidotāji iedarbojas tikai viens uz otru, tāpēc kopējais impulss nemainās. Sākumā abi stāvēja, tātad tas ir 0 un impulsi pēc atgrūšanās ir vienādi lieli: m₁ · v₁ = m₂ · v₂.',
          'Izsaka slidotājas ātrumu: v₂ = m₁ · v₁ / m₂.',
          `v₂ = ${m1} · ${v} / ${m2} = ${sk((m1 * v) / m2)} m/s, pretējā virzienā`,
        ],
      };
    },
  ],
  [
    '11.4',
    () => {
      const M = r(2, 8) / 2,
        R = r(3, 6) / 2;
      return {
        q: `Planētas masa ir ${sk(M)} reizes lielāka par Zemes masu, rādiuss – ${sk(R)} reizes lielāks. Kāds tur ir brīvās krišanas paātrinājums?`,
        a: `g = ${sk((9.8 * M) / (R * R))} m/s²`,
        risin: [
          'Brīvās krišanas paātrinājums uz planētas ir g = G · M / R²: tas aug līdz ar masu, bet samazinās ar rādiusa kvadrātu.',
          `Tāpēc Zemes g = 9,8 m/s² reizina ar ${sk(M)} (masa) un dala ar ${sk(R)}² (rādiuss kvadrātā).`,
          `g = 9,8 · ${sk(M)} / ${sk(R)}² = ${sk((9.8 * M) / (R * R))} m/s²`,
        ],
      };
    },
  ],
  [
    '11.5',
    () => {
      const h = r(5, 30),
        v = Math.sqrt(2 * G * h);
      return {
        q: `Ragavas bez berzes nobrauc no ${h} m augsta kalna. Cik km/h ir to ātrums kalna pakājē?`,
        a: `v = ${sk(v * 3.6)} km/h`,
        risin: [
          'Berzes nav, tāpēc visa potenciālā enerģija kļūst par kinētisko: m · g · h = m · v² / 2. Masa saīsinās, un v = √(2 · g · h).',
          `v = √(2 · 9,8 · ${h}) = ${sk(v, 4)} m/s`,
          `Kilometros stundā: v = ${sk(v, 4)} · 3,6 = ${sk(v * 3.6)} km/h`,
        ],
      };
    },
  ],
  [
    '11.5',
    () => {
      const m = r(5, 20) * 100,
        h = r(10, 40),
        t = r(20, 60, 5),
        A = m * G * h;
      return {
        q: `Celtnis ${t} sekundēs paceļ ${m} kg kravu ${h} m augstumā. Kāda ir celtņa lietderīgā jauda kilovatos?`,
        a: `P = ${sk(A / t / 1000)} kW`,
        risin: [
          'Jauda ir darbs vienā sekundē: P = A / t. Lietderīgais darbs ir kravas pacelšana: A = m · g · h.',
          `A = ${m} · 9,8 · ${h} = ${sk(A, 4)} J`,
          `P = ${sk(A, 4)} / ${t} = ${sk(A / t, 4)} W`,
          `Kilovatos: P = ${sk(A / t, 4)} / 1000 = ${sk(A / t / 1000)} kW`,
        ],
      };
    },
  ],
  [
    '11.5',
    () => {
      const m = r(20, 60, 5),
        h = r(1, 3),
        l = h * r(3, 5),
        A = m * G * h,
        F = Math.round((A / l) * (r(13, 18) / 10));
      return {
        q: `Kasti (${m} kg) pa ${l} m garu slīpni uzvelk ${h} m augstumā, velkot ar ${F} N spēku. Kāda ir slīpnes lietderība procentos?`,
        a: `η = ${sk((A / (F * l)) * 100)} %`,
        risin: [
          'Lietderība rāda, kāda daļa no visa padarītā darba ir lietderīga: η = A₁ / A₂ · 100 %.',
          `Lietderīgais darbs ir kastes pacelšana: A₁ = m · g · h = ${m} · 9,8 · ${h} = ${sk(A, 4)} J`,
          `Padarītais darbs ir vilkšana pa visu slīpni: A₂ = F · l = ${F} · ${l} = ${F * l} J`,
          `η = ${sk(A, 4)} / ${F * l} · 100 = ${sk((A / (F * l)) * 100)} %`,
        ],
      };
    },
  ],
  [
    '11.5',
    () => {
      const m1 = r(10, 30) * 1000,
        m2 = r(10, 30) * 1000,
        v = r(1, 4);
      return {
        q: `Vagons (${m1 / 1000} t) ar ātrumu ${v} m/s uzbrauc stāvošam vagonam (${m2 / 1000} t), un tie sakabinās. Ar kādu ātrumu tie turpina kustību?`,
        a: `v = ${sk((m1 * v) / (m1 + m2))} m/s`,
        risin: [
          'Sakabinoties daļa kinētiskās enerģijas zūd, bet kopējais impulss saglabājas: m₁ · v₁ = (m₁ + m₂) · v.',
          'Izsaka kopējo ātrumu: v = m₁ · v₁ / (m₁ + m₂). Masas var atstāt tonnās, jo dalot tonnas saīsinās.',
          `v = ${m1 / 1000} · ${v} / (${m1 / 1000} + ${m2 / 1000}) = ${sk((m1 * v) / (m1 + m2))} m/s`,
        ],
      };
    },
  ],
  // ---------- 12. klase ----------
  [
    '12.1',
    () => {
      const R = r(20, 200, 10);
      return {
        q: `Sildelements ar ${R} Ω pretestību pieslēgts kontaktligzdai (230 V). Kāda ir strāvas amplitūda (maksimālā vērtība)?`,
        a: `I = ${sk((Math.SQRT2 * 230) / R)} A`,
        risin: [
          'Kontaktligzdas 230 V ir sprieguma efektīvā vērtība. Amplitūda ir √2 reizes lielāka: U_max = √2 · U.',
          `U_max = √(2) · 230 = ${sk(Math.SQRT2 * 230, 4)} V`,
          `Pēc Oma likuma: I_max = U_max / R = ${sk(Math.SQRT2 * 230, 4)} / ${R} = ${sk((Math.SQRT2 * 230) / R)} A`,
        ],
      };
    },
  ],
  [
    '12.2',
    () => {
      const L = r(1, 10),
        C = r(10, 100, 10),
        f = 1 / (2 * Math.PI * Math.sqrt(L * 1e-3 * C * 1e-9));
      return {
        q: `Radio uztvērēja kontūrā ir ${L} mH spole un ${C} nF kondensators. Uz kādu frekvenci (kHz) uztvērējs noskaņots?`,
        a: `f = ${sk(f / 1000)} kHz`,
        risin: [
          'Uztvērējs uztver to frekvenci, kas sakrīt ar kontūra pašsvārstību frekvenci: f = 1 / (2 · π · √(L · C)).',
          `SI mērvienībās L = ${L}·10⁻³ H un C = ${C}·10⁻⁹ F, tāpēc L · C = ${L}·10⁻³ · ${C}·10⁻⁹ = ${zin(L * C * 1e-12)} s²`,
          `f = 1 / (2 · π · √(${zin(L * C * 1e-12)})) = ${sk(f, 4)} Hz`,
          `Kilohercos: f = ${sk(f, 4)} / 1000 = ${sk(f / 1000)} kHz`,
        ],
      };
    },
  ],
  [
    '12.3',
    () => {
      const n = r(133, 242, 1) / 100;
      return {
        q: `Gaisma iet no vielas ar laušanas koeficientu ${sk(n)} uz gaisu. Pie kāda krišanas leņķa gaisma vairs neiziet ārā?`,
        a: `α = ${sk((Math.asin(1 / n) * 180) / Math.PI)} °`,
        risin: [
          'Ejot uz gaisu, stars lūzt prom no perpendikula. Robežgadījumā laušanas leņķis ir 90°: n · sin α = 1 · sin 90°, tātad sin α = 1 / n.',
          `sin α = 1 / ${sk(n)} = ${sk(1 / n, 4)}`,
          `Robežleņķis: α = arcsin(${sk(1 / n, 4)}) = ${sk((Math.asin(1 / n) * 180) / Math.PI)}°. Krītot slīpāk, gaisma pilnībā atstarojas atpakaļ vielā.`,
        ],
      };
    },
  ],
  [
    '12.5',
    () => {
      const N = r(3, 6) * 100,
        lam = r(45, 70, 5) * 10;
      return {
        q: `Uz difrakcijas režģi ar ${N} līnijām milimetrā krīt ${lam} nm gaisma. Kādā leņķī novēro pirmās kārtas maksimumu?`,
        a: `φ = ${sk((Math.asin(lam * 1e-9 * N * 1e3) * 180) / Math.PI)} °`,
        risin: [
          'Maksimumi rodas tur, kur blakus spraugu gaismas viļņi cits citu pastiprina: d · sin φ = k · λ. Pirmajai kārtai k = 1, tātad sin φ = λ / d.',
          `Režģa periods d ir attālums starp blakus līnijām. 1 mm ir 10⁶ nm, tāpēc d = 10⁶ / ${N} = ${sk(1e6 / N, 4)} nm`,
          `sin φ = ${lam} / ${sk(1e6 / N, 4)} = ${sk(lam * N * 1e-6, 4)}`,
          `φ = arcsin(${sk(lam * N * 1e-6, 4)}) = ${sk((Math.asin(lam * 1e-9 * N * 1e3) * 180) / Math.PI)}°`,
        ],
      };
    },
  ],
  [
    '12.6',
    () => {
      const lam = r(20, 45, 1) * 10,
        A = [2.3, 2.1, 2.0][r(0, 2)];
      const Ek = 1240 / lam - A;
      if (Ek <= 0.1)
        return {
          q: `Uz nātrija virsmu (izejas darbs 2,3 eV) krīt sarkana gaisma ar 650 nm. Vai notiek fotoefekts? Kāda ir fotona enerģija eV?`,
          a: `nē; E = 1,91 eV`,
          risin: [
            'Elektronu izsit viens fotons, tāpēc tā enerģijai E = h · c / λ jābūt vismaz tikpat lielai kā izejas darbam.',
            '1240 ir h · c vērtība, izteikta eV·nm, tāpēc λ var likt nanometros: E = 1240 / 650 = 1,91 eV',
            'Fotoefekts nenotiek (nē), jo fotona enerģija ir mazāka par izejas darbu 2,3 eV. Spilgtāka gaisma nelīdzētu: fotonu būtu vairāk, bet katram enerģija paliktu E = 1,91 eV',
          ],
        };
      return {
        q: `Uz metāla ar izejas darbu ${sk(A)} eV krīt ${lam} nm gaisma. Kāda ir izsisto elektronu maksimālā kinētiskā enerģija eV?`,
        a: `E = ${sk(Ek)} eV`,
        risin: [
          'Daļa fotona enerģijas iztērējas, lai elektrons izrautos no metāla (izejas darbs A), pārējā kļūst par elektrona kinētisko enerģiju: E = h · c / λ − A.',
          `1240 ir h · c vērtība, izteikta eV·nm, tāpēc λ var likt nanometros. Fotona enerģija: 1240 / ${lam} = ${sk(1240 / lam, 4)} eV`,
          `E = ${sk(1240 / lam, 4)} − ${sk(A)} = ${sk(Ek)} eV`,
        ],
      };
    },
  ],
  [
    '12.6',
    () => {
      const P = r(1, 5),
        lam = r(53, 65, 1) * 10,
        E = (6.63e-34 * 3e8) / (lam * 1e-9);
      return {
        q: `Lāzera rādītāja jauda ir ${P} mW, viļņa garums ${lam} nm. Cik fotonu tas izstaro sekundē?`,
        a: `N = ${sk((P * 1e-3) / E / 1e15)}·10¹⁵`,
        risin: [
          'Jauda ir enerģija, ko lāzers izstaro sekundē. To aiznes fotoni, tāpēc fotonu skaits sekundē ir N = P / E, kur viena fotona enerģija E = h · c / λ.',
          `E = 6,63·10⁻³⁴ · 3·10⁸ / (${lam}·10⁻⁹) = ${sk(E * 1e19, 4)}·10⁻¹⁹ J`,
          `Jauda vatos ir P = ${P}·10⁻³ W, tāpēc N = ${P}·10⁻³ / (${sk(E * 1e19, 4)}·10⁻¹⁹) = ${sk((P * 1e-3) / E / 1e15)}·10¹⁵`,
        ],
      };
    },
  ],
  [
    '12.8',
    () => {
      const T = r(5, 30),
        k = r(2, 5),
        N0 = r(1, 9) * 1000;
      return {
        q: `Paraugā sākumā ir ${N0} radioaktīvu kodolu, pussabrukšanas periods ${T} dienas. Cik kodolu nebūs sabrukuši pēc ${T * k} dienām?`,
        a: `N = ${sk(N0 / 2 ** k)}`,
        risin: [
          'Katrā pussabrukšanas periodā sabrūk puse no atlikušajiem kodoliem, tāpēc pēc n periodiem paliek N = N₀ / 2ⁿ.',
          `Periodu skaits: n = ${T * k} / ${T} = ${k}`,
          `N = ${N0} / 2${sup(k)} = ${sk(N0 / 2 ** k)}`,
        ],
      };
    },
  ],
  [
    '12.9',
    () => {
      const b = r(6, 9) / 10,
        tau = r(2, 10);
      return {
        q: `Kosmiskais kuģis lido ar ${sk(b * 100)}% no gaismas ātruma. Kuģī paiet ${tau} gadi. Cik gadu paiet uz Zemes?`,
        a: `t = ${sk(tau / Math.sqrt(1 - b * b))} gadi`,
        risin: [
          'Ātri kustīgā kuģī laiks rit lēnāk, tāpēc uz Zemes paiet vairāk gadu: t = τ / √(1 − v² / c²), kur τ ir kuģī pagājušais laiks.',
          `Ātrums ir ${sk(b * 100)}% no c, tātad v / c = ${sk(b)}. Saknes vērtība: √(1 − ${sk(b)}²) = ${sk(Math.sqrt(1 - b * b), 4)}`,
          `t = ${tau} / ${sk(Math.sqrt(1 - b * b), 4)} = ${sk(tau / Math.sqrt(1 - b * b))} gadi`,
        ],
      };
    },
  ],
  [
    '12.9',
    () => {
      const v = r(5, 50) * 1000;
      return {
        q: `Galaktikas spektrs rāda, ka tā attālinās ar ${v} km/s. Cik megaparseku tālu tā atrodas? (H₀ = 70 km/s uz Mpc)`,
        a: `d = ${sk(v / 70)} Mpc`,
        risin: [
          'Jo tālāk galaktika, jo ātrāk tā attālinās (Habla likums): v = H₀ · d, tātad d = v / H₀.',
          'H₀ = 70 km/s uz Mpc nozīmē, ka uz katru attāluma megaparseku ātrums pieaug par 70 km/s. Dotais ātrums jau ir km/s, tāpēc nekas nav jāpārvērš.',
          `d = ${v} / 70 = ${sk(v / 70)} Mpc`,
        ],
      };
    },
  ],
  // ---------- papildu uzdevumi tematiem ar maz jautājumiem ----------
  [
    '9.1',
    () => {
      const m1 = r(2, 4) / 10,
        t1 = r(80, 95),
        m2 = r(3, 10) / 100,
        t2 = r(4, 8);
      return {
        q: `Krūzē ir ${sk(m1)} kg tējas ar ${t1} °C. Tajā ielej ${sk(m2)} kg piena no ledusskapja (${t2} °C). Kāda kļūst dzēriena temperatūra? (abu īpatnējā siltumietilpība praktiski vienāda)`,
        a: `t = ${sk((m1 * t1 + m2 * t2) / (m1 + m2))} °C`,
        risin: [
          'Tēja atdod tikpat daudz siltuma, cik saņem piens: c · m₁ · (t₁ − t) = c · m₂ · (t − t₂).',
          'Siltumietilpības ir vienādas, tāpēc c saīsinās. Izsaka t = (m₁ · t₁ + m₂ · t₂) / (m₁ + m₂).',
          `t = (${sk(m1)} · ${t1} + ${sk(m2)} · ${t2}) / (${sk(m1)} + ${sk(m2)}) ≈ ${sk((m1 * t1 + m2 * t2) / (m1 + m2))} °C`,
        ],
      };
    },
  ],
  [
    '9.1',
    () => {
      const V = r(1, 3),
        dt = r(60, 85),
        eta = r(30, 60) / 100;
      const m = ((4200 * V * dt) / (eta * 44e6)) * 1000;
      const Q1 = 4200 * V * dt;
      return {
        q: `Uz gāzes plīts ${V} L ūdens sasilda par ${dt} °C, sadedzinot ${sk(m)} g dabasgāzes (q = 44 MJ/kg). Kāda ir plīts lietderība procentos?`,
        a: `η = ${sk(eta * 100)} %`,
        risin: [
          'Lietderība rāda, kādu daļu no gāzes sadegšanas siltuma saņem ūdens: η = Q₁ / Q₂.',
          `Ūdens saņem: Q₁ = c · m · Δt = 4200 · ${V} · ${dt} = ${sk(Q1, 7)} J (1 L ūdens masa ir 1 kg)`,
          `Gāze sadegot izdala: Q₂ = q · m = 44 · 10⁶ · ${sk(m)} / 1000 ≈ ${sk(Q1 / eta)} J`,
          `η = ${sk(Q1, 7)} / ${sk(Q1 / eta)} · 100 ≈ ${sk(eta * 100)} %`,
        ],
      };
    },
  ],
  [
    '9.1',
    () => {
      const m = r(100, 900, 50);
      const kg = m / 1000;
      return {
        q: `Šķidrs svins (${m} g, 327 °C) sacietē un atdziest līdz 27 °C. Cik kilodžoulu siltuma tas atdod? (λ = 25 kJ/kg, c = 130 J/(kg·°C))`,
        a: `Q = ${sk((kg * (25000 + 130 * 300)) / 1000)} kJ`,
        risin: [
          `Svins atdod siltumu divos posmos: sacietējot (Q₁ = λ · m) un atdziestot (Q₂ = c · m · Δt). Masa ir ${sk(kg)} kg.`,
          `Sacietējot: Q₁ = 25000 · ${sk(kg)} = ${sk(25000 * kg, 5)} J`,
          `Atdziestot: Q₂ = 130 · ${sk(kg)} · (327 − 27) = ${sk(130 * kg * 300, 5)} J`,
          `Kopā kilodžoulos: Q = (${sk(25000 * kg, 5)} + ${sk(130 * kg * 300, 5)}) / 1000 = ${sk((kg * (25000 + 130 * 300)) / 1000)} kJ`,
        ],
      };
    },
  ],
  [
    '9.2',
    () => {
      const q = r(30, 300, 10),
        t = r(1, 5);
      return {
        q: `Caur lukturīša spuldzi ${t} minūtēs izplūst ${q} C lādiņš. Cik elektronu sekundē iziet caur spuldzi? (e = 1,6·10⁻¹⁹ C)`,
        a: `N = ${zin(q / (60 * t) / 1.6e-19)}`,
        risin: [
          'Vispirms atrod, cik liels lādiņš iziet vienā sekundē, un tad izdala to ar viena elektrona lādiņu.',
          `Laiks sekundēs: t = ${t} · 60 = ${60 * t} s`,
          `Lādiņš vienā sekundē: ${q} / ${60 * t} ≈ ${sk(q / (60 * t), 4)} C`,
          `Elektronu skaits: N = ${sk(q / (60 * t), 4)} / (1,6 · 10⁻¹⁹) ≈ ${zin(q / (60 * t) / 1.6e-19)}`,
        ],
      };
    },
  ],
  [
    '9.3',
    () => {
      const P1 = r(18, 22) * 100,
        P2 = r(8, 12) * 100;
      const I = (P1 + P2) / 230;
      return {
        q: `Virtuvē no vienas 10 A drošinātāja ķēdes vienlaikus ieslēdz tējkannu (${P1} W) un mikroviļņu krāsni (${P2} W). Kāda ir kopējā strāva un vai drošinātājs to izturēs?`,
        a: `I = ${sk(I)} A; ${I > 10 ? 'nē' : 'jā'}`,
        risin: [
          'Ierīces ieslēgtas paralēli 230 V tīklā, tāpēc to jaudas saskaitās. Kopējo strāvu atrod no P = U · I, tāpēc I = P / U.',
          `Kopējā jauda: P = ${P1} + ${P2} = ${P1 + P2} W`,
          `Kopējā strāva: I = ${P1 + P2} / 230 ≈ ${sk(I)} A`,
          `Drošinātājs iztur līdz 10 A, bet strāva ir ${sk(I)} A. Tātad ${I > 10 ? 'nē – drošinātājs ķēdi pārtrauks' : 'jā – drošinātājs izturēs'}.`,
        ],
      };
    },
  ],
  [
    '9.4',
    () => {
      const n = r(10, 40) * 100;
      return {
        q: `Divu polu ģenerators griežas ar ${n} apgriezieniem minūtē. Kādas frekvences maiņstrāvu tas dod?`,
        a: `f = ${sk(n / 60)} Hz`,
        risin: [
          'Divu polu ģeneratorā viens apgrieziens dod vienu pilnu maiņstrāvas svārstību. Tāpēc frekvence ir apgriezienu skaits vienā sekundē.',
          `Minūtē ir 60 sekundes: f = ${n} / 60 ≈ ${sk(n / 60)} Hz`,
        ],
      };
    },
  ],
  [
    '9.5',
    () => {
      const f = r(24, 58) / 10;
      return {
        q: `Wi-Fi rūteris strādā ${sk(f)} GHz frekvencē. Kāds ir šo radioviļņu garums centimetros?`,
        a: `λ = ${sk((3e8 / (f * 1e9)) * 100)} cm`,
        risin: [
          'Radioviļņi izplatās ar gaismas ātrumu c = 3 · 10⁸ m/s, tāpēc viļņa garums ir λ = c / f.',
          `Frekvence hercos: f = ${sk(f)} GHz = ${sk(f)} · 10⁹ Hz`,
          `λ = 3 · 10⁸ / (${sk(f)} · 10⁹) ≈ ${sk(0.3 / f, 4)} m`,
          `Centimetros: λ = ${sk(0.3 / f, 4)} · 100 ≈ ${sk((3e8 / (f * 1e9)) * 100)} cm`,
        ],
      };
    },
  ],
  [
    '9.6',
    () => {
      const g = r(4, 600);
      return {
        q: `Zvaigznes gaisma līdz mums nāk ${g} gadus. Cik kilometru attālumā ir zvaigzne? (gaismas gads ≈ 9,46·10¹² km)`,
        a: `s = ${zin(g * 9.46e12)} km`,
        risin: [
          `Gaismas gads ir attālums, ko gaisma noiet vienā gadā. Tāpēc attālums gaismas gados ir tikpat liels, cik gadu gaisma ir ceļā: ${g}.`,
          `Kilometros: s = ${g} · 9,46 · 10¹² ≈ ${zin(g * 9.46e12)} km`,
        ],
      };
    },
  ],
  [
    '11.1',
    () => {
      const v1 = r(15, 30) / 10,
        v2 = r(3, 10) / 10,
        s = r(200, 900, 50);
      return {
        q: `Laivinieks airē ar ${sk(v1)} m/s attiecībā pret ūdeni, upes straume ir ${sk(v2)} m/s. Cik minūtēs viņš pret straumi veiks ${s} m?`,
        a: `t = ${sk(s / (v1 - v2) / 60)} min`,
        risin: [
          `Straume nes laivu atpakaļ, tāpēc ātrumu pret krastu iegūst atņemot: v = ${sk(v1)} − ${sk(v2)} = ${sk(v1 - v2)} m/s`,
          `t = s / v = ${s} / ${sk(v1 - v2)} = ${sk(s / (v1 - v2), 4)} s`,
          `Minūtēs: t = ${sk(s / (v1 - v2), 4)} / 60 = ${sk(s / (v1 - v2) / 60)} min`,
        ],
      };
    },
  ],
  [
    '11.1',
    () => {
      const s = r(50, 200, 10),
        v1 = r(60, 100, 10),
        v2 = r(60, 100, 10);
      return {
        q: `Divi auto izbrauc vienlaikus viens otram pretī no pilsētām ${s} km attālumā ar ${v1} km/h un ${v2} km/h. Pēc cik minūtēm tie satiksies?`,
        a: `t = ${sk((s / (v1 + v2)) * 60)} min`,
        risin: [
          `Auto brauc viens otram pretī, tāpēc attālums starp tiem sarūk ar ātrumu summu: v = ${v1} + ${v2} = ${v1 + v2} km/h`,
          `Tie satiekas, kad kopā nobraukti visi ${s} km: t = s / v = ${s} / ${v1 + v2} = ${sk(s / (v1 + v2), 4)} h`,
          `Minūtēs: t = ${sk(s / (v1 + v2), 4)} · 60 = ${sk((s / (v1 + v2)) * 60)} min`,
        ],
      };
    },
  ],
  [
    '11.1',
    () => {
      const x = Array.from({ length: 4 }, () => r(136, 148) / 100);
      const vid = x.reduce((a, b) => a + b, 0) / 4;
      const tal = x.reduce((a, b) => (Math.abs(b - vid) > Math.abs(a - vid) ? b : a));
      const dx = Math.abs(tal - vid);
      return {
        q: `Svārsta periodu izmērīja četras reizes: ${x.map((v) => sk(v)).join(' s; ')} s. Kāda ir vidējā vērtība un absolūtā nenoteiktība (lielākā novirze no vidējā)?`,
        a: `T = ${sk(vid)} s; ΔT = ${sk(Math.max(dx, 0.005), 2)} s`,
        risin: [
          `Vidējā vērtība ir mērījumu summa, dalīta ar to skaitu: T = (${x.map((v) => sk(v)).join(' + ')}) / 4 = ${sk(vid, 5)} s`,
          dx < 0.004
            ? 'Visi mērījumi sakrīt, tāpēc par nenoteiktību ņem pusi no mazākās nolasāmās vērtības 0,01 s: ΔT = 0,01 / 2 = 0,005 s'
            : `Vistālāk no vidējā ir ${sk(tal)} s, tāpēc ΔT = ${sk(Math.max(tal, vid), 5)} − ${sk(Math.min(tal, vid), 5)} = ${sk(dx)} s`,
          `Noapaļo: T = ${sk(vid)} s; ΔT = ${sk(Math.max(dx, 0.005), 2)} s`,
        ],
      };
    },
  ],
  [
    '11.3',
    () => {
      const m = r(400, 900, 50),
        a = r(5, 20) / 10;
      return {
        q: `Lifts ar pasažieriem (kopā ${m} kg) sāk kustēties uz augšu ar paātrinājumu ${sk(a)} m/s². Ar kādu spēku trose velk liftu?`,
        a: `F = ${sk(m * (G + a))} N`,
        risin: [
          'Liftu velk augšup trose, bet lejup smaguma spēks. Paātrinājumu rada to starpība: F − m · g = m · a, tātad F = m · (g + a).',
          `g + a = 9,8 + ${sk(a)} = ${sk(G + a)} m/s²`,
          `F = ${m} · ${sk(G + a)} = ${sk(m * (G + a))} N`,
        ],
      };
    },
  ],
  [
    '11.3',
    () => {
      const m = r(160, 170),
        F = r(200, 600, 50),
        t = r(5, 15);
      return {
        q: `Hokeja ripai (${m} g) sitienā ${t} ms laikā pieliek vidēji ${F} N spēku. Kāds ir ripas ātrums pēc sitiena?`,
        a: `v = ${sk((F * t * 1e-3) / (m / 1000))} m/s`,
        risin: [
          'Spēks, kas darbojas laiku t, maina ķermeņa impulsu: F · t = m · v (ripa sākumā stāv), tātad v = F · t / m.',
          `SI mērvienībās: t = ${t} / 1000 = ${sk(t / 1000)} s; m = ${m} / 1000 = ${sk(m / 1000)} kg`,
          `v = ${F} · ${sk(t / 1000)} / ${sk(m / 1000)} = ${sk((F * t * 1e-3) / (m / 1000))} m/s`,
        ],
      };
    },
  ],
  [
    '11.4',
    () => {
      const h = r(300, 2000, 100),
        v = Math.sqrt((9.8 * 6.37e6 ** 2) / ((6370 + h) * 1e3));
      return {
        q: `Pavadonis riņķo ${h} km augstumā virs Zemes. Kāds ir tā ātrums km/s? (R_Z = 6370 km, g = 9,8 m/s²)`,
        a: `v = ${sk(v / 1000)} km/s`,
        risin: [
          'Pavadoni uz riņķa orbītas notur Zemes pievilkšana: m · v² / r = G · M · m / r², tātad v = √(G · M / r).',
          'G · M var atrast no g uz Zemes virsmas: g = G · M / R², tātad G · M = g · R² un v = √(g · R² / r).',
          `Orbītas rādiusu skaita no Zemes centra: r = 6370 + ${h} = ${6370 + h} km`,
          `Metros: v = √(9,8 · (6,37·10⁶)² / (${sk((6370 + h) / 1000, 4)}·10⁶)) = ${sk(v, 4)} m/s = ${sk(v / 1000)} km/s`,
        ],
      };
    },
  ],
  [
    '11.4',
    () => {
      const h = r(300, 6000, 100);
      return {
        q: `Cik reizes Zemes pievilkšanās spēks kosmonautam ${h} km augstumā ir mazāks nekā uz Zemes virsmas? (R_Z = 6370 km)`,
        a: `${sk(((6370 + h) / 6370) ** 2)} reizes`,
        risin: [
          'Pievilkšanās spēks F = G · m · M / r² ir apgriezti proporcionāls attāluma kvadrātam, un attālumu r skaita no Zemes centra, nevis no virsmas.',
          `Uz virsmas r = 6370 km, bet kosmonautam r = 6370 + ${h} = ${6370 + h} km`,
          `Spēks ir mazāks tik reižu, cik ir attālumu attiecība kvadrātā: (${6370 + h} / 6370)² = ${sk(((6370 + h) / 6370) ** 2)} reizes`,
        ],
      };
    },
  ],
  [
    '12.2',
    () => {
      const f = r(500, 1500, 50),
        L = r(1, 5) / 10,
        C = 1 / (4 * Math.PI ** 2 * (f * 1e3) ** 2 * L * 1e-3);
      return {
        q: `Vidējo viļņu radio jānoskaņo uz ${f} kHz. Spoles induktivitāte ${sk(L)} mH. Kādai jābūt kondensatora kapacitātei nanofarados?`,
        a: `C = ${sk(C * 1e9)} nF`,
        risin: [
          'Uztvērējs noskaņots, ja kontūra pašsvārstību frekvence sakrīt ar radio frekvenci: f = 1 / (2 · π · √(L · C)).',
          'Abas puses kāpina kvadrātā un izsaka C = 1 / (4 · π² · f² · L).',
          `SI mērvienībās f = ${sk(f / 1000)}·10⁶ Hz un L = ${sk(L)}·10⁻³ H, tāpēc C = 1 / (4 · π² · (${sk(f / 1000)}·10⁶)² · ${sk(L)}·10⁻³) = ${zin(C)} F`,
          `1 F ir 10⁹ nF, tāpēc C = ${sk(C * 1e9)} nF`,
        ],
      };
    },
  ],
  [
    '12.3',
    () => {
      const a = r(20, 70, 5),
        sinB = Math.sin((a * Math.PI) / 180) / 1.33;
      return {
        q: `Saules stars krīt uz ezera virsmas ${a}° leņķī pret perpendikulu. Kādā leņķī tas virzās ūdenī? (n = 1,33)`,
        a: `β = ${sk((Math.asin(sinB) * 180) / Math.PI)} °`,
        risin: [
          'Pēc laušanas likuma sin α / sin β = n, tātad sin β = sin α / n. Ūdens ir optiski blīvāks par gaisu, tāpēc β jāiznāk mazākam par α.',
          `sin β = sin(${a}°) / 1,33 = ${sk(sinB, 4)}`,
          `β = arcsin(${sk(sinB, 4)}) = ${sk((Math.asin(sinB) * 180) / Math.PI)}°`,
        ],
      };
    },
  ],
  [
    '12.3',
    () => {
      const d = r(1, 10);
      return {
        q: `Cik pikosekundēs gaisma izies cauri ${d} cm biezai stikla plāksnei (n = 1,5)?`,
        a: `t = ${sk((((d / 100) * 1.5) / 3e8) * 1e12)} ps`,
        risin: [
          'Stiklā gaisma ir n reizes lēnāka nekā vakuumā: v = c / n = 3·10⁸ / 1,5 = 2·10⁸ m/s',
          `Biezums metros: d = ${d} / 100 = ${sk(d / 100)} m`,
          `t = d / v = ${sk(d / 100)} / (2·10⁸) = ${zin(((d / 100) * 1.5) / 3e8)} s`,
          `1 s ir 10¹² ps, tāpēc t = ${sk((((d / 100) * 1.5) / 3e8) * 1e12)} ps`,
        ],
      };
    },
  ],
  [
    '12.4',
    () => {
      const F = r(5, 15),
        d = F + r(1, 4) / 2;
      const f = (F * d) / (d - F);
      return {
        q: `Projektora lēcas fokusa attālums ${F} cm, slaids atrodas ${sk(d)} cm no lēcas. Cik reizes uz ekrāna attēls lielāks par slaidu?`,
        a: `${sk(f / d)} reizes`,
        risin: [
          'Attēla attālumu f atrod no lēcas formulas 1 / F = 1 / d + 1 / f, no kuras f = F · d / (d − F).',
          `f = ${F} · ${sk(d)} / (${sk(d)} − ${F}) = ${sk(f, 4)} cm`,
          `Attēls ir tik reižu lielāks, cik reižu tas ir tālāk no lēcas nekā slaids: f / d = ${sk(f, 4)} / ${sk(d)} = ${sk(f / d)} reizes`,
        ],
      };
    },
  ],
  [
    '12.4',
    () => {
      const I = r(100, 600, 50),
        h = r(10, 20) / 10,
        d = r(5, 15) / 10,
        rl = Math.hypot(h, d);
      return {
        q: `Lampa (${I} cd) karājas ${sk(h)} m virs galda. Kāds apgaismojums ir tieši zem lampas un ${sk(d)} m sāņus no šīs vietas?`,
        a: `E = ${sk(I / (h * h))} lx; ${sk((I * h) / rl ** 3)} lx`,
        risin: [
          `Tieši zem lampas gaisma krīt perpendikulāri: E = I / h² = ${I} / ${sk(h)}² = ${sk(I / (h * h))} lx`,
          'Sāņus attālums r līdz lampai ir lielāks un gaisma krīt slīpi, tāpēc E = I · cos α / r², kur cos α = h / r.',
          `Pēc Pitagora teorēmas: r = √(h² + d²) = √(${sk(h)}² + ${sk(d)}²) = ${sk(rl, 4)} m`,
          `cos α = ${sk(h)} / ${sk(rl, 4)} = ${sk(h / rl, 4)}`,
          `Sāņus: E = ${I} · ${sk(h / rl, 4)} / ${sk(rl, 4)}² = ${sk((I * h) / rl ** 3)} lx`,
        ],
      };
    },
  ],
  [
    '12.4',
    () => {
      const F = r(2, 10);
      return {
        q: `Pulksteņmeistara lupas fokusa attālums ir ${F} cm. Cik reizes tā palielina, ja labākās redzes attālums 25 cm?`,
        a: `Γ = ${sk(25 / F)}`,
        risin: [
          'Bez lupas sīkumus vislabāk redz no d₀ = 25 cm, bet ar lupu priekšmetu var novietot tās fokusa attālumā F, daudz tuvāk acij. Tāpēc to redz lielākā leņķī: Γ = d₀ / F.',
          `Abi attālumi jau ir centimetros: Γ = 25 / ${F} = ${sk(25 / F)} (reizes, bez mērvienības)`,
        ],
      };
    },
  ],
  [
    '12.6',
    () => {
      const U = r(20, 150, 10);
      return {
        q: `Rentgenlampā elektronus paātrina ar ${U} kV spriegumu. Kāds ir īsākais rentgenstarojuma viļņa garums pikometros?`,
        a: `λ = ${sk(1240 / U)} pm`,
        risin: [
          'Visīsākais vilnis rodas, kad elektrons visu savu enerģiju e · U atdod vienam fotonam: e · U = h · c / λ, tātad λ = h · c / (e · U).',
          `Ar ${U} kV spriegumu paātrināta elektrona enerģija ir ${U} keV.`,
          `1240 ir h · c vērtība, izteikta eV·nm jeb keV·pm, tāpēc rezultāts uzreiz ir pikometros: λ = 1240 / ${U} = ${sk(1240 / U)} pm`,
        ],
      };
    },
  ],
  [
    '12.7',
    () => {
      const b = r(1, 3),
        a = b + r(1, 3),
        E = 13.6 * (1 / (b * b) - 1 / (a * a));
      return {
        q: `Ūdeņraža atomā elektrons pāriet no ${a}. līmeņa uz ${b}. līmeni. Kāds ir izstarotā fotona viļņa garums nanometros?`,
        a: `λ = ${sk(1240 / E)} nm`,
        risin: [
          'Ūdeņraža n-tā līmeņa enerģija ir −13,6 / n² elektronvolti. Pārejot uz zemāku līmeni, atoms enerģiju starpību izstaro kā vienu fotonu.',
          `Fotona enerģija: E = 13,6 · (1 / ${b}² − 1 / ${a}²) = ${sk(E, 4)} eV`,
          `No E = h · c / λ izsaka λ = h · c / E. 1240 ir h · c vērtība, izteikta eV·nm: λ = 1240 / ${sk(E, 4)} = ${sk(1240 / E)} nm`,
        ],
      };
    },
  ],
  [
    '12.7',
    () => {
      const U = r(10, 500, 10),
        p = Math.sqrt(2 * 9.11e-31 * 1.6e-19 * U);
      return {
        q: `Elektronu mikroskopā elektronus paātrina ar ${U} V spriegumu. Kāds ir elektronu de Brojī viļņa garums nanometros? (h = 6,63·10⁻³⁴ J·s, m = 9,11·10⁻³¹ kg)`,
        a: `λ = ${sk((6.63e-34 / p) * 1e9)} nm`,
        risin: [
          'Kustīgam elektronam piemīt viļņa īpašības, un tā viļņa garums ir λ = h / p, kur p ir impulss.',
          'Impulsu nosaka enerģija, ko elektrons (lādiņš e = 1,6·10⁻¹⁹ C) iegūst elektriskajā laukā: e · U = p² / (2 · m), tātad p = √(2 · m · e · U).',
          `p = √(2 · 9,11·10⁻³¹ · 1,6·10⁻¹⁹ · ${U}) = ${sk(p * 1e24, 4)}·10⁻²⁴ kg·m/s`,
          `λ = 6,63·10⁻³⁴ / (${sk(p * 1e24, 4)}·10⁻²⁴) = ${zin(6.63e-34 / p)} m`,
          `1 m ir 10⁹ nm, tāpēc λ = ${sk((6.63e-34 / p) * 1e9)} nm`,
        ],
      };
    },
  ],
  [
    '12.8',
    () => {
      const T = r(2, 30),
        k = r(2, 5);
      return {
        q: `Pussabrukšanas periods ir ${T} stundas. Pēc cik stundām paliks ${sk(100 / 2 ** k)}% no sākotnējā kodolu skaita?`,
        a: `t = ${T * k} h`,
        risin: [
          'Katrā pussabrukšanas periodā kodolu skaits samazinās uz pusi, tāpēc pēc n periodiem paliek 100 / 2ⁿ procenti.',
          `Dala ar 2, līdz iegūst vajadzīgo: 100 / 2${sup(k)} = ${sk(100 / 2 ** k)}%, tātad pagājuši n = ${k} periodi.`,
          `t = n · T = ${k} · ${T} = ${T * k} h`,
        ],
      };
    },
  ],
  [
    '12.8',
    () => {
      const m = r(1, 10),
        N = (m / 235) * 6.02e23;
      return {
        q: `Vienā urāna-235 kodola dalīšanās reizē izdalās ap 200 MeV. Cik džoulu izdalās, sašķeļot ${m} g urāna-235? (N_A = 6,02·10²³, 1 MeV = 1,6·10⁻¹³ J)`,
        a: `E = ${zin(N * 200 * 1.6e-13)} J`,
        risin: [
          'Kopējā enerģija ir kodolu skaits, reizināts ar vienā dalīšanās reizē izdalīto enerģiju. Kodolu skaits ir N = m / M · N_A, kur urāna-235 molmasa M = 235 g/mol.',
          `N = ${m} / 235 · 6,02·10²³ = ${sk(N / 1e21, 4)}·10²¹`,
          'Viena kodola enerģija džoulos: E₁ = 200 · 1,6·10⁻¹³ = 3,2·10⁻¹¹ J',
          `E = N · E₁ = ${sk(N / 1e21, 4)}·10²¹ · 3,2·10⁻¹¹ = ${zin(N * 200 * 1.6e-13)} J`,
        ],
      };
    },
  ],
  [
    '9.1',
    () => {
      const V = r(30, 60, 5),
        dt = r(5, 15),
        P = r(10, 25) * 100;
      const m = 1.29 * V;
      return {
        q: `Istabā ir ${V} m³ gaisa (ρ = 1,29 kg/m³, c = 1000 J/(kg·°C)). Pēc cik minūtēm ${P} W sildītājs to sasildīs par ${dt} °C, ja siltums neaizplūst?`,
        a: `t = ${sk((m * 1000 * dt) / P / 60)} min`,
        risin: [
          'Gaisa sildīšanai vajag siltumu Q = c · m · Δt, un sildītājs to dod laikā t = Q / P.',
          `Gaisa masa: m = ρ · V = 1,29 · ${V} = ${sk(m, 4)} kg`,
          `Q = 1000 · ${sk(m, 4)} · ${dt} = ${sk(m * 1000 * dt, 7)} J`,
          `t = ${sk(m * 1000 * dt, 7)} / ${P} ≈ ${sk((m * 1000 * dt) / P, 4)} s`,
          `Minūtēs: t = ${sk((m * 1000 * dt) / P, 4)} / 60 ≈ ${sk((m * 1000 * dt) / P / 60)} min`,
        ],
      };
    },
  ],
  [
    '9.1',
    () => {
      const m = r(20, 60, 10),
        m2 = r(300, 500, 50),
        t = r(20, 30);
      const Q = 4.2 * m2 * t,
        Qk = 334 * m;
      return {
        q: `Glāzē ar ${m2} g limonādes (${t} °C, c = 4200 J/(kg·°C)) iemet ${m} g ledus ar 0 °C. Ledus izkūst pilnībā. Kāda ir dzēriena gala temperatūra? (λ = 334 kJ/kg)`,
        a: `t = ${sk((Q - Qk) / (4.2 * (m + m2)))} °C`,
        risin: [
          'Limonādes atdotais siltums izkausē ledu un pēc tam sasilda izkusušo ūdeni. Ērti rēķināt siltumu no 0 °C.',
          `Atdziestot līdz 0 °C, limonāde atdotu: c · m · Δt = 4200 · ${sk(m2 / 1000)} · ${t} = ${sk(Q, 5)} J`,
          `Ledus izkausēšanai aiziet: λ · m = 334000 · ${sk(m / 1000)} = ${sk(Qk, 5)} J`,
          `Pārējais siltums paliek dzērienam: ${sk(Q, 5)} − ${sk(Qk, 5)} = ${sk(Q - Qk, 5)} J`,
          `Tas visu dzērienu (limonādi un izkusušo ledu) sasilda no 0 °C līdz t = ${sk(Q - Qk, 5)} / (4200 · (${sk(m2 / 1000)} + ${sk(m / 1000)})) ≈ ${sk((Q - Qk) / (4.2 * (m + m2)))} °C`,
        ],
      };
    },
  ],
  [
    '9.1',
    () => {
      const m1 = r(5, 15) / 10,
        V = r(1, 4),
        t1 = r(10, 20);
      const dt = 100 - t1;
      return {
        q: `Alumīnija katlā (${sk(m1)} kg, c = 920 J/(kg·°C)) ir ${V} L ūdens ar ${t1} °C. Cik kilodžoulu vajag, lai katlu ar ūdeni uzsildītu līdz vārīšanās temperatūrai?`,
        a: `Q = ${sk(((920 * m1 + 4200 * V) * dt) / 1000)} kJ`,
        risin: [
          'Jāuzsilda gan katls, gan ūdens. Katram vajadzīgais siltums ir Q = c · m · Δt, un temperatūra abiem mainās vienādi.',
          `Ūdens vārās 100 °C temperatūrā: Δt = 100 − ${t1} = ${dt} °C`,
          `Katls: Q₁ = 920 · ${sk(m1)} · ${dt} = ${sk(920 * m1 * dt, 6)} J`,
          `Ūdens (1 L ir 1 kg): Q₂ = 4200 · ${V} · ${dt} = ${sk(4200 * V * dt, 7)} J`,
          `Kopā kilodžoulos: Q = (${sk(920 * m1 * dt, 6)} + ${sk(4200 * V * dt, 7)}) / 1000 ≈ ${sk(((920 * m1 + 4200 * V) * dt) / 1000)} kJ`,
        ],
      };
    },
  ],
];

// temati, kuriem der arī cita temata uzdevumi (tā pati fizika citā klasē)
const RADNIECIGI: Record<string, string> = { '9.1': '8.4' };

/** Ģenerē n uzdevumus tematiem, kuru id sākas ar kādu no doti prefiksiem (piem., '8.' vai '8.4'); gen dod to pašu uzdevumu ar citiem skaitļiem. */
export function genereti(prefiksi: string[], n: number): (Uzd & { gen: () => Uzd })[] {
  prefiksi = [...prefiksi, ...prefiksi.map((p) => RADNIECIGI[p]).filter(Boolean)];
  const derigi = SABLONI.filter(([t]) => prefiksi.some((p) => t === p || t.startsWith(p)));
  const jauc = derigi.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]);
  return jauc.slice(0, n).map(([, [, gen]]) => ({ ...gen(), gen }));
}

type Rezultati = Record<string, number>;
/** Temati, kuriem ir uzdevumi, no vājākā uz stiprāko; bez eksāmena rezultāta – beigās. */
export const treninaTemati = (rez: Rezultati) =>
  KURSI.filter(([id]) => SABLONI.some(([t]) => t === id)).sort(([a], [b]) => (rez[a] ?? 101) - (rez[b] ?? 101));

/** Treniņa sākuma izvēle: 3 vājākie temati; ja rezultātu nav – skolēna līmeņa temati ('10.–12. klase' ir viens līmenis). */
export function sakumaTemati(rez: Rezultati, limenis: string): string[] {
  const visi = treninaTemati(rez);
  const kartoti = visi.filter(([id]) => id in rez).slice(0, 3);
  return (kartoti.length ? kartoti : visi.filter(([, kl]) => Math.min(parseInt(kl), 10) === parseInt(limenis))).map(([id]) => id);
}
