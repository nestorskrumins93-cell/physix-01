/* ===== Formulu lapa: visas formulas no fizikas formulu lapas, katra ar kalkulatoru un saiti uz nodarbību ===== */
import { esc, fmt, store } from '../core/store';
import type { ViewFn } from '../types';
import { KURSI } from '../data/kursi-saraksts';

/* Vienādojums: mainīgie "simbols|nosaukums|vienība|piemēra vērtība" (atdalīti ar ;) un f, kas atdod [kreisā puse, labā puse] */
interface Vienadojums {
  tex: string;
  mainigie: { sym: string; nos: string; vien: string; v: number }[];
  f: (x: number[]) => [number, number];
}
interface Formula {
  sadala: number;
  tex: string;
  nodarbiba: string; // "11.2/4" -> /kurss/11.2/4
  vien: Vienadojums[]; // vairāk par vienu, ja formulā ir vairākas vienādības (a = b = c)
}

const rad = (g: number) => (g * Math.PI) / 180;
const sin = (g: number) => Math.sin(rad(g));
const cos = (g: number) => Math.cos(rad(g));
const { sqrt, PI } = Math;

export const SADALAS = ['Mehānika', 'Molekulārfizika un termodinamika', 'Elektromagnētisms', 'Optika un atomfizika'];

// vienādojums: tex (ja atšķiras no formulas), mainīgie, f
const v = (mainigie: string, f: Vienadojums['f'], tex = ''): Vienadojums => ({
  tex,
  f,
  mainigie: mainigie.split(';').map((s) => {
    const [sym, nos, vien, vert] = s.split('|').map((x) => x.trim());
    return { sym, nos, vien, v: +vert };
  }),
});
const F = (sadala: number, tex: string, nodarbiba: string, ...vien: Vienadojums[]): Formula => ({
  sadala,
  tex,
  nodarbiba,
  vien: vien.map((x) => ({ ...x, tex: x.tex || tex })),
});

// bieži lietotās konstantes kā mainīgie ar noklusēto vērtību
const g = 'g|brīvās krišanas paātrinājums|m/s²|9.8';
const kB = 'k|Bolcmaņa konstante|J/K|1.38e-23';
const NA = 'N_A|Avogadro skaitlis|1/mol|6.02e23';
const Rg = 'R|molārā gāzu konstante|J/(mol·K)|8.31';
const h = 'h|Planka konstante|J·s|6.63e-34';

export const FORMULAS: Formula[] = [
  /* ---------- Mehānika ---------- */
  F(0, 'v_{vid} = \\frac{l}{\\Delta t}', '11.1/7', v('v_{vid}|vidējais ātrums|m/s|5; l|ceļš|m|100; \\Delta t|laiks|s|20', ([a, b, c]) => [a, b / c])),
  F(0, 'a_x = \\frac{v_x - v_{0x}}{\\Delta t}', '11.2/0', v('a_x|paātrinājums|m/s²|2; v_x|beigu ātrums|m/s|20; v_{0x}|sākuma ātrums|m/s|10; \\Delta t|laiks|s|5', ([a, b, c, d]) => [a, (b - c) / d])),
  F(0, 'x = x_0 + v_{0x}t + \\frac{a_x t^2}{2}', '11.2/4', v('x|koordināta|m|0; x_0|sākuma koordināta|m|0; v_{0x}|sākuma ātrums|m/s|2; t|laiks|s|4; a_x|paātrinājums|m/s²|1', ([x, x0, v0, t, a]) => [x, x0 + v0 * t + (a * t * t) / 2])),
  F(0, 'v^2 - v_0^2 = 2as', '11.2/4', v('v|beigu ātrums|m/s|10; v_0|sākuma ātrums|m/s|0; a|paātrinājums|m/s²|2; s|pārvietojums|m|25', ([b, s0, a, s]) => [b * b - s0 * s0, 2 * a * s])),
  F(0, '\\omega = \\frac{\\varphi}{\\Delta t}', '11.2/12', v('\\omega|leņķiskais ātrums|rad/s|3.14; \\varphi|pagrieziena leņķis|rad|6.28; \\Delta t|laiks|s|2', ([w, p, t]) => [w, p / t])),
  F(0, '\\nu = \\frac{1}{T}', '11.2/12', v('\\nu|frekvence|Hz|2; T|periods|s|0.5', ([n, T]) => [n, 1 / T])),
  F(0, 'v = \\frac{2\\pi R}{T}', '11.2/12', v('v|ātrums|m/s|3.14; R|rādiuss|m|1; T|periods|s|2', ([b, R, T]) => [b, (2 * PI * R) / T])),
  F(0, 'v = \\omega R', '11.2/12', v('v|ātrums|m/s|6; \\omega|leņķiskais ātrums|rad/s|3; R|rādiuss|m|2', ([b, w, R]) => [b, w * R])),
  F(
    0,
    'a = \\frac{v^2}{R} = \\omega^2 R',
    '11.2/12',
    v('a|centrtieces paātrinājums|m/s²|8; v|ātrums|m/s|4; R|rādiuss|m|2', ([a, b, R]) => [a, (b * b) / R], 'a = \\frac{v^2}{R}'),
    v('a|centrtieces paātrinājums|m/s²|18; \\omega|leņķiskais ātrums|rad/s|3; R|rādiuss|m|2', ([a, w, R]) => [a, w * w * R], 'a = \\omega^2 R'),
  ),
  F(0, 'a = \\frac{F}{m}', '11.3/3', v('a|paātrinājums|m/s²|2; F|spēks|N|10; m|masa|kg|5', ([a, f, m]) => [a, f / m])),
  F(0, 'F = G\\frac{m_1 m_2}{R^2}', '11.4/0', v('F|gravitācijas spēks|N|0; G|gravitācijas konstante|N·m²/kg²|6.67e-11; m_1|1. masa|kg|5.97e24; m_2|2. masa|kg|70; R|attālums|m|6.37e6', ([f, G, a, b, R]) => [f, (G * a * b) / (R * R)])),
  F(0, 'F = mg', '8.6/1', v(`F|smaguma spēks|N|49; m|masa|kg|5; ${g}`, ([f, m, gg]) => [f, m * gg])),
  F(0, 'F_e = -kx', '11.3/9', v('F_e|elastības spēks|N|-10; k|stingums|N/m|200; x|pagarinājums|m|0.05', ([f, k, x]) => [f, -k * x])),
  F(0, 'F_b = \\mu F_R', '11.3/7', v('F_b|berzes spēks|N|6; \\mu|berzes koeficients||0.3; F_R|reakcijas spēks|N|20', ([f, m, r]) => [f, m * r])),
  F(0, 'F_A = \\rho_{šķ}\\, g V_ķ', '11.3/11', v(`F_A|Arhimēda spēks|N|0; \\rho_{šķ}|šķidruma blīvums|kg/m³|1000; ${g}; V_ķ|iegremdētās daļas tilpums|m³|0.002`, ([f, r, gg, V]) => [f, r * gg * V])),
  F(0, 'p = \\rho g h', '8.6/4', v(`p|spiediens|Pa|0; \\rho|blīvums|kg/m³|1000; ${g}; h|dziļums|m|10`, ([p, r, gg, hh]) => [p, r * gg * hh])),
  F(0, 'M = Fl', '11.3/12', v('M|spēka moments|N·m|15; F|spēks|N|30; l|spēka plecs|m|0.5', ([M, f, l]) => [M, f * l])),
  F(0, 'p = mv', '11.3/5', v('p|impulss|kg·m/s|20; m|masa|kg|2; v|ātrums|m/s|10', ([p, m, b]) => [p, m * b])),
  F(0, 'A = Fs\\cos\\alpha', '11.5/0', v('A|darbs|J|0; F|spēks|N|50; s|pārvietojums|m|10; \\alpha|leņķis|°|60', ([A, f, s, al]) => [A, f * s * cos(al)])),
  F(0, 'P = \\frac{A}{\\Delta t}', '11.5/6', v('P|jauda|W|100; A|darbs|J|1000; \\Delta t|laiks|s|10', ([P, A, t]) => [P, A / t])),
  F(0, '\\eta = \\frac{A_l}{A_p}', '11.5/7', v('\\eta|lietderības koeficients||0.8; A_l|lietderīgais darbs|J|800; A_p|patērētais darbs|J|1000', ([e, l, p]) => [e, l / p])),
  F(0, 'W_k = \\frac{mv^2}{2}', '11.5/2', v('W_k|kinētiskā enerģija|J|0; m|masa|kg|2; v|ātrums|m/s|10', ([W, m, b]) => [W, (m * b * b) / 2])),
  F(0, 'W_p = mgh', '11.5/1', v(`W_p|potenciālā enerģija|J|0; m|masa|kg|2; ${g}; h|augstums|m|10`, ([W, m, gg, hh]) => [W, m * gg * hh])),
  F(0, 'W_p = \\frac{kx^2}{2}', '11.5/1', v('W_p|potenciālā enerģija|J|0; k|stingums|N/m|200; x|deformācija|m|0.1', ([W, k, x]) => [W, (k * x * x) / 2])),
  F(0, 'x = x_m \\cos\\omega t', '11.6/1', v('x|koordināta|m|0; x_m|amplitūda|m|0.1; \\omega|cikliskā frekvence|rad/s|3.14; t|laiks|s|0.5', ([x, m, w, t]) => [x, m * Math.cos(w * t)])),
  F(0, 'T = 2\\pi\\sqrt{\\frac{l}{g}}', '11.6/2', v(`T|periods|s|0; l|svārsta garums|m|1; ${g}`, ([T, l, gg]) => [T, 2 * PI * sqrt(l / gg)])),
  F(0, 'T = 2\\pi\\sqrt{\\frac{m}{k}}', '11.6/3', v('T|periods|s|0; m|masa|kg|0.5; k|stingums|N/m|50', ([T, m, k]) => [T, 2 * PI * sqrt(m / k)])),
  F(0, '\\lambda = vT', '11.6/7', v('\\lambda|viļņa garums|m|0; v|viļņa ātrums|m/s|340; T|periods|s|0.002', ([l, b, T]) => [l, b * T])),

  /* ---------- Molekulārfizika un termodinamika ---------- */
  F(1, 'M = m_0 N_A', '10.1/1', v(`M|molmasa|kg/mol|0; m_0|molekulas masa|kg|2.99e-26; ${NA}`, ([M, m, n]) => [M, m * n])),
  F(
    1,
    'n = \\frac{N}{N_A} = \\frac{m}{M}',
    '10.1/1',
    v(`n|vielas daudzums|mol|0; N|molekulu skaits|—|1.204e24; ${NA}`, ([n, N, A]) => [n, N / A], 'n = \\frac{N}{N_A}'),
    v('n|vielas daudzums|mol|0; m|masa|kg|0.036; M|molmasa|kg/mol|0.018', ([n, m, M]) => [n, m / M], 'n = \\frac{m}{M}'),
  ),
  F(1, '\\rho = \\frac{m}{V}', '8.1/8', v('\\rho|blīvums|kg/m³|0; m|masa|kg|2.7; V|tilpums|m³|0.001', ([r, m, V]) => [r, m / V])),
  F(1, 'p = \\frac{1}{3}\\frac{N}{V} m_0 \\overline{v^2}', '10.1/7', v('p|spiediens|Pa|0; N|molekulu skaits|—|2.7e25; V|tilpums|m³|1; m_0|molekulas masa|kg|4.65e-26; \\overline{v^2}|ātruma kvadrāta vidējā vērtība|m²/s²|2.5e5', ([p, N, V, m, b]) => [p, (N / V) * m * b / 3])),
  F(1, 'p = \\frac{N}{V} kT', '10.1/8', v(`p|spiediens|Pa|0; N|molekulu skaits|—|2.7e25; V|tilpums|m³|1; ${kB}; T|absolūtā temperatūra|K|273`, ([p, N, V, k, T]) => [p, (N / V) * k * T])),
  F(1, '\\overline{W_k} = \\frac{3}{2} kT', '10.1/8', v(`\\overline{W_k}|molekulas vidējā kinētiskā enerģija|J|0; ${kB}; T|absolūtā temperatūra|K|300`, ([W, k, T]) => [W, 1.5 * k * T])),
  F(1, '\\frac{pV}{T} = const', '10.1/6', v('p_2|beigu spiediens|Pa|0; V_2|beigu tilpums|m³|0.5; T_2|beigu temperatūra|K|300; p_1|sākuma spiediens|Pa|1e5; V_1|sākuma tilpums|m³|1; T_1|sākuma temperatūra|K|300', ([p2, V2, T2, p1, V1, T1]) => [(p2 * V2) / T2, (p1 * V1) / T1], '\\frac{p_1 V_1}{T_1} = \\frac{p_2 V_2}{T_2}')),
  F(1, 'pV = \\frac{m}{M} RT', '10.1/5', v(`p|spiediens|Pa|0; V|tilpums|m³|0.0224; m|masa|kg|0.032; M|molmasa|kg/mol|0.032; ${Rg}; T|absolūtā temperatūra|K|273`, ([p, V, m, M, R, T]) => [p * V, (m / M) * R * T])),
  F(1, 'R = kN_A', '10.1/5', v(`R|molārā gāzu konstante|J/(mol·K)|0; ${kB}; ${NA}`, ([R, k, n]) => [R, k * n])),
  F(1, 'U = \\frac{3}{2}\\frac{m}{M} RT', '10.2/3', v(`U|iekšējā enerģija|J|0; m|masa|kg|0.004; M|molmasa|kg/mol|0.004; ${Rg}; T|absolūtā temperatūra|K|300`, ([U, m, M, R, T]) => [U, 1.5 * (m / M) * R * T])),
  F(1, 'T = t + 273', '10.1/4', v('T|absolūtā temperatūra|K|0; t|temperatūra|°C|20', ([T, t]) => [T, t + 273])),
  F(1, 'A = p\\Delta V', '10.2/2', v('A|gāzes darbs|J|0; p|spiediens|Pa|1e5; \\Delta V|tilpuma izmaiņa|m³|0.002', ([A, p, d]) => [A, p * d])),
  F(1, 'Q = \\Delta U + A_g', '10.2/4', v('Q|siltuma daudzums|J|0; \\Delta U|iekšējās enerģijas izmaiņa|J|300; A_g|gāzes darbs|J|200', ([Q, U, A]) => [Q, U + A])),
  F(1, '\\eta_{max} = \\frac{T_1 - T_2}{T_1}', '10.2/6', v('\\eta_{max}|maksimālais lietderības koeficients||0; T_1|sildītāja temperatūra|K|600; T_2|dzesētāja temperatūra|K|300', ([e, a, b]) => [e, (a - b) / a])),
  F(1, '\\eta = \\frac{A}{Q}', '10.2/7', v('\\eta|lietderības koeficients||0; A|lietderīgais darbs|J|300; Q|saņemtais siltums|J|1000', ([e, A, Q]) => [e, A / Q])),
  F(1, 'Q = cm\\Delta t', '10.2/0', v('Q|siltuma daudzums|J|0; c|īpatnējā siltumietilpība|J/(kg·°C)|4200; m|masa|kg|2; \\Delta t|temperatūras izmaiņa|°C|10', ([Q, c, m, t]) => [Q, c * m * t])),
  F(1, 'Q = \\lambda m', '10.3/5', v('Q|siltuma daudzums|J|0; \\lambda|īpatnējais kušanas siltums|J/kg|3.3e5; m|masa|kg|0.3', ([Q, l, m]) => [Q, l * m])),
  F(1, 'Q = Lm', '10.3/6', v('Q|siltuma daudzums|J|0; L|īpatnējais iztvaikošanas siltums|J/kg|2.3e6; m|masa|kg|0.1', ([Q, L, m]) => [Q, L * m])),
  F(1, 'Q = qm', '9.1/9', v('Q|siltuma daudzums|J|0; q|īpatnējais sadegšanas siltums|J/kg|4.4e7; m|masa|kg|0.5', ([Q, q, m]) => [Q, q * m])),
  F(1, '\\sigma = \\frac{F}{l}', '10.3/1', v('\\sigma|virsmas spraiguma koeficients|N/m|0; F|virsmas spraiguma spēks|N|0.0073; l|robežas garums|m|0.1', ([s, f, l]) => [s, f / l])),
  F(1, 'l = l_0(1 + \\alpha t)', '10.1/3', v('l|garums|m|0; l_0|sākuma garums|m|100; \\alpha|lineārās izplešanās koeficients|1/°C|1.2e-5; t|temperatūra|°C|40', ([l, l0, a, t]) => [l, l0 * (1 + a * t)])),
  F(1, '\\varepsilon = \\frac{\\Delta l}{l_0}', '11.3/9', v('\\varepsilon|relatīvais pagarinājums||0; \\Delta l|pagarinājums|m|0.002; l_0|sākuma garums|m|2', ([e, d, l]) => [e, d / l])),
  F(1, '\\sigma = \\frac{F}{S}', '11.3/9', v('\\sigma|mehāniskais spriegums|Pa|0; F|spēks|N|1000; S|šķērsgriezuma laukums|m²|1e-5', ([s, f, S]) => [s, f / S])),
  F(
    1,
    'r = \\frac{p}{p_0} = \\frac{\\rho}{\\rho_0}',
    '10.3/2',
    v('r|relatīvais mitrums||0; p|tvaika parciālspiediens|Pa|1400; p_0|piesātināta tvaika spiediens|Pa|2340', ([r, p, p0]) => [r, p / p0], 'r = \\frac{p}{p_0}'),
    v('r|relatīvais mitrums||0; \\rho|tvaika blīvums|kg/m³|0.0104; \\rho_0|piesātināta tvaika blīvums|kg/m³|0.0173', ([r, a, b]) => [r, a / b], 'r = \\frac{\\rho}{\\rho_0}'),
  ),

  /* ---------- Elektromagnētisms ---------- */
  F(2, 'F = k\\frac{q_1 q_2}{\\varepsilon R^2}', '10.4/1', v('F|Kulona spēks|N|0; k|Kulona konstante|N·m²/C²|9e9; q_1|1. lādiņš|C|2e-6; q_2|2. lādiņš|C|3e-6; \\varepsilon|dielektriskā caurlaidība||1; R|attālums|m|0.1', ([f, k, a, b, e, R]) => [f, (k * a * b) / (e * R * R)])),
  F(2, 'E = \\frac{F}{q}', '10.4/2', v('E|lauka intensitāte|N/C|0; F|spēks|N|0.006; q|lādiņš|C|2e-6', ([E, f, q]) => [E, f / q])),
  F(2, 'A = qEd', '10.4/5', v('A|lauka darbs|J|0; q|lādiņš|C|2e-6; E|lauka intensitāte|V/m|5000; d|attālums|m|0.1', ([A, q, E, d]) => [A, q * E * d])),
  F(2, '\\varphi = \\frac{W_p}{q}', '10.4/5', v('\\varphi|potenciāls|V|0; W_p|potenciālā enerģija|J|0.001; q|lādiņš|C|2e-6', ([p, W, q]) => [p, W / q])),
  F(2, 'U = \\frac{A}{q}', '10.4/5', v('U|spriegums|V|0; A|darbs|J|0.002; q|lādiņš|C|1e-5', ([U, A, q]) => [U, A / q])),
  F(2, 'E = \\frac{U}{\\Delta d}', '10.4/5', v('E|lauka intensitāte|V/m|0; U|spriegums|V|200; \\Delta d|attālums|m|0.04', ([E, U, d]) => [E, U / d])),
  F(2, 'C = \\frac{q}{U}', '10.4/6', v('C|kapacitāte|F|0; q|lādiņš|C|1e-4; U|spriegums|V|50', ([C, q, U]) => [C, q / U])),
  F(2, 'C = \\frac{\\varepsilon\\varepsilon_0 S}{d}', '10.4/6', v('C|kapacitāte|F|0; \\varepsilon|dielektriskā caurlaidība||2; \\varepsilon_0|elektriskā konstante|F/m|8.85e-12; S|plašu laukums|m²|0.01; d|attālums|m|0.001', ([C, e, e0, S, d]) => [C, (e * e0 * S) / d])),
  F(2, 'W = \\frac{CU^2}{2}', '10.4/8', v('W|lauka enerģija|J|0; C|kapacitāte|F|1e-4; U|spriegums|V|100', ([W, C, U]) => [W, (C * U * U) / 2])),
  F(2, 'R = \\rho\\frac{l}{S}', '10.5/2', v('R|pretestība|Ω|0; \\rho|īpatnējā pretestība|Ω·m|1.7e-8; l|vada garums|m|100; S|šķērsgriezuma laukums|m²|1e-6', ([R, r, l, S]) => [R, (r * l) / S])),
  F(2, 'R = R_0(1 + \\alpha t)', '10.6/0', v('R|pretestība|Ω|0; R_0|pretestība 0 °C|Ω|100; \\alpha|pretestības termiskais koeficients|1/°C|0.0043; t|temperatūra|°C|50', ([R, R0, a, t]) => [R, R0 * (1 + a * t)])),
  F(2, 'I = \\frac{q}{\\Delta t}', '10.5/0', v('I|strāvas stiprums|A|0; q|lādiņš|C|30; \\Delta t|laiks|s|60', ([I, q, t]) => [I, q / t])),
  F(2, 'I = \\frac{U}{R}', '10.5/2', v('I|strāvas stiprums|A|0; U|spriegums|V|12; R|pretestība|Ω|6', ([I, U, R]) => [I, U / R])),
  F(2, 'R = R_1 + R_2', '10.5/3', v('R|kopējā pretestība|Ω|0; R_1|1. pretestība|Ω|4; R_2|2. pretestība|Ω|6', ([R, a, b]) => [R, a + b])),
  F(2, '\\frac{1}{R} = \\frac{1}{R_1} + \\frac{1}{R_2}', '10.5/3', v('R|kopējā pretestība|Ω|0; R_1|1. pretestība|Ω|4; R_2|2. pretestība|Ω|6', ([R, a, b]) => [1 / R, 1 / a + 1 / b])),
  F(2, '\\mathcal{E} = \\frac{A_{ār}}{q}', '10.5/1', v('\\mathcal{E}|elektrodzinējspēks|V|0; A_{ār}|ārējo spēku darbs|J|45; q|lādiņš|C|10', ([E, A, q]) => [E, A / q])),
  F(2, 'I = \\frac{\\mathcal{E}}{R + r}', '10.5/5', v('I|strāvas stiprums|A|0; \\mathcal{E}|elektrodzinējspēks|V|4.5; R|ārējā pretestība|Ω|8; r|iekšējā pretestība|Ω|1', ([I, E, R, r]) => [I, E / (R + r)])),
  F(2, 'A = IU\\Delta t', '10.5/6', v('A|strāvas darbs|J|0; I|strāvas stiprums|A|2; U|spriegums|V|230; \\Delta t|laiks|s|60', ([A, I, U, t]) => [A, I * U * t])),
  F(2, 'P = IU', '10.5/6', v('P|jauda|W|0; I|strāvas stiprums|A|2; U|spriegums|V|230', ([P, I, U]) => [P, I * U])),
  F(2, 'Q = I^2 R\\Delta t', '10.5/6', v('Q|siltuma daudzums|J|0; I|strāvas stiprums|A|2; R|pretestība|Ω|50; \\Delta t|laiks|s|60', ([Q, I, R, t]) => [Q, I * I * R * t])),
  F(2, 'm = kI\\Delta t', '10.6/2', v('m|izdalītā masa|kg|0; k|elektroķīmiskais ekvivalents|kg/C|3.3e-7; I|strāvas stiprums|A|2; \\Delta t|laiks|s|3600', ([m, k, I, t]) => [m, k * I * t])),
  F(2, 'B = \\frac{M_m}{IS}', '10.7/0', v('B|magnētiskā indukcija|T|0; M_m|maksimālais spēka moments|N·m|0.002; I|strāvas stiprums|A|2; S|rāmīša laukums|m²|0.01', ([B, M, I, S]) => [B, M / (I * S)])),
  F(2, 'F_A = BIl\\sin\\alpha', '10.7/1', v('F_A|Ampēra spēks|N|0; B|magnētiskā indukcija|T|0.5; I|strāvas stiprums|A|4; l|vada garums|m|0.2; \\alpha|leņķis|°|90', ([f, B, I, l, a]) => [f, B * I * l * sin(a)])),
  F(2, 'F_L = Bqv\\sin\\alpha', '10.7/3', v('F_L|Lorenca spēks|N|0; B|magnētiskā indukcija|T|0.1; q|lādiņš|C|1.6e-19; v|ātrums|m/s|1e6; \\alpha|leņķis|°|90', ([f, B, q, b, a]) => [f, B * q * b * sin(a)])),
  F(2, '\\Phi = BS\\cos\\alpha', '10.7/6', v('\\Phi|magnētiskā plūsma|Wb|0; B|magnētiskā indukcija|T|0.2; S|laukums|m²|0.05; \\alpha|leņķis|°|0', ([p, B, S, a]) => [p, B * S * cos(a)])),
  F(2, '\\mathcal{E} = Blv\\sin\\alpha', '10.7/7', v('\\mathcal{E}|inducētais EDS|V|0; B|magnētiskā indukcija|T|0.5; l|vada garums|m|0.2; v|ātrums|m/s|5; \\alpha|leņķis|°|90', ([E, B, l, b, a]) => [E, B * l * b * sin(a)])),
  F(2, '\\mathcal{E} = -\\frac{\\Delta\\Phi}{\\Delta t}', '10.7/7', v('\\mathcal{E}|inducētais EDS|V|0; \\Delta\\Phi|plūsmas izmaiņa|Wb|-0.03; \\Delta t|laiks|s|0.01', ([E, d, t]) => [E, -d / t])),
  F(2, 'L = \\frac{\\Phi}{I}', '10.7/8', v('L|induktivitāte|H|0; \\Phi|magnētiskā plūsma|Wb|0.01; I|strāvas stiprums|A|2', ([L, p, I]) => [L, p / I])),
  F(2, '\\mathcal{E}_p = -L\\frac{\\Delta I}{\\Delta t}', '10.7/8', v('\\mathcal{E}_p|pašindukcijas EDS|V|0; L|induktivitāte|H|0.2; \\Delta I|strāvas izmaiņa|A|-3; \\Delta t|laiks|s|0.01', ([E, L, d, t]) => [E, (-L * d) / t])),
  F(2, 'W = \\frac{LI^2}{2}', '10.7/8', v('W|magnētiskā lauka enerģija|J|0; L|induktivitāte|H|0.2; I|strāvas stiprums|A|3', ([W, L, I]) => [W, (L * I * I) / 2])),
  F(2, 'T = 2\\pi\\sqrt{LC}', '12.2/0', v('T|periods|s|0; L|induktivitāte|H|0.001; C|kapacitāte|F|1e-9', ([T, L, C]) => [T, 2 * PI * sqrt(L * C)])),
  F(2, 'i = I_m \\sin\\omega t', '12.1/1', v('i|momentānā strāva|A|0; I_m|amplitūda|A|5; \\omega|cikliskā frekvence|rad/s|314; t|laiks|s|0.0025', ([i, m, w, t]) => [i, m * Math.sin(w * t)])),
  F(2, 'I = \\frac{I_m}{\\sqrt{2}}', '12.1/2', v('I|efektīvā strāva|A|0; I_m|amplitūda|A|10', ([I, m]) => [I, m / sqrt(2)])),
  F(2, 'U = \\frac{U_m}{\\sqrt{2}}', '12.1/2', v('U|efektīvais spriegums|V|0; U_m|amplitūda|V|325', ([U, m]) => [U, m / sqrt(2)])),
  F(2, 'X_L = \\omega L', '12.1/4', v('X_L|induktīvā pretestība|Ω|0; \\omega|cikliskā frekvence|rad/s|314; L|induktivitāte|H|0.2', ([X, w, L]) => [X, w * L])),
  F(2, 'X_C = \\frac{1}{\\omega C}', '12.1/4', v('X_C|kapacitīvā pretestība|Ω|0; \\omega|cikliskā frekvence|rad/s|314; C|kapacitāte|F|1e-5', ([X, w, C]) => [X, 1 / (w * C)])),
  F(2, '\\cos\\varphi = \\frac{R}{Z}', '12.1/6', v('\\cos\\varphi|jaudas koeficients||0; R|aktīvā pretestība|Ω|40; Z|pilnā pretestība|Ω|50', ([c, R, Z]) => [c, R / Z])),
  F(2, 'P = IU\\cos\\varphi', '12.1/6', v('P|aktīvā jauda|W|0; I|strāvas stiprums|A|5; U|spriegums|V|230; \\cos\\varphi|jaudas koeficients||0.8', ([P, I, U, c]) => [P, I * U * c])),
  F(
    2,
    'k = \\frac{N_1}{N_2} = \\frac{U_1}{U_2}',
    '12.1/7',
    v('k|transformācijas koeficients||0; N_1|primārās tinuma vijumi|—|1000; N_2|sekundārā tinuma vijumi|—|50', ([k, a, b]) => [k, a / b], 'k = \\frac{N_1}{N_2}'),
    v('k|transformācijas koeficients||0; U_1|primārais spriegums|V|230; U_2|sekundārais spriegums|V|11.5', ([k, a, b]) => [k, a / b], 'k = \\frac{U_1}{U_2}'),
  ),

  /* ---------- Optika un atomfizika ---------- */
  F(
    3,
    '\\frac{\\sin\\alpha}{\\sin\\gamma} = \\frac{v_1}{v_2} = \\frac{n_2}{n_1} = n',
    '12.3/1',
    v('n|relatīvais laušanas koeficients||0; \\alpha|krišanas leņķis|°|45; \\gamma|laušanas leņķis|°|32', ([n, a, c]) => [n, sin(a) / sin(c)], 'n = \\frac{\\sin\\alpha}{\\sin\\gamma}'),
    v('n|relatīvais laušanas koeficients||0; v_1|ātrums 1. vidē|m/s|3e8; v_2|ātrums 2. vidē|m/s|2.25e8', ([n, a, b]) => [n, a / b], 'n = \\frac{v_1}{v_2}'),
    v('n|relatīvais laušanas koeficients||0; n_2|2. vides laušanas koeficients||1.5; n_1|1. vides laušanas koeficients||1', ([n, a, b]) => [n, a / b], 'n = \\frac{n_2}{n_1}'),
  ),
  F(
    3,
    'D = \\frac{1}{F} = \\frac{1}{d} + \\frac{1}{f}',
    '12.4/4',
    v('D|optiskais stiprums|dptr|0; F|fokusa attālums|m|0.25', ([D, f]) => [D, 1 / f], 'D = \\frac{1}{F}'),
    v('F|fokusa attālums|m|0; d|attālums līdz priekšmetam|m|0.3; f|attālums līdz attēlam|m|0.6', ([f, d, ff]) => [1 / f, 1 / d + 1 / ff], '\\frac{1}{F} = \\frac{1}{d} + \\frac{1}{f}'),
  ),
  F(
    3,
    '\\Gamma = \\frac{f}{d} = \\frac{H}{h}',
    '12.4/3',
    v('\\Gamma|lineārais palielinājums||0; f|attālums līdz attēlam|m|0.6; d|attālums līdz priekšmetam|m|0.3', ([G, f, d]) => [G, f / d], '\\Gamma = \\frac{f}{d}'),
    v('\\Gamma|lineārais palielinājums||0; H|attēla augstums|m|0.04; h|priekšmeta augstums|m|0.02', ([G, H, hh]) => [G, H / hh], '\\Gamma = \\frac{H}{h}'),
  ),
  F(3, '\\Phi = \\frac{W}{\\Delta t}', '12.4/0', v('\\Phi|gaismas plūsma|W|0; W|izstarotā enerģija|J|600; \\Delta t|laiks|s|60', ([p, W, t]) => [p, W / t])),
  F(3, 'I = \\frac{\\Phi}{\\Omega}', '12.4/0', v('I|gaismas stiprums|cd|0; \\Phi|gaismas plūsma|lm|1256; \\Omega|telpas leņķis|sr|12.56', ([I, p, o]) => [I, p / o])),
  F(3, 'E = \\frac{\\Phi}{S}', '12.4/0', v('E|apgaismojums|lx|0; \\Phi|gaismas plūsma|lm|800; S|laukums|m²|4', ([E, p, S]) => [E, p / S])),
  F(3, 'E = \\frac{I}{R^2}\\cos\\alpha', '12.4/0', v('E|apgaismojums|lx|0; I|gaismas stiprums|cd|100; R|attālums|m|2; \\alpha|krišanas leņķis|°|0', ([E, I, R, a]) => [E, (I / (R * R)) * cos(a)])),
  F(3, 'd\\sin\\varphi = k\\lambda', '12.5/3', v('\\lambda|viļņa garums|m|0; d|režģa periods|m|1e-5; \\varphi|novirzes leņķis|°|3.4; k|maksimuma kārta||1', ([l, d, p, k]) => [d * sin(p), k * l])),
  F(3, 'E = h\\nu', '12.6/0', v(`E|kvanta enerģija|J|0; ${h}; \\nu|frekvence|Hz|5e14`, ([E, hh, n]) => [E, hh * n])),
  F(3, 'h\\nu = A_i + E_k', '12.6/1', v(`E_k|fotoelektrona kinētiskā enerģija|J|0; ${h}; \\nu|frekvence|Hz|1e15; A_i|izejas darbs|J|3.6e-19`, ([E, hh, n, A]) => [hh * n, A + E])),
  F(3, 'h\\nu = E_m - E_n', '12.6/2', v(`\\nu|izstarotā frekvence|Hz|0; ${h}; E_m|augstākais līmenis|J|-5.4e-19; E_n|zemākais līmenis|J|-2.18e-18`, ([n, hh, m, k]) => [hh * n, m - k])),
  F(3, 'E = mc^2', '12.8/1', v('E|enerģija|J|0; m|masa|kg|0.001; c|gaismas ātrums|m/s|3e8', ([E, m, c]) => [E, m * c * c])),
  F(3, 'A = Z + N', '12.8/0', v('A|masas skaitlis||0; Z|protonu skaits||92; N|neitronu skaits||143', ([A, Z, N]) => [A, Z + N])),
  F(3, 'N = N_0\\, 2^{-\\frac{t}{T}}', '12.8/3', v('N|neizšķīdušie kodoli|—|0; N_0|sākotnējais kodolu skaits|—|1e6; t|laiks|d|16; T|pussabrukšanas periods|d|8', ([N, N0, t, T]) => [N, N0 * 2 ** (-t / T)])),
];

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

/* Skaitlis: pieņem komatu, 1,6e-19 un 1,6·10^-19 */
export function lasitSkaitli(s: string): number {
  const t = s.trim().replace(/\s/g, '').replace(',', '.').replace(/[·×*x]10\^?/i, 'e').replace('−', '-');
  return t === '' || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? NaN : Number(t);
}

/* Atrisina vienādojumu pret nezināmo (indekss j): meklē zīmes maiņu, tad dala uz pusēm.
   Mazākā pozitīvā sakne tiek atrasta pirmā (piem. laiks kvadrātvienādojumā). */
export function atrisinat(eq: Vienadojums, vertibas: number[], j: number): number {
  const g = (x: number) => {
    const xs = vertibas.slice();
    xs[j] = x;
    const [a, b] = eq.f(xs);
    return a - b;
  };
  const der = (x: number) => {
    const xs = vertibas.slice();
    xs[j] = x;
    const [a, b] = eq.f(xs);
    return isFinite(a) && isFinite(b) && Math.abs(a - b) <= 1e-9 * (Math.abs(a) + Math.abs(b) + 1e-300);
  };
  if (der(0)) return 0;
  // leņķi (°) meklē 0–180° ar 0,25° soli; citus lielumus logaritmiski no ±1e-40 līdz ±1e40
  const soli: number[][] =
    eq.mainigie[j].vien === '°'
      ? [Array.from({ length: 721 }, (_, i) => i / 4)]
      : [1, -1].map((zime) => Array.from({ length: 321 }, (_, i) => zime * 10 ** (-40 + i / 4)));
  for (const punkti of soli) {
    for (let i = 1; i < punkti.length; i++) {
      let [a, b] = [punkti[i - 1], punkti[i]];
      if (der(b)) return b; // precīzs trāpījums, arī pieskares sakne (sin 90° = 1)
      let ga = g(a);
      const gb = g(b);
      if (!isFinite(ga) || !isFinite(gb) || Math.sign(ga) === Math.sign(gb)) continue;
      for (let k = 0; k < 200; k++) {
        const m = (a + b) / 2;
        const gm = g(m);
        if (Math.sign(gm) === Math.sign(ga)) [a, ga] = [m, gm];
        else b = m;
      }
      if (der((a + b) / 2)) return (a + b) / 2; // citādi tas bija pārrāvums (piem. 1/x), meklē tālāk
    }
  }
  return NaN;
}

const nodarbibasNos = (cels: string): string => {
  const [id, nr] = cels.split('/');
  const k = KURSI.find((x) => x[0] === id);
  return `${id} ${k ? k[2] : ''} · ${+nr + 1}. nodarbība`;
};

export const renderFormulasView: ViewFn = (root, params = []) => {
  document.title = 'Formulas – Physix';
  store.visit({ route: 'formulas', title: 'Formulas' });
  root.innerHTML = '<p class="muted">Ielādē…</p>';
  let atverta = params[0] !== undefined ? +params[0] : -1;
  let dzivs = true;

  Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([{ default: katex }]) => {
    if (!dzivs) return;
    const tex = (s: string, bloks = false) => katex.renderToString(s, { displayMode: bloks, throwOnError: false });

    root.innerHTML =
      '<div class="page-head"><h1>Formulas</h1><p class="muted">Visas formulu lapas formulas. Spied uz formulas, lai rēķinātu ar to un atvērtu nodarbību.</p></div>' +
      '<input type="text" class="fl-meklet" placeholder="Meklēt formulu vai lielumu (piem. jauda, Ω, spiediens)" aria-label="Meklēt formulu">' +
      SADALAS.map(
        (nos, s) =>
          `<section class="fl-sadala fl-s${s}"><h2>${nos}</h2><div class="fl-rezgis">${FORMULAS.map((f, i) =>
            f.sadala === s
              ? `<button type="button" class="fl-formula" data-i="${i}" aria-expanded="false" data-meklet="${esc(
                  (f.vien.flatMap((e) => e.mainigie.map((m) => m.nos + ' ' + m.sym + ' ' + m.vien)).join(' ') + ' ' + nos).toLowerCase(),
                )}">${tex('\\displaystyle ' + f.tex)}</button>`
              : '',
          ).join('')}</div></section>`,
      ).join('') +
      `<section class="fl-sadala"><h2>Konstantes</h2><div class="card"><table class="fl-tabula"><tbody>${KONSTANTES.map(
        ([n, s, val]) => `<tr><td>${n}</td><td>${tex(s)}</td><td>${tex(val)}</td></tr>`,
      ).join('')}</tbody></table></div>` +
      `<h2>Priedēkļi</h2><div class="card"><table class="fl-tabula"><tbody>${PRIEDEKLI.map(
        ([n, s, val]) => `<tr><td>${n}</td><td>${s}</td><td>${tex(val)}</td></tr>`,
      ).join('')}</tbody></table></div></section>`;

    const panelis = document.createElement('div');
    panelis.className = 'card fl-panelis';

    function atvert(i: number, ritinat = false): void {
      root.querySelectorAll('.fl-formula').forEach((b) => b.setAttribute('aria-expanded', String(+(b as HTMLElement).dataset.i! === i)));
      const poga = root.querySelector<HTMLElement>(`.fl-formula[data-i="${i}"]`);
      if (!poga || atverta === i) {
        atverta = -1;
        panelis.remove();
        history.replaceState(null, '', '/formulas');
        return;
      }
      atverta = i;
      history.replaceState(null, '', `/formulas/${i}`);
      // panelis rindas beigās, zem nospiestās formulas
      panelis.remove();
      let pec: Element = poga;
      while (pec.nextElementSibling && (pec.nextElementSibling as HTMLElement).offsetTop === poga.offsetTop) pec = pec.nextElementSibling;
      pec.after(panelis);
      zimet(FORMULAS[i], 0, 0);
      if (ritinat) poga.scrollIntoView({ block: 'center' });
    }

    // vert: ievadītās vērtības; pārslēdzot nezināmo, iepriekšējais rezultāts paliek savā laukā
    function zimet(f: Formula, ei: number, nezinamais: number, vert = f.vien[ei].mainigie.map((m) => m.v)): void {
      const eq = f.vien[ei];
      panelis.innerHTML =
        (f.vien.length > 1
          ? `<div class="row fl-vien">${f.vien.map((e, k) => `<button type="button" class="btn${k === ei ? ' primary' : ''}" data-e="${k}">${tex(e.tex)}</button>`).join('')}</div>`
          : '') +
        `<div class="fl-liela">${tex(eq.tex, true)}</div>` +
        `<p class="muted">Aprēķināt:</p><div class="row fl-nez">${eq.mainigie
          .map((m, k) => `<button type="button" class="btn${k === nezinamais ? ' primary' : ''}" data-k="${k}" title="${esc(m.nos)}">${tex(m.sym)}</button>`)
          .join('')}</div>` +
        `<div class="fl-ievade">${eq.mainigie
          .map((m, k) =>
            k === nezinamais
              ? ''
              : `<label class="f"><span class="fl-nos">${tex(m.sym)} – ${esc(m.nos)}${m.vien ? `, ${esc(m.vien)}` : ''}</span><input type="text" inputmode="decimal" data-k="${k}" value="${fmt(vert[k])}"></label>`,
          )
          .join('')}</div>` +
        `<div class="fl-rezultats" aria-live="polite"></div>` +
        `<a class="btn primary" href="/kurss/${f.nodarbiba}">Uz nodarbību: ${esc(nodarbibasNos(f.nodarbiba))} →</a>`;

      const rekinat = () => {
        panelis.querySelectorAll<HTMLInputElement>('input[data-k]').forEach((ie) => (vert[+ie.dataset.k!] = lasitSkaitli(ie.value)));
        const m = eq.mainigie[nezinamais];
        const kluda = vert.findIndex((x, k) => k !== nezinamais && !isFinite(x));
        const x = kluda < 0 ? atrisinat(eq, vert, nezinamais) : NaN;
        vert[nezinamais] = x;
        panelis.querySelector('.fl-rezultats')!.innerHTML =
          kluda >= 0
            ? `<span class="no">Ieraksti skaitli laukā ${tex(eq.mainigie[kluda].sym)} (piem. 1,6e-19).</span>`
            : isFinite(x)
              ? `${tex(`${m.sym} = ${fmt(x).replace(/e([-+]?\d+)/, ' \\cdot 10^{$1}').replace(',', '{,}')}${m.vien && m.vien !== '—' ? `\\ \\text{${m.vien}}` : ''}`, true)}<p class="muted">${esc(m.nos)}</p>`
              : '<span class="no">Ar šīm vērtībām atrisinājuma nav.</span>';
      };
      panelis.querySelectorAll<HTMLInputElement>('input').forEach((ie) => (ie.oninput = rekinat));
      panelis.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((b) => b.tagName === 'BUTTON' && (b.onclick = () => zimet(f, ei, +b.dataset.k!, vert)));
      panelis.querySelectorAll<HTMLButtonElement>('[data-e]').forEach((b) => (b.onclick = () => zimet(f, +b.dataset.e!, 0)));
      rekinat();
    }

    root.querySelectorAll<HTMLButtonElement>('.fl-formula').forEach((b) => (b.onclick = () => atvert(+b.dataset.i!)));
    root.querySelector<HTMLInputElement>('.fl-meklet')!.oninput = (e) => {
      const q = (e.target as HTMLInputElement).value.trim().toLowerCase();
      root.querySelectorAll<HTMLElement>('.fl-formula').forEach((b) => (b.hidden = !!q && !b.dataset.meklet!.includes(q)));
      root.querySelectorAll<HTMLElement>('.fl-sadala').forEach((s) => (s.hidden = !!q && !!s.querySelector('.fl-formula') && !s.querySelector('.fl-formula:not([hidden])')));
      if (q) {
        panelis.remove();
        atverta = -1;
      }
    };
    if (atverta >= 0) {
      const i = atverta;
      atverta = -1;
      atvert(i, true);
    }
  });

  return () => {
    dzivs = false;
  };
};
