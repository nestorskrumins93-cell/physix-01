export type Joma = 'M' | 'S' | 'E' | 'O' | 'A';
/** Fizikas jomas kā valsts eksāmena formulu lapā: nosaukums, saturs, gaišā, pamata un tumšā krāsa. */
export const JOMAS: Record<Joma, [string, string, string, string, string]> = {
  M: ['Mehānika', 'Kustība, spēki, enerģija, svārstības un viļņi', '#c9f59b', '#3fae58', '#124f55'],
  S: ['Siltumfizika', 'Vielas uzbūve, gāzes, siltuma pārnese', '#ffc067', '#f0602c', '#7a1526'],
  E: ['Elektromagnētisms', 'Lādiņi, strāva, magnētisms, elektromagnētiskie viļņi', '#a5ecff', '#2a86f5', '#1c2f9c'],
  O: ['Optika', 'Gaismas stari, lēcas, apgaismojums', '#fff6bd', '#f4c020', '#a3541a'],
  A: ['Modernā fizika', 'Kvanti, atoms, kodols, Visums', '#e6c4ff', '#9a4fe8', '#3d157f'],
};

// [id, klase, nosaukums, nodarbību skaits, joma, zemākas klases temats, kuru turpina]
export const KURSI: [string, string, string, number, Joma, string?][] = [
  ['8.1', '8. klase', 'Ko mācās fizikā?', 11, 'M'],
  ['8.2', '8. klase', 'Skaņa ikdienā', 8, 'M'],
  ['8.3', '8. klase', 'Gaisma un krāsas', 12, 'O'],
  ['8.4', '8. klase', 'Siltuma procesi', 14, 'S'],
  ['8.5', '8. klase', 'Kustība', 9, 'M'],
  ['8.6', '8. klase', 'Spēks un drošība', 12, 'M'],
  ['8.7', '8. klase', 'Darbs, jauda un enerģija (1. daļa)', 9, 'M'],
  ['9.1', '9. klase', 'Kā siltums izplatās un maina ķermeņu īpašības?', 12, 'S', '8.4'],
  ['9.2', '9. klase', 'Kur un kā rodas elektrība?', 10, 'E'],
  ['9.3', '9. klase', 'Kā mēs ikdienā izmantojam elektrību?', 11, 'E'],
  ['9.4', '9. klase', 'Kā magnētisms darbojas cilvēku labā?', 9, 'E'],
  ['9.5', '9. klase', 'Kā elektromagnētiskie viļņi palīdz uztvert pasauli?', 12, 'E'],
  ['9.6', '9. klase', 'Kur es atrodos Visumā?', 11, 'A'],
  ['10.1', '10. klase', 'Vielas uzbūve. Gāzu likumi', 10, 'S', '9.1'],
  ['10.2', '10. klase', 'Siltums un darbs', 10, 'S', '9.1'],
  ['10.3', '10. klase', 'Vielu siltumīpašības', 9, 'S', '9.1'],
  ['10.4', '10. klase', 'Elektriskie lādiņi un elektriskais lauks', 10, 'E', '9.2'],
  ['10.5', '10. klase', 'Elektriskā strāva', 9, 'E', '9.3'],
  ['10.6', '10. klase', 'Vielu elektrovadītspēja', 8, 'E'],
  ['10.7', '10. klase', 'Magnētisms', 10, 'E', '9.4'],
  ['11.1', '11. klase', 'Ievads pētniecībā. Vienmērīga un nevienmērīga kustība', 12, 'M', '8.5'],
  ['11.2', '11. klase', 'Vienmērīgi paātrināta kustība', 14, 'M'],
  ['11.3', '11. klase', 'Mijiedarbība un spēki', 15, 'M', '8.6'],
  ['11.4', '11. klase', 'Gravitācijas lauks un kustība', 10, 'M'],
  ['11.5', '11. klase', 'Enerģija un darbs (2. daļa)', 13, 'M', '8.7'],
  ['11.6', '11. klase', 'Mehāniskās svārstības un viļņi', 10, 'M', '8.2'],
  ['12.1', '12. klase', 'Maiņstrāva', 9, 'E'],
  ['12.2', '12. klase', 'Elektromagnētiskie viļņi', 6, 'E', '9.5'],
  ['12.3', '12. klase', 'Gaismas izplatīšanās', 5, 'O', '8.3'],
  ['12.4', '12. klase', 'Apgaismojums un attēli', 9, 'O', '8.3'],
  ['12.5', '12. klase', 'Gaismas interference un polarizācija', 6, 'O'],
  ['12.6', '12. klase', 'Gaismas kvanti', 8, 'A'],
  ['12.7', '12. klase', 'Atoms', 5, 'A'],
  ['12.8', '12. klase', 'Atoma kodols', 9, 'A'],
  ['12.9', '12. klase', 'Visums un daļiņas', 7, 'A', '9.6'],
  ['12.10', '12. klase', 'Mehānisku procesu modelēšana', 6, 'M'],
  ['P.1', 'Papildus', 'Mehānika un vielas', 7, 'M'],
  ['P.2', 'Papildus', 'Elektrība un viļņi', 5, 'E'],
  ['P.3', 'Papildus', 'Kvanti, relativitāte un matemātika', 4, 'A'],
];
export const NODARBIBU_SKAITS = KURSI.reduce((s, k) => s + k[3], 0);
export const KLASES = [...new Set(KURSI.map((k) => k[1]))];
