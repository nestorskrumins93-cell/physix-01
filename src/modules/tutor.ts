import { icon } from '../core/icons';
import { $, esc, fmt, store } from '../core/store';
import { extraTutorEntries } from '../lessons/catalogLessons';
import { lesson2TutorEntries } from '../lessons/lesson2';
import { calc, type AnalyseCandidate } from '../modules/calc';
import { gens, tasks } from '../modules/tests';
import type { NumQuestion, TutorEntry } from '../types';

export const tutorKB: TutorEntry[] = [
  {
    keys: ['kermen', 'viela', 'paradib', 'fizikals prieksmet', 'fizikalais prieksmet'],
    title: 'Ķermenis, viela, parādība',
    l: [
      'Fizikālais ķermenis ir priekšmets (galds, bumba). Viela ir tas, no kā tas ir veidots (koks, dzelzs). Parādība ir pārmaiņa dabā (kušana, krišana).',
      'Piemērs: glāze ir ķermenis, stikls — viela. Ledus gabals ir ķermenis, ledus — viela, bet tā kušana — parādība. Biežākā kļūda ir sajaukt ķermeni ar vielu.',
      'Fizika pēta parādības, kurās viela nemainās par citu vielu. Ja viela pārvēršas citā (piem., rūsēšana), to pēta ķīmija.',
    ],
  },
  {
    keys: ['nozar', 'mehanik', 'ko maca fizika', 'kas ir fizika', 'ko peta'],
    title: 'Fizikas nozares',
    l: [
      'Fizika pēta dabu. Nozares: mehānika (kustība un spēki), siltums, skaņa, gaisma, elektrība un magnētisms.',
      'Daudzas parādības pieder vairākām nozarēm: zibens ir gan elektrība, gan gaisma, gan skaņa.',
      'Vēlāk apgūsi arī optiku, svārstības un viļņus, atomu un kodolfiziku — tās izaug no šīm pamata nozarēm.',
    ],
  },
  {
    keys: ['mervien', 'lielum', 'mera', 'meri', 'merij', 'si sistem', 'instrument'],
    title: 'Lielumi un mērvienības',
    l: [
      'Fizikālais lielums ir īpašība, ko var izmērīt: garums (m), masa (kg), laiks (s), temperatūra (°C). Mērījumam vienmēr ir skaitlis un mērvienība.',
      'Bez mērvienības skaitlis nav mērījums: 25 — centimetri vai metri? Garumu mēra ar lineālu, masu ar svariem, laiku ar hronometru, temperatūru ar termometru.',
      'Fizikā izmanto SI sistēmu: metrs, kilograms, sekunde, kelvins (ikdienā — °C), ampērs. Pirms aprēķiniem mērvienības pārvērš SI.',
    ],
  },
  {
    keys: ['parverst', 'parveid', 'km/h', 'kelvin', 'celsij', 'g/cm', 'cik metr', 'cik sekund', 'cik gram', 'cik kilovat'],
    title: 'Mērvienību pārrēķini',
    l: [
      'Ātrums: no km/h uz m/s dala ar 3,6 (piem., 36 km/h = 10 m/s), bet no m/s uz km/h reizina ar 3,6. Garums: 1 km = 1000 m, 1 m = 100 cm = 1000 mm.',
      'Laiks: 1 min = 60 s, 1 h = 3600 s. Masa: 1 t = 1000 kg, 1 kg = 1000 g. Temperatūra: T(K) = t(°C) + 273.',
      'Blīvums: 1 g/cm³ = 1000 kg/m³. Tilpums: 1 L = 1 dm³ = 0,001 m³. Priedēkļi: kilo (k) = ×1000, mili (m) = :1000.',
    ],
  },
  {
    keys: ['iedal', 'skala', 'lineal', 'precizitat', 'nolas'],
    title: 'Skalas iedaļas vērtība',
    l: [
      'Iedaļas vērtība ir attālums starp divām blakus svītriņām. No 0 līdz 1 cm ir 10 iedaļas, tātad viena iedaļa ir 0,1 cm = 1 mm.',
      'Formula: iedaļas vērtība = (lielākais skaitlis − mazākais skaitlis) : iedaļu skaits starp tiem.',
      'Nolasot: novieto priekšmetu pie nulles, skaties taisni no augšas, noskaiti veselos centimetrus un tad iedaļas. Precizitāte ir pusiedaļa.',
    ],
  },
  {
    keys: ['hipotez', 'eksperiment', 'novero', 'petis', 'zinatnisk'],
    title: 'Pētīšanas metode',
    l: [
      'Fiziķi pēta dabu četros soļos: novērojums, hipotēze, eksperiments, secinājums.',
      'Piemērs: novērojums — ledus peld. Hipotēze — ledus ir vieglāks par tikpat daudz ūdens. Eksperiments — nosver vienādus tilpumus. Secinājums — ledus blīvums ir mazāks.',
      'Hipotēze var izrādīties nepareiza, un arī tas ir vērtīgs rezultāts: tā mēs atmetam kļūdainus skaidrojumus.',
    ],
  },
  {
    keys: ['atrum', 'cik atr', 'brauc', 'kustib', 'cel', 'attalum', 'vidēj', 'videj'],
    title: 'Ātrums un vienmērīga kustība',
    l: [
      'Ātrums parāda, cik tālu ķermenis nokļūst vienā laika vienībā. Formula: v = s / t (no tās: ceļš s = v · t, laiks t = s / v).',
      'Piemērs: 200 m 10 s laikā → v = 200 / 10 = 20 m/s. Lai km/h pārvērstu m/s, dala ar 3,6.',
      'Šī formula dod vidējo ātrumu. Vienmērīgā kustībā ātrums nemainās, bet nevienmērīgā mainās, un tad runā par paātrinājumu.',
    ],
  },
  {
    keys: ['paatr', 'uzņem atrum', 'bremz', 'ātruma izmain', 'atruma izmain'],
    title: 'Paātrinājums',
    l: [
      'Paātrinājums rāda, cik ātri mainās ātrums. Formula: a = Δv / t = (v − v₀) / t.',
      'Ja auto 5 s laikā palielina ātrumu no 0 līdz 10 m/s, tad a = 10 / 5 = 2 m/s².',
      'Mērvienība m/s² nozīmē: ātrums mainās par tik m/s katrā sekundē. Brīvās krišanas paātrinājums uz Zemes ir g ≈ 9,81 m/s².',
    ],
  },
  {
    keys: ['spek', 'newton', 'nuton', 'niuton', 'rezultejos'],
    title: 'Spēks un Ņūtona 2. likums',
    l: [
      'Spēks maina ķermeņa kustību vai formu. To mēra ņūtonos (N). Ņūtona 2. likums: F = m · a.',
      'Jo lielāka masa, jo grūtāk to paātrināt. Ja m = 5 kg un a = 2 m/s², tad F = 10 N.',
      '1 N ir spēks, kas 1 kg masai dod paātrinājumu 1 m/s². Ja darbojas vairāki spēki, rēķina to rezultējošo (vienā virzienā saskaita, pretējos atņem).',
    ],
  },
  {
    keys: ['inerc', 'berz', 'slid', '1. likum', 'pirmais likum', '3. likum', 'tresais likum', 'darbiba un pretdarbiba'],
    title: 'Inerce, berze un Ņūtona 1. un 3. likums',
    l: [
      'Inerce ir ķermeņa īpašība saglabāt mieru vai vienmērīgu taisnlīnijas kustību, ja uz to nedarbojas spēki (Ņūtona 1. likums). Tāpēc bremzējot pasažieri liecas uz priekšu.',
      'Berzes spēks F_b = μ · N vienmēr bremzē kustību starp saskares virsmām. Bez berzes mēs nevarētu ne staigāt, ne bremzēt.',
      'Ņūtona 3. likums (darbība un pretdarbība): spēki vienmēr rodas pāros — vienādi lieli un pretēji vērsti (F₁ = −F₂), bet darbojas uz dažādiem ķermeņiem.',
    ],
  },
  {
    keys: ['masa', 'svars', 'svaru', 'svara', 'svaram', 'smagum', 'sver', 'atskirib', 'starpib'],
    title: 'Masa un svars',
    l: [
      'Masa m (kg) ir nemainīga ķermeņa īpašība (atkarīga no vielas daudzuma un inerces). Svars P (N) ir spēks, ar kādu ķermenis spiež uz balstu vai nostiepj piekari.',
      'Smaguma spēks uz Zemes: F_sm = m · g, kur g ≈ 9,81 m/s² (bieži noapaļo uz 10 m/s²). Uz Mēness tava masa būtu tāda pati, bet svars — 6 reizes mazāks!',
      'Bezsvara stāvoklī (piemēram, brīvi krītot) masa saglabājas, bet svars ir nulle, jo ķermenis nespiež uz balstu.',
    ],
  },
  {
    keys: ['spiedien', 'paskal', 'laukum', 'atmosfer', 'hidrostatisk'],
    title: 'Spiediens',
    l: [
      'Spiediens rāda, cik liels spēks darbojas uz vienu laukuma vienību: p = F / S. Mēra paskālos (Pa = N/m²).',
      'Jo mazāks laukums pie tā paša spēka, jo lielāks spiediens — tāpēc nazis ir ass un slēpes negrimst sniegā.',
      'Šķidruma spiediens dziļumā h ir p = ρ · g · h. Normāls atmosfēras spiediens uz Zemes ir apmēram 101 325 Pa (≈ 10⁵ Pa).',
    ],
  },
  {
    keys: ['darb', 'dzoul', 'lietderib'],
    title: 'Mehāniskais darbs un lietderība',
    l: [
      'Mehānisko darbu veic tad, kad spēks pārvieto ķermeni: A = F · s. Mēra džoulos (J).',
      'Piemērs: ar 20 N spēku bīda kasti 5 m → A = 100 J. Ja turot smagu somu stāvi uz vietas (s = 0), mehāniskais darbs ir 0!',
      'Darbu rēķina tikai spēka virzienā. Lietderības koeficients η = (A_der / A_pat) · 100 % vienmēr ir mazāks par 100 % berzes un siltuma zudumu dēļ.',
    ],
  },
  {
    keys: ['jaud', 'vat', 'kilovat'],
    title: 'Jauda',
    l: [
      'Jauda rāda, cik ātri tiek veikts darbs: P = A / t. Mēra vatos (W).',
      'Ja 100 J darbs veikts 5 s laikā, P = 100 / 5 = 20 W.',
      '1 W = 1 J/s. Lielākas jaudas mēra kilovatos (1 kW = 1000 W). Kustībai var rakstīt arī P = F · v.',
    ],
  },
  {
    keys: ['kinetisk', 'potencial', 'energ', 'nezudam', 'augstum', 'pilna mehaniska'],
    title: 'Enerģija un tās nezūdamība',
    l: [
      'Kustīgam ķermenim ir kinētiskā enerģija: E_k = m · v² / 2. Paceltam ķermenim ir potenciālā enerģija: E_p = m · g · h. Mēra džoulos (J).',
      'Kinētiskajā enerģijā ātrums ir kvadrātā: divreiz lielāks ātrums dod četrreiz lielāku enerģiju (tāpēc bremzēšanas ceļš pieaug 4 reizes).',
      'Enerģijas nezūdamības likums: enerģija nerodas no nekā un nepazūd, tā tikai pāriet no viena veida citā (piem., krītot E_p pārvēršas par E_k).',
    ],
  },
  {
    keys: ['bliv', 'peld', 'nogrim', 'tilpum', 'arhimed', 'celtspek'],
    title: 'Blīvums un peldēšana',
    l: [
      'Blīvums rāda, cik liela masa ir vienā tilpuma vienībā: ρ = m / V. Ledus blīvums (~917 kg/m³) ir mazāks par ūdens blīvumu (~1000 kg/m³), tāpēc ledus peld.',
      'Ķermenis šķidrumā peld, ja tā blīvums ir mazāks par šķidruma blīvumu; ja lielāks — tas nogrimst. Arhimēda spēks: F_A = ρ_šķ · g · V.',
      'Pārrēķins: 1 g/cm³ = 1000 kg/m³. Neregulāra priekšmeta tilpumu var izmērīt ar mērglāzi pēc izspiestā ūdens tilpuma.',
    ],
  },
  {
    keys: ['oma likum', 'strav', 'spriegum', 'pretest', 'elektr', 'kede', 'virkne', 'paralel', 'vaditaj', 'izolat', 'amper', 'volt', 'lampa', 'baterij', 'kwh'],
    title: 'Elektrība un Oma likums',
    l: [
      'Oma likums: strāvas stiprums I = U / R, kur U — spriegums (V), R — pretestība (Ω), I — strāva (A). Lielāka pretestība dod mazāku strāvu.',
      'Virknes slēgumā strāva visur vienāda (I = I₁ = I₂), bet pretestības saskaita (R = R₁ + R₂). Paralēlā slēgumā spriegums vienāds (U = U₁ = U₂), bet 1/R = 1/R₁ + 1/R₂.',
      'Elektriskā jauda P = U · I un darbs A = U · I · t. Metāli ir labi vadītāji brīvo elektronu dēļ, bet plastmasa un gumija ir izolatori.',
    ],
  },
  {
    keys: ['brivas krisan', 'brivaa krisan', 'krisan', 'krit', 'nokrit', 'nokrist', 'gravit', 'pievilk', 'uz leju', 'brivi'],
    title: 'Brīvā krišana un gravitācija',
    l: [
      'Brīvi krītošs ķermenis kustas ar brīvās krišanas paātrinājumu g ≈ 9,81 m/s²: pēc t sekundēm ātrums ir v = g · t.',
      'Nokrišanas augstums h = g · t² / 2. Bez gaisa pretestības visi ķermeņi — gan akmens, gan spalva — krīt pilnīgi vienādi neatkarīgi no masas!',
      'Ikdienā lapa krīt lēnāk nekā akmens tikai gaisa pretestības dēļ. To var pārbaudīt simulācijā „Brīvā krišana”.',
    ],
  },
  {
    keys: ['gaisa pretest', 'lapa', 'gramat', 'spalva', 'izpletn'],
    title: 'Gaisa pretestība',
    l: [
      'Plakana lapa krīt lēni, jo tai ir liels laukums un gaiss to stipri bremzē. Saburzīta lapa krīt gandrīz kopā ar grāmatu.',
      'Lapa uz grāmatas krīt kopā ar grāmatu, jo grāmata atgrūž gaisu. Bez gaisa abi kristu vienlaikus.',
      'Gaisa pretestība pieaug ar ātrumu un ķermeņa šķērsgriezuma laukumu — tāpēc izpletnim ir liels laukums.',
    ],
  },
  {
    keys: ['zibens', 'perkon', 'skana', 'atrums gaisa'],
    title: 'Gaisma un skaņa dabā',
    l: [
      'Gaisma izplatās ap 300 000 km/s, bet skaņa gaisā tikai ap 340 m/s. Tāpēc zibeni redzam uzreiz, bet pērkonu dzirdam vēlāk.',
      'Attālumu līdz zibenim var novērtēt: skaitot sekundes starp zibeni un pērkonu, katras 3 s ≈ 1 km.',
      'Gaisma var izplatīties arī vakuumā (no Saules līdz Zemei), bet skaņai vienmēr vajadzīga viela (gaiss, ūdens vai cietviela).',
    ],
  },
  {
    keys: ['vadisan', 'konvekcij', 'starojum', 'siltumparnes', 'termos'],
    title: 'Siltuma pārneses veidi',
    l: [
      'Siltums pāriet trīs veidos: siltumvadīšanā (caur cietām vielām, vislabāk metālos), konvekcijā (šķidrumos un gāzēs, siltais ceļas uz augšu) un starojumā (caur vakuumu, piem., no Saules).',
      'Kokam, gaisam un putuplastam ir slikta siltumvadīšana, tāpēc tos izmanto kā siltumizolatorus.',
      'Termoss samazina visus trīs zudumus: vakuums aptur vadīšanu un konvekciju, bet spoguļsienas atstaro siltumstarojumu.',
    ],
  },
  {
    keys: ['adiabat', 'bez siltuma apmainas', 'q = 0'],
    title: 'Adiabātiskais process',
    l: [
      'Adiabātiskais process ir termodinamisks process, kurā sistēma neapmainās ar siltumu ar apkārtējo vidi (Q = 0). Tas notiek ļoti strauji vai siltumizolētā traukā.',
      'Pēc 1. termodinamikas likuma Q = ΔU + A′ (jeb ΔU = −A′): kad gāzi strauji saspiež, darbs palielina iekšējo enerģiju un gāze sasilst (piem., velosipēda sūknī vai dīzeļdzinējā); strauji izplešoties, gāze atdziest.',
      'Adiabātiskajā procesā spiediens mainās straujāk nekā izotermiskajā: spēkā ir Puasona vienādojums p·V^γ = const, kur γ = c_p / c_v (vienatomu gāzei 5/3 ≈ 1,67, divatomu 7/5 = 1,4).',
    ],
  },
  {
    keys: ['izoproces', 'izoterm', 'izobar', 'izohor', 'boil', 'mariot', 'sarl', 'gei', 'geilusak'],
    title: 'Gāzu izoprocesi (izotermisks, izobārisks, izohorisks)',
    l: [
      'Izoprocesi ir gāzes stāvokļa maiņas, kad viens no lielumiem (T, p vai V) nemainās: izotermiskā (T = const), izobāriskā (p = const) un izohoriskā (V = const).',
      'Boila–Mariota likums (T = const): p₁V₁ = p₂V₂. Gei-Lisaka likums (p = const): V₁/T₁ = V₂/T₂. Šarla likums (V = const): p₁/T₁ = p₂/T₂ (kur T ir kelvinos!).',
      'Enerģija: izotermiskā procesā ΔU = 0 (jo ΔT = 0), tāpēc viss pievadītais siltums aiziet darbā (Q = A′). Izohoriskā procesā A′ = 0 (jo ΔV = 0), tāpēc Q = ΔU.',
    ],
  },
  {
    keys: ['impuls', 'sadursm', 'atsitien', 'reaktiv', 'raķet', 'raket'],
    title: 'Ķermeņa impulss un sadursmes',
    l: [
      'Ķermeņa impulss ir masas un ātruma reizinājums: p = m · v (mēra kg·m/s). Impulsam ir tāds pats virziens kā ātrumam.',
      'Impulsa nezūdamības likums: noslēgtā sistēmā ķermeņu kopējais impulss pirms sadursmes ir vienāds ar kopējo impulsu pēc sadursmes (m₁v₁ + m₂v₂ = const).',
      'Šis likums izskaidro ieroča atsitienu un raķešu reaktīvo kustību: izmetot gāzes atpakaļ, raķete saņem vienādu impulsu uz priekšu. Spēka impulss F·Δt = Δp.',
    ],
  },
  {
    keys: ['rink', 'centrtiec', 'apgriezien', 'lenka atrum', 'radial'],
    title: 'Kustība pa riņķa līniju',
    l: [
      'Kustoties pa riņķi ar rādiusu R, ātrums v = 2πR / T = 2πRf ir vērsts pa pieskari, bet centrtieces paātrinājums a_c = v² / R vienmēr vērsts uz centru.',
      'Centrtieces spēks F_c = m · v² / R notur ķermeni uz riņķa trajektorijas (piem., Zemi orbītā tur gravitācija, auto līkumā — berze).',
      'Leņķiskais ātrums ω = 2π / T = 2πf (rad/s), un saistība ar lineāro ātrumu ir v = ω · R.',
    ],
  },
  {
    keys: ['svira', 'trisis', 'slipa plakn', 'speka moments', 'moments', 'plecs', 'vienkarsie mehanism'],
    title: 'Vienkāršie mehānismi un spēka moments',
    l: [
      'Vienkāršie mehānismi (svira, trīsis, slīpā plakne) ļauj iegūt spēkā, taču tikpat reižu jāzaudē ceļā — darbs bez berzes paliek tas pats (mehānikas zelta likums).',
      'Spēka moments M = F · d, kur d ir spēka plecs (perpendikulārais attālums no ass līdz spēka darbības līnijai). Svira ir līdzsvarā, ja F₁·d₁ = F₂·d₂.',
      'Nekustīgs trīsis maina tikai spēka virzienu, bet kustīgs trīsis dod 2 reizes lielāku spēka ieguvumu.',
    ],
  },
  {
    keys: ['kulon', 'ladin', 'elektrostat', 'kondensator', 'kapacitat', 'elektriskais lauks', 'elektrizacij'],
    title: 'Elektrostatika un Kulona likums',
    l: [
      'Elektriskie lādiņi ir pozitīvi (+) un negatīvi (−): vienādzīmes lādiņi atgrūžas, pretējie pievelkas. Lādiņu mēra kulonos (C).',
      'Kulona likums nosaka spēku starp diviem punktveida lādiņiem: F = k · |q₁·q₂| / r², kur k ≈ 9·10⁹ N·m²/C².',
      'Elektriskā lauka intensitāte E = F / q (N/C jeb V/m). Kondensators uzkrāj lādiņu un enerģiju: kapacitāte C = q / U (farados F), enerģija W = CU² / 2.',
    ],
  },
  {
    keys: ['interferenc', 'difrakcij', 'rezonans', 'dopler', 'polarizac', 'koherent'],
    title: 'Viļņu parādības: interference, difrakcija, rezonanse',
    l: [
      'Interference ir divu koherentu viļņu pārklāšanās, kur tie vietām pastiprinās un vietām dzēšas. Difrakcija ir viļņu apliekšanās ap šķēršļiem.',
      'Rezonanse iestājas, kad ārējā spēka frekvence sakrīt ar sistēmas pašsvārstību frekvenci — tad amplitūda strauji pieaug (piem., šūpojot šūpoles pareizā ritmā).',
      'Doplera efekts: skaņas vai gaismas frekvence mainās, ja avots un novērotājs tuvojas vai attālinās (tāpēc sirēnas tonis krītas, mašīnai pabraucot garām).',
    ],
  },
  {
    keys: ['atom', 'kodol', 'radioaktiv', 'pussabruk', 'izotop', 'fotoefekt', 'kvant', 'foton', 'elektron', 'proton', 'neitron', 'kodolreakc'],
    title: 'Atoma un kodolfizika',
    l: [
      'Atoms sastāv no pozitīva kodola (protoni + neitroni) un elektroniem apkārt tam. Protonu skaits nosaka ķīmisko elementu.',
      'Radioaktivitāte ir nestabilu kodolu patvaļīga sabrukšana (α, β, γ starojums). Pussabrukšanas periods T_½ ir laiks, kurā sabrūk puse no sākotnējiem kodoliem.',
      'Fotoefekts parāda gaismas kvantu dabu: katram fotonam ir enerģija E = h · f (Planka konstante h ≈ 6,63·10⁻³⁴ J·s). Kodolenerģija saistīta ar E = Δm · c².',
    ],
  },
  {
    keys: ['visas formulas', 'kadas formulas', 'formulu sarakst', 'galvenas formulas'],
    title: 'Galvenās fizikas formulas',
    l: [
      'Mehānika: v = s/t, a = Δv/t, F = m·a, F_sm = m·g, p = m·v, ρ = m/V, p = F/S, A = F·s, P = A/t, E_k = mv²/2, E_p = mgh.',
      'Siltums un gāze: Q = cmΔt, T = t + 273, pV = νRT, U = (i/2)νRT, ΔU = Q + A. Elektrība: I = U/R, P = U·I.',
      'Viļņi un optika: f = 1/T, v = λf, 1/F = 1/d + 1/f. Vari arī ierakstīt uzdevumu ar skaitļiem, un es parādīšu risinājumu pa soļiem!',
    ],
  },
  ...lesson2TutorEntries,
  ...extraTutorEntries,
];

function entryNorm(e: TutorEntry): string {
  return calc.strip(`${e.title} ${e.keys.join(' ')}`);
}

function lookupRanked(text: string): { entry: TutorEntry; score: number }[] {
  const norm = calc.strip(text);
  const words = norm.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
  const scored: { entry: TutorEntry; score: number }[] = [];

  for (const e of tutorKB) {
    let sc = 0;
    const titleNorm = calc.strip(e.title);

    for (const k of e.keys) {
      const kNorm = calc.strip(k);
      if (calc.kwHit(norm, kNorm)) {
        sc += kNorm.includes(' ') ? 5 : 3;
        if (titleNorm.includes(kNorm)) sc += 2;
      }
    }

    if (sc === 0 && words.length) {
      const eText = `${entryNorm(e)} ${calc.strip(e.l[0])}`;
      const eWords = eText.split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
      for (const w of words) {
        if (w.length < 4) continue;
        const stem = w.slice(0, Math.min(w.length, 5));
        if (e.keys.some((k) => {
          const kn = calc.strip(k);
          return kn.startsWith(stem) || w.startsWith(kn.slice(0, Math.min(kn.length, 4)));
        })) {
          sc += 1.5;
        } else if (eWords.some((ew) => ew.slice(0, 4) === w.slice(0, 4))) {
          sc += 0.5;
        }
      }
    }

    if (sc > 0) scored.push({ entry: e, score: sc });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

function matchingFormulasHint(norm: string): string {
  const wantsFormula = /formula|aprekina|rekin|izrekin|atrast|mervienib|ka dabut/.test(norm);
  if (!wantsFormula) return '';
  const hits = calc.formulas.filter((f) => {
    const fn = calc.strip(f.name);
    if (norm.includes(fn.slice(0, 4))) return true;
    return Object.values(f.kw).some((kws) => kws.some((k) => calc.kwHit(norm, k)));
  });
  if (!hits.length) return '';
  return (
    '<br><span class="muted">Formulas: ' +
    hits
      .slice(0, 2)
      .map((f) => `<code>${esc(Object.values(f.eq)[0])}</code> (${esc(f.name)})`)
      .join('<i class="sep" aria-hidden="true"></i>') +
    '</span>'
  );
}

export function renderTutorView(root: HTMLElement): void {
  store.visit({ route: 'skolotajs', title: 'Skolotājs' });
  const s = store.get();
  let level = s.tutorLevel || 2;
  let pending: NumQuestion | null = null;
  let attempts = 0;
  let hints = 0;
  let lastF: string | null = null;

  root.innerHTML =
    '<div class="page-head"><h1>Fizikas skolotājs</h1><p>Uzdod jautājumu par fiziku saviem vārdiem vai ieraksti uzdevumu ar skaitļiem (piem., „Auto brauc 20 m/s 10 s. Cik liels ir ceļš?”). Skolotājs palīdzēs soli pa solim.</p></div>' +
    `<div class="card"><div class="row between"><div class="chips" id="lv"></div><button class="btn sm" id="tr">${icon('target', 15)} Treniņuzdevums</button></div><div class="chat"><div class="msgs" id="ms"></div>` +
    '<div class="chips" id="sg"></div><div class="chat-in"><input type="text" id="in" placeholder="Raksti jautājumu vai uzdevumu…" autocomplete="off"><button class="btn primary" id="go">Sūtīt</button></div></div></div>' +
    '<p class="muted mt">Skolotājs darbojas bez interneta, atpazīst dažādus jautājumu formulējumus un risina teksta uzdevumus ar formulām.</p>';

  const ms = $<HTMLElement>('#ms', root)!;
  const inp = $<HTMLInputElement>('#in', root)!;

  function add(who: 'me' | 'bot', html: string): HTMLElement {
    const d = document.createElement('div');
    d.className = `msg ${who}`;
    d.innerHTML = html;
    ms.appendChild(d);
    ms.scrollTop = ms.scrollHeight;
    return d;
  }

  function renderLevels(): void {
    $<HTMLElement>('#lv', root)!.innerHTML = ['Vienkārši', 'Vidēji', 'Dziļāk']
      .map((n, k) => `<button class="chip ${level === k + 1 ? 'on' : ''}" data-l="${k + 1}">${n}</button>`)
      .join('');
  }
  renderLevels();

  $<HTMLElement>('#lv', root)!.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-l]');
    if (!b || !b.dataset.l) return;
    level = Number(b.dataset.l);
    s.tutorLevel = level;
    store.save();
    renderLevels();
  };

  const suggestions = [
    'Kas ir ātrums?',
    'Kāda atšķirība starp masu un svaru?',
    'Kāpēc priekšmeti krīt uz leju?',
    'Auto brauc 20 m/s 10 s. Cik liels ir ceļš?',
    'Ķermeņa masa 5 kg, paātrinājums 3 m/s². Cik liels ir spēks?',
  ];
  $<HTMLElement>('#sg', root)!.innerHTML = suggestions.map((x) => `<button class="chip">${esc(x)}</button>`).join('');
  $<HTMLElement>('#sg', root)!.onclick = (e) => {
    const b = (e.target as Element).closest('.chip');
    if (b) {
      inp.value = b.textContent || '';
      send();
    }
  };

  function newTask(): void {
    pending = lastF && gens[lastF] && Math.random() < 0.7 ? gens[lastF](Math.random) : tasks.random();
    attempts = 0;
    hints = 0;
    add(
      'bot',
      `<b>Treniņuzdevums:</b><br>${esc(pending.q)}<br><span class="muted">Ieraksti atbildi (tikai skaitli). Ja neprodi, uzraksti „palīdzi”.</span>`
    );
  }

  function solveMsg(c: AnalyseCandidate): void {
    const f = c.f;
    const others = Object.keys(f.vars).filter((k) => k !== c.u);
    const guide =
      `<b>Kā domāt par šo uzdevumu:</b><ol><li>Ko meklējam? <b>${esc(f.vars[c.u].name)} (${esc(f.vars[c.u].sym)})</b></li>` +
      `<li>Ko zinām? ${others.map((k) => `${esc(f.vars[k].sym)} = ${fmt(c.inp[k].value)} ${esc(c.inp[k].unit)}`).join(', ')}</li>` +
      `<li>Kura formula saista šos lielumus? Tā ir saistīta ar tēmu „${esc(f.name)}”.</li>` +
      `<li>Vai visi lielumi ir SI vienībās? Ja nē, vispirms pārrēķini.</li></ol>Pamēģini pats, tad pārbaudi:`;
    const el = add('bot', `${guide}<br><button class="btn sm">Rādīt risinājumu</button>`);
    $<HTMLButtonElement>('button', el)!.onclick = (ev) => {
      const r = calc.solve(f.id, c.u, c.inp);
      (ev.target as HTMLElement).remove();
      el.insertAdjacentHTML(
        'beforeend',
        r.ok ? `<ol>${r.steps.map((x) => `<li>${x}</li>`).join('')}</ol>` : `<p class="no">${esc(r.error)}</p>`
      );
      ms.scrollTop = ms.scrollHeight;
    };
    if (f.id === 'speed' || f.id === 'force' || f.id === 'work' || f.id === 'power' || f.id === 'ek' || f.id === 'ohm') {
      lastF = f.id;
    }
  }

  function showEntry(entry: TutorEntry, norm: string, alsoEntry?: TutorEntry): void {
    const extraFormula = matchingFormulasHint(norm);
    const el = add(
      'bot',
      `<b>${esc(entry.title)}</b><br>${esc(entry.l[level - 1])}${extraFormula}${
        level < 3 ? "<br><span class='muted'>Ja vajag dziļāk, pārslēdz līmeni uz „Dziļāk”.</span>" : ''
      }${alsoEntry ? `<div class="chips mt"><button class="chip" data-also="1">Skatīt arī: ${esc(alsoEntry.title)}</button></div>` : ''}`
    );
    if (alsoEntry) {
      el.querySelector('[data-also]')?.addEventListener('click', () => showEntry(alsoEntry, norm));
    }
  }

  function send(): void {
    const text = inp.value.trim();
    if (!text) return;
    inp.value = '';
    add('me', esc(text));
    store.flag('tutor', 5, 'skolotājs');

    if (pending) {
      if (/nezinu|palidz|palīdz|padoms|hint|nesaprotu/i.test(text)) {
        hints++;
        if (hints === 1) {
          const fname = calc.formulas.find((x) => x.id === pending?.formula)?.name || 'formulām';
          add('bot', `Padoms: sāc ar to, ko meklē, un pieraksti formulu. Šis uzdevums ir par tēmu: <b>${esc(fname)}</b>. Pārbaudi mērvienības!`);
        } else {
          add('bot', `Lūk, risinājums: <b>${esc(pending.explain)}</b>`);
          pending = null;
        }
        return;
      }
      const r = tasks.check(pending, text);
      if (!r.bad) {
        if (r.ok) {
          add('bot', `<span class="ok">✓ Pareizi!</span> ${esc(pending.explain)}`);
          const st = store.get();
          st.solved++;
          store.addXP(3, 'uzdevums');
          lastF = pending.formula || lastF;
          pending = null;
        } else {
          attempts++;
          if (attempts >= 2) {
            add('bot', `<span class="no">× Vēl ne.</span> Apskatīsim kopā: <b>${esc(pending.explain)}</b>`);
            pending = null;
          } else {
            add('bot', `<span class="no">× Nav gluži.</span> ${esc(tasks.hint(pending, r.x))} Mēģini vēlreiz!`);
          }
        }
        return;
      }
    }

    const norm = calc.strip(text);

    if (/^(sveik|cau|labrit|labdien|labvakar|hi|hello)\b/.test(norm)) {
      add('bot', 'Sveiks! Pajautā man jebko par fiziku (piem., ātrums, spēks, spiediens, elektrība, enerģija, gaisma) vai ieraksti uzdevumu ar skaitļiem.');
      return;
    }
    if (/^(paldies|super|for|labi|ok)\b/.test(norm)) {
      add('bot', 'Prieks palīdzēt! Ja ir vēl kāds jautājums vai gribi treniņuzdevumu, droši raksti.');
      return;
    }
    if (/ko tu mak|ka tu strad|ko vari|palidzib/.test(norm)) {
      add(
        'bot',
        'Es protu divas lietas: <b>1)</b> izskaidrot skolas fizikas tēmas un formulas 3 līmeņos; <b>2)</b> atpazīt teksta uzdevumus ar skaitļiem un mērvienībām (piem., <i>„Auto brauc 20 m/s 10 s”</i>) un parādīt risinājumu pa soļiem.'
      );
      return;
    }

    const a = calc.analyse(text);
    if (a && a.cands.length) {
      if (a.cands[0].hit) {
        solveMsg(a.cands[0]);
        return;
      }
      if (a.cands.length === 1 && a.ex.length === Object.keys(a.cands[0].f.vars).length - 1) {
        solveMsg(a.cands[0]);
        return;
      }
      const el = add(
        'bot',
        `Es atradu skaitļus: ${a.ex.map((e) => esc(`${fmt(e.value)} ${e.unit}`)).join(', ')}. Izvēlies, ko aprēķināt:` +
          `<div class="chips mt">${a.cands
            .slice(0, 4)
            .map(
              (c, idx) =>
                `<button class="chip" data-cand="${idx}">${esc(c.f.vars[c.u].name)} (${esc(c.f.eq[c.u])})</button>`
            )
            .join('')}</div>`
      );
      el.addEventListener('click', (ev) => {
        const b = (ev.target as Element).closest<HTMLElement>('[data-cand]');
        if (!b) return;
        const cand = a.cands[Number(b.dataset.cand)];
        if (cand) solveMsg(cand);
      });
      return;
    }
    if (a && a.ex.length >= 2) {
      add(
        'bot',
        `Es atradu skaitļus: ${a.ex.map((e) => esc(`${fmt(e.value)} ${e.unit}`)).join(', ')}, bet neatradu formulu ar tieši šīm mērvienībām. Pārbaudi vienības vai izvēlies tēmu zemāk.`
      );
      return;
    }

    const ranked = lookupRanked(text);
    if (ranked.length && ranked[0].score >= 2) {
      const second = ranked.length >= 2 && ranked[1].score >= 3 ? ranked[1].entry : undefined;
      showEntry(ranked[0].entry, norm, second);
      return;
    }

    if (ranked.length) {
      const picks = ranked.slice(0, 4);
      const el = add(
        'bot',
        'Vai domāji kādu no šīm tēmām? Klikšķini, lai atvērtu skaidrojumu:' +
          `<div class="chips mt">${picks
            .map((p, idx) => `<button class="chip" data-pick="${idx}">${esc(p.entry.title)}</button>`)
            .join('')}</div>`
      );
      el.addEventListener('click', (ev) => {
        const b = (ev.target as Element).closest<HTMLElement>('[data-pick]');
        if (!b) return;
        const chosen = picks[Number(b.dataset.pick)];
        if (chosen) showEntry(chosen.entry, norm);
      });
      return;
    }

    const quickTopics = [
      'Ātrums un vienmērīga kustība',
      'Spēks un Ņūtona 2. likums',
      'Masa un svars',
      'Enerģija un tās nezūdamība',
      'Elektrība un Oma likums',
      'Siltums un termodinamika',
      'Galvenās fizikas formulas',
    ];
    const el = add(
      'bot',
      'Šo formulējumu vēl neatpazinu. Vari pārfrāzēt īsāk, ierakstīt uzdevumu ar skaitļiem (piem., <code>10 kg 2 m/s²</code>) vai izvēlēties tēmu:' +
        `<div class="chips mt">${quickTopics
          .map((t) => `<button class="chip" data-topic="${esc(t)}">${esc(t)}</button>`)
          .join('')}</div>`
    );
    el.addEventListener('click', (ev) => {
      const b = (ev.target as Element).closest<HTMLElement>('[data-topic]');
      if (!b) return;
      const found = tutorKB.find((x) => x.title === b.dataset.topic);
      if (found) showEntry(found, norm);
    });
  }

  $<HTMLButtonElement>('#go', root)!.onclick = send;
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') send();
  });
  $<HTMLButtonElement>('#tr', root)!.onclick = newTask;
  add('bot', 'Sveiks! Es esmu tavs fizikas skolotājs. Pajautā par jebkuru tēmu saviem vārdiem vai ieraksti uzdevumu ar skaitļiem!');
}
