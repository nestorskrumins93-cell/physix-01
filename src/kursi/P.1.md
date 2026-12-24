# P.1 Mehānika un vielas

Temata mērķis: papildināt skolas mehāniku ar cietvielu izturību, ķermeņu rotāciju, šķidrumu plūsmu un virsmas parādībām.

## Nodarbību saturs

### 1. Cietvielu izturība. Junga modulis

**Mērķis.** Aprēķināt, cik ļoti materiāls pagarinās un kad tas pārtrūkst.

Resna trose iztur vairāk nekā tieva, tāpēc materiālus salīdzina nevis pēc spēka, bet pēc spēka uz laukuma vienību. **Mehāniskais spriegums** σ ir stiepes spēks, dalīts ar šķērsgriezuma laukumu. To mēra paskālos. **Relatīvais pagarinājums** ε parāda, kādu daļu no sākotnējā garuma veido pagarinājums.

$$\sigma = \frac{F}{S}, \qquad \varepsilon = \frac{\Delta l}{l_0}, \qquad \sigma = E\varepsilon$$

Pēdējā formula ir Huka likums materiālam. E ir **Junga modulis**: jo tas lielāks, jo stingrāks materiāls. Tēraudam E ≈ 200 GPa, alumīnijam ≈ 70 GPa, gumijai tikai ap 0,01 GPa.

**Robežas.** Kamēr spriegums ir mazs, deformācija ir elastīga. Virs **tecēšanas robežas** materiāls paliek deformēts, bet pie **izturības robežas** tas pārtrūkst. Inženieri konstrukcijas veido ar vairākkārtēju rezervi.

**Piemērs.** 2 m gara tērauda stieple, S = 1 mm², F = 100 N: σ = 100 / 10⁻⁶ = 10⁸ Pa, ε = 10⁸ / (2·10¹¹) = 0,0005, Δl = 1 mm.

**Uzdevumi ar atbildēm.**

1. Stieni ar šķērsgriezumu 2 cm² stiepj ar 10 kN lielu spēku: σ = 5·10⁷ Pa.

2. 4 m garā alumīnija stieplē (E = 70 GPa) spriegums ir 35 MPa: Δl = 2 mm.

3. Kā mainās mehāniskais spriegums, ja stieples diametru palielina 2 reizes? (Samazinās 4 reizes.)

**Pārbaudi sevi.** (1) Ko raksturo Junga modulis? (Materiāla stingrību jeb pretošanos elastīgai deformācijai.) (2) Kas notiek ar materiālu virs tecēšanas robežas? (Tas paliek deformēts arī pēc slodzes noņemšanas.)

**Papilduzdevumi.**

1. Troses izturības robeža ir 500 MPa, šķērsgriezums 20 mm². Kāds spēks to pārrauj? (10 kN.)

2. Stieņa sākotnējais garums ir 5 m, pagarinājums 1 mm. Kāds ir relatīvais pagarinājums? (0,0002.)

### 2. Inerces moments

**Mērķis.** Saprast, kāpēc vienus ķermeņus iegriezt ir grūtāk nekā citus.

Taisnā kustībā ķermeņa inerci raksturo masa. Rotācijā svarīgi ir arī tas, cik tālu masa atrodas no ass. **Inerces moments** J ir visu ķermeņa daļiņu masu un to attāluma kvadrātu reizinājumu summa. Mērvienība ir kg·m².

$$J = \sum m_i r_i^2, \qquad M = J\varepsilon, \qquad E_k = \frac{J\omega^2}{2}$$

Otrā formula ir Ņūtona otrais likums rotācijai: spēka moments M piešķir ķermenim **leņķisko paātrinājumu** ε (rad/s²).

**Biežāk lietotie inerces momenti** (ass iet caur centru):

- tievai stīpai: J = mR²
- diskam vai cilindram: J = mR²/2
- lodei: J = 2mR²/5
- tievam stienim: J = ml²/12

**Sacensības uz slīpas virsmas.** Stīpa, disks un lode ripo lejup vienlaikus. Pirmā finišē lode, pēdējā stīpa. Stīpai masa ir vistālāk no ass, tāpēc lielāka daļa enerģijas aiziet rotācijai. Masa un rādiuss rezultātu neietekmē.

**Piemērs.** Disks, m = 2 kg, R = 0,5 m: J = 0,25 kg·m². Ja M = 0,5 N·m, tad ε = 2 rad/s². Pēc 5 s ω = 10 rad/s un Ek = 12,5 J.

**Uzdevumi ar atbildēm.**

1. Tievas stīpas masa ir 1 kg, rādiuss 0,3 m: J = 0,09 kg·m².

2. Viendabīga diska masa ir 4 kg, rādiuss 0,2 m: J = 0,08 kg·m².

3. Spararata inerces moments ir 0,1 kg·m², leņķiskais ātrums 20 rad/s. Kāda ir tā kinētiskā enerģija? (20 J.)

**Pārbaudi sevi.** (1) No kā atkarīgs inerces moments? (No masas un tās attāluma līdz rotācijas asij.) (2) Kas pa slīpu virsmu noripo ātrāk: stīpa vai disks? (Disks.)

**Papilduzdevumi.**

1. Kā mainās lodes inerces moments, ja tās rādiusu palielina 3 reizes, bet masu nemaina? (Pieaug 9 reizes.)

2. Ratam ar inerces momentu 0,4 kg·m² pieliek 2 N·m lielu spēka momentu. Kāds ir leņķiskais paātrinājums? (5 rad/s².)

### 3. Impulsa moments. Žiroskops

**Mērķis.** Lietot impulsa momenta nezūdamību un izskaidrot žiroskopa darbību.

**Impulsa moments** L raksturo rotējoša ķermeņa kustības daudzumu. Mērvienība ir kg·m²/s. Otro formulu lieto mazam ķermenim, kas kustas pa riņķa līniju.

$$L = J\omega, \qquad L = mvr$$

**Nezūdamības likums.** Ja ārējo spēku moments ir nulle, impulsa moments nemainās: J₁ω₁ = J₂ω₂. Daiļslidotāja piespiež rokas pie ķermeņa, inerces moments samazinās, un viņa griežas ātrāk. Tāpat paātrinās gāzu mākonis, kas saraujas un kļūst par zvaigzni.

**Žiroskops** ir ātri rotējošs ķermenis, kura ass var brīvi pagriezties. Lielā impulsa momenta dēļ ass saglabā virzienu telpā. Žiroskopus izmanto kuģu, lidmašīnu un kosmosa kuģu navigācijā. Telefonos ir sīki vibrējoši žiroskopi, kas nosaka pagriezienu.

**Precesija.** Ja uz žiroskopu darbojas smaguma spēka moments, tas uzreiz nekrīt, bet tā ass lēni apraksta konusu. Šo kustību redz arī vilciņam. Arī Zemes ass precesē, viens aplis ilgst ap 26 000 gadu.

**Piemērs.** Slidotājas inerces moments samazinās no 4 līdz 1,6 kg·m², sākumā viņa griežas ar 1 apgr./s. Beigās: 4 · 1 / 1,6 = 2,5 apgr./s.

**Uzdevumi ar atbildēm.**

1. 0,5 kg bumbiņa ar ātrumu 3 m/s kustas pa riņķa līniju, kuras rādiuss ir 0,4 m: L = 0,6 kg·m²/s.

2. Platformas inerces moments samazinās no 6 līdz 2 kg·m², sākumā tā griežas ar 1 rad/s: ω = 3 rad/s.

3. No kurienes slidotājai rodas papildu kinētiskā enerģija, kad viņa pievelk rokas? (Muskuļi veic darbu, velkot rokas tuvāk asij.)

**Pārbaudi sevi.** (1) Kad impulsa moments saglabājas? (Kad ārējo spēku moments ir nulle.) (2) Kāpēc žiroskopu izmanto navigācijā? (Tā ass saglabā virzienu telpā.)

**Papilduzdevumi.**

1. Diska inerces moments ir 0,2 kg·m², leņķiskais ātrums 15 rad/s. Kāds ir impulsa moments? (3 kg·m²/s.)

2. Kāpēc braucošs velosipēda rats krīt lēnāk nekā nekustīgs? (Rotējošam ratam ir impulsa moments, kas pretojas ass virziena maiņai.)

### 4. Bernulli likums

**Mērķis.** Saistīt šķidruma plūsmas ātrumu ar spiedienu.

**Plūsmas nepārtrauktība.** Cik šķidruma caurulē ieplūst, tik arī izplūst. Tāpēc šaurākā vietā plūsma ir ātrāka: S₁v₁ = S₂v₂.

**Bernulli likums** ir enerģijas nezūdamības likums plūstošam šķidrumam, ja berzi var neievērot:

$$p + \frac{\rho v^2}{2} + \rho g h = const$$

Horizontālā caurulē tas nozīmē: kur plūsma ir ātrāka, tur spiediens ir mazāks. To izmanto **pulverizatorā**, kur ātra gaisa strūkla rada zemāku spiedienu un iesūc šķidrumu, un plūsmas ātruma mērītājos. Stiprā vētrā virs jumta spiediens ir mazāks nekā zem tā, tāpēc jumtu var pacelt.

**Izplūde no tvertnes.** Ja caurums atrodas dziļumā h zem šķidruma virsmas, strūklas ātrums ir tāds pats kā brīvi krītošam ķermenim:

$$v = \sqrt{2gh}$$

**Piemērs.** Caurules laukums samazinās no 10 cm² līdz 5 cm², sākumā ūdens plūst ar 2 m/s. Šaurajā daļā v = 4 m/s, un spiediens tur ir mazāks par 1000 · (16 − 4) / 2 = 6000 Pa.

**Uzdevumi ar atbildēm.**

1. Caurules šķērsgriezums samazinās 3 reizes, platajā daļā ūdens plūst ar 1 m/s. Kāds ir ātrums šaurajā daļā? (3 m/s.)

2. Par cik kilopaskāliem šajā šaurajā daļā spiediens ir mazāks nekā platajā? (4 kPa.)

3. Tvertnē 0,8 m zem ūdens virsmas ir caurums (g = 10 m/s²). Ar kādu ātrumu izplūst ūdens? (4 m/s.)

**Pārbaudi sevi.** (1) Kur horizontālā caurulē spiediens ir mazākais? (Šaurākajā vietā, kur plūsma ir ātrākā.) (2) Kurš nezūdamības likums ir Bernulli likuma pamatā? (Enerģijas nezūdamības likums.)

**Papilduzdevumi.**

1. Kāpēc divas papīra lapas tuvojas viena otrai, ja starp tām pūš gaisu? (Starp lapām gaiss kustas ātrāk, tāpēc spiediens tur ir mazāks.)

2. Upes šķērsgriezums sašaurinājumā ir 2 reizes mazāks, pirms tā straume ir 0,5 m/s. Kāds ir straumes ātrums sašaurinājumā? (1 m/s.)

### 5. Viskozitāte

**Mērķis.** Aprakstīt iekšējo berzi šķidrumos un aprēķināt pretestības spēku.

Medus tek lēnāk nekā ūdens, jo tā slāņi stiprāk berzējas cits gar citu. Šo iekšējo berzi sauc par **viskozitāti**. To raksturo viskozitātes koeficients η (Pa·s).

$$F = \eta S \frac{\Delta v}{\Delta x}$$

S ir slāņu saskares laukums, Δv ir ātrumu starpība, Δx ir attālums starp slāņiem. Ūdenim 20 °C temperatūrā η ≈ 0,001 Pa·s, medum ap 10 Pa·s. Šķidrumu viskozitāte sasilstot samazinās, bet gāzu viskozitāte pieaug.

**Stoksa formula** dod pretestības spēku mazai lodītei, kas lēni kustas šķidrumā:

$$F = 6\pi\eta r v$$

Krītot lodīte paātrinās, līdz smaguma spēku līdzsvaro pretestības un Arhimēda spēks. Tad tā krīt vienmērīgi. No šī ātruma var noteikt viskozitāti.

**Plūsmas veidi.** Lēnā plūsmā slāņi nesajaucas, tā ir **lamināra**. Ātrā plūsmā rodas virpuļi, tā ir **turbulenta**.

**Piemērs.** Lodīte ar r = 1 mm eļļā (η = 1 Pa·s) krīt ar 0,01 m/s: F = 6π · 1 · 0,001 · 0,01 ≈ 1,9·10⁻⁴ N.

**Uzdevumi ar atbildēm.**

1. Plāksni ar laukumu 0,02 m² velk ar 0,5 m/s pa 1 mm biezu eļļas slāni (η = 0,1 Pa·s): F = 1 N.

2. Kā mainās Stoksa pretestības spēks, ja lodītes ātrumu palielina 3 reizes? (Pieaug 3 reizes.)

3. Kāpēc motoreļļa ziemā ir biezāka nekā vasarā? (Zemā temperatūrā šķidruma viskozitāte ir lielāka.)

**Pārbaudi sevi.** (1) Kādās mērvienībās mēra viskozitātes koeficientu? (Pa·s.) (2) Ar ko turbulenta plūsma atšķiras no lamināras? (Turbulentā plūsmā rodas virpuļi, slāņi sajaucas.)

**Papilduzdevumi.**

1. Kāpēc lodīte šķidrumā pēc brīža krīt vienmērīgi? (Smaguma spēku līdzsvaro pretestības un Arhimēda spēks.)

2. Pretestības spēks lodītei ar rādiusu 1 mm ir 0,2 mN. Kāds tas būs lodītei ar rādiusu 2 mm tādā pašā ātrumā? (0,4 mN.)

### 6. Virsmas spraigums. Slapināšana un kapilaritāte

**Mērķis.** Izskaidrot, kāpēc piliens ir apaļš un ūdens kāpj tievā caurulītē.

Šķidruma iekšienē molekulu no visām pusēm velk kaimiņi, bet pie virsmas tikai no apakšas un sāniem. Tāpēc virsma cenšas sarauties un uzvedas kā nostiepta plēve. **Virsmas spraigums** σ ir spēks uz robežlīnijas garuma vienību. Ūdenim 20 °C temperatūrā σ ≈ 0,073 N/m.

$$\sigma = \frac{F}{l}, \qquad h = \frac{2\sigma}{\rho g r}$$

Virsmas spraiguma dēļ pilieni ir apaļi, ūdensmērītājs skrien pa dīķi, un adata var gulēt uz ūdens. Ziepes virsmas spraigumu samazina, tāpēc ūdens vieglāk iekļūst audumā.

**Slapināšana.** Ja šķidruma molekulas stiprāk pievelk cietā viela nekā citas šķidruma molekulas, šķidrums izplūst, piemēram, ūdens uz tīra stikla. Ja otrādi, tas savelkas pilienos, piemēram, ūdens uz vaska vai dzīvsudrabs uz stikla.

**Kapilaritāte.** Tievā caurulītē slapinošs šķidrums paceļas augstumā h, ko dod otrā formula. Jo mazāks rādiuss r, jo augstāk. Neslapinošs šķidrums noslīd zemāk. Tā darbojas papīra dvielis un dakts, un ūdens ceļas augsnē.

**Piemērs.** Stikla caurulītē ar r = 0,5 mm ūdens paceļas par h = 2 · 0,073 / (1000 · 9,81 · 0,0005) ≈ 0,03 m = 3 cm.

**Uzdevumi ar atbildēm.**

1. Uz ūdens guļ 5 cm gara adata, un virsma to tur no abām pusēm. Kāds ir lielākais virsmas spraiguma spēks milliņūtonos? (7,3 mN.)

2. Cik centimetrus augstu ūdens paceļas stikla caurulītē ar rādiusu 0,1 mm? (Aptuveni 15 cm.)

3. Kā mainās šķidruma stabiņa augstums kapilārā, ja tā rādiusu samazina 2 reizes? (Pieaug 2 reizes.)

**Pārbaudi sevi.** (1) Kāpēc mazs šķidruma piliens ir apaļš? (Virsma cenšas sarauties, un lodei ir vismazākā virsma.) (2) Kāpēc ar ziepēm mazgāt ir vieglāk? (Ziepes samazina ūdens virsmas spraigumu.)

**Papilduzdevumi.**

1. Kāpēc māju pamatos starp betonu un sienu liek ūdensnecaurlaidīgu slāni? (Lai ūdens pa kapilāriem neceltos sienā.)

2. Kas notiek ar dzīvsudraba līmeni tievā stikla caurulītē? (Tas noslīd zemāk, jo dzīvsudrabs stiklu neslapina.)

### 7. Daltona likums

**Mērķis.** Aprēķināt gāzu maisījuma spiedienu.

Gaiss ir vairāku gāzu maisījums. Katra gāze spiež uz trauka sienām tā, it kā citu gāzu nebūtu. Šo spiedienu sauc par **parciālspiedienu**. **Daltona likums**: maisījuma spiediens ir visu parciālspiedienu summa.

$$p = p_1 + p_2 + p_3 + \ldots, \qquad p_1 = \frac{\nu_1}{\nu} p$$

Otrā formula parāda: ja gāze veido 21 % no visām molekulām, tās parciālspiediens ir 21 % no kopējā spiediena.

**Kāpēc tas svarīgi.** Elpojot svarīgs ir skābekļa parciālspiediens. 5,5 km augstumā gaisa spiediens ir ap 50 kPa, tāpēc skābekļa parciālspiediens ir uz pusi mazāks nekā jūras līmenī un ir grūti elpot. Nirējam dziļumā tas ir otrādi: parciālspiedieni pieaug, un gāzu maisījums jāizvēlas īpaši.

**Piemērs.** Gaisa spiediens ir 100 kPa, slāpekļa ir 78 %, skābekļa 21 %. Parciālspiedieni ir 78 kPa un 21 kPa.

**Uzdevumi ar atbildēm.**

1. Traukā skābekļa parciālspiediens ir 30 kPa, slāpekļa 90 kPa. Kāds ir maisījuma spiediens? (120 kPa.)

2. Traukā ir 2 mol hēlija un 3 mol argona, kopējais spiediens 200 kPa. Kāds ir hēlija parciālspiediens? (80 kPa.)

3. Kāds ir skābekļa parciālspiediens kalnā, kur gaisa spiediens ir 50 kPa? (Aptuveni 10,5 kPa.)

**Pārbaudi sevi.** (1) Kas ir parciālspiediens? (Spiediens, ko gāze radītu, ja viena aizņemtu visu tilpumu.) (2) Kāpēc augstos kalnos ir grūti elpot, lai gan skābekļa daļa gaisā ir tā pati? (Skābekļa parciālspiediens ir mazāks.)

**Papilduzdevumi.**

1. Nirējs 30 m dziļumā elpo gaisu ar 400 kPa spiedienu. Kāds ir skābekļa parciālspiediens? (84 kPa.)

2. Mitra gaisa spiediens ir 101 kPa, ūdens tvaika parciālspiediens 2 kPa. Kāds ir sausā gaisa spiediens? (99 kPa.)
