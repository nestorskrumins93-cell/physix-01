import { icon } from '../core/icons';
import { $, $$, esc, shuffle, store } from '../core/store';
import type { LessonStep, SchoolClass, TopicDef, TutorEntry } from '../types';

interface SlideData {
  virsraksts: string;
  formula?: string;
  teksts: string[];
}

interface PracticeData {
  teksts: string;
  atbilde: string;
}

interface QuizQuestionData {
  j: string;
  variants: string[];
  pareizs: number;
  skaidrojums: string;
}

interface PartData {
  nosaukums: string;
  slaidi: SlideData[];
  uzdevums: PracticeData;
  tests: QuizQuestionData[];
  sim?: { id: string; label: string };
}

interface StandardLessonDef {
  id: string;
  no: number;
  icon: string;
  title: string;
  klase: SchoolClass;
  grade: string;
  desc: string;
  freeSteps?: number[];
  dalas: PartData[];
}

const LESSONS_DATA: StandardLessonDef[] = [
  {
    id: 'kinematika',
    no: 5,
    icon: icon('kinematics', 24),
    title: 'Kinemātika',
    klase: '9. klase',
    grade: 'Kinemātika',
    desc: 'Ātrums, paātrinājums un brīvā krišana.',
    freeSteps: [0],
    dalas: [
      {
        nosaukums: '1. Kustība un ātrums',
        sim: { id: 'motion', label: 'Atvērt kustības simulāciju' },
        slaidi: [
          {
            virsraksts: 'Kas ir mehāniskā kustība?',
            teksts: [
              'Ķermenis – objekts, kura kustību pētām.',
              'Atskaites sistēma – ķermenis, pret kuru mēra stāvokli, ar koordinātu asi un pulksteni.',
              'Trajektorija – līnija, pa kuru ķermenis pārvietojas.',
            ],
          },
          {
            virsraksts: 'Ceļš un pārvietojums',
            teksts: [
              'Ceļš (s) – trajektorijas garums. Skalārs, vienmēr ≥ 0.',
              'Pārvietojums (Δr) – vektors no sākuma uz beigu punktu. Var būt 0.',
              'Piemērs: skrējējs apskrien 400 m apli: ceļš = 400 m, pārvietojums = 0 m.',
            ],
          },
          {
            virsraksts: 'Ātrums',
            formula: 'v = s / t',
            teksts: [
              'm/s → km/h: reizina ar 3,6 (10 m/s = 36 km/h).',
              'km/h → m/s: dala ar 3,6 (72 km/h = 20 m/s).',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Auto brauc ar 90 km/h. a) Cik tas ir m/s? b) Cik tālu auto nobrauks 10 s laikā?',
          atbilde: 'a) 90 : 3,6 = 25 m/s. b) s = v · t = 25 · 10 = 250 m.',
        },
        tests: [
          {
            j: 'Velosipēdists brauc ar 5 m/s. Cik tas ir km/h?',
            variants: ['5', '18', '50'],
            pareizs: 1,
            skaidrojums: 'Lai pārvērstu m/s par km/h, reizina ar 3,6: 5 · 3,6 = 18 km/h.',
          },
          {
            j: 'Cik ilgi jābrauc ar 20 m/s, lai nobrauktu 300 m?',
            variants: ['10 s', '15 s', '20 s'],
            pareizs: 1,
            skaidrojums: 't = s / v = 300 / 20 = 15 s.',
          },
          {
            j: 'Kad ceļš nav 0, bet pārvietojums ir 0?',
            variants: ['Kad ķermenis atgriežas sākumpunktā', 'Kad ķermenis kustas taisni', 'Kad ķermenis stāv'],
            pareizs: 0,
            skaidrojums: 'Pārvietojums savieno sākuma un beigu punktu — ja tie sakrīt, Δr = 0.',
          },
        ],
      },
      {
        nosaukums: '2. Paātrinājums',
        sim: { id: 'motion', label: 'Atvērt kustības un paātrinājuma simulāciju' },
        slaidi: [
          {
            virsraksts: 'Kas ir paātrinājums?',
            formula: 'a = (v − v₀) / t',
            teksts: [
              'Parāda, par cik m/s ātrums mainās katrā sekundē. Mērvienība: m/s².',
              'a = 2 m/s² → ik sekundi ātrums pieaug par 2 m/s.',
            ],
          },
          {
            virsraksts: 'Ātrums paātrinātā kustībā',
            formula: 'v = v₀ + a·t',
            teksts: [
              'v(t) grafiks ir taisne: ātrums aug vienmērīgi, jo a ir nemainīgs.',
            ],
          },
          {
            virsraksts: 'Ceļš paātrinātā kustībā',
            formula: 's = v₀·t + a·t² / 2',
            teksts: [
              'No miera (v₀ = 0): s = a·t² / 2.',
              'Divreiz ilgāk → četras reizes tālāk (ceļš aug ar t²).',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Auto sāk kustību no miera ar a = 3 m/s². a) Kāds ir ātrums pēc 5 s? b) Cik tālu auto nobrauc šajā laikā?',
          atbilde: 'a) v = a · t = 3 · 5 = 15 m/s. b) s = a·t² / 2 = 3 · 25 / 2 = 37,5 m.',
        },
        tests: [
          {
            j: 'Ātrums pieaug no 0 līdz 20 m/s 4 s laikā. Cik liels ir a?',
            variants: ['4 m/s²', '5 m/s²', '20 m/s²'],
            pareizs: 1,
            skaidrojums: 'a = (20 − 0) / 4 = 5 m/s².',
          },
          {
            j: 'Ķermenis kustas no miera ar a = 2 m/s² 6 s. Cik liels ir ātrums?',
            variants: ['8 m/s', '12 m/s', '24 m/s'],
            pareizs: 1,
            skaidrojums: 'v = a · t = 2 · 6 = 12 m/s.',
          },
          {
            j: 'Cik tālu tas nobrauc šajos 6 s?',
            variants: ['12 m', '36 m', '72 m'],
            pareizs: 1,
            skaidrojums: 's = a·t² / 2 = 2 · 36 / 2 = 36 m.',
          },
        ],
      },
      {
        nosaukums: '3. Brīvā krišana un grafiki',
        sim: { id: 'freefall', label: 'Atvērt brīvās krišanas simulāciju' },
        slaidi: [
          {
            virsraksts: 'Brīvā krišana',
            formula: 'g ≈ 9,8 m/s²',
            teksts: [
              'g ir brīvās krišanas paātrinājums pie Zemes virsmas.',
              'Krišana tikai gravitācijas ietekmē, bez gaisa pretestības.',
              'Visi ķermeņi krīt vienādi – gan smags, gan viegls.',
            ],
          },
          {
            virsraksts: 'Brīvās krišanas formulas',
            formula: 'v = g·t  ·  h = g·t² / 2',
            teksts: [
              'Pēc 1 s: v = 9,8 m/s, h = 4,9 m.',
              'Pēc 2 s: v = 19,6 m/s, h = 19,6 m. Pēc 3 s: v = 29,4 m/s, h = 44,1 m.',
            ],
          },
          {
            virsraksts: 'Kustības grafiki',
            teksts: [
              's(t) – parabola, v(t) – slīpa taisne, a(t) – horizontāla taisne.',
              'Slīpums v(t) grafikā = paātrinājums a.',
              'Laukums zem v(t) grafika = veiktais ceļš s.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Akmens krīt brīvi 3 s (g = 9,8 m/s²). a) Kāds ir ātrums pirms nokrišanas? b) No kāda augstuma tas krita?',
          atbilde: 'a) v = g · t = 9,8 · 3 = 29,4 m/s. b) h = g·t² / 2 = 9,8 · 9 / 2 = 44,1 m.',
        },
        tests: [
          {
            j: 'Cik liels ir ātrums pēc 2 s brīvas krišanas (g = 9,8 m/s²)?',
            variants: ['9,8 m/s', '19,6 m/s', '29,4 m/s'],
            pareizs: 1,
            skaidrojums: 'v = g · t = 9,8 · 2 = 19,6 m/s.',
          },
          {
            j: 'Cik augstu ķermenis nokrīt 1 s laikā?',
            variants: ['4,9 m', '9,8 m', '2,45 m'],
            pareizs: 0,
            skaidrojums: 'h = g·t² / 2 = 9,8 · 1² / 2 = 4,9 m.',
          },
          {
            j: 'Kāds izskatās v(t) grafiks brīvai krišanai no miera?',
            variants: ['Parabola', 'Slīpa taisne no sākumpunkta', 'Horizontāla taisne'],
            pareizs: 1,
            skaidrojums: 'Ātrums pieaug vienmērīgi (v = g·t), tāpēc grafiks ir slīpa taisne no nulles.',
          },
        ],
      },
    ],
  },

  {
    id: 'newtons',
    no: 6,
    icon: icon('dynamics', 24),
    title: 'Ņūtona likumi',
    klase: '9. klase',
    grade: 'Spēki un Ņūtona likumi',
    desc: 'Inerce, F = m·a, darbība un pretdarbība.',
    freeSteps: [0],
    dalas: [
      {
        nosaukums: '1. Ņūtona 1. likums',
        slaidi: [
          {
            virsraksts: 'Kas ir inerce?',
            teksts: [
              'Inerce – ķermeņa spēja saglabāt savu ātrumu.',
              'Autobusam strauji bremzējot, pasažieri nolīkst uz priekšu.',
              'Ātri izvelkot galdautu, trauki paliek vietā.',
            ],
          },
          {
            virsraksts: 'Pirmais likums',
            formula: 'ΣF = 0 → v = const',
            teksts: [
              'Miers: ja spēku summa ir 0, ķermenis paliek mierā.',
              'Vienmērīga kustība: ātrums nemainās ne pēc lieluma, ne pēc virziena.',
            ],
          },
          {
            virsraksts: 'Masa un inerce',
            teksts: [
              'Liela masa – lielāka inerce, grūti iekustināt vai apturēt.',
              'Maza masa – mazāka inerce, viegli mainīt ātrumu.',
              'Masa (m) ir inerces mērs. Mērvienība: kg.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Raķete tālā kosmosā ar izslēgtiem dzinējiem lido ar 200 m/s. a) Kāds ir tās ātrums pēc 1 stundas? b) Cik tālu tā nolido 10 s laikā?',
          atbilde: 'a) ΣF = 0, ātrums nemainās: 200 m/s. b) s = v · t = 200 · 10 = 2000 m.',
        },
        tests: [
          {
            j: 'Grāmata guļ uz galda. Cik liela ir spēku summa uz to?',
            variants: ['0 N', '10 N', 'Atkarīgs no masas'],
            pareizs: 0,
            skaidrojums: 'Grāmata atrodas mierā, tātad smaguma spēks un balsta reakcijas spēks viens otru līdzsvaro (ΣF = 0).',
          },
          {
            j: 'Kāpēc pasažieri nolīkst uz priekšu, kad autobuss bremzē?',
            variants: ['Inerces dēļ', 'Smaguma spēka dēļ', 'Berzes dēļ'],
            pareizs: 0,
            skaidrojums: 'Pasažieru ķermeņi inerces dēļ turpina kustēties ar iepriekšējo ātrumu uz priekšu.',
          },
          {
            j: 'Kuram ķermenim inerce ir lielāka?',
            variants: ['1 kg', '10 kg', 'Vienāda'],
            pareizs: 1,
            skaidrojums: 'Masa ir inerces mērs — lielākai masai ir lielāka inerce.',
          },
        ],
      },
      {
        nosaukums: '2. Ņūtona 2. likums',
        sim: { id: 'newton', label: 'Atvērt Ņūtona 2. likuma simulāciju' },
        slaidi: [
          {
            virsraksts: 'Spēks un paātrinājums',
            formula: 'F = m·a',
            teksts: [
              'F – ņūtoni (N), m – kilogrami (kg), a – m/s².',
              '1 N = 1 kg·m/s².',
            ],
          },
          {
            virsraksts: 'Ko tas nozīmē?',
            formula: 'a = F / m',
            teksts: [
              'Lielāks spēks → lielāks paātrinājums.',
              'Lielāka masa → mazāks paātrinājums.',
            ],
          },
          {
            virsraksts: 'Smaguma spēks un svars',
            formula: 'F = m·g',
            teksts: [
              'Smaguma spēks darbojas uz pašu ķermeni, bet svars P = m·g (mierā) darbojas uz balstu.',
              'Ja m = 10 kg, tad F = 10 · 9,8 = 98 N.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Ķerra ar masu 20 kg tiek stumta ar spēku 50 N (berzi neņem vērā). a) Cik liels ir paātrinājums? b) Kāds ir ātrums pēc 4 s no miera?',
          atbilde: 'a) a = F / m = 50 / 20 = 2,5 m/s². b) v = a · t = 2,5 · 4 = 10 m/s.',
        },
        tests: [
          {
            j: 'Kāds spēks vajadzīgs, lai 5 kg ķermenim piešķirtu a = 3 m/s²?',
            variants: ['8 N', '15 N', '1,7 N'],
            pareizs: 1,
            skaidrojums: 'F = m · a = 5 · 3 = 15 N.',
          },
          {
            j: 'Spēks 12 N iedarbojas uz 4 kg ķermeni. Cik liels ir a?',
            variants: ['3 m/s²', '48 m/s²', '0,33 m/s²'],
            pareizs: 0,
            skaidrojums: 'a = F / m = 12 / 4 = 3 m/s².',
          },
          {
            j: 'Cik liels ir 2 kg ķermeņa smaguma spēks (g = 9,8 m/s²)?',
            variants: ['4,9 N', '19,6 N', '9,8 N'],
            pareizs: 1,
            skaidrojums: 'F = m · g = 2 · 9,8 = 19,6 N.',
          },
        ],
      },
      {
        nosaukums: '3. Ņūtona 3. likums',
        sim: { id: 'incline', label: 'Atvērt slīpās plaknes simulāciju' },
        slaidi: [
          {
            virsraksts: 'Darbība un pretdarbība',
            formula: 'F₁₂ = −F₂₁',
            teksts: [
              'Spēki vienmēr rodas pa pāriem, vienādi pēc lieluma un pretēji vērsti.',
              'Tie darbojas uz dažādiem ķermeņiem, tāpēc nekompensē viens otru.',
            ],
          },
          {
            virsraksts: 'Piemēri',
            teksts: [
              'Staigāšana: kāja spiež zemi atpakaļ, zeme spiež kāju uz priekšu.',
              'Raķete: gāzes tiek izsviestas lejup, raķete virzās augšup.',
              'Peldēšana: rokas spiež ūdeni atpakaļ, ūdens spiež peldētāju uz priekšu.',
            ],
          },
          {
            virsraksts: 'Visi trīs likumi',
            teksts: [
              '1. likums: ΣF = 0 → v = const',
              '2. likums: F = m·a',
              '3. likums: F₁₂ = −F₂₁',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Slidotājs ar masu 60 kg atgrūžas no sienas ar spēku 120 N. a) Ar kādu spēku siena iedarbojas uz slidotāju? b) Kāds ir slidotāja paātrinājums?',
          atbilde: 'a) 3. likums: 120 N. b) a = F / m = 120 / 60 = 2 m/s².',
        },
        tests: [
          {
            j: 'Zeme pievelk Mēnesi ar spēku F. Ar kādu spēku Mēness pievelk Zemi?',
            variants: ['Ar tādu pašu F', 'Ar mazāku F', 'Ar 0'],
            pareizs: 0,
            skaidrojums: 'Pēc Ņūtona 3. likuma mijiedarbības spēki vienmēr ir vienādi pēc lieluma.',
          },
          {
            j: 'Sitējs sit bumbu ar 30 N. Ar kādu spēku bumba iedarbojas uz sitēju?',
            variants: ['30 N', '0 N', '15 N'],
            pareizs: 0,
            skaidrojums: 'Bumba uz sitēju iedarbojas ar tikpat lielu, pretēji vērstu spēku: 30 N.',
          },
          {
            j: 'Kāpēc darbības un pretdarbības spēki nekompensē viens otru?',
            variants: ['Tie darbojas uz dažādiem ķermeņiem', 'Tie ir dažāda lieluma', 'Tie ir ļoti mazi'],
            pareizs: 0,
            skaidrojums: 'Katrs spēks pielikts citam ķermenim, tāpēc tos nevar saskaitīt viena ķermeņa spēku bilancē.',
          },
        ],
      },
    ],
  },

  {
    id: 'darbs',
    no: 7,
    icon: icon('energy', 24),
    title: 'Darbs, enerģija, jauda',
    klase: '9. klase',
    grade: 'Darbs, enerģija un jauda',
    desc: 'Mehāniskais darbs, kinētiskā un potenciālā enerģija, jauda.',
    freeSteps: [0],
    dalas: [
      {
        nosaukums: '1. Mehāniskais darbs',
        slaidi: [
          {
            virsraksts: 'Kas ir darbs?',
            formula: 'A = F·s',
            teksts: [
              'A – džouls (J), F – ņūtons (N), s – metrs (m).',
              '1 J = 1 N·m.',
            ],
          },
          {
            virsraksts: 'Kad darbs tiek veikts?',
            teksts: [
              'Darbs ir: spēks pārvieto ķermeni spēka virzienā (kaste tiek stumta pa grīdu).',
              'Darba nav: ķermenis nepārvietojas, kaut gan spēks darbojas (smagas somas turēšana mierā).',
              'Ja ķermenis nepārvietojas, darbs A = 0.',
            ],
          },
          {
            virsraksts: 'Darbs pret smaguma spēku',
            formula: 'A = m·g·h',
            teksts: [
              'Darbs, paceļot ķermeni augstumā h.',
              'Piemērs: m = 5 kg, h = 2 m → A = 5 · 9,8 · 2 = 98 J.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Kasti stumj ar spēku 40 N pa 6 m ceļu. a) Cik liels darbs veikts? b) Cik liels darbs jāveic, paceļot 10 kg kasti 1,5 m augstumā (g = 9,8 m/s²)?',
          atbilde: 'a) A = F · s = 40 · 6 = 240 J. b) A = m·g·h = 10 · 9,8 · 1,5 = 147 J.',
        },
        tests: [
          {
            j: 'Cik liels darbs veikts, ja F = 20 N un s = 5 m?',
            variants: ['4 J', '25 J', '100 J'],
            pareizs: 2,
            skaidrojums: 'A = F · s = 20 · 5 = 100 J.',
          },
          {
            j: 'Cik liels darbs veikts, turot somu mierā vienu minūti?',
            variants: ['0 J', '60 J', 'Atkarīgs no masas'],
            pareizs: 0,
            skaidrojums: 'Soma nepārvietojas (s = 0), tāpēc mehāniskais darbs ir 0 J.',
          },
          {
            j: 'Kādā vienībā mēra darbu?',
            variants: ['Džoulos (J)', 'Ņūtonos (N)', 'Vatos (W)'],
            pareizs: 0,
            skaidrojums: 'Darbu un enerģiju mēra džoulos (J).',
          },
        ],
      },
      {
        nosaukums: '2. Mehāniskā enerģija',
        slaidi: [
          {
            virsraksts: 'Kinētiskā enerģija',
            formula: 'Ek = m·v² / 2',
            teksts: [
              'Kustības enerģija, mērvienība džouls (J).',
              'Jo lielāks ātrums, jo lielāka Ek. Ātrums ×2 → Ek ×4.',
            ],
          },
          {
            virsraksts: 'Potenciālā enerģija',
            formula: 'Ep = m·g·h',
            teksts: [
              'Augstuma jeb stāvokļa enerģija, mērvienība J.',
              'Jo augstāk, jo lielāka Ep. Augstumu h mēra no izvēlēta nulles līmeņa.',
            ],
          },
          {
            virsraksts: 'Enerģijas nezūdamība',
            formula: 'Ek + Ep = const',
            teksts: [
              'Bez berzes kopējā mehāniskā enerģija nemainās — krītot Ep pāriet Ek.',
              'Krišana no 10 m, m = 1 kg: augšā Ep = 98 J, pie zemes Ek = 98 J.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Ķermenis ar masu 2 kg krīt no 5 m augstuma (g = 9,8 m/s², gaisa pretestību neņem vērā). a) Cik liela ir Ep augšā? b) Kāds ir ātrums pie zemes?',
          atbilde: 'a) Ep = m·g·h = 2 · 9,8 · 5 = 98 J. b) Ek = Ep: 2·v²/2 = 98, v² = 98, v ≈ 9,9 m/s.',
        },
        tests: [
          {
            j: 'Cik liela ir Ek ķermenim ar m = 2 kg un v = 3 m/s?',
            variants: ['6 J', '9 J', '18 J'],
            pareizs: 1,
            skaidrojums: 'Ek = m·v² / 2 = 2 · 9 / 2 = 9 J.',
          },
          {
            j: 'Ātrums pieaug 2 reizes. Kā mainās Ek?',
            variants: ['Pieaug 2 reizes', 'Pieaug 4 reizes', 'Nemainās'],
            pareizs: 1,
            skaidrojums: 'Ātrums formulā ir kvadrātā (v²), tāpēc Ek pieaug 2² = 4 reizes.',
          },
          {
            j: 'Cik liela ir Ep 3 kg ķermenim 2 m augstumā (g = 9,8 m/s²)?',
            variants: ['19,6 J', '58,8 J', '29,4 J'],
            pareizs: 1,
            skaidrojums: 'Ep = m · g · h = 3 · 9,8 · 2 = 58,8 J.',
          },
        ],
      },
      {
        nosaukums: '3. Jauda un lietderība',
        sim: { id: 'incline', label: 'Salīdzināt spēku un darbu slīpajā plaknē' },
        slaidi: [
          {
            virsraksts: 'Mehāniskā jauda',
            formula: 'P = A / t',
            teksts: [
              'P – vats (W), A – džouls (J), t – sekunde (s).',
              '1 W = 1 J katrā sekundē.',
            ],
          },
          {
            virsraksts: 'Jauda un ātrums',
            formula: 'P = F·v',
            teksts: [
              'Spēkā pie vienmērīgas kustības.',
              'Piemērs: F = 500 N, v = 4 m/s → P = 500 · 4 = 2000 W = 2 kW.',
            ],
          },
          {
            virsraksts: 'Lietderība',
            formula: 'η = Ad / Ak',
            teksts: [
              'Derīgais darbs dalīts ar kopējo darbu. η vienmēr ir mazāks par 100 %.',
              'Daļa enerģijas zūd berzes dēļ.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Celtnis 20 s laikā paceļ 500 kg kravu 6 m augstumā (g = 9,8 m/s²). a) Cik liels darbs veikts? b) Cik liela ir celtņa jauda?',
          atbilde: 'a) A = m·g·h = 500 · 9,8 · 6 = 29 400 J. b) P = A / t = 29 400 / 20 = 1470 W.',
        },
        tests: [
          {
            j: 'Darbs 600 J veikts 30 s laikā. Cik liela ir jauda?',
            variants: ['20 W', '18 000 W', '0,05 W'],
            pareizs: 0,
            skaidrojums: 'P = A / t = 600 / 30 = 20 W.',
          },
          {
            j: 'Motora derīgais darbs ir 300 J, kopējais 400 J. Cik liela ir lietderība?',
            variants: ['25 %', '75 %', '133 %'],
            pareizs: 1,
            skaidrojums: 'η = 300 / 400 = 0,75 = 75 %.',
          },
          {
            j: 'Cik vatu ir 2 kW?',
            variants: ['20 W', '200 W', '2000 W'],
            pareizs: 2,
            skaidrojums: '1 kW = 1000 W, tāpēc 2 kW = 2000 W.',
          },
        ],
      },
    ],
  },

  {
    id: 'siltums',
    no: 2,
    icon: icon('thermodynamics', 24),
    title: 'Siltums un termodinamika',
    klase: '8. klase',
    grade: 'Siltumfizika',
    desc: 'Temperatūra, siltuma daudzums, agregātstāvokļi un termodinamika.',
    freeSteps: [0],
    dalas: [
      {
        nosaukums: '1. Temperatūra un siltums',
        slaidi: [
          {
            virsraksts: 'Temperatūra',
            formula: 'T = t + 273',
            teksts: [
              'Temperatūra raksturo daļiņu vidējo kustības enerģiju. Mērvienības: °C un K.',
              'Absolūtā nulle: 0 K = −273 °C.',
            ],
          },
          {
            virsraksts: 'Siltuma pārnese',
            teksts: [
              'Siltumvadīšana: siltums plūst caur vielu, piemēram, karote karstā tējā.',
              'Konvekcija: siltums pārnesas ar šķidruma vai gaisa plūsmu.',
              'Starojums: siltums pārnesas ar stariem, piemēram, no Saules.',
            ],
          },
          {
            virsraksts: 'Siltuma daudzums',
            formula: 'Q = c·m·Δt',
            teksts: [
              'Q – džouls (J), c – J/(kg·°C), Δt – temperatūras izmaiņa.',
              'Ūdenim īpatnējā siltumietilpība c = 4200 J/(kg·°C).',
            ],
          },
        ],
        uzdevums: {
          teksts: '2 kg ūdens jāuzsilda no 20 °C līdz 70 °C (c = 4200 J/(kg·°C)). a) Cik siltuma vajag? b) Cik ilgi to dara 2 kW tējkanna (zudumus neņem vērā)?',
          atbilde: 'a) Q = c·m·Δt = 4200 · 2 · 50 = 420 000 J. b) t = Q / P = 420 000 / 2000 = 210 s.',
        },
        tests: [
          {
            j: 'Cik kelvinu ir 27 °C?',
            variants: ['27 K', '246 K', '300 K'],
            pareizs: 2,
            skaidrojums: 'T = 27 + 273 = 300 K.',
          },
          {
            j: 'Kā siltums nonāk no Saules līdz Zemei?',
            variants: ['Ar starojumu', 'Ar siltumvadīšanu', 'Ar konvekciju'],
            pareizs: 0,
            skaidrojums: 'Kosmosa vakuumā nav vielas, tāpēc siltums var izplatīties tikai ar starojumu.',
          },
          {
            j: 'Cik siltuma vajag 1 kg ūdens sasildīšanai par 10 °C?',
            variants: ['4200 J', '42 000 J', '420 000 J'],
            pareizs: 1,
            skaidrojums: 'Q = 4200 · 1 · 10 = 42 000 J.',
          },
        ],
      },
      {
        nosaukums: '2. Agregātstāvokļi',
        slaidi: [
          {
            virsraksts: 'Trīs agregātstāvokļi',
            teksts: [
              'Ciets: daļiņas sakārtotas un tikai svārstās.',
              'Šķidrs: daļiņas kustas, bet paliek tuvu viena otrai.',
              'Gāzveida: daļiņas brīvi lido un aizpilda visu tilpumu.',
            ],
          },
          {
            virsraksts: 'Fāžu pārejas',
            teksts: [
              'Ledus kūst pie 0 °C, ūdens vārās pie 100 °C.',
              'Pārejas laikā temperatūra nemainās (grafikā – plato).',
            ],
          },
          {
            virsraksts: 'Kausēšana un iztvaikošana',
            formula: 'Q = λ·m  ·  Q = L·m',
            teksts: [
              'Ledum kausēšanas siltums λ = 330 000 J/kg. Ūdenim iztvaikošanas siltums L ≈ 2 300 000 J/kg.',
              'Fāzu pārejas laikā siltums pārrauj daļiņu saites, temperatūra nemainās.',
            ],
          },
        ],
        uzdevums: {
          teksts: '2 kg ledus 0 °C temperatūrā jāizkausē (λ = 330 000 J/kg). a) Cik siltuma vajag? b) Cik ilgi to dara 2 kW sildītājs?',
          atbilde: 'a) Q = λ·m = 330 000 · 2 = 660 000 J. b) t = Q / P = 660 000 / 2000 = 330 s.',
        },
        tests: [
          {
            j: 'Kādā temperatūrā ūdens vārās normālā spiedienā?',
            variants: ['100 °C', '0 °C', '212 °C'],
            pareizs: 0,
            skaidrojums: 'Normālā atmosfēras spiedienā ūdens vārās 100 °C temperatūrā.',
          },
          {
            j: 'Kas notiek ar temperatūru, kamēr ledus kūst?',
            variants: ['Nemainās', 'Pieaug', 'Samazinās'],
            pareizs: 0,
            skaidrojums: 'Visa pievadītā enerģija aiziet kristālrežģa sairšanai, tāpēc temperatūra paliek 0 °C.',
          },
          {
            j: 'Cik siltuma vajag 3 kg ledus izkausēšanai (λ = 330 000 J/kg)?',
            variants: ['330 000 J', '990 000 J', '110 000 J'],
            pareizs: 1,
            skaidrojums: 'Q = λ · m = 330 000 · 3 = 990 000 J.',
          },
        ],
      },
      {
        nosaukums: '3. Termodinamikas pamati',
        sim: { id: 'gaze', label: 'Atvērt ideālās gāzes simulāciju' },
        slaidi: [
          {
            virsraksts: 'Iekšējā enerģija',
            teksts: [
              'U – daļiņu kustības un mijiedarbības enerģija.',
              'To var mainīt, veicot darbu (berze, saspiešana) vai ar siltuma pārnesi.',
              'Jo augstāka T, jo lielāka U.',
            ],
          },
          {
            virsraksts: 'Pirmais termodinamikas likums',
            formula: 'ΔU = Q + A',
            teksts: [
              'Q – ķermenim pievadītais siltums, A – darbs, kas veikts pār ķermeni.',
              'Enerģija netiek zaudēta, tikai pārvērsta.',
            ],
          },
          {
            virsraksts: 'Siltuma dzinējs',
            formula: 'η = (Q₁ − Q₂) / Q₁',
            teksts: [
              'Q₁ – siltums no sildītāja, Q₂ – siltums dzesētājam. Derīgais darbs A = Q₁ − Q₂.',
              'η nekad nesasniedz 100 %.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Siltuma dzinējs saņem 500 J no sildītāja un atdod 300 J dzesētājam. a) Cik liels ir derīgais darbs? b) Cik liela ir lietderība?',
          atbilde: 'a) A = Q₁ − Q₂ = 500 − 300 = 200 J. b) η = A / Q₁ = 200 / 500 = 0,4 = 40 %.',
        },
        tests: [
          {
            j: 'Gāze saņem 80 J siltuma un 20 J darba. Cik liela ir ΔU?',
            variants: ['60 J', '100 J', '1600 J'],
            pareizs: 1,
            skaidrojums: 'ΔU = Q + A = 80 + 20 = 100 J.',
          },
          {
            j: 'Kā var palielināt iekšējo enerģiju bez sildīšanas?',
            variants: ['Veicot darbu, piemēram, saspiežot gāzi', 'Atdzesējot', 'Nav iespējams'],
            pareizs: 0,
            skaidrojums: 'Veicot mehānisko darbu pār ķermeni (saspiežot vai berzējot), tā iekšējā enerģija pieaug.',
          },
          {
            j: 'Dzinējam Q₁ = 1000 J un Q₂ = 700 J. Cik liela ir η?',
            variants: ['30 %', '70 %', '300 %'],
            pareizs: 0,
            skaidrojums: 'Derīgais darbs ir 1000 − 700 = 300 J, tāpēc η = 300 / 1000 = 30 %.',
          },
        ],
      },
    ],
  },

  {
    id: 'elektriba',
    no: 3,
    icon: icon('electricity', 24),
    title: 'Elektrība (Oma likums)',
    klase: '8. klase',
    grade: 'Elektrība',
    desc: 'Strāva, spriegums, Oma likums, virknes un paralēlais slēgums.',
    freeSteps: [0],
    dalas: [
      {
        nosaukums: '1. Strāva un spriegums',
        slaidi: [
          {
            virsraksts: 'Elektriskā strāva',
            formula: 'I = q / t',
            teksts: [
              'I – ampērs (A), q – kulons (C), t – sekunde (s).',
              '1 A = 1 C katrā sekundē.',
            ],
          },
          {
            virsraksts: 'Spriegums un mērinstrumenti',
            teksts: [
              'Ampērmetrs mēra strāvu (A) un tiek slēgts virknē.',
              'Voltmetrs mēra spriegumu (V) un tiek slēgts paralēli.',
              'Spriegums (U) rada strāvu. Avots, piemēram, baterija, uztur spriegumu.',
            ],
          },
          {
            virsraksts: 'Elektriskā ķēde',
            teksts: [
              'Avots: baterija vai akumulators dod spriegumu.',
              'Patērētājs: spuldze vai rezistors izmanto enerģiju.',
              'Slēdzis un vadi aizver ķēdi, lai plūstu strāva.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Vadā 20 s laikā cauri iziet lādiņš 60 C. a) Cik liela ir strāva? b) Cik lādiņa iziet 5 s laikā?',
          atbilde: 'a) I = q / t = 60 / 20 = 3 A. b) q = I · t = 3 · 5 = 15 C.',
        },
        tests: [
          {
            j: 'Kā slēdz ampērmetru ķēdē?',
            variants: ['Virknē', 'Paralēli', 'Nav svarīgi'],
            pareizs: 0,
            skaidrojums: 'Lai izmērītu strāvu caur elementu, visai strāvai jāplūst caur ampērmetru — tāpēc to slēdz virknē.',
          },
          {
            j: 'Cik liela ir strāva, ja 10 s laikā iziet 50 C?',
            variants: ['5 A', '500 A', '0,2 A'],
            pareizs: 0,
            skaidrojums: 'I = q / t = 50 / 10 = 5 A.',
          },
          {
            j: 'Kādā vienībā mēra spriegumu?',
            variants: ['Voltos (V)', 'Ampēros (A)', 'Omos (Ω)'],
            pareizs: 0,
            skaidrojums: 'Spriegumu mēra voltos (V), strāvu ampēros (A), pretestību omos (Ω).',
          },
        ],
      },
      {
        nosaukums: '2. Oma likums',
        slaidi: [
          {
            virsraksts: 'Pretestība',
            teksts: [
              'R – pretestība, mērvienība omi (Ω).',
              'Garāks vads → lielāka R. Resnāks vads → mazāka R.',
              'R atkarīga arī no materiāla.',
            ],
          },
          {
            virsraksts: 'Oma likums',
            formula: 'I = U / R',
            teksts: [
              'Trīs formas: I = U / R, U = I · R, R = U / I.',
            ],
          },
          {
            virsraksts: 'Ko rāda grafiks?',
            teksts: [
              'I(U) grafiks ir taisne: I ~ U.',
              'Spriegums ×2 → strāva ×2.',
              'Pretestība ×2 → strāva ÷2.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Spuldzes pretestība ir 40 Ω, tā pieslēgta 12 V avotam. a) Cik liela ir strāva? b) Kāds spriegums vajadzīgs strāvai 0,6 A?',
          atbilde: 'a) I = U / R = 12 / 40 = 0,3 A. b) U = I · R = 0,6 · 40 = 24 V.',
        },
        tests: [
          {
            j: 'U = 10 V, R = 5 Ω. Cik liela ir strāva?',
            variants: ['50 A', '2 A', '0,5 A'],
            pareizs: 1,
            skaidrojums: 'I = U / R = 10 / 5 = 2 A.',
          },
          {
            j: 'Caur rezistoru plūst 3 A pie 12 V. Cik liela ir pretestība?',
            variants: ['4 Ω', '36 Ω', '0,25 Ω'],
            pareizs: 0,
            skaidrojums: 'R = U / I = 12 / 3 = 4 Ω.',
          },
          {
            j: 'Spriegumu palielina 2 reizes, R nemainās. Kā mainās strāva?',
            variants: ['Palielinās 2 reizes', 'Samazinās 2 reizes', 'Nemainās'],
            pareizs: 0,
            skaidrojums: 'Pie nemainīgas pretestības strāva ir tieši proporcionāla spriegumam.',
          },
        ],
      },
      {
        nosaukums: '3. Slēgumi un jauda',
        sim: { id: 'circuit', label: 'Atvērt elektriskās ķēdes simulāciju' },
        slaidi: [
          {
            virsraksts: 'Virknes slēgums',
            formula: 'R = R₁ + R₂',
            teksts: [
              'Strāva visur vienāda: I = I₁ = I₂. Spriegumi saskaitās: U = U₁ + U₂.',
              'Ja viena spuldze izdziest, izslēdzas visa ķēde.',
            ],
          },
          {
            virsraksts: 'Paralēlais slēgums',
            formula: '1/R = 1/R₁ + 1/R₂',
            teksts: [
              'Kopējā pretestība ir mazāka par katru atsevišķo. Spriegums vienāds: U = U₁ = U₂. Strāvas saskaitās: I = I₁ + I₂.',
              'Ja viena spuldze izdziest, otra spīd tālāk.',
            ],
          },
          {
            virsraksts: 'Elektriskā jauda',
            formula: 'P = U·I',
            teksts: [
              'P – vati (W). Piemērs: 230 V un 0,5 A → P = 115 W.',
              'Enerģija: W = P·t.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Divi rezistori 10 Ω un 20 Ω slēgti virknē pie 12 V. a) Cik liela ir kopējā pretestība? b) Cik liela ir strāva?',
          atbilde: 'a) R = R₁ + R₂ = 10 + 20 = 30 Ω. b) I = U / R = 12 / 30 = 0,4 A.',
        },
        tests: [
          {
            j: 'Divi 6 Ω rezistori slēgti virknē. Cik liela ir kopējā pretestība?',
            variants: ['3 Ω', '12 Ω', '36 Ω'],
            pareizs: 1,
            skaidrojums: 'Virknē pretestības saskaita: R = 6 + 6 = 12 Ω.',
          },
          {
            j: 'Kādā slēgumā strāva visos elementos ir vienāda?',
            variants: ['Virknes slēgumā', 'Paralēlajā slēgumā', 'Nevienā'],
            pareizs: 0,
            skaidrojums: 'Virknes slēgumā ir tikai viens ceļš, tāpēc visur plūst vienāda strāva.',
          },
          {
            j: 'Cik liela ir jauda, ja U = 12 V un I = 2 A?',
            variants: ['6 W', '14 W', '24 W'],
            pareizs: 2,
            skaidrojums: 'P = U · I = 12 · 2 = 24 W.',
          },
        ],
      },
    ],
  },

  {
    id: 'vilni',
    no: 9,
    icon: icon('waves', 24),
    title: 'Viļņi un skaņa',
    klase: '10.–12. klase',
    grade: 'Svārstības un viļņi',
    desc: 'Svārstības, mehāniskie viļņi un skaņa.',
    freeSteps: [0],
    dalas: [
      {
        nosaukums: '1. Mehāniskās svārstības',
        sim: { id: 'pendulum', label: 'Atvērt svārsta simulāciju' },
        slaidi: [
          {
            virsraksts: 'Kas ir svārstības?',
            formula: 'T = 1 / f',
            teksts: [
              'Periods T – vienas svārstības laiks (s). Frekvence f – svārstības sekundē (Hz).',
              'Amplitūda – lielākā novirze no līdzsvara.',
            ],
          },
          {
            virsraksts: 'Svārsti',
            formula: 'T = 2π√(l/g)',
            teksts: [
              'Matemātiskais svārsts atkarīgs no garuma, ne no masas. Atsperes svārsts: T = 2π√(m/k).',
              'Mazām novirzēm periods nav atkarīgs no amplitūdas.',
            ],
          },
          {
            virsraksts: 'Svārstību grafiks',
            teksts: [
              'x(t) grafiks ir viļņveida līkne.',
              'Augstākais punkts – amplitūda.',
              'Pilns cikls – viens periods.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Svārsts veic 30 svārstības 60 s laikā. a) Cik liels ir periods? b) Cik liela ir frekvence?',
          atbilde: 'a) T = t / n = 60 / 30 = 2 s. b) f = 1 / T = 1 / 2 = 0,5 Hz.',
        },
        tests: [
          {
            j: 'Frekvence ir 5 Hz. Cik liels ir periods?',
            variants: ['5 s', '0,2 s', '25 s'],
            pareizs: 1,
            skaidrojums: 'T = 1 / f = 1 / 5 = 0,2 s.',
          },
          {
            j: 'Kādā vienībā mēra frekvenci?',
            variants: ['Hercos (Hz)', 'Sekundēs (s)', 'Metros (m)'],
            pareizs: 0,
            skaidrojums: 'Frekvenci mēra hercos (Hz) — svārstību skaits sekundē.',
          },
          {
            j: 'No kā nav atkarīgs matemātiskā svārsta periods?',
            variants: ['No masas', 'No garuma', 'No g'],
            pareizs: 0,
            skaidrojums: 'Matemātiskā svārsta perioda formulā T = 2π√(l/g) masa neparādās.',
          },
        ],
      },
      {
        nosaukums: '2. Mehāniskie viļņi',
        sim: { id: 'waves', label: 'Atvērt viļņu simulāciju' },
        slaidi: [
          {
            virsraksts: 'Kas ir vilnis?',
            formula: 'v = λ·f',
            teksts: [
              'λ – viļņa garums (m), f – frekvence (Hz), v – viļņa ātrums (m/s).',
              'Vilnis pārnes enerģiju, nevis vielu.',
            ],
          },
          {
            virsraksts: 'Šķērsvilnis un garenvilnis',
            teksts: [
              'Šķērsvilnis: daļiņas svārstās perpendikulāri viļņa virzienam (vilnis uz virves).',
              'Garenvilnis: daļiņas svārstās viļņa virzienā (skaņa gaisā).',
              'Gāzēs izplatās tikai garenviļņi.',
            ],
          },
          {
            virsraksts: 'Viļņu īpašības',
            teksts: [
              'Atstarošanās: vilnis atgriežas, atduroties pret šķērsli (atbalss).',
              'Laušana: vilnis maina virzienu, pārejot citā vidē.',
              'Interference: viļņi saskaitās, pastiprina vai vājina viens otru.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Viļņa frekvence ir 2 Hz, viļņa garums 3 m. a) Cik liels ir viļņa ātrums? b) Cik ilgā laikā vilnis nonāk 30 m attālumā?',
          atbilde: 'a) v = λ·f = 3 · 2 = 6 m/s. b) t = s / v = 30 / 6 = 5 s.',
        },
        tests: [
          {
            j: 'Viļņa garums ir 0,5 m, frekvence 10 Hz. Cik liels ir ātrums?',
            variants: ['20 m/s', '5 m/s', '0,05 m/s'],
            pareizs: 1,
            skaidrojums: 'v = λ · f = 0,5 · 10 = 5 m/s.',
          },
          {
            j: 'Kāds vilnis ir skaņa gaisā?',
            variants: ['Garenvilnis', 'Šķērsvilnis', 'Elektromagnētisks vilnis'],
            pareizs: 0,
            skaidrojums: 'Gaisā gaisa molekulas svārstās skaņas izplatīšanās virzienā — tas ir garenvilnis.',
          },
          {
            j: 'Ko pārnes vilnis?',
            variants: ['Enerģiju', 'Vielu', 'Abus'],
            pareizs: 0,
            skaidrojums: 'Daļiņas svārstās ap savu līdzsvara stāvokli — vilnis pārnes tikai enerģiju.',
          },
        ],
      },
      {
        nosaukums: '3. Skaņa',
        slaidi: [
          {
            virsraksts: 'Kas ir skaņa?',
            formula: 'v ≈ 340 m/s (gaisā)',
            teksts: [
              'Skaņa ir garenvilnis gaisā. Cietās vielās un šķidrumos tā izplatās ātrāk.',
              'Vakuumā skaņa neizplatās.',
            ],
          },
          {
            virsraksts: 'Skaņas īpašības',
            teksts: [
              'Augstums: atkarīgs no frekvences, lielāka f – augstāks tonis.',
              'Skaļums: atkarīgs no amplitūdas, lielāka amplitūda – skaļāk.',
              'Tembrs: ļauj atšķirt dažādus instrumentus un balsis.',
            ],
          },
          {
            virsraksts: 'Dzirdamais diapazons',
            teksts: [
              'Cilvēka dzirdamā skaņa: 20 Hz – 20 kHz.',
              'Infraskaņa – zem 20 Hz. Ultraskaņa – virs 20 kHz.',
              'Ultraskaņu izmanto medicīnā un sonārā.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Zibens uzliesmo, un pērkons atskan pēc 3 s (v = 340 m/s). a) Cik tālu ir zibens? b) Cik ilgi skaņa nonāktu 1700 m attālumā?',
          atbilde: 'a) s = v · t = 340 · 3 = 1020 m. b) t = s / v = 1700 / 340 = 5 s.',
        },
        tests: [
          {
            j: 'Cik tālu skaņa nonāk 2 s laikā (v = 340 m/s)?',
            variants: ['170 m', '680 m', '1360 m'],
            pareizs: 1,
            skaidrojums: 's = v · t = 340 · 2 = 680 m.',
          },
          {
            j: 'Kas nosaka skaņas augstumu?',
            variants: ['Frekvence', 'Amplitūda', 'Tembrs'],
            pareizs: 0,
            skaidrojums: 'Jo lielāka svārstību frekvence, jo augstāks skaņas tonis.',
          },
          {
            j: 'Vai skaņa izplatās vakuumā?',
            variants: ['Jā', 'Nē', 'Tikai ultraskaņa'],
            pareizs: 1,
            skaidrojums: 'Skaņa ir mehānisks vilnis — tai nepieciešama vide (vielas daļiņas).',
          },
        ],
      },
    ],
  },

  {
    id: 'optika',
    no: 4,
    icon: icon('optics', 24),
    title: 'Optika',
    klase: '8. klase',
    grade: 'Optika',
    desc: 'Atstarošanās, laušana un lēcas.',
    freeSteps: [0],
    dalas: [
      {
        nosaukums: '1. Gaisma un atstarošanās',
        slaidi: [
          {
            virsraksts: 'Kas ir gaisma?',
            formula: 'c ≈ 300 000 km/s',
            teksts: [
              'Gaisma ir elektromagnētiskais vilnis. Homogēnā vidē tā izplatās taisni.',
              'Ātrāk par gaismu vakuumā nekas nekustas.',
            ],
          },
          {
            virsraksts: 'Ēnas un aptumsumi',
            teksts: [
              'Ēna – apgabals, kurā gaisma nenonāk, jo to aizsedz necaurspīdīgs ķermenis.',
              'Saules aptumsums: Mēness nonāk starp Sauli un Zemi un met uz Zemi ēnu.',
              'Mēness aptumsums: Zeme nonāk starp Sauli un Mēnesi, un Mēness nonāk Zemes ēnā.',
            ],
          },
          {
            virsraksts: 'Atstarošanās likums',
            formula: 'α = β',
            teksts: [
              'Krišanas leņķis ir vienāds ar atstarošanās leņķi.',
              'Plakanā spogulī attēls ir šķietams un tikpat liels kā priekšmets, tikpat tālu aiz spoguļa, cik priekšmets priekšā.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Gaismas stars krīt uz plakanu spoguli 35° leņķī pret normāli. a) Cik liels ir atstarošanās leņķis? b) Cik liels ir leņķis starp krītošo un atstaroto staru?',
          atbilde: 'a) β = α = 35°. b) α + β = 35° + 35° = 70°.',
        },
        tests: [
          {
            j: 'Cik liels ir gaismas ātrums vakuumā?',
            variants: ['Apmēram 300 km/s', 'Apmēram 300 000 km/s', 'Apmēram 340 m/s'],
            pareizs: 1,
            skaidrojums: 'Gaismas ātrums vakuumā ir c ≈ 300 000 km/s (jeb 3·10⁸ m/s).',
          },
          {
            j: 'Cilvēks stāv 2 m no plakana spoguļa. Cik tālu no viņa ir attēls?',
            variants: ['2 m', '4 m', '1 m'],
            pareizs: 1,
            skaidrojums: 'Attēls ir 2 m aiz spoguļa, tātad attālums no cilvēka līdz attēlam ir 2 + 2 = 4 m.',
          },
          {
            j: 'Krišanas leņķis ir 40°. Cik liels ir atstarošanās leņķis?',
            variants: ['20°', '40°', '80°'],
            pareizs: 1,
            skaidrojums: 'Pēc atstarošanās likuma β = α = 40°.',
          },
        ],
      },
      {
        nosaukums: '2. Gaismas laušana',
        sim: { id: 'refraction', label: 'Atvērt gaismas laušanas simulāciju' },
        slaidi: [
          {
            virsraksts: 'Kas ir laušana?',
            teksts: [
              'Gaisma maina virzienu, pārejot no vienas vides citā, jo gaismas ātrums vidēs ir atšķirīgs.',
              'Piemērs: karotīte glāzē ar ūdeni izskatās salauzta.',
              'Blīvākā vidē (n lielāks) stars noliecas tuvāk normālei.',
            ],
          },
          {
            virsraksts: 'Laušanas koeficients',
            formula: 'n = c / v',
            teksts: [
              'Gaiss 1,0; ūdens 1,33; stikls 1,5; dimants 2,4.',
              'n ir bezizmēra lielums, vienmēr n ≥ 1.',
            ],
          },
          {
            virsraksts: 'Pilnīgā iekšējā atstarošanās',
            teksts: [
              'Notiek, kad gaisma pāriet no blīvākas vides retākā un krišanas leņķis ir lielāks par robežleņķi.',
              'Pielietojums: optiskā šķiedra, kur gaisma atstarojas no sienām un nonāk galā.',
              'Izmanto interneta kabeļos un medicīnas endoskopos.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Dimanta laušanas koeficients ir n = 2,4, stikla n = 1,5 (c = 300 000 km/s). a) Cik liels ir gaismas ātrums dimantā? b) Cik liels ir gaismas ātrums stiklā?',
          atbilde: 'a) v = c / n = 300 000 / 2,4 = 125 000 km/s. b) v = c / n = 300 000 / 1,5 = 200 000 km/s.',
        },
        tests: [
          {
            j: 'Gaismas ātrums vidē ir 150 000 km/s. Cik liels ir n?',
            variants: ['0,5', '2', '150 000'],
            pareizs: 1,
            skaidrojums: 'n = c / v = 300 000 / 150 000 = 2.',
          },
          {
            j: 'Gaisma pāriet no gaisa stiklā. Kā tā noliecas?',
            variants: ['Tuvāk normālei', 'Tālāk no normāles', 'Nenoliecas'],
            pareizs: 0,
            skaidrojums: 'Stikls ir optiski blīvāks par gaisu, tāpēc stars pievirzās tuvāk normālei.',
          },
          {
            j: 'Kur izmanto pilnīgo iekšējo atstarošanos?',
            variants: ['Plakanajos spoguļos', 'Optiskajā šķiedrā', 'Ēnu veidošanā'],
            pareizs: 1,
            skaidrojums: 'Optiskajā šķiedrā gaismas impulss pilnīgi atstarojas no iekšējām sieniņām un aiziet tālu bez zudumiem.',
          },
        ],
      },
      {
        nosaukums: '3. Lēcas',
        slaidi: [
          {
            virsraksts: 'Lēcu veidi',
            teksts: [
              'Savācējlēca: biezāka vidū, savāc paralēlus starus fokusā, dod reālus un šķietamus attēlus.',
              'Izkliedētājlēca: plānāka vidū, izkliedē starus, dod šķietamus samazinātus attēlus.',
              'Fokuss F – punkts, kur savācas paralēli stari.',
            ],
          },
          {
            virsraksts: 'Lēcas formula',
            formula: '1/F = 1/d + 1/f',
            teksts: [
              'F – fokusa attālums, d – attālums līdz priekšmetam, f – attālums līdz attēlam.',
              'Visi mērījumi metros (m).',
            ],
          },
          {
            virsraksts: 'Optiskā jauda',
            formula: 'D = 1 / F',
            teksts: [
              'Mērvienība dioptrija (dptr). F = 0,5 m → D = 2 dptr.',
              'Savācējlēcai D > 0, izkliedētājlēcai D < 0. Brilles koriģē tuvredzību vai tālredzību.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Savācējlēcas fokusa attālums ir F = 0,2 m. Priekšmets atrodas 0,3 m no lēcas. a) Cik liela ir lēcas optiskā jauda? b) Cik tālu no lēcas atrodas attēls?',
          atbilde: 'a) D = 1 / F = 1 / 0,2 = 5 dptr. b) 1/f = 1/0,2 − 1/0,3 = 5 − 3,33 = 1,67, tātad f = 0,6 m.',
        },
        tests: [
          {
            j: 'Lēcas fokusa attālums ir 0,5 m. Cik liela ir optiskā jauda?',
            variants: ['0,5 dptr', '2 dptr', '5 dptr'],
            pareizs: 1,
            skaidrojums: 'D = 1 / F = 1 / 0,5 = 2 dptr.',
          },
          {
            j: 'Kur savācējlēca savāc paralēlus starus?',
            variants: ['Fokusā', 'Bezgalībā', 'Uz lēcas virsmas'],
            pareizs: 0,
            skaidrojums: 'Paralēli stari pēc iziešanas caur savācējlēcu krustojas fokusā.',
          },
          {
            j: 'F = 10 cm, priekšmets 20 cm no lēcas. Cik tālu ir attēls?',
            variants: ['10 cm', '20 cm', '30 cm'],
            pareizs: 1,
            skaidrojums: '1/f = 1/10 − 1/20 = 1/20, tātad f = 20 cm (pie 2F attēls ir tikpat tālu).',
          },
        ],
      },
    ],
  },

  {
    id: 'magnetisms',
    no: 10,
    icon: icon('magnetism', 24),
    title: 'Magnētisms un elektromagnētisms',
    klase: '10.–12. klase',
    grade: 'Elektrība un magnētisms',
    desc: 'Magnētiskais lauks, spēki laukā un elektromagnētiskā indukcija.',
    freeSteps: [0],
    dalas: [
      {
        nosaukums: '1. Magnēti un magnētiskais lauks',
        slaidi: [
          {
            virsraksts: 'Magnēti un poli',
            teksts: [
              'Katram magnētam ir ziemeļpols (N) un dienvidpols (S). Polus nevar atdalīt: pārlauztam magnētam atkal ir divi poli.',
              'Vienvārdie poli (N un N vai S un S) atgrūžas.',
              'Pretējie poli (N un S) pievelkas.',
            ],
          },
          {
            virsraksts: 'Magnētiskais lauks',
            teksts: [
              'Lauka līnijas iet no N uz S un ir slēgtas.',
              'Jo blīvākas līnijas, jo stiprāks lauks.',
              'Zeme ir liels magnēts, kompass rāda uz ziemeļiem.',
            ],
          },
          {
            virsraksts: 'Strāvas magnētiskais lauks',
            teksts: [
              'Ērsteda pieredze: vads ar strāvu novirza kompasa adatu — strāva rada magnētisko lauku.',
              'Elektromagnēts: spole ar serdi. Spēks aug līdz ar strāvu, vijumu skaitu un serdi.',
              'Labās rokas likums: īkšķis – strāvas virziens, pārējie pirksti – lauka līnijas.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Elektromagnēts: 100 vijumi, strāva 1 A. Lauks ir proporcionāls strāvai un vijumu skaitam. a) Cik reižu pieaug lauks, ja strāva ir 3 A (vijumi nemainās)? b) Cik reižu pieaug lauks, ja vijumi ir 200 un strāva 3 A?',
          atbilde: 'a) Strāva ×3 → lauks ×3. b) Vijumi ×2 un strāva ×3 → lauks ×2·3 = ×6.',
        },
        tests: [
          {
            j: 'Kā mijiedarbojas divi ziemeļpoli (N un N)?',
            variants: ['Pievelkas', 'Atgrūžas', 'Nemijiedarbojas'],
            pareizs: 1,
            skaidrojums: 'Vienvārdie magnēta poli viens otru atgrūž.',
          },
          {
            j: 'Kā var pastiprināt elektromagnētu?',
            variants: ['Samazinot strāvu', 'Palielinot strāvu vai vijumu skaitu', 'Noņemot serdi'],
            pareizs: 1,
            skaidrojums: 'Elektromagnēta lauks kļūst stiprāks, palielinot strāvu, vijumu skaitu vai ievietojot dzelzs serdi.',
          },
          {
            j: 'Uz kuru pusi norāda kompasa adata?',
            variants: ['Uz ziemeļiem', 'Uz dienvidiem', 'Uz austrumiem'],
            pareizs: 0,
            skaidrojums: 'Kompasa adatas ziemeļpols orientējas uz Zemes ģeogrāfiskajiem ziemeļiem.',
          },
        ],
      },
      {
        nosaukums: '2. Spēki magnētiskajā laukā',
        slaidi: [
          {
            virsraksts: 'Magnētiskā indukcija',
            formula: 'B = F / (I·l)',
            teksts: [
              'Raksturo magnētiskā lauka stiprumu.',
              'B – tesla (T), F – ņūtons (N), I – ampērs (A), l – vada garums (m).',
            ],
          },
          {
            virsraksts: 'Ampēra spēks',
            formula: 'F = B·I·l',
            teksts: [
              'Darbojas uz vadu ar strāvu, ja tas ir perpendikulārs laukam. Ja paralēls, F = 0.',
              'Virzienu nosaka kreisās rokas likums: lauka līnijas ieiet plaukstā, pirksti – strāvas virzienā, īkšķis – spēka virzienā.',
            ],
          },
          {
            virsraksts: 'Lorenca spēks un motors',
            formula: 'F = q·v·B',
            teksts: [
              'Lorenca spēks darbojas uz kustīgu lādiņu laukā, maina virzienu, nevis ātrumu.',
              'Elektromotors: rāmis ar strāvu laukā griežas, elektrisko enerģiju pārvēršot mehāniskajā (veļas mašīnās, elektroauto).',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Vads ar garumu 0,2 m un strāvu 4 A atrodas perpendikulāri laukam B = 0,5 T. a) Cik liels ir spēks uz vadu? b) Cik liela ir indukcija, ja 0,4 m garam vadam ar 3 A spēks ir 0,6 N?',
          atbilde: 'a) F = B·I·l = 0,5 · 4 · 0,2 = 0,4 N. b) B = F / (I·l) = 0,6 / (3 · 0,4) = 0,5 T.',
        },
        tests: [
          {
            j: 'B = 2 T, I = 3 A, l = 0,5 m. Cik liels ir spēks?',
            variants: ['3 N', '6 N', '0,33 N'],
            pareizs: 0,
            skaidrojums: 'F = B · I · l = 2 · 3 · 0,5 = 3 N.',
          },
          {
            j: 'Kuru likumu izmanto, lai noteiktu Ampēra spēka virzienu?',
            variants: ['Labās rokas likumu', 'Kreisās rokas likumu', 'Lenca likumu'],
            pareizs: 1,
            skaidrojums: 'Ampēra (un Lorenca) spēka virzienu nosaka ar kreisās rokas likumu.',
          },
          {
            j: 'Kādā vienībā mēra magnētisko indukciju?',
            variants: ['Teslās (T)', 'Vēberos (Wb)', 'Ampēros (A)'],
            pareizs: 0,
            skaidrojums: 'Magnētisko indukciju B mēra teslās (T), bet magnētisko plūsmu Φ — vēberos (Wb).',
          },
        ],
      },
      {
        nosaukums: '3. Elektromagnētiskā indukcija',
        sim: { id: 'mainstrava', label: 'Atvērt maiņstrāvas ķēdes simulāciju' },
        slaidi: [
          {
            virsraksts: 'Magnētiskā plūsma',
            formula: 'Φ = B·S',
            teksts: [
              'Φ – vēbers (Wb), B – tesla (T), S – laukums (m²).',
              '1 Wb = 1 T·m².',
            ],
          },
          {
            virsraksts: 'Indukcijas likums',
            formula: 'ε = ΔΦ / Δt',
            teksts: [
              'Mainoties plūsmai caur spoli, rodas inducētā strāva. Ātrāka maiņa → lielāks spriegums.',
              'Lenca likums: inducētā strāva pretojas plūsmas izmaiņām.',
            ],
          },
          {
            virsraksts: 'Transformators un ģenerators',
            formula: 'U₁ / U₂ = N₁ / N₂',
            teksts: [
              'Transformators maina maiņspriegumu (darbojas tikai ar maiņstrāvu).',
              'Ģenerators griež rāmi magnētiskajā laukā un pārvērš mehānisko enerģiju elektriskajā. Elektrību pārvada ar augstu spriegumu, lai samazinātu zudumus.',
            ],
          },
        ],
        uzdevums: {
          teksts: 'Spoles laukums ir 0,04 m², tā atrodas laukā B = 0,5 T (perpendikulāri). a) Cik liela ir magnētiskā plūsma? b) Cik liels ir inducētais spriegums, ja plūsma samazinās līdz 0 par 0,1 s?',
          atbilde: 'a) Φ = B·S = 0,5 · 0,04 = 0,02 Wb. b) ε = ΔΦ / Δt = 0,02 / 0,1 = 0,2 V.',
        },
        tests: [
          {
            j: 'Transformatoram N₁ = 200, N₂ = 50, U₁ = 100 V. Cik liels ir U₂?',
            variants: ['400 V', '25 V', '50 V'],
            pareizs: 1,
            skaidrojums: 'U₂ = U₁ · (N₂ / N₁) = 100 · (50 / 200) = 25 V.',
          },
          {
            j: 'Ko dara ģenerators?',
            variants: ['Pārvērš mehānisko enerģiju elektriskajā', 'Pārvērš elektrisko enerģiju mehāniskajā', 'Rada magnētus'],
            pareizs: 0,
            skaidrojums: 'Ģenerators ar rotāciju magnētiskajā laukā ražo elektrību no mehāniskās enerģijas.',
          },
          {
            j: 'Ko nosaka Lenca likums?',
            variants: ['Inducētās strāvas virzienu', 'Transformatora jaudu', 'Spoguļa atstarošanu'],
            pareizs: 0,
            skaidrojums: 'Lenca likums nosaka inducētās strāvas virzienu: tā rada magnētisko lauku, kas pretojas plūsmas maiņai.',
          },
        ],
      },
    ],
  },
];

function renderPart(
  root: HTMLElement,
  topic: StandardLessonDef,
  part: PartData,
  partIdx: number,
  isLastStep: boolean
): void {
  const slaidiHtml =
    '<div class="grid cols-3">' +
    part.slaidi
      .map(
        (s) =>
          '<div class="card">' +
          `<h3>${esc(s.virsraksts)}</h3>` +
          (s.formula ? `<div class="formula">${esc(s.formula)}</div>` : '') +
          s.teksts.map((t) => `<p class="muted" style="margin:.45em 0">${esc(t)}</p>`).join('') +
          '</div>'
      )
      .join('') +
    '</div>';

  const simBanner = part.sim
    ? `<div class="card glow row between mt"><div><b>Interaktīvā laboratorija</b><p class="muted" style="margin:2px 0 0">Pārbaudi šīs nodaļas likumus kustībā!</p></div><a class="btn primary sm" href="/simulacijas/${esc(part.sim.id)}">${esc(part.sim.label)}</a></div>`
    : '';

  const formattedAns = part.uzdevums.atbilde
    .split(/\s+(?=b\)\s)/)
    .map((line) => `<div>${esc(line)}</div>`)
    .join('');

  const practiceHtml =
    '<div class="card mt">' +
    '<h3>Treniņuzdevums</h3>' +
    `<p>${esc(part.uzdevums.teksts)}</p>` +
    '<div class="row"><button class="btn sm primary" id="uzd-show">Rādīt atbildi</button></div>' +
    `<div class="fb mt" id="uzd-ans" style="display:none"><div class="box"><div class="ok" style="margin-bottom:4px">✓ Risinājums</div>${formattedAns}</div></div>` +
    '</div>';

  const done = store.get().completed.includes(topic.id);
  const completionHtml = isLastStep
    ? '<div class="card glow mt row between">' +
      `<div><b>Tēmas „${esc(topic.title)}” noslēgums</b><p class="muted" style="margin:2px 0 0">Atzīmē tēmu kā pabeigtu, lai saņemtu +50 XP!</p></div>` +
      '<div class="row">' +
      (done
        ? '<span class="tag good">✓ Tēma pabeigta</span>'
        : '<button class="btn primary" id="fin-topic">✓ Pabeigt tēmu</button>') +
      '<a class="btn" href="/eksameni">Uz eksāmeniem</a>' +
      '</div></div>'
    : '';

  root.innerHTML =
    `<h2>${esc(part.nosaukums)}</h2>` +
    slaidiHtml +
    simBanner +
    practiceHtml +
    '<div class="card mt" id="mini-quiz"></div>' +
    completionHtml;

  const showBtn = $<HTMLButtonElement>('#uzd-show', root)!;
  const ansBox = $<HTMLElement>('#uzd-ans', root)!;
  showBtn.onclick = () => {
    ansBox.style.display = 'block';
    showBtn.hidden = true;
    store.flag(`${topic.id}:uzd:${partIdx}`, 5, 'uzdevums');
  };

  const quizBox = $<HTMLElement>('#mini-quiz', root)!;
  function mountMiniQuiz(): void {
    const order = part.tests.map((q) => {
      const tagged = q.variants.map((text, idx) => ({ text, ok: idx === q.pareizs }));
      return { q: q.j, skaidrojums: q.skaidrojums, opts: shuffle(tagged.slice()) };
    });
    let answered = 0;
    let score = 0;

    quizBox.innerHTML =
      '<div class="row between"><h2 style="margin:0">Pārbaudi sevi</h2><span class="tag" id="mq-score">0 / ' +
      order.length +
      '</span></div>' +
      order
        .map(
          (item, qi) =>
            `<div class="mt" data-qi="${qi}">` +
            `<h3 style="margin-bottom:8px">${qi + 1}. ${esc(item.q)}</h3>` +
            `<div class="opts">${item.opts
              .map((o, oi) => `<button class="opt" data-ok="${o.ok ? '1' : '0'}" data-oi="${oi}">${esc(o.text)}</button>`)
              .join('')}</div>` +
            `<div class="fb" id="mq-fb-${qi}"></div></div>`
        )
        .join('') +
      '<div id="mq-summary" class="mt"></div>';

    quizBox.onclick = (e) => {
      const btn = (e.target as Element).closest<HTMLButtonElement>('.opt');
      if (!btn || !quizBox.contains(btn)) return;
      const qWrap = btn.closest<HTMLElement>('[data-qi]');
      if (!qWrap || qWrap.dataset.done) return;
      qWrap.dataset.done = '1';

      const qi = Number(qWrap.dataset.qi);
      const isRight = btn.dataset.ok === '1';
      if (isRight) score++;
      answered++;

      $$<HTMLButtonElement>('.opt', qWrap).forEach((x) => {
        x.disabled = true;
        if (x.dataset.ok === '1') x.classList.add('right');
      });
      if (!isRight) btn.classList.add('wrong');

      const st = store.get();
      if (isRight) st.solved++;
      store.recordTag(topic.grade, isRight);

      $<HTMLElement>(`#mq-fb-${qi}`, quizBox)!.innerHTML =
        `<div class="box">${isRight ? '<span class="ok">✓ Pareizi!</span>' : '<span class="no">× Nepareizi.</span>'} ` +
        `<span class="muted">${esc(order[qi].skaidrojums)}</span></div>`;

      $<HTMLElement>('#mq-score', quizBox)!.textContent = `${score} / ${order.length}`;

      if (answered === order.length) {
        if (score > 0) {
          store.flag(`${topic.id}:quiz:${partIdx}`, score * 3 + (score === order.length ? 5 : 0), 'pašpārbaude');
        }
        const summary = $<HTMLElement>('#mq-summary', quizBox)!;
        summary.innerHTML =
          `<div class="card glow row between"><div><b>Rezultāts: ${score} / ${order.length}</b>` +
          `<p class="muted" style="margin:2px 0 0">${score === order.length ? 'Teicami! Visas atbildes pareizas.' : 'Apskati skaidrojumus vai pamēģini vēlreiz.'}</p></div>` +
          '<button class="btn sm" id="mq-retry">Mēģināt vēlreiz</button></div>';
        $<HTMLButtonElement>('#mq-retry', summary)!.onclick = mountMiniQuiz;
      }
    };
  }
  mountMiniQuiz();

  const finBtn = $<HTMLButtonElement>('#fin-topic', root);
  if (finBtn) {
    finBtn.onclick = () => {
      if (store.markCompleted(topic.id)) {
        renderPart(root, topic, part, partIdx, isLastStep);
      }
    };
  }
}

export const standardTopics: TopicDef[] = LESSONS_DATA.map((t) => {
  const steps: LessonStep[] = t.dalas.map((d, idx) => ({
    title: d.nosaukums,
    render(r) {
      renderPart(r, t, d, idx, idx === t.dalas.length - 1);
    },
  }));
  return {
    id: t.id,
    no: t.no,
    icon: t.icon,
    title: t.title,
    klase: t.klase,
    grade: t.grade,
    desc: t.desc,
    freeSteps: t.freeSteps,
    steps,
  };
});

export const extraTutorEntries: TutorEntry[] = [
  {
    keys: ['siltum', 'temperat', 'agregat', 'kusan', 'iztvaik', 'termodinamik', 'dzinej', 'varas', 'uzsilst', 'atdziest', 'karst', 'aukst', 'salst', 'silt'],
    title: 'Siltums un termodinamika',
    l: [
      'Siltuma daudzums ķermeņa sasildīšanai: Q = c·m·Δt. Temperatūru kelvinos rēķina: T = t + 273.',
      'Agregātstāvokļa maiņas laikā temperatūra nemainās: ledus kūst pie 0 °C (Q = λ·m), ūdens vārās pie 100 °C (Q = L·m).',
      'Pirmais termodinamikas likums: ΔU = Q + A. Siltuma dzinēja lietderība η = (Q₁ − Q₂) / Q₁ vienmēr ir mazāka par 100 %.',
    ],
  },
  {
    keys: ['viln', 'svarst', 'frekvenc', 'periods', 'amplitud', 'garenviln', 'skersviln', 'atbalss', 'herc'],
    title: 'Svārstības un viļņi',
    l: [
      'Periods T ir vienas svārstības laiks (s), frekvence f = 1 / T ir svārstību skaits sekundē (Hz). Viļņa ātrums: v = λ·f.',
      'Matemātiskā svārsta periods T = 2π√(l/g) nav atkarīgs no masas. Vilnis pārnes enerģiju, nevis vielu.',
      'Skaņa gaisā ir garenvilnis (~340 m/s), un tā neizplatās vakuumā. Skaņas augstumu nosaka frekvence, bet skaļumu — amplitūda.',
    ],
  },
  {
    keys: ['optik', 'atstaro', 'lausan', 'leca', 'fokuss', 'dioptrij', 'spogul', 'stars', 'prizm', 'varaviksn', 'šķiedr', 'skiedr'],
    title: 'Optika un lēcas',
    l: [
      'Gaisma vakuumā izplatās ar ātrumu ~300 000 km/s. Atstarošanās likums: krišanas leņķis α = atstarošanās leņķim β.',
      'Gaismas laušanas koeficients n = c / v rāda, cik reižu lēnāk gaisma iet vidē. Blīvākā vidē stars noliecas tuvāk normālei.',
      'Plānās lēcas formula: 1/F = 1/d + 1/f, optiskā jauda D = 1/F (dioptrijās). Pilnīgo iekšējo atstarošanos izmanto optiskajā šķiedrā.',
    ],
  },
  {
    keys: ['magnet', 'indukcij', 'ampera', 'lorenc', 'transformat', 'generator', 'lenc', 'kompas', 'spol'],
    title: 'Magnētisms un elektromagnētisms',
    l: [
      'Magnētam vienmēr ir N un S poli (vienvārdie atgrūžas, pretējie pievelkas). Strāva vadā arī rada magnētisko lauku.',
      'Ampēra spēks uz vadu ar strāvu laukā: F = B·I·l (virzienu nosaka kreisās rokas likums). Indukciju B mēra teslās (T).',
      'Elektromagnētiskā indukcija: mainoties magnētiskajai plūsmai Φ = B·S, rodas spriegums ε = ΔΦ / Δt. Transformators maina maiņspriegumu: U₁/U₂ = N₁/N₂.',
    ],
  },
];
