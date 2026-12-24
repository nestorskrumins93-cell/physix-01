/* ===== Formulu lapa: visas formulu lapas formulas; katra ved uz savu nodarbību ===== */
import { $, esc, meklet, mekletajs, store } from '../core/store';
import type { ViewFn } from '../types';
import { KURSI } from '../data/kursi-saraksts';
import { VIETAS } from '../data/vietas';
import { globuss } from './globuss';

export const SADALAS = ['Mehānika', 'Molekulārfizika un termodinamika', 'Elektromagnētisms', 'Optika un atomfizika'];

// [sadaļa, formula (TeX), nodarbība "temats/indekss" -> /kurss/temats/indekss]
export const FORMULAS: [number, string, string][] = [
  /* ---------- Mehānika ---------- */
  [0, 'v_{vid} = \\frac{l}{\\Delta t}', '11.1/7'],
  [0, 'a_x = \\frac{v_x - v_{0x}}{\\Delta t}', '11.2/0'],
  [0, 'x = x_0 + v_{0x}t + \\frac{a_x t^2}{2}', '11.2/4'],
  [0, 'v^2 - v_0^2 = 2as', '11.2/4'],
  [0, '\\omega = \\frac{\\varphi}{\\Delta t}', '11.2/12'],
  [0, '\\nu = \\frac{1}{T}', '11.2/12'],
  [0, 'v = \\frac{2\\pi R}{T}', '11.2/12'],
  [0, 'v = \\omega R', '11.2/12'],
  [0, 'a = \\frac{v^2}{R} = \\omega^2 R', '11.2/12'],
  [0, 'a = \\frac{F}{m}', '11.3/3'],
  [0, 'F = G\\frac{m_1 m_2}{R^2}', '11.4/0'],
  [0, 'F = mg', '8.6/1'],
  [0, 'F_e = -kx', '11.3/9'],
  [0, 'F_b = \\mu F_R', '11.3/7'],
  [0, 'F_A = \\rho_{\\text{šķ}}\\, g V_{\\text{ķ}}', '11.3/11'],
  [0, 'p = \\rho g h', '8.6/4'],
  [0, 'M = Fl', '11.3/12'],
  [0, 'p = mv', '11.3/5'],
  [0, 'A = Fs\\cos\\alpha', '11.5/0'],
  [0, 'P = \\frac{A}{\\Delta t}', '11.5/6'],
  [0, '\\eta = \\frac{A_l}{A_p}', '11.5/7'],
  [0, 'W_k = \\frac{mv^2}{2}', '11.5/2'],
  [0, 'W_p = mgh', '11.5/1'],
  [0, 'W_p = \\frac{kx^2}{2}', '11.5/1'],
  [0, 'x = x_m \\cos\\omega t', '11.6/1'],
  [0, 'T = 2\\pi\\sqrt{\\frac{l}{g}}', '11.6/2'],
  [0, 'T = 2\\pi\\sqrt{\\frac{m}{k}}', '11.6/3'],
  [0, '\\lambda = vT', '11.6/7'],
  /* ---------- Molekulārfizika un termodinamika ---------- */
  [1, 'M = m_0 N_A', '10.1/1'],
  [1, 'n = \\frac{N}{N_A} = \\frac{m}{M}', '10.1/1'],
  [1, '\\rho = \\frac{m}{V}', '8.1/8'],
  [1, 'p = \\frac{1}{3}\\frac{N}{V} m_0 \\overline{v^2}', '10.1/7'],
  [1, 'p = \\frac{N}{V} kT', '10.1/8'],
  [1, '\\overline{W_k} = \\frac{3}{2} kT', '10.1/8'],
  [1, '\\frac{pV}{T} = const', '10.1/6'],
  [1, 'pV = \\frac{m}{M} RT', '10.1/5'],
  [1, 'R = kN_A', '10.1/5'],
  [1, 'U = \\frac{3}{2}\\frac{m}{M} RT', '10.2/3'],
  [1, 'T = t + 273', '10.1/4'],
  [1, 'A = p\\Delta V', '10.2/2'],
  [1, 'Q = \\Delta U + A_g', '10.2/4'],
  [1, '\\eta_{max} = \\frac{T_1 - T_2}{T_1}', '10.2/6'],
  [1, '\\eta = \\frac{A}{Q}', '10.2/7'],
  [1, 'Q = cm\\Delta t', '10.2/0'],
  [1, 'Q = \\lambda m', '10.3/5'],
  [1, 'Q = Lm', '10.3/6'],
  [1, 'Q = qm', '9.1/9'],
  [1, '\\sigma = \\frac{F}{l}', '10.3/1'],
  [1, 'l = l_0(1 + \\alpha t)', '10.1/3'],
  [1, '\\varepsilon = \\frac{\\Delta l}{l_0}', '11.3/9'],
  [1, '\\sigma = \\frac{F}{S}', '11.3/9'],
  [1, 'r = \\frac{p}{p_0} = \\frac{\\rho}{\\rho_0}', '10.3/2'],
  /* ---------- Elektromagnētisms ---------- */
  [2, 'F = k\\frac{q_1 q_2}{\\varepsilon R^2}', '10.4/1'],
  [2, 'E = \\frac{F}{q}', '10.4/2'],
  [2, 'A = qEd', '10.4/5'],
  [2, '\\varphi = \\frac{W_p}{q}', '10.4/5'],
  [2, 'U = \\frac{A}{q}', '10.4/5'],
  [2, 'E = \\frac{U}{\\Delta d}', '10.4/5'],
  [2, 'C = \\frac{q}{U}', '10.4/6'],
  [2, 'C = \\frac{\\varepsilon\\varepsilon_0 S}{d}', '10.4/6'],
  [2, 'W = \\frac{CU^2}{2}', '10.4/8'],
  [2, 'R = \\rho\\frac{l}{S}', '10.5/2'],
  [2, 'R = R_0(1 + \\alpha t)', '10.6/0'],
  [2, 'I = \\frac{q}{\\Delta t}', '10.5/0'],
  [2, 'I = \\frac{U}{R}', '10.5/2'],
  [2, 'R = R_1 + R_2', '10.5/3'],
  [2, '\\frac{1}{R} = \\frac{1}{R_1} + \\frac{1}{R_2}', '10.5/3'],
  [2, '\\mathcal{E} = \\frac{A_{\\text{ār}}}{q}', '10.5/1'],
  [2, 'I = \\frac{\\mathcal{E}}{R + r}', '10.5/5'],
  [2, 'A = IU\\Delta t', '10.5/6'],
  [2, 'P = IU', '10.5/6'],
  [2, 'Q = I^2 R\\Delta t', '10.5/6'],
  [2, 'm = kI\\Delta t', '10.6/2'],
  [2, 'B = \\frac{M_m}{IS}', '10.7/0'],
  [2, 'F_A = BIl\\sin\\alpha', '10.7/1'],
  [2, 'F_L = Bqv\\sin\\alpha', '10.7/3'],
  [2, '\\Phi = BS\\cos\\alpha', '10.7/6'],
  [2, '\\mathcal{E} = Blv\\sin\\alpha', '10.7/7'],
  [2, '\\mathcal{E} = -\\frac{\\Delta\\Phi}{\\Delta t}', '10.7/7'],
  [2, 'L = \\frac{\\Phi}{I}', '10.7/8'],
  [2, '\\mathcal{E}_p = -L\\frac{\\Delta I}{\\Delta t}', '10.7/8'],
  [2, 'W = \\frac{LI^2}{2}', '10.7/8'],
  [2, 'T = 2\\pi\\sqrt{LC}', '12.2/0'],
  [2, 'i = I_m \\sin\\omega t', '12.1/1'],
  [2, 'I = \\frac{I_m}{\\sqrt{2}}', '12.1/2'],
  [2, 'U = \\frac{U_m}{\\sqrt{2}}', '12.1/2'],
  [2, 'X_L = \\omega L', '12.1/4'],
  [2, 'X_C = \\frac{1}{\\omega C}', '12.1/4'],
  [2, '\\cos\\varphi = \\frac{R}{Z}', '12.1/6'],
  [2, 'P = IU\\cos\\varphi', '12.1/6'],
  [2, 'k = \\frac{N_1}{N_2} = \\frac{U_1}{U_2}', '12.1/7'],
  /* ---------- Optika un atomfizika ---------- */
  [3, '\\frac{\\sin\\alpha}{\\sin\\gamma} = \\frac{v_1}{v_2} = \\frac{n_2}{n_1} = n', '12.3/1'],
  [3, 'D = \\frac{1}{F} = \\frac{1}{d} + \\frac{1}{f}', '12.4/4'],
  [3, '\\Gamma = \\frac{f}{d} = \\frac{H}{h}', '12.4/3'],
  [3, '\\Phi = \\frac{W}{\\Delta t}', '12.4/0'],
  [3, 'I = \\frac{\\Phi}{\\Omega}', '12.4/0'],
  [3, 'E = \\frac{\\Phi}{S}', '12.4/0'],
  [3, 'E = \\frac{I}{R^2}\\cos\\alpha', '12.4/0'],
  [3, 'd\\sin\\varphi = k\\lambda', '12.5/3'],
  [3, 'E = h\\nu', '12.6/0'],
  [3, 'h\\nu = A_i + E_k', '12.6/1'],
  [3, 'h\\nu = E_m - E_n', '12.6/2'],
  [3, 'E = mc^2', '12.8/1'],
  [3, 'A = Z + N', '12.8/0'],
  [3, 'N = N_0\\, 2^{-\\frac{t}{T}}', '12.8/3'],
];

const vieta = (cels: string) => VIETAS.find((v) => v[4].includes(cels))!;
console.assert(FORMULAS.every((f) => vieta(f[2])), 'Formulai trūkst vietas uz globusa');

/* Fizikālās konstantes (formulu lapas 2. puse) */
const KONSTANTES: [string, string, string][] = [
  ['Atommasas vienība', '1\\,u', '1{,}66 \\cdot 10^{-27}\\ kg'],
  ['Avogadro skaitlis', 'N_A', '6{,}02 \\cdot 10^{23}\\ mol^{-1}'],
  ['Bolcmaņa konstante', 'k', '1{,}38 \\cdot 10^{-23}\\ J/K'],
  ['Elektriskā konstante', '\\varepsilon_0', '8{,}85 \\cdot 10^{-12}\\ F/m'],
  ['Elektrona lādiņš', 'e', '1{,}6 \\cdot 10^{-19}\\ C'],
  ['Elektrona miera masa', 'm_e', '9{,}1 \\cdot 10^{-31}\\ kg'],
  ['Elektronvolts', '1\\,eV', '1{,}6 \\cdot 10^{-19}\\ J'],
  ['Gaismas ātrums vakuumā', 'c', '3{,}0 \\cdot 10^{8}\\ m/s'],
  ['Gravitācijas konstante', 'G', '6{,}67 \\cdot 10^{-11}\\ N\\,m^2/kg^2'],
  ['Kulona likuma konstante', 'k = \\frac{1}{4\\pi\\varepsilon_0}', '9{,}0 \\cdot 10^{9}\\ N\\,m^2/C^2'],
  ['Magnētiskā konstante', '\\mu_0', '1{,}26 \\cdot 10^{-6}\\ H/m'],
  ['Molārā gāzu konstante', 'R', '8{,}31\\ J/(mol\\,K)'],
  ['Neitrona miera masa', 'm_n', '1{,}675 \\cdot 10^{-27}\\ kg'],
  ['Normālais atmosfēras spiediens', 'p_0', '1{,}0 \\cdot 10^{5}\\ Pa'],
  ['Planka konstante', 'h', '6{,}63 \\cdot 10^{-34}\\ J\\,s'],
  ['Protona miera masa', 'm_p', '1{,}673 \\cdot 10^{-27}\\ kg'],
  ['Brīvās krišanas paātrinājums', 'g', '9{,}8\\ m/s^2'],
  ['Zemes rādiuss', 'R_Z', '6{,}4 \\cdot 10^{6}\\ m'],
  ['Zemes masa', 'M_Z', '6{,}0 \\cdot 10^{24}\\ kg'],
  ['Saules masa', 'M_S', '2{,}0 \\cdot 10^{30}\\ kg'],
];
const PRIEDEKLI: [string, string, string][] = [
  ['tera', 'T', '10^{12}'], ['giga', 'G', '10^{9}'], ['mega', 'M', '10^{6}'], ['kilo', 'k', '10^{3}'], ['hekto', 'h', '10^{2}'],
  ['deci', 'd', '10^{-1}'], ['centi', 'c', '10^{-2}'], ['mili', 'm', '10^{-3}'], ['mikro', 'µ', '10^{-6}'], ['nano', 'n', '10^{-9}'], ['piko', 'p', '10^{-12}'],
];

const nodarbibasNos = (cels: string): string => {
  const [id, nr] = cels.split('/');
  const k = KURSI.find((x) => x[0] === id);
  return `${id} ${k ? k[2] : ''} · ${+nr + 1}. nodarbība`;
};

export const renderFormulasView: ViewFn = (root) => {
  document.title = 'Formulas – Physix';
  store.visit({ route: 'formulas', title: 'Formulas' });
  root.innerHTML = '<p class="muted">Ielādē…</p>';
  let dzivs = true;
  const beigas = new AbortController();

  Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([{ default: katex }]) => {
    if (!dzivs) return;
    const tex = (s: string) => katex.renderToString(s, { throwOnError: false });

    root.innerHTML =
      '<div class="page-head"><h1>Formulas</h1><p class="muted">Visas formulu lapas formulas. Spied uz formulas, lai atvērtu nodarbību, kurā to mācās. Globuss parāda, kur šī fizika darbojas dzīvē.</p></div>' +
      mekletajs('Meklēt formulu vai konstanti (piem. svārstības, F = mg, 10.5)') +
      '<div class="fl-lapa"><aside class="card globuss"><div class="gl-lode"><canvas aria-hidden="true"></canvas><i></i></div>' +
      '<div aria-live="polite"><b>Fizika pasaulē</b><p>Izvēlies formulu, un globuss pagriezīsies uz vietu, kur tā darbojas.</p></div></aside><div>' +
      SADALAS.map(
        (nos, s) =>
          `<section class="fl-sadala fl-s${s}"><h2>${nos}</h2><div class="fl-rezgis">${FORMULAS.filter((f) => f[0] === s)
            .map(([, f, cels]) => {
              const nod = nodarbibasNos(cels);
              return `<a class="fl-formula" href="/kurss/${cels}" title="${esc(nod)}" data-meklet="${esc(`${nod} ${nos} ${f.replace(/\\[a-z]+/gi, '')}`)}">${tex('\\displaystyle ' + f)}<small>${esc(nod)}</small></a>`;
            })
            .join('')}</div></section>`,
      ).join('') +
      `<section class="fl-sadala"><h2>Konstantes</h2><div class="card"><table class="fl-tabula"><tbody>${KONSTANTES.map(
        ([n, s, val]) => `<tr data-meklet="${n}"><td>${n}</td><td>${tex(s)}</td><td>${tex(val)}</td></tr>`,
      ).join('')}</tbody></table></div></section>` +
      `<section class="fl-sadala"><h2>Priedēkļi</h2><div class="card"><table class="fl-tabula"><tbody>${PRIEDEKLI.map(
        ([n, s, val]) => `<tr data-meklet="${n}"><td>${n}</td><td>${s}</td><td>${tex(val)}</td></tr>`,
      ).join('')}</tbody></table></div></section></div></div>`;

    meklet(root);

    const kaste = $('.globuss', root)!;
    const lode = globuss(kaste);
    beigas.signal.onabort = lode.beigt;
    let tagad: ReturnType<typeof vieta> | undefined;
    const radit = (el: Element | null) => {
      const a = el?.closest('.fl-formula');
      const v = a && vieta(a.getAttribute('href')!.slice('/kurss/'.length));
      if (!v || v === tagad) return;
      tagad = v;
      lode.uz(v[0], v[1]);
      $('b', kaste)!.textContent = v[2];
      $('p', kaste)!.textContent = v[3];
    };
    root.addEventListener('focusin', (e) => radit(e.target as Element), beigas);
    // skārienekrānā nav peles: seko formulai, kas ritinot ir ekrāna vidū
    if (matchMedia('(hover: none)').matches)
      addEventListener('scroll', () => radit(document.elementFromPoint(innerWidth / 4, innerHeight * 0.6)), beigas);
    else root.addEventListener('mouseover', (e) => radit(e.target as Element), beigas);
  });

  return () => {
    dzivs = false;
    beigas.abort();
  };
};
