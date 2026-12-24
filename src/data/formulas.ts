/* VIAA formulu lapa (2026): lielumi, formulas un viens risinātājs visām formulām */
import { KURSI } from './kursi-saraksts';

// atslēga: [simbols (TeX), nosaukums, mērvienība, konstantes vērtība]
export const LIELUMI: Record<string, [string, string, string, number?]> = {
  /* Mehānika */
  vvid: ['v_\\text{vid}', 'vidējais ātrums', 'm/s'], l1: ['l_1', '1. posma ceļš', 'm'], l2: ['l_2', '2. posma ceļš', 'm'],
  t1: ['t_1', '1. posma laiks', 's'], t2: ['t_2', '2. posma laiks', 's'], t: ['t', 'laiks', 's'], dt: ['\\Delta t', 'laika intervāls', 's'],
  ax: ['a_x', 'paātrinājums', 'm/s²'], vx: ['v_x', 'beigu ātrums', 'm/s'], v0x: ['v_{0x}', 'sākuma ātrums', 'm/s'],
  x: ['x', 'koordināte', 'm'], x0: ['x_0', 'sākuma koordināte', 'm'], sx: ['s_x', 'pārvietojums', 'm'],
  f: ['f', 'frekvence', 'Hz'], T: ['T', 'periods', 's'], v: ['v', 'ātrums', 'm/s'], r: ['r', 'rādiuss', 'm'], ac: ['a_\\text{c}', 'centrtieces paātrinājums', 'm/s²'],
  wvid: ['\\omega_\\text{vid}', 'vidējais leņķiskais ātrums', 'rad/s'], fi: ['\\varphi', 'pagrieziena leņķis', 'rad'], fi0: ['\\varphi_0', 'sākuma leņķis', 'rad'],
  w: ['\\omega', 'leņķiskais ātrums', 'rad/s'], w0: ['\\omega_0', 'sākuma leņķiskais ātrums', 'rad/s'], eps: ['\\varepsilon', 'leņķiskais paātrinājums', 'rad/s²'],
  at: ['a_\\tau', 'tangenciālais paātrinājums', 'm/s²'], a: ['a', 'paātrinājums', 'm/s²'], F: ['F', 'spēks', 'N'], m: ['m', 'masa', 'kg'],
  Fsm: ['F_\\text{sm}', 'smaguma spēks', 'N'], g: ['g', 'brīvās krišanas paātrinājums', 'm/s²', 9.81], Fg: ['F_\\text{g}', 'gravitācijas spēks', 'N'],
  G: ['G', 'gravitācijas konstante', 'm³/(kg·s²)', 6.67e-11], m1: ['m_1', '1. ķermeņa masa', 'kg'], m2: ['m_2', '2. ķermeņa masa', 'kg'], att: ['r', 'attālums', 'm'],
  Fb: ['F_\\text{b}', 'berzes spēks', 'N'], mu: ['\\mu', 'slīdes berzes koeficients', ''], Fr: ['F_\\text{r}', 'balsta reakcijas spēks', 'N'],
  Fe: ['F_\\text{e}', 'elastības spēks', 'N'], k: ['k', 'stinguma koeficients', 'N/m'], dl: ['\\Delta l', 'absolūtais pagarinājums', 'm'],
  FA: ['F_\\text{A}', 'Arhimēda spēks', 'N'], rhos: ['\\rho_\\text{šķ}', 'šķidruma blīvums', 'kg/m³'], Vi: ['V_\\text{iegr}', 'iegremdētās daļas tilpums', 'm³'],
  p: ['p', 'spiediens', 'Pa'], S: ['S', 'laukums', 'm²'], rho: ['\\rho', 'blīvums', 'kg/m³'], h: ['h', 'augstums', 'm'],
  M: ['M', 'spēka moments', 'N·m'], pl: ['\\ell', 'spēka plecs', 'm'], In: ['I', 'inerces moments', 'kg·m²'], E: ['E', 'Junga modulis', 'Pa'],
  l: ['l', 'garums', 'm'], sig: ['\\sigma', 'mehāniskais spriegums', 'Pa'], A: ['A', 'darbs', 'J'], s: ['s', 'pārvietojums', 'm'],
  alfa: ['\\alpha', 'leņķis', '°'], P: ['P', 'jauda', 'W'], eta: ['\\eta', 'lietderības koeficients (daļa no 1)', ''],
  Al: ['A_\\text{liet}', 'lietderīgais darbs', 'J'], Ap: ['A_\\text{piln}', 'pilnais darbs', 'J'], Wk: ['W_\\text{k}', 'kinētiskā enerģija', 'J'],
  Wp: ['W_\\text{p}', 'potenciālā enerģija', 'J'], Wmeh: ['W_\\text{meh}', 'mehāniskā enerģija', 'J'], imp: ['p', 'impulss', 'kg·m/s'], dp: ['\\Delta p', 'impulsa izmaiņa', 'kg·m/s'],
  Lm: ['L', 'impulsa moments', 'kg·m²/s'], I0m: ['I_0', 'inerces moments pret masas centra asi', 'kg·m²'], das: ['d', 'attālums līdz rotācijas asij', 'm'],
  To1: ['T_1', '1. ķermeņa apriņķošanas periods', 's'], To2: ['T_2', '2. ķermeņa apriņķošanas periods', 's'], R1o: ['R_1', '1. orbītas rādiuss', 'm'], R2o: ['R_2', '2. orbītas rādiuss', 'm'],
  nov: ['x', 'novirze no līdzsvara stāvokļa', 'm'], xm: ['x_\\text{m}', 'amplitūda', 'm'], lam: ['\\lambda', 'viļņa garums', 'm'], lsv: ['l', 'svārsta garums', 'm'],
  wf: ['\\omega', 'leņķiskā frekvence', 'rad/s'], vm: ['v_\\text{m}', 'maksimālais ātrums', 'm/s'], am: ['a_\\text{m}', 'maksimālais paātrinājums', 'm/s²'],
  f0: ['f_0', 'avota frekvence', 'Hz'], vviln: ['v', 'viļņa ātrums', 'm/s'], vuz: ['v_\\text{uztv}', 'uztvērēja ātrums (tuvojas +, attālinās −)', 'm/s'], vav: ['v_\\text{av}', 'avota ātrums (tuvojas +, attālinās −)', 'm/s'],
  /* Siltumfizika */
  V: ['V', 'tilpums', 'm³'], n: ['n', 'vielas daudzums', 'mol'], Mm: ['M', 'molmasa', 'kg/mol'], N: ['N', 'daļiņu skaits', ''], NA: ['N_\\text{A}', 'Avogadro skaitlis', '1/mol', 6.02e23],
  R: ['R', 'universālā gāzu konstante', 'J/(mol·K)', 8.31], TK: ['T', 'absolūtā temperatūra', 'K'], kB: ['k_\\text{B}', 'Bolcmaņa konstante', 'J/K', 1.38e-23],
  p1: ['p_1', 'spiediens sākumā', 'Pa'], V1: ['V_1', 'tilpums sākumā', 'm³'], T1: ['T_1', 'temperatūra sākumā', 'K'], p2: ['p_2', 'spiediens beigās', 'Pa'], V2: ['V_2', 'tilpums beigās', 'm³'], T2: ['T_2', 'temperatūra beigās', 'K'],
  tC: ['t', 'temperatūra', '°C'], m0: ['m_0', 'molekulas masa', 'kg'], v2: ['\\overline{v^2}', 'ātruma kvadrāta vidējā vērtība', 'm²/s²'], Wk0: ['\\overline{W_\\text{k0}}', 'molekulas vidējā kinētiskā enerģija', 'J'],
  U: ['U', 'gāzes iekšējā enerģija', 'J'], ib: ['i', 'brīvības pakāpju skaits', ''], Ag: ['A', 'gāzes veiktais darbs', 'J'], dV: ['\\Delta V', 'tilpuma izmaiņa', 'm³'],
  Q: ['Q', 'siltuma daudzums', 'J'], dU: ['\\Delta U', 'iekšējās enerģijas izmaiņa', 'J'], c: ['c', 'īpatnējā siltumietilpība', 'J/(kg·K)'], dT: ['\\Delta T', 'temperatūras izmaiņa', 'K'],
  etam: ['\\eta_\\text{max}', 'maksimālais lietderības koeficients (daļa no 1)', ''], Tmin: ['T_\\text{min}', 'dzesētāja temperatūra', 'K'], Tmax: ['T_\\text{max}', 'sildītāja temperatūra', 'K'],
  dS: ['\\Delta S', 'entropijas izmaiņa', 'J/K'], lamS: ['\\lambda', 'īpatnējā siltumvadītspēja', 'W/(m·K)'], Ss: ['S', 'šķērsgriezuma laukums', 'm²'], bi: ['\\Delta l', 'slāņa biezums', 'm'],
  Li: ['L', 'īpatnējais iztvaikošanas siltums', 'J/kg'], lamK: ['\\lambda', 'īpatnējais kušanas siltums', 'J/kg'], qs: ['q', 'īpatnējais sadegšanas siltums', 'J/kg'],
  sigv: ['\\sigma', 'virsmas spraigums', 'N/m'], rel: ['r', 'relatīvais gaisa mitrums (daļa no 1)', ''], pt: ['p', 'tvaika parciālspiediens', 'Pa'], p0: ['p_0', 'piesātināta tvaika spiediens', 'Pa'],
  rhot: ['\\rho', 'tvaika blīvums', 'kg/m³'], rho0: ['\\rho_0', 'piesātināta tvaika blīvums', 'kg/m³'], l0: ['l_0', 'sākuma garums', 'm'], alfT: ['\\alpha', 'termiskās izplešanās koeficients', '1/K'],
  /* Elektromagnētisms */
  FK: ['F', 'Kulona spēks', 'N'], kK: ['k', 'Kulona likuma konstante', 'N·m²/C²', 8.99e9], eps1: ['\\varepsilon', 'relatīvā dielektriskā caurlaidība', '', 1],
  qa1: ['|q_1|', '1. lādiņa modulis', 'C'], qa2: ['|q_2|', '2. lādiņa modulis', 'C'], q1: ['q_1', '1. lādiņš', 'C'], q2: ['q_2', '2. lādiņš', 'C'], q: ['q', 'lādiņš', 'C'],
  El: ['E', 'elektriskā lauka intensitāte', 'V/m'], Us: ['U', 'spriegums', 'V'], d: ['d', 'attālums', 'm'], C: ['C', 'kapacitāte', 'F'], eps0: ['\\varepsilon_0', 'elektriskā konstante', 'F/m', 8.85e-12],
  pot: ['\\varphi', 'potenciāls', 'V'], dpot: ['\\Delta\\varphi', 'potenciāla izmaiņa', 'V'], We: ['W_\\text{e}', 'elektriskā lauka enerģija', 'J'],
  Cv: ['C_\\text{v}', 'kapacitāte virknes slēgumā', 'F'], Cp: ['C_\\text{p}', 'kapacitāte paralēlā slēgumā', 'F'], C1: ['C_1', '1. kapacitāte', 'F'], C2: ['C_2', '2. kapacitāte', 'F'],
  I: ['I', 'strāvas stiprums', 'A'], Re: ['R', 'elektriskā pretestība', 'Ω'], rhoe: ['\\rho', 'īpatnējā pretestība', 'Ω·m'],
  Rv: ['R_\\text{v}', 'pretestība virknes slēgumā', 'Ω'], Rp: ['R_\\text{p}', 'pretestība paralēlā slēgumā', 'Ω'], R1: ['R_1', '1. pretestība', 'Ω'], R2: ['R_2', '2. pretestība', 'Ω'],
  eds: ['\\mathcal{E}', 'elektrodzinējspēks', 'V'], Aar: ['A_\\text{ār}', 'ārējo spēku darbs', 'J'], ri: ['r', 'iekšējā pretestība', 'Ω'], Qj: ['Q', 'izdalītais siltuma daudzums', 'J'],
  R0: ['R_0', 'pretestība sākuma temperatūrā', 'Ω'], alfR: ['\\alpha', 'pretestības termiskais koeficients', '1/K'],
  FAm: ['F_\\text{A}', 'Ampēra spēks', 'N'], B: ['B', 'magnētiskā lauka indukcija', 'T'], FL: ['F_\\text{L}', 'Lorenca spēks', 'N'], Fl: ['\\Phi', 'magnētiskā lauka plūsma', 'Wb'], dFl: ['\\Delta\\Phi', 'magnētiskās plūsmas izmaiņa', 'Wb'],
  edsi: ['\\mathcal{E}_\\text{i}', 'indukcijas elektrodzinējspēks', 'V'], Nv: ['N', 'vijumu skaits', ''], N1: ['N_1', 'primārā tinuma vijumu skaits', ''], N2: ['N_2', 'sekundārā tinuma vijumu skaits', ''], U1: ['U_1', 'primārā tinuma spriegums', 'V'], U2: ['U_2', 'sekundārā tinuma spriegums', 'V'],
  im: ['i', 'momentānais strāvas stiprums', 'A'], Im: ['I_\\text{m}', 'strāvas amplitūda', 'A'], Ief: ['I', 'strāvas stipruma efektīvā vērtība', 'A'], Uef: ['U', 'sprieguma efektīvā vērtība', 'V'], Um: ['U_\\text{m}', 'sprieguma amplitūda', 'V'],
  L: ['L', 'induktivitāte', 'H'], edsp: ['\\mathcal{E}_\\text{pi}', 'pašindukcijas elektrodzinējspēks', 'V'], dI: ['\\Delta I', 'strāvas stipruma izmaiņa', 'A'], Wm: ['W_\\text{m}', 'magnētiskā lauka enerģija', 'J'],
  Tsv: ['T', 'svārstību periods', 's'], XL: ['X_L', 'induktīvā pretestība', 'Ω'], XC: ['X_C', 'kapacitatīvā pretestība', 'Ω'], Z: ['Z', 'pilnā pretestība', 'Ω'], cosf: ['\\cos\\varphi', 'jaudas koeficients', ''],
  /* Optika */
  nl: ['n', 'laušanas koeficients', ''], co: ['c', 'gaismas ātrums vakuumā', 'm/s', 3e8], vvid2: ['v', 'gaismas ātrums vidē', 'm/s'], n1: ['n_1', '1. vides laušanas koeficients', ''], n2: ['n_2', '2. vides laušanas koeficients', ''],
  alfk: ['\\alpha', 'krišanas leņķis', '°'], gam: ['\\gamma', 'laušanas leņķis', '°'], D: ['D', 'optiskais stiprums', '1/m'], Fo: ['F', 'fokusa attālums', 'm'], fa: ['f', 'attēla attālums līdz lēcai', 'm'], dp1: ['d', 'priekšmeta attālums līdz lēcai', 'm'],
  Gp: ['\\Gamma', 'lineārais palielinājums', ''], H: ['H', 'attēla augstums', 'm'], hp: ['h', 'priekšmeta augstums', 'm'],
  Ig: ['I', 'gaismas avota stiprums', 'cd'], Fg2: ['\\Phi', 'gaismas plūsma', 'lm'], Om: ['\\Omega', 'telpas leņķis', 'sr'], Ea: ['E', 'apgaismojums', 'lx'],
  kv: ['k', 'vesels skaitlis', ''], dr: ['d', 'difrakcijas režģa periods', 'm'], dx: ['\\Delta x', 'optisko ceļu starpība', 'm'], Ii: ['I', 'gaismas intensitāte', 'W/m²'], Ii0: ['I_0', 'krītošās gaismas intensitāte', 'W/m²'],
  /* Modernā fizika */
  W: ['W', 'enerģija', 'J'], hP: ['h', 'Planka konstante', 'J·s', 6.63e-34], Wa: ['W_m', 'augstākā līmeņa enerģija', 'J'], Wb: ['W_n', 'zemākā līmeņa enerģija', 'J'], Ai: ['A_\\text{i}', 'izejas darbs', 'J'],
  Nk: ['N', 'kodolu skaits', ''], Nk0: ['N_0', 'kodolu skaits sākumā', ''], Tp: ['T', 'pussabrukšanas periods', 's'], epsE: ['\\varepsilon', 'emisijas koeficients', '', 1], sSB: ['\\sigma', 'Stefana–Bolcmaņa konstante', 'W/(m²·K⁴)', 5.67e-8],
  dlam: ['\\Delta\\lambda', 'viļņa garuma izmaiņa', 'm'], df: ['\\Delta f', 'frekvences izmaiņa', 'Hz'], W0: ['W_0', 'miera enerģija', 'J'], mm: ['m_0', 'miera masa', 'kg'],
  vkm: ['v', 'attālināšanās ātrums', 'km/s'], H0: ['H_0', 'Habla konstante', '(km/s)/Mpc', 73], dM: ['d', 'attālums', 'Mpc'],
  /* Kļūdas */
  rk: ['r', 'relatīvā kļūda (daļa no 1)', ''], dxk: ['\\Delta x', 'absolūtā kļūda', ''], xvid: ['x_\\text{vid}', 'vidējā vērtība', ''], y: ['y', 'rezultāts', ''], dy: ['\\Delta y', 'rezultāta absolūtā kļūda', ''],
  ka: ['a', 'lielums a', ''], kb: ['b', 'lielums b', ''], kc: ['c', 'lielums c', ''], da: ['\\Delta a', 'lieluma a kļūda', ''], db: ['\\Delta b', 'lieluma b kļūda', ''], dc: ['\\Delta c', 'lieluma c kļūda', ''], beta: ['\\beta', 'pakāpe', ''],
  /* Tikai 2008. gada lapā */
  cels: ['l', 'ceļš', 'm'], nrel: ['n', 'relatīvais laušanas koeficients', ''], ktr: ['k', 'transformācijas koeficients', ''],
  v1g: ['v_1', 'gaismas ātrums 1. vidē', 'm/s'], v2g: ['v_2', 'gaismas ātrums 2. vidē', 'm/s'], epl: ['\\varepsilon', 'relatīvais pagarinājums', ''], ekv: ['k', 'elektroķīmiskais ekvivalents', 'kg/C'],
  PlJ: ['\\Phi', 'starojuma plūsma', 'W'], Mmag: ['M_\\text{m}', 'maksimālais spēka moments', 'N·m'], Am: ['A', 'masas skaitlis', ''], Zp: ['Z', 'protonu skaits', ''], Nn: ['N', 'neitronu skaits', ''],
};

export const SADALAS: [string, string, number][] = [ // [nodaļa, apakšnodaļa, krāsa]
  ['Mehānika', 'Kinemātika', 0], ['Mehānika', 'Dinamika', 0], ['Mehānika', 'Enerģija, darbs, impulss', 0], ['Mehānika', 'Svārstības un viļņi', 0],
  ['Siltumfizika', 'Vielas uzbūve, gāzu likumi', 1], ['Siltumfizika', 'Termodinamikas likumi, siltuma pārnese', 1], ['Siltumfizika', 'Vielas īpašības, fāžu pārejas', 1],
  ['Elektromagnētisms', 'Elektriskais lauks, kapacitāte', 2], ['Elektromagnētisms', 'Līdzstrāva', 2], ['Elektromagnētisms', 'Magnētiskais lauks, elektromagnētiskā indukcija, maiņstrāva', 2],
  ['Optika', 'Ģeometriskā optika', 3], ['Optika', 'Apgaismojums', 3], ['Optika', 'Viļņu optika', 3],
  ['Modernā fizika', 'Kvanti, atoms un Visums', 4], ['Mērījumu kļūdu aprēķini', 'Absolūtā un relatīvā kļūda', 5], ['2008. gada formulu lapa', 'Kas nav 2026. gada lapā', 5],
];

// Lielumi atdalīti ar atstarpi; pirmo aprēķina funkcija no pārējiem.
// "~" – var būt negatīvs (leņķim: līdz 180°), "!" – svārstībās der bezgalīgi daudz vērtību, rāda mazāko.
export type Aprekins = [string, (...x: number[]) => number];
// [sadaļa, līmenis (1 – optimālais, 2 – augstākais), formula (TeX), nodarbība, aprēķini]
export type Formula = [number, 1 | 2, string, string, ...Aprekins[]];

const { PI, sqrt, abs } = Math;
const sin = (gradi: number) => Math.sin((gradi * PI) / 180);
const cos = (gradi: number) => sin(90 - gradi); // precīza 0 pie 90°

export const FORMULAS: Formula[] = [
  /* Kinemātika */
  [0, 1, 'v_\\text{vid} = \\frac{l_1 + l_2 + \\ldots}{t_1 + t_2 + \\ldots}', '11.1/7', ['vvid l1 l2 t1 t2', (a, b, c, d) => (a + b) / (c + d)]],
  [0, 1, 'a_x = \\frac{v_x - v_{0x}}{t}', '11.2/0', ['ax~ vx~ v0x~ t', (v, v0, t) => (v - v0) / t]],
  [0, 1, 'x = x_0 + v_{0x}t + \\frac{a_x t^2}{2}', '11.2/4', ['x~ x0~ v0x~ t ax~', (x0, v0, t, a) => x0 + v0 * t + (a * t * t) / 2]],
  [0, 1, 'v_x^2 - v_{0x}^2 = 2a_x s_x', '11.2/4', ['sx~ vx~ v0x~ ax~', (v, v0, a) => (v * v - v0 * v0) / (2 * a)]],
  [0, 1, 'f = \\frac{1}{T}', '11.2/12', ['f T', (T) => 1 / T]],
  [0, 1, 'v = \\frac{2\\pi r}{T}', '11.2/12', ['v r T', (r, T) => (2 * PI * r) / T]],
  [0, 1, 'a_\\text{c} = \\frac{v^2}{r}', '11.2/12', ['ac v r', (v, r) => (v * v) / r]],
  [0, 2, '\\omega_\\text{vid} = \\frac{\\varphi - \\varphi_0}{t}', '11.2/12', ['wvid~ fi~ fi0~ t', (f, f0, t) => (f - f0) / t]],
  [0, 2, '\\varepsilon = \\frac{\\omega - \\omega_0}{t}', '11.2/12', ['eps~ w~ w0~ t', (w, w0, t) => (w - w0) / t]],
  [0, 2, '\\varphi = \\varphi_0 + \\omega_0 t + \\frac{\\varepsilon t^2}{2}', '11.2/12', ['fi~ fi0~ w0~ t eps~', (f0, w0, t, e) => f0 + w0 * t + (e * t * t) / 2]],
  [0, 2, '\\omega^2 - \\omega_0^2 = 2\\varepsilon\\varphi', '11.2/12', ['fi~ w~ w0~ eps~', (w, w0, e) => (w * w - w0 * w0) / (2 * e)]],
  [0, 2, '\\omega = \\frac{2\\pi}{T}', '11.2/12', ['w T', (T) => (2 * PI) / T]],
  [0, 2, 'v = \\omega r', '11.2/12', ['v w r', (w, r) => w * r]],
  [0, 2, 'a_\\text{c} = \\omega^2 r', '11.2/12', ['ac w r', (w, r) => w * w * r]],
  [0, 2, 'a_\\tau = \\varepsilon r', '11.2/12', ['at~ eps~ r', (e, r) => e * r]],
  /* Dinamika */
  [1, 1, 'a = \\frac{F}{m}', '11.3/3', ['a F m', (F, m) => F / m]],
  [1, 1, 'F_\\text{sm} = mg', '8.6/1', ['Fsm m g', (m, g) => m * g]],
  [1, 1, 'F_\\text{g} = G\\frac{m_1 m_2}{r^2}', '11.4/0', ['Fg G m1 m2 att', (G, a, b, r) => (G * a * b) / (r * r)]],
  [1, 1, 'F_\\text{b} = \\mu F_\\text{r}', '11.3/7', ['Fb mu Fr', (mu, F) => mu * F]],
  [1, 1, 'F_\\text{e} = k\\Delta l', '11.3/9', ['Fe k dl', (k, l) => k * l]],
  [1, 1, 'F_\\text{A} = \\rho_\\text{šķ} g V_\\text{iegr}', '11.3/11', ['FA rhos g Vi', (r, g, V) => r * g * V]],
  [1, 1, 'p = \\frac{F}{S}', '8.6/3', ['p F S', (F, S) => F / S]],
  [1, 1, 'p = \\rho g h', '8.6/4', ['p rho g h', (r, g, h) => r * g * h]],
  [1, 1, 'M = F\\ell', '11.3/12', ['M F pl', (F, l) => F * l]],
  [1, 2, '\\varepsilon = \\frac{M}{I}', 'P.1/1', ['eps M In', (M, I) => M / I]],
  [1, 2, 'k = E\\frac{S}{l}', 'P.1/0', ['k E S l', (E, S, l) => (E * S) / l]],
  [1, 2, '\\sigma = \\frac{F}{S}', 'P.1/0', ['sig F S', (F, S) => F / S]],
  /* Enerģija, darbs, impulss */
  [2, 1, 'A = Fs\\cos\\alpha', '11.5/0', ['A~ F s alfa~', (F, s, a) => F * s * cos(a)]],
  [2, 1, 'P = \\frac{A}{t}', '11.5/6', ['P A t', (A, t) => A / t]],
  [2, 1, '\\eta = \\frac{A_\\text{liet}}{A_\\text{piln}}', '11.5/7', ['eta Al Ap', (a, b) => a / b]],
  [2, 1, 'W_\\text{k} = \\frac{mv^2}{2}', '11.5/2', ['Wk m v', (m, v) => (m * v * v) / 2]],
  [2, 1, 'W_\\text{p} = mgh', '11.5/1', ['Wp~ m g h~', (m, g, h) => m * g * h]],
  [2, 1, 'W_\\text{p} = \\frac{k(\\Delta l)^2}{2}', '11.5/1', ['Wp k dl', (k, l) => (k * l * l) / 2]],
  [2, 1, 'p = mv', '11.3/5', ['imp~ m v~', (m, v) => m * v]],
  [2, 1, 'F = \\frac{\\Delta p}{\\Delta t}', '11.3/5', ['F~ dp~ dt', (p, t) => p / t]],
  [2, 1, 'W_\\text{meh} = W_\\text{k} + W_\\text{p}', '11.5/4', ['Wmeh~ Wk Wp~', (a, b) => a + b]],
  [2, 2, 'L = I\\omega', 'P.1/2', ['Lm In w', (I, w) => I * w]],
  [2, 2, 'I = I_0 + md^2', 'P.1/1', ['In I0m m das', (I, m, d) => I + m * d * d]],
  [2, 2, 'W_\\text{k} = \\frac{I\\omega^2}{2}', 'P.1/1', ['Wk In w', (I, w) => (I * w * w) / 2]],
  [2, 2, '\\frac{T_1^2}{T_2^2} = \\frac{R_1^3}{R_2^3}', '11.4/6', ['To1 To2 R1o R2o', (T, a, b) => T * (a / b) ** 1.5]],
  /* Svārstības un viļņi */
  [3, 1, 'x = x_\\text{m}\\sin(2\\pi ft)', '11.6/1', ['nov~ xm f! t!', (x, f, t) => x * Math.sin(2 * PI * f * t)]],
  [3, 1, '\\lambda = vT', '11.6/7', ['lam v T', (v, T) => v * T]],
  [3, 1, 'T = 2\\pi\\sqrt{\\frac{l}{g}}', '11.6/2', ['T lsv g', (l, g) => 2 * PI * sqrt(l / g)]],
  [3, 1, 'T = 2\\pi\\sqrt{\\frac{m}{k}}', '11.6/3', ['T m k', (m, k) => 2 * PI * sqrt(m / k)]],
  [3, 2, 'x = x_\\text{m}\\sin\\omega t', '11.6/1', ['nov~ xm wf! t!', (x, w, t) => x * Math.sin(w * t)]],
  [3, 2, 'v = v_\\text{m}\\cos\\omega t', '11.6/1', ['v~ vm wf! t!', (v, w, t) => v * Math.cos(w * t)]],
  [3, 2, 'a = -a_\\text{m}\\sin\\omega t', '11.6/1', ['a~ am wf! t!', (a, w, t) => -a * Math.sin(w * t)]],
  [3, 2, 'v_\\text{m} = \\omega x_\\text{m}', '11.6/1', ['vm wf xm', (w, x) => w * x]],
  [3, 2, 'a_\\text{m} = \\omega^2 x_\\text{m}', '11.6/1', ['am wf xm', (w, x) => w * w * x]],
  [3, 2, 'f = f_0\\frac{v \\pm v_\\text{uztv}}{v \\mp v_\\text{av}}', 'P.2/3', ['f f0 vviln vuz~ vav~', (f, v, u, a) => (f * (v + u)) / (v - a)]],
  /* Vielas uzbūve, gāzu likumi */
  [4, 1, '\\rho = \\frac{m}{V}', '8.1/8', ['rho m V', (m, V) => m / V]],
  [4, 1, 'n = \\frac{m}{M} = \\frac{N}{N_\\text{A}}', '10.1/1', ['n m Mm', (m, M) => m / M], ['n N NA', (N, A) => N / A]],
  [4, 1, 'pV = nRT', '10.1/5', ['p V n R TK', (V, n, R, T) => (n * R * T) / V]],
  [4, 1, 'p = \\frac{N}{V}k_\\text{B}T', '10.1/8', ['p N V kB TK', (N, V, k, T) => (N / V) * k * T]],
  [4, 1, '\\frac{pV}{T} = \\text{const}', '10.1/6', ['p2 p1 V1 T1 V2 T2', (p, V, T, V2, T2) => (((p * V) / T) * T2) / V2]],
  [4, 1, 'R = k_\\text{B}N_\\text{A}', '10.1/5', ['R kB NA', (k, N) => k * N]],
  [4, 1, 'T = t + 273', '10.1/4', ['TK tC~', (t) => t + 273]],
  [4, 2, 'p = \\frac{1}{3}\\frac{N}{V}m_0\\overline{v^2}', '10.1/7', ['p N V m0 v2', (N, V, m, v2) => ((N / V) * m * v2) / 3]],
  [4, 2, '\\overline{W_\\text{k0}} = \\frac{3}{2}k_\\text{B}T', '10.1/8', ['Wk0 kB TK', (k, T) => 1.5 * k * T]],
  /* Termodinamikas likumi, siltuma pārnese */
  [5, 1, 'U = \\frac{i}{2}nRT', '10.2/3', ['U ib n R TK', (i, n, R, T) => (i / 2) * n * R * T]],
  [5, 1, 'A = p\\Delta V', '10.2/2', ['Ag~ p dV~', (p, V) => p * V]],
  [5, 1, 'Q = \\Delta U + A', '10.2/4', ['Q~ dU~ Ag~', (U, A) => U + A]],
  [5, 1, 'Q = cm\\Delta T', '10.2/0', ['Q~ c m dT~', (c, m, T) => c * m * T]],
  [5, 2, 'A = nRT\\ln\\frac{V_2}{V_1}', '10.2/5', ['Ag~ n R TK V2 V1', (n, R, T, b, a) => n * R * T * Math.log(b / a)]],
  [5, 2, '\\eta = \\frac{A}{Q}', '10.2/7', ['eta Ag Q', (A, Q) => A / Q]],
  [5, 2, '\\eta_\\text{max} = 1 - \\frac{T_\\text{min}}{T_\\text{max}}', '10.2/6', ['etam Tmin Tmax', (a, b) => 1 - a / b]],
  [5, 2, '\\Delta S = \\frac{Q}{T}', '10.2/8', ['dS~ Q~ TK', (Q, T) => Q / T]],
  [5, 2, '\\frac{Q}{t} = \\lambda S\\frac{\\Delta T}{\\Delta l}', '10.3/0', ['Q t lamS Ss dT bi', (t, k, S, T, l) => (t * k * S * T) / l]],
  /* Vielas īpašības, fāžu pārejas */
  [6, 1, 'Q = Lm', '10.3/6', ['Q Li m', (L, m) => L * m]],
  [6, 1, 'Q = \\lambda m', '10.3/5', ['Q lamK m', (l, m) => l * m]],
  [6, 1, 'Q = qm', '9.1/9', ['Q qs m', (q, m) => q * m]],
  [6, 2, '\\sigma = \\frac{F}{l}', 'P.1/5', ['sigv F l', (F, l) => F / l]],
  [6, 2, 'r = \\frac{p}{p_0} = \\frac{\\rho}{\\rho_0}', '10.3/2', ['rel pt p0', (a, b) => a / b], ['rel rhot rho0', (a, b) => a / b]],
  [6, 2, 'l = l_0(1 + \\alpha\\Delta T)', '10.1/3', ['l l0 alfT dT~', (l, a, T) => l * (1 + a * T)]],
  /* Elektriskais lauks, kapacitāte */
  [7, 1, 'F = \\frac{k}{\\varepsilon}\\frac{|q_1||q_2|}{r^2}', '10.4/1', ['FK kK eps1 qa1 qa2 att', (k, e, a, b, r) => (k * a * b) / (e * r * r)]],
  [7, 1, 'E = \\frac{F}{q}', '10.4/2', ['El F q', (F, q) => F / q]],
  [7, 1, 'E = \\frac{U}{d}', '10.4/5', ['El Us d', (U, d) => U / d]],
  [7, 1, 'U = \\frac{A}{q}', '10.4/5', ['Us~ A~ q~', (A, q) => A / q]],
  [7, 1, 'C = \\frac{q}{U}', '10.4/6', ['C q Us', (q, U) => q / U]],
  [7, 1, 'C = \\frac{\\varepsilon\\varepsilon_0 S}{d}', '10.4/6', ['C eps1 eps0 S d', (e, e0, S, d) => (e * e0 * S) / d]],
  [7, 2, 'A = qEd', '10.4/5', ['A~ q~ El d~', (q, E, d) => q * E * d]],
  [7, 2, 'W_\\text{p} = \\frac{k}{\\varepsilon}\\frac{q_1 q_2}{r}', '10.4/5', ['Wp~ kK eps1 q1~ q2~ att', (k, e, a, b, r) => (k * a * b) / (e * r)]],
  [7, 2, '\\varphi = \\frac{W_\\text{p}}{q}', '10.4/5', ['pot~ Wp~ q~', (W, q) => W / q]],
  [7, 2, 'U = -\\Delta\\varphi', '10.4/5', ['Us~ dpot~', (f) => -f]],
  [7, 2, 'W_\\text{e} = \\frac{CU^2}{2}', '10.4/8', ['We C Us', (C, U) => (C * U * U) / 2]],
  [7, 2, '\\frac{1}{C_\\text{v}} = \\frac{1}{C_1} + \\frac{1}{C_2}', '10.4/7', ['Cv C1 C2', (a, b) => 1 / (1 / a + 1 / b)]],
  [7, 2, 'C_\\text{p} = C_1 + C_2', '10.4/7', ['Cp C1 C2', (a, b) => a + b]],
  /* Līdzstrāva */
  [8, 1, 'I = \\frac{q}{t}', '10.5/0', ['I q t', (q, t) => q / t]],
  [8, 1, 'I = \\frac{U}{R}', '10.5/2', ['I Us Re', (U, R) => U / R]],
  [8, 1, 'R = \\rho\\frac{l}{S}', '10.5/2', ['Re rhoe l S', (r, l, S) => (r * l) / S]],
  [8, 1, 'R_\\text{v} = R_1 + R_2', '10.5/3', ['Rv R1 R2', (a, b) => a + b]],
  [8, 1, '\\frac{1}{R_\\text{p}} = \\frac{1}{R_1} + \\frac{1}{R_2}', '10.5/3', ['Rp R1 R2', (a, b) => 1 / (1 / a + 1 / b)]],
  [8, 1, '\\mathcal{E} = \\frac{A_\\text{ār}}{q}', '10.5/1', ['eds Aar q', (A, q) => A / q]],
  [8, 1, 'I = \\frac{\\mathcal{E}}{R + r}', '10.5/5', ['I eds Re ri', (E, R, r) => E / (R + r)]],
  [8, 1, 'P = IU', '10.5/6', ['P I Us', (I, U) => I * U]],
  [8, 1, 'Q = I^2Rt', '10.5/6', ['Qj I Re t', (I, R, t) => I * I * R * t]],
  [8, 1, 'R = R_0(1 + \\alpha\\Delta T)', '10.6/0', ['Re R0 alfR dT~', (R, a, T) => R * (1 + a * T)]],
  /* Magnētiskais lauks, elektromagnētiskā indukcija, maiņstrāva */
  [9, 1, 'F_\\text{A} = BIl\\sin\\alpha', '10.7/1', ['FAm B I l alfa', (B, I, l, a) => B * I * l * sin(a)]],
  [9, 1, 'F_\\text{L} = qvB\\sin\\alpha', '10.7/3', ['FL q v B alfa', (q, v, B, a) => q * v * B * sin(a)]],
  [9, 1, '\\Phi = BS\\cos\\alpha', '10.7/6', ['Fl~ B S alfa~', (B, S, a) => B * S * cos(a)]],
  [9, 1, '\\mathcal{E}_\\text{i} = -N\\frac{\\Delta\\Phi}{\\Delta t}', '10.7/7', ['edsi~ Nv dFl~ dt', (N, F, t) => (-N * F) / t]],
  [9, 1, '\\mathcal{E}_\\text{i} = Blv\\sin\\alpha', '10.7/7', ['edsi B l v alfa', (B, l, v, a) => B * l * v * sin(a)]],
  [9, 1, '\\frac{N_2}{N_1} = \\frac{U_2}{U_1}', '12.1/7', ['U2 U1 N2 N1', (U, b, a) => (U * b) / a]],
  [9, 1, 'i = I_\\text{m}\\sin(2\\pi ft)', '12.1/1', ['im~ Im f! t!', (I, f, t) => I * Math.sin(2 * PI * f * t)]],
  [9, 1, 'I = \\frac{I_\\text{m}}{\\sqrt{2}}', '12.1/2', ['Ief Im', (I) => I / sqrt(2)]],
  [9, 1, 'U = \\frac{U_\\text{m}}{\\sqrt{2}}', '12.1/2', ['Uef Um', (U) => U / sqrt(2)]],
  [9, 2, 'L = \\frac{\\Phi}{I}', '10.7/8', ['L Fl I', (F, I) => F / I]],
  [9, 2, '\\mathcal{E}_\\text{pi} = -L\\frac{\\Delta I}{\\Delta t}', '10.7/8', ['edsp~ L dI~ dt', (L, I, t) => (-L * I) / t]],
  [9, 2, 'W_\\text{m} = \\frac{LI^2}{2}', '10.7/8', ['Wm L I', (L, I) => (L * I * I) / 2]],
  [9, 2, 'T = 2\\pi\\sqrt{LC}', '12.2/0', ['Tsv L C', (L, C) => 2 * PI * sqrt(L * C)]],
  [9, 2, 'X_L = \\omega L', '12.1/4', ['XL wf L', (w, L) => w * L]],
  [9, 2, 'X_C = \\frac{1}{\\omega C}', '12.1/4', ['XC wf C', (w, C) => 1 / (w * C)]],
  [9, 2, 'Z = \\sqrt{R^2 + (X_L - X_C)^2}', '12.1/5', ['Z Re XL XC', (R, a, b) => sqrt(R * R + (a - b) ** 2)]],
  [9, 2, '\\cos\\varphi = \\frac{R}{Z}', '12.1/6', ['cosf Re Z', (R, Z) => R / Z]],
  [9, 2, 'P = IU\\cos\\varphi', '12.1/6', ['P Ief Uef cosf', (I, U, c) => I * U * c]],
  [9, 2, 'P = I^2R', '12.1/3', ['P Ief Re', (I, R) => I * I * R]],
  /* Ģeometriskā optika */
  [10, 1, 'n = \\frac{c}{v}', '12.3/1', ['nl co vvid2', (c, v) => c / v]],
  [10, 1, 'n_1\\sin\\alpha = n_2\\sin\\gamma', '12.3/1', ['n2 n1 alfk gam', (n, a, g) => (n * sin(a)) / sin(g)]],
  [10, 1, 'D = \\frac{1}{F} = \\frac{1}{f} + \\frac{1}{d}', '12.4/4', ['D~ Fo~', (F) => 1 / F], ['Fo~ fa~ dp1', (f, d) => 1 / (1 / f + 1 / d)]],
  [10, 1, '\\Gamma = \\frac{|f|}{d} = \\frac{H}{h}', '12.4/3', ['Gp fa~ dp1', (f, d) => abs(f) / d], ['Gp H hp', (H, h) => H / h]],
  /* Apgaismojums */
  [11, 1, 'I = \\frac{\\Phi}{\\Omega}', '12.4/0', ['Ig Fg2 Om', (F, O) => F / O]],
  [11, 1, 'E = \\frac{\\Phi}{S}', '12.4/0', ['Ea Fg2 S', (F, S) => F / S]],
  [11, 1, 'E = \\frac{I}{r^2}\\cos\\alpha', '12.4/0', ['Ea Ig att alfk', (I, r, a) => (I / (r * r)) * cos(a)]],
  /* Viļņu optika */
  [12, 1, 'k\\lambda = d\\sin\\alpha', '12.5/3', ['lam dr alfa kv', (d, a, k) => (d * sin(a)) / k]],
  [12, 2, '\\text{max: } \\Delta x = k\\lambda', '12.5/0', ['dx kv lam', (k, l) => k * l]],
  [12, 2, '\\text{min: } \\Delta x = \\left(k + \\frac{1}{2}\\right)\\lambda', '12.5/0', ['dx kv lam', (k, l) => (k + 0.5) * l]],
  [12, 2, 'I = I_0\\cos^2\\alpha', '12.5/4', ['Ii Ii0 alfa', (I, a) => I * cos(a) ** 2]],
  /* Modernā fizika */
  [13, 1, 'W = hf', '12.6/0', ['W hP f', (h, f) => h * f]],
  [13, 1, 'hf = W_m - W_n', '12.6/2', ['f hP Wa~ Wb~', (h, a, b) => (a - b) / h]],
  [13, 2, 'hf = A_\\text{i} + W_\\text{k}', '12.6/1', ['Wk hP f Ai', (h, f, A) => h * f - A]],
  [13, 2, 'N = N_0 \\cdot 2^{-t/T}', '12.8/3', ['Nk Nk0 t Tp', (N, t, T) => N * 2 ** (-t / T)]],
  [13, 2, 'P = \\varepsilon\\sigma ST^4', '12.6/5', ['P epsE sSB S TK', (e, s, S, T) => e * s * S * T ** 4]],
  [13, 2, '\\frac{\\Delta\\lambda}{\\lambda} = \\frac{\\Delta f}{f} = \\frac{v}{c}', '12.9/1', ['dlam lam v co', (l, v, c) => (l * v) / c], ['df f v co', (f, v, c) => (f * v) / c]],
  [13, 2, 'W_0 = m_0c^2', '12.8/1', ['W0 mm co', (m, c) => m * c * c]],
  [13, 2, '\\lambda = \\frac{h}{p}', '12.7/3', ['lam hP imp', (h, p) => h / p]],
  [13, 2, 'v = H_0d', '12.9/1', ['vkm H0 dM', (H, d) => H * d]],
  /* Mērījumu kļūdas */
  [14, 1, 'r = \\frac{\\Delta x}{x_\\text{vid}}', '11.1/3', ['rk dxk xvid', (d, x) => d / x]],
  [14, 1, 'y = a \\pm b:\\ \\Delta y = \\Delta a + \\Delta b', '11.1/3', ['dy da db', (a, b) => a + b]],
  [14, 1, 'y = \\frac{ab}{c}:\\ \\frac{\\Delta y}{y} = \\frac{\\Delta a}{a} + \\frac{\\Delta b}{b} + \\frac{\\Delta c}{c}', '11.1/3', ['dy y da ka db kb dc kc', (y, da, a, db, b, dc, c) => y * (da / a + db / b + dc / c)]],
  [14, 1, 'y = a^\\beta:\\ \\frac{\\Delta y}{y} = |\\beta|\\frac{\\Delta a}{a}', '11.1/3', ['dy y beta~ da ka', (y, b, da, a) => (y * abs(b) * da) / a]],
  /* 2008. gada formulu lapa: kas nav 2026. gada lapā */
  [15, 1, 'v_\\text{vid} = \\frac{l}{\\Delta t}', '11.1/7', ['vvid cels dt', (l, t) => l / t]],
  [15, 1, '\\omega = \\frac{\\varphi}{\\Delta t}', '11.2/12', ['w fi dt', (f, t) => f / t]],
  [15, 1, 'x = x_\\text{m}\\cos\\omega t', '11.6/1', ['nov~ xm wf! t!', (x, w, t) => x * Math.cos(w * t)]],
  [15, 1, 'pV = \\frac{m}{M}RT', '10.1/5', ['p m Mm R TK V', (m, M, R, T, V) => ((m / M) * R * T) / V]],
  [15, 1, 'U = \\frac{3}{2}\\frac{m}{M}RT', '10.2/3', ['U m Mm R TK', (m, M, R, T) => 1.5 * (m / M) * R * T]],
  [15, 1, 'i = I_\\text{m}\\sin\\omega t', '12.1/1', ['im~ Im wf! t!', (I, w, t) => I * Math.sin(w * t)]],
  [15, 1, 'k = \\frac{N_1}{N_2} = \\frac{U_1}{U_2}', '12.1/7', ['ktr N1 N2', (a, b) => a / b], ['ktr U1 U2', (a, b) => a / b]],
  [15, 1, '\\frac{\\sin\\alpha}{\\sin\\gamma} = \\frac{v_1}{v_2} = \\frac{n_2}{n_1} = n', '12.3/1', ['nrel alfk gam', (a, g) => sin(a) / sin(g)], ['nrel v1g v2g', (a, b) => a / b], ['nrel n2 n1', (a, b) => a / b]],
  [15, 1, '\\varepsilon = \\frac{\\Delta l}{l_0}', '11.3/9', ['epl dl l0', (d, l) => d / l]],
  [15, 1, 'M = m_0N_\\text{A}', '10.1/1', ['Mm m0 NA', (m, N) => m * N]],
  [15, 1, 'A = IUt', '10.5/6', ['A I Us t', (I, U, t) => I * U * t]],
  [15, 1, 'm = kIt', '10.6/2', ['m ekv I t', (k, I, t) => k * I * t]],
  [15, 1, 'B = \\frac{M_\\text{m}}{IS}', '10.7/0', ['B Mmag I S', (M, I, S) => M / (I * S)]],
  [15, 1, '\\Phi = \\frac{W}{t}', '12.4/0', ['PlJ W t', (W, t) => W / t]],
  [15, 1, 'A = Z + N', '12.8/0', ['Am Zp Nn', (Z, N) => Z + N]],
];

/* Apzīmējumu saraksts (2008. gada lapas 1. puse); nosaukumi un mērvienības – no LIELUMI */
export const APZIMEJUMI = (
  'TK Ea v mu cels rho A eps1 dr E C El q alfR eds ekv Zp W Fo f rel Fg2 Ig U ri imp XL L rhoe c Li lamK qs P cosf XC Wk x wf w ' +
  'eta Gp alfT B Fl Am sig m Mm Nn D a fi s T Wp pot Re epl Q M pl F p Us k I Om V ktr n lam sigv'
).split(' ').map((id) => LIELUMI[id]).sort((a, b) => a[1].localeCompare(b[1], 'lv'));

/** Lieluma atslēga bez atzīmēm un tā apraksts. */
export const lielumi = (a: Aprekins) =>
  a[0].split(' ').map((k) => {
    const id = k.replace(/[~!]/, '');
    const [tex, nos, mv, konst] = LIELUMI[id];
    return { id, tex, nos, mv, konst, negativs: k.endsWith('~'), periodisks: k.endsWith('!') };
  });

/**
 * Atrod lielumu nr no pārējiem (x): pirmo tieši, citus skaitliski – meklē, kur formulas abas puses sakrīt.
 * Tāpēc katrai formulai pietiek ar vienu funkciju. Atgriež visas derīgās vērtības.
 */
export function atrisini(a: Aprekins, nr: number, x: number[]): number[] {
  const { mv, negativs, periodisks } = lielumi(a)[nr];
  if (!nr) return [a[1](...x.slice(1))].filter((y) => isFinite(y) && (negativs || y >= 0));
  const g = (u: number) => a[1](...x.map((v, i) => (i === nr ? u : v)).slice(1)) - x[0];

  // režģis: leņķim ik pa 0,5°, citiem 40 punkti katrā desmitkārtā
  const rezgis = mv === '°'
    ? [Array.from({ length: negativs ? 361 : 181 }, (_, i) => i / 2)]
    : [1, -1].slice(0, negativs ? 2 : 1).map((z) => Array.from({ length: 3601 }, (_, i) => z * 10 ** ((i - 1800) / 40)));
  const saknes: number[] = mv !== '°' && abs(g(0)) <= 1e-12 * abs(x[0]) ? [0] : [];
  const mazs = saknes.length ? 1e-12 * Math.max(...x.filter(isFinite).map(abs)) : 0;

  // starp p un q funkcija maina zīmi: dala uz pusēm, līdz atrod nulli
  const nulle = (p: number, q: number) => {
    const [gp, lielakais] = [g(p), Math.max(abs(g(p)), abs(g(q)))];
    let u = p;
    for (let j = 0; j < 60; j++) {
      u = (p + q) / 2;
      if (g(u) * gp > 0) p = u;
      else q = u;
    }
    if (abs(g(u)) < 1e-6 * lielakais) saknes.push(u); // citādi tā ir dalīšana ar nulli, nevis sakne
  };

  for (const r of rezgis) {
    const y = r.map(g);
    for (let i = 0; i < r.length; i++) {
      if (y[i] === 0) saknes.push(r[i]);
      else if (y[i] * y[i + 1] < 0) nulle(r[i], r[i + 1]);
      else if (y[i] * y[i - 1] > 0 && y[i] * y[i + 1] > 0 && abs(y[i]) < abs(y[i - 1]) && abs(y[i]) <= abs(y[i + 1])) {
        // tuvojas nullei un atkal attālinās: vai nu tikai pieskaras (ķermenis augstākajā punktā), vai šķērso divreiz
        const z = Math.sign(y[i]);
        let [p, q] = [r[i - 1], r[i + 1]];
        for (let j = 0; j < 100; j++) {
          const [b, c] = [p + (q - p) / 3, q - (q - p) / 3];
          if (z * g(b) < z * g(c)) q = c;
          else p = b;
        }
        if (abs(g(p)) < 1e-11 * abs(y[i - 1])) saknes.push(p);
        else if (z * g(p) < 0) {
          nulle(r[i - 1], p);
          nulle(p, r[i + 1]);
        }
      }
    }
  }
  const der = saknes.filter((u) => !u || abs(u) > mazs);
  if (periodisks) return der.slice(0, 1);
  return der.length > 4 ? [] : der; // der jebkura vērtība, piem. 0 = μ · 0
}

export const nodarbibasNos = (cels: string): string => {
  const [id, nr] = cels.split('/');
  return `${id} ${KURSI.find((k) => k[0] === id)![2]} · ${+nr + 1}. nodarbība`;
};
