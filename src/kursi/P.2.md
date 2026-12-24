# P.2 Elektrība un viļņi

Temata mērķis: aprēķināt sarežģītākas elektriskās ķēdes, lasīt elementu raksturlīknes un izskaidrot Doplera efektu un stāvviļņus.

## Nodarbību saturs

### 1. Strāvas blīvums

**Mērķis.** Aprēķināt, cik stipri strāva noslogo vadu.

10 A strāva resnam kabelim ir nieks, bet tievs vads no tās pārkarst. Vada noslodzi raksturo **strāvas blīvums** j: strāvas stiprums uz šķērsgriezuma laukuma vienību. Praksē to mēra A/mm².

$$j = \frac{I}{S}, \qquad j = e n v$$

Otrā formula saista strāvas blīvumu ar elektronu koncentrāciju n un to virzītās kustības ātrumu v, e ir elektrona lādiņš.

**Drošība.** Jo lielāks strāvas blīvums, jo vairāk vads silst. Tāpēc jaudīgām ierīcēm vajag resnākus vadus, un aiz tieva pagarinātāja nedrīkst slēgt vairākus sildītājus.

**Piemērs.** Vara vadā ar S = 1,5 mm² plūst 15 A: j = 10 A/mm² = 10⁷ A/m². Varā n ≈ 8,5·10²⁸ m⁻³, tāpēc v = 10⁷ / (1,6·10⁻¹⁹ · 8,5·10²⁸) ≈ 0,7 mm/s. Elektroni virzās ļoti lēni.

**Uzdevumi ar atbildēm.**

1. Vadā ar šķērsgriezumu 2,5 mm² plūst 10 A strāva. Kāds ir strāvas blīvums A/mm²? (4 A/mm².)

2. Vadā pieļaujamais strāvas blīvums ir 5 A/mm², vajadzīgā strāva 20 A. Kāds ir mazākais šķērsgriezums? (4 mm².)

3. Kā mainās strāvas blīvums, ja vada diametru samazina 2 reizes, bet strāvu nemaina? (Pieaug 4 reizes.)

**Pārbaudi sevi.** (1) Ko raksturo strāvas blīvums? (Strāvas stiprumu uz šķērsgriezuma laukuma vienību.) (2) Kāpēc tievs vads pie lielas strāvas ir bīstams? (Strāvas blīvums ir liels, vads pārkarst un var aizdegties.)

**Papilduzdevumi.**

1. Drošinātāja stieplītes šķērsgriezums ir 0,1 mm², tā izkūst pie 60 A/mm². Pie kādas strāvas tas notiek? (6 A.)

2. Divi vienāda materiāla vadi saslēgti virknē, viens ir 3 reizes resnāks pēc laukuma. Kurā strāvas blīvums ir lielāks? (Tievākajā, tur tas ir 3 reizes lielāks.)

### 2. Kirhofa likumi

**Mērķis.** Aprēķināt strāvas sazarotā ķēdē ar vairākiem avotiem.

Ja ķēdē ir vairāki avoti dažādos zaros, ar virknes un paralēlā slēguma formulām nepietiek. Tad lieto divus Kirhofa likumus.

**Pirmais likums jeb mezglu likums.** **Mezgls** ir vieta, kur satiekas vismaz trīs vadi. Cik liela strāva mezglā ieplūst, tik liela arī izplūst. Tas izriet no lādiņa nezūdamības.

**Otrais likums jeb kontūru likums.** **Kontūrs** ir jebkurš noslēgts ceļš ķēdē. Apejot kontūru, spriegumu kritumu summa ir vienāda ar EDS summu. Tas izriet no enerģijas nezūdamības.

$$\sum I_{ie} = \sum I_{iz}, \qquad \sum I R = \sum \mathcal{E}$$

**Kā rēķināt.**

- Izvēlies strāvu virzienus, kaut vai uz labu laimi.
- Uzraksti pirmo likumu mezglam un otro likumu katram neatkarīgam kontūram.
- IR un EDS ņem ar plus zīmi, ja to virziens sakrīt ar apejas virzienu, citādi ar mīnus zīmi.
- Atrisini vienādojumu sistēmu. Ja strāva ir negatīva, tā patiesībā plūst pretēji.

**Piemērs.** Divi avoti paralēli baro rezistoru R = 8 Ω. Pirmajā zarā ir ℰ₁ = 12 V un R₁ = 2 Ω, otrajā ℰ₂ = 6 V un R₂ = 2 Ω. Vienādojumi: I₁ + I₂ = I; 2I₁ + 8I = 12; 2I₂ + 8I = 6. Atrisinājums: I₁ = 2 A, I₂ = −1 A, I = 1 A. Mīnus nozīmē, ka otrais avots nevis dod strāvu, bet uzlādējas.

**Uzdevumi ar atbildēm.**

1. Mezglā ieplūst 5 A strāva, pa vienu no diviem zariem izplūst 2 A. Kāda strāva izplūst pa otru zaru? (3 A.)

2. Kontūrā virknē saslēgts 9 V avots un 2 Ω un 4 Ω rezistori. Kāda ir strāva? (1,5 A.)

3. Divi avoti 12 V un 4,5 V saslēgti pretēji, kopējā pretestība ir 3 Ω. Kāda ir strāva? (2,5 A.)

**Pārbaudi sevi.** (1) Kurš nezūdamības likums ir mezglu likuma pamatā? (Lādiņa nezūdamības likums.) (2) Ko nozīmē negatīva strāvas vērtība atrisinājumā? (Strāva plūst pretēji izvēlētajam virzienam.)

**Papilduzdevumi.**

1. Mezglā satiekas četri vadi. Pa diviem ieplūst 1,5 A un 0,5 A, pa trešo izplūst 1,2 A. Kāda strāva izplūst pa ceturto? (0,8 A.)

2. Divi avoti 6 V un 3 V saslēgti virknē vienā virzienā, kopējā pretestība ir 18 Ω. Kāda ir strāva? (0,5 A.)

### 3. Voltampēru raksturlīkne

**Mērķis.** No grafika noteikt, kā elements vada strāvu.

**Voltampēru raksturlīkne** ir grafiks, kas parāda, kā strāva I caur elementu ir atkarīga no sprieguma U uz tā. Lai to iegūtu, spriegumu maina pa soļiem un katru reizi nolasa voltmetru un ampērmetru.

**Tipiskas līknes.**

- **Rezistors**: taisne caur nulli, jo spēkā Oma likums. Jo stāvāka taisne, jo mazāka pretestība.
- **Kvēlspuldze**: līkne kļūst lēzenāka, jo kvēldiegs sakarst un tā pretestība pieaug.
- **Diode**: caurlaides virzienā strāva strauji pieaug tikai virs noteikta sprieguma, silīcija diodei ap 0,7 V. Pretējā virzienā strāvas gandrīz nav.

Pretestību jebkurā punktā aprēķina pēc formulas

$$R = \frac{U}{I}$$

**Piemērs.** Mirdzdiodi ar 2 V spriegumu un 20 mA strāvu pieslēdz 5 V avotam. Virknē vajag rezistoru, uz kura paliek 3 V: R = 3 / 0,02 = 150 Ω. Bez rezistora strāva kļūtu pārāk liela un diode sadegtu.

**Uzdevumi ar atbildēm.**

1. Rezistora raksturlīkne iet caur punktu 6 V un 0,3 A. Kāda ir rezistora pretestība? (20 Ω.)

2. Kvēlspuldzei pie 1 V strāva ir 0,1 A, pie 6 V tā ir 0,3 A. Kāda ir pretestība abos gadījumos? (10 Ω; 20 Ω.)

3. Kāpēc kvēlspuldzes raksturlīkne nav taisne? (Kvēldiegs sakarst, un tā pretestība pieaug.)

**Pārbaudi sevi.** (1) Kāda ir rezistora voltampēru raksturlīkne? (Taisne caur koordinātu sākumpunktu.) (2) Kāpēc mirdzdiodei virknē slēdz rezistoru? (Lai ierobežotu strāvu.)

**Papilduzdevumi.**

1. Mirdzdiodei vajag 3 V un 10 mA, avots dod 9 V. Kāds rezistors jāslēdz virknē? (600 Ω.)

2. Divu rezistoru raksturlīknes ir taisnes, pirmā ir stāvāka (I uz vertikālās ass). Kuram ir lielāka pretestība? (Otrajam, tā taisne ir lēzenāka.)

### 4. Doplera efekts

**Mērķis.** Izskaidrot, kāpēc garām braucošas sirēnas skaņa mainās.

Kad ātrā palīdzība tuvojas, sirēna skan augstāk, bet attālinoties zemāk. **Doplera efekts** ir uztvertās frekvences maiņa, ko izraisa viļņu avota vai novērotāja kustība. Avots, kas tuvojas, it kā dzenas pakaļ saviem viļņiem, tāpēc tie priekšā ir saspiesti un viļņa garums ir mazāks.

$$\nu = \nu_0 \frac{v}{v \mp v_a}$$

Šeit v ir skaņas ātrums, vₐ ir avota ātrums. Mīnus zīmi lieto, ja avots tuvojas, plus zīmi, ja attālinās. Ja kustas novērotājs ar ātrumu vₙ, frekvence tuvojoties ir ν₀(v + vₙ)/v.

**Gaisma.** Efekts ir līdzīgs. Ja zvaigzne vai galaktika attālinās, tās spektra līnijas nobīdās uz sarkano pusi. Tā ir **sarkanā nobīde**. Ja ātrums ir daudz mazāks par c, tad Δλ/λ ≈ v/c.

**Lietojums.** Policijas radars, asins plūsmas ātruma mērīšana ar ultraskaņu, lietus mākoņu ātrums laika ziņu radarā, citu zvaigžņu planētu meklēšana.

**Piemērs.** Sirēna 700 Hz, automašīna brauc ar 20 m/s, skaņas ātrums 340 m/s. Tuvojoties ν = 700 · 340 / 320 ≈ 744 Hz, attālinoties ν = 700 · 340 / 360 ≈ 661 Hz.

**Uzdevumi ar atbildēm.**

1. Vilciens tuvojas ar 34 m/s, tā taure skan ar 500 Hz (skaņas ātrums 340 m/s). Kādu frekvenci dzird cilvēks uz perona? (Aptuveni 556 Hz.)

2. Velosipēdists ar 17 m/s brauc pretim nekustīgai 400 Hz sirēnai (skaņas ātrums 340 m/s). Kādu frekvenci viņš dzird? (420 Hz.)

3. Galaktikas spektra līnija 500 nm ir nobīdīta uz 505 nm. Kādu daļu no gaismas ātruma veido galaktikas ātrums? (0,01.)

**Pārbaudi sevi.** (1) Kā mainās dzirdamā frekvence, ja skaņas avots attālinās? (Tā samazinās.) (2) Ko nozīmē sarkanā nobīde galaktikas spektrā? (Galaktika no mums attālinās.)

**Papilduzdevumi.**

1. Vai šoferis dzird savas mašīnas sirēnas toni maināmies, ja brauc vienmērīgi? (Nē, viņš kustas kopā ar avotu.)

2. Vilciens attālinās ar 34 m/s, taure skan ar 500 Hz, skaņas ātrums 340 m/s. Kādu frekvenci dzird cilvēks uz perona? (Aptuveni 455 Hz.)

### 5. Stāvviļņi. Stīgas svārstības

**Mērķis.** Aprēķināt stīgas un gaisa staba pašfrekvences.

**Stāvvilnis** rodas, ja pretī viens otram iet divi vienādi viļņi, piemēram, vilnis un tā atstarojums no stīgas gala. Tas nekur neskrien, katrs punkts svārstās uz vietas. Punktus, kas nekustas, sauc par **mezgliem**, bet vietas ar lielāko amplitūdu par **blīzumiem**. Attālums starp blakus mezgliem ir puse viļņa garuma.

**Stīga.** Abi tās gali ir nostiprināti, tāpēc tajos ir mezgli. Stīgas garumā jāietilpst veselam skaitam pusviļņu:

$$l = n\frac{\lambda}{2}, \qquad \nu_n = \frac{n v}{2l}, \qquad n = 1, 2, 3, \ldots$$

Zemākā frekvence (n = 1) ir **pamattonis**, pārējās ir **virstoņi**. No virstoņu sajaukuma ir atkarīgs skaņas tembrs, tāpēc ģitāra un vijole skan atšķirīgi.

**Gaisa stabs caurulē.** Vienā galā slēgtai caurulei slēgtajā galā ir mezgls, vaļējā galā blīzums, un pamattonis ir ν₁ = v/(4l). Tāpēc garākas ērģeļu stabules skan zemāk.

**Piemērs.** Ģitāras stīga 0,65 m, viļņa ātrums tajā 286 m/s: ν₁ = 286 / 1,3 = 220 Hz. Virstoņi ir 440 Hz, 660 Hz un tā tālāk.

**Uzdevumi ar atbildēm.**

1. Stīgas garums ir 0,5 m, viļņa ātrums tajā 200 m/s. Kāda ir pamattoņa frekvence? (200 Hz.)

2. Attālums starp blakus mezgliem stāvvilnī ir 15 cm. Kāds ir viļņa garums centimetros? (30 cm.)

3. Vienā galā slēgtas caurules garums ir 0,85 m, skaņas ātrums 340 m/s. Kāda ir pamattoņa frekvence? (100 Hz.)

**Pārbaudi sevi.** (1) Kas ir stāvviļņa mezgls? (Punkts, kas nesvārstās.) (2) Kāpēc, piespiežot ģitāras stīgu pie grifa, tonis kļūst augstāks? (Svārstās īsāka stīga, tāpēc frekvence ir lielāka.)

**Papilduzdevumi.**

1. Mikroviļņu krāsnī karstie punkti ir ik pēc 6 cm, frekvence 2,45 GHz. Kāds iznāk gaismas ātrums? (Aptuveni 2,94 · 10⁸ m/s.)

2. Stīgas pamattonis ir 110 Hz. Kāda ir trešās harmonikas (n = 3) frekvence? (330 Hz.)
