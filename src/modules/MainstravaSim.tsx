import { useEffect, useRef, useState } from 'react';
import { redzamiba } from '../simulacijas/zimet';

// Pieejamie ķēdes moduļu veidi
export type ModulaTips =
  | 'rezistors'
  | 'spuldze'
  | 'sledzis'
  | 'drosinatajs'
  | 'kondensators'
  | 'spole'
  | 'diode'
  | 'ampermetrs'
  | 'mezgls'
  | 'avots';

export interface KedesModulis {
  id: string;
  tips: ModulaTips;
  vertiba: number; // R (Ω), I_max (A), C (mF), L (H)
  x: number; // centrs uz dēļa (loģiskie pikseļi)
  y: number;
  rot: 0 | 1; // 0 = horizontāli, 1 = vertikāli
  atverts?: boolean; // slēdzim
  pargajis?: boolean; // drošinātājam
}

// Vads savieno divus kontaktus: "modulaId:kontaktaNr"
interface Vads {
  id: string;
  a: string;
  b: string;
}

type Rezims = 'ac' | 'dc' | 'taisn';

interface ModulaApraksts {
  nosaukums: string;
  apraksts: string;
  simbolsSvg: string;
  noklVertiba: number;
  min: number;
  max: number;
  solis: number;
  vieniba: string;
}

const MODULU_KATALOGS: Record<ModulaTips, ModulaApraksts> = {
  spuldze: { nosaukums: 'Spuldze', apraksts: 'Spīd atkarībā no jaudas P = U·I', simbolsSvg: '<circle cx="12" cy="12" r="7"/><path d="m8.5 14 2-4 3 3 2-4"/>', noklVertiba: 6, min: 2, max: 30, solis: 1, vieniba: 'Ω' },
  rezistors: { nosaukums: 'Rezistors', apraksts: 'Ierobežo strāvu (Ω)', simbolsSvg: '<path d="M2 12h4l2-5 3 10 3-10 3 10 2-5h3"/>', noklVertiba: 10, min: 1, max: 40, solis: 1, vieniba: 'Ω' },
  sledzis: { nosaukums: 'Slēdzis', apraksts: 'Atver vai aizver ķēdi', simbolsSvg: '<circle cx="6" cy="14" r="2"/><circle cx="18" cy="14" r="2"/><path d="M7.5 13 17 7"/>', noklVertiba: 0, min: 0, max: 1, solis: 1, vieniba: '' },
  drosinatajs: { nosaukums: 'Drošinātājs', apraksts: 'Pārdeg pie pārslodzes', simbolsSvg: '<rect x="5" y="7" width="14" height="10" rx="2"/><path d="M7 12c2-3 4-3 5 0s3 3 5 0"/>', noklVertiba: 2.5, min: 0.5, max: 8, solis: 0.5, vieniba: 'A' },
  kondensators: { nosaukums: 'Kondensators', apraksts: 'Bloķē DC, vada AC ar fāzi', simbolsSvg: '<path d="M3 12h7M14 12h7M10 6v12M14 6v12"/>', noklVertiba: 80, min: 10, max: 300, solis: 10, vieniba: 'mF' },
  spole: { nosaukums: 'Spole', apraksts: 'Induktivitāte L (H)', simbolsSvg: '<path d="M2 14h3a2.5 2.5 0 0 1 5 0 2.5 2.5 0 0 1 5 0 2.5 2.5 0 0 1 5 0h2"/>', noklVertiba: 1.0, min: 0.2, max: 4.0, solis: 0.2, vieniba: 'H' },
  diode: { nosaukums: 'Diode', apraksts: 'Vada strāvu tikai vienā virzienā (no kreisā uz labo kontaktu)', simbolsSvg: '<path d="M3 12h5m8 0h5M8 7l8 5-8 5zM16 7v10"/>', noklVertiba: 0, min: 0, max: 1, solis: 1, vieniba: '' },
  ampermetrs: { nosaukums: 'Ampērmetrs', apraksts: 'Mēra strāvu I (A)', simbolsSvg: '<circle cx="12" cy="12" r="8"/><path d="m9.5 15 2.5-6 2.5 6M10.3 13h3.4"/>', noklVertiba: 0, min: 0, max: 1, solis: 1, vieniba: '' },
  mezgls: { nosaukums: 'Mezgls', apraksts: 'Sadala vai apvieno vadus (4 kontakti)', simbolsSvg: '<circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>', noklVertiba: 0, min: 0, max: 1, solis: 1, vieniba: '' },
  avots: { nosaukums: 'Avots', apraksts: 'Sprieguma avots', simbolsSvg: '<circle cx="12" cy="12" r="8"/>', noklVertiba: 0, min: 0, max: 1, solis: 1, vieniba: '' },
};

const PALETE = (Object.keys(MODULU_KATALOGS) as ModulaTips[]).filter((t) => t !== 'avots');

// Dēļa loģiskais izmērs; audeklā tiek mērogots pēc platuma
const DW = 600;
const DH = 300;
const G_VADS = 1e3; // vada / aizvērta slēdža vadītspēja (1 mΩ)

const tuvak10 = (v: number) => Math.round(v / 10) * 10;

// Kontaktu pozīcijas un virziens, kurā vads iziet no kontakta
function kontakti(m: KedesModulis): { x: number; y: number; ass: 'h' | 'v' }[] {
  if (m.tips === 'mezgls') {
    return [
      { x: m.x - 18, y: m.y, ass: 'h' },
      { x: m.x + 18, y: m.y, ass: 'h' },
      { x: m.x, y: m.y - 18, ass: 'v' },
      { x: m.x, y: m.y + 18, ass: 'v' },
    ];
  }
  return m.rot === 0
    ? [{ x: m.x - 30, y: m.y, ass: 'h' }, { x: m.x + 30, y: m.y, ass: 'h' }]
    : [{ x: m.x, y: m.y - 30, ass: 'v' }, { x: m.x, y: m.y + 30, ass: 'v' }];
}

function kontaktaPoz(moduli: KedesModulis[], gals: string) {
  const [id, nr] = gals.split(':');
  const m = moduli.find((x) => x.id === id);
  return m ? kontakti(m)[Number(nr)] : undefined;
}

// Vads ir L formas lauzta līnija: vispirms pa sākuma kontakta asi
function vadaPunkti(moduli: KedesModulis[], v: Vads): [number, number][] | null {
  const a = kontaktaPoz(moduli, v.a);
  const b = kontaktaPoz(moduli, v.b);
  if (!a || !b) return null;
  const stur: [number, number] = a.ass === 'h' ? [b.x, a.y] : [a.x, b.y];
  return [[a.x, a.y], stur, [b.x, b.y]];
}

function attalumsLidzNogrieznim(px: number, py: number, [ax, ay]: [number, number], [bx, by]: [number, number]) {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

// LU sadalījums ar galveno elementu: matricu sadala vienreiz, pēc tam katru soli risina ātri
function sadalitLU(Y: number[][]) {
  const n = Y.length;
  const p = Array.from({ length: n }, (_, i) => i);
  for (let k = 0; k < n; k++) {
    let m = k;
    for (let r = k + 1; r < n; r++) if (Math.abs(Y[r][k]) > Math.abs(Y[m][k])) m = r;
    [Y[k], Y[m]] = [Y[m], Y[k]];
    [p[k], p[m]] = [p[m], p[k]];
    for (let r = k + 1; r < n; r++) {
      const f = (Y[r][k] /= Y[k][k]);
      if (f) for (let c = k + 1; c < n; c++) Y[r][c] -= f * Y[k][c];
    }
  }
  return { LU: Y, p };
}

function atrisinatLU(LU: number[][], p: number[], b: number[]): number[] {
  const n = b.length;
  const v = p.map((i) => b[i]);
  for (let k = 0; k < n; k++) for (let c = 0; c < k; c++) v[k] -= LU[k][c] * v[c];
  for (let k = n - 1; k >= 0; k--) {
    for (let c = k + 1; c < n; c++) v[k] -= LU[k][c] * v[c];
    v[k] /= LU[k][k];
  }
  return v;
}

interface Elements {
  a: number;
  b: number;
  G: number;
  id: string;
  tips?: ModulaTips;
}

// Sadalītā matrica atkarīga tikai no shēmas, soļa h un diožu stāvokļiem, tāpēc to glabā kešā
interface Kese {
  moduli: KedesModulis[];
  vadi: Vads[];
  h: number;
  rezims: Rezims;
  atslega: string;
  el: Elements[];
  LU: number[][];
  p: number[];
}

interface SimStavoklis {
  laiks: number;
  uC: Record<string, number>; // kondensatoru spriegumi
  iL: Record<string, number>; // spoļu strāvas
  vada: Record<string, boolean>; // diožu (un taisngrieža) stāvoklis
  strav: Record<string, number>; // elementu un vadu strāvas
  nobide: Record<string, number>; // elektronu punktu nobīde vados
  avotaU: number;
  vesture: { t: number; u: number; i: number }[];
  kese: Kese | null;
}

export const jaunsStavoklis = (): SimStavoklis => ({ laiks: 0, uC: {}, iL: {}, vada: {}, strav: {}, nobide: {}, avotaU: 0, vesture: [], kese: null });

function sagatavot(moduli: KedesModulis[], vadi: Vads[], st: SimStavoklis, h: number, rezims: Rezims): Kese | null {
  const avotsVada = rezims !== 'taisn' || st.vada.avots !== false;
  const atslega = moduli.map((m) => (m.tips === 'diode' && st.vada[m.id] ? 1 : 0)).join('') + (avotsVada ? 1 : 0);
  const k = st.kese;
  if (k && k.moduli === moduli && k.vadi === vadi && k.h === h && k.rezims === rezims && k.atslega === atslega) return k;

  const idx = new Map<string, number>();
  for (const m of moduli) kontakti(m).forEach((_, i) => idx.set(`${m.id}:${i}`, idx.size));
  const n = idx.size;
  if (!n) return null;

  const el: Elements[] = [];
  const pievienot = (a: string, b: string, G: number, id: string, tips?: ModulaTips) => {
    const ia = idx.get(a);
    const ib = idx.get(b);
    if (ia !== undefined && ib !== undefined && ia !== ib) el.push({ a: ia, b: ib, G, id, tips });
  };
  for (const v of vadi) pievienot(v.a, v.b, G_VADS, v.id);
  for (const m of moduli) {
    const a = `${m.id}:0`;
    const b = `${m.id}:1`;
    if (m.tips === 'rezistors' || m.tips === 'spuldze') pievienot(a, b, 1 / m.vertiba, m.id);
    else if (m.tips === 'sledzis') { if (!m.atverts) pievienot(a, b, G_VADS, m.id); }
    else if (m.tips === 'drosinatajs') { if (!m.pargajis) pievienot(a, b, G_VADS, m.id); }
    else if (m.tips === 'ampermetrs') pievienot(a, b, G_VADS, m.id);
    else if (m.tips === 'kondensators') pievienot(a, b, (m.vertiba * 1e-3) / h, m.id, m.tips);
    else if (m.tips === 'spole') pievienot(a, b, h / m.vertiba, m.id, m.tips);
    else if (m.tips === 'diode') pievienot(a, b, st.vada[m.id] ? 10 : 1e-7, m.id);
    else if (m.tips === 'mezgls') for (const i of [1, 2, 3]) pievienot(a, `${m.id}:${i}`, G_VADS, `${m.id}~${i}`);
    // Iekšējā pretestība 0,05 Ω; taisngriezis (tilts) neļauj strāvai plūst atpakaļ avotā
    else if (m.tips === 'avots') pievienot(a, b, avotsVada ? 20 : 1e-7, m.id, m.tips);
  }

  const Y = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) Y[i][i] = 1e-9; // neliela noplūde, lai nesavienoti kontakti nesabojā sistēmu
  const zeme = idx.get('avots:1');
  if (zeme !== undefined) Y[zeme][zeme] += 1e6;
  for (const e of el) {
    Y[e.a][e.a] += e.G;
    Y[e.b][e.b] += e.G;
    Y[e.a][e.b] -= e.G;
    Y[e.b][e.a] -= e.G;
  }
  return (st.kese = { moduli, vadi, h, rezims, atslega, el, ...sadalitLU(Y) });
}

// Viens laika solis h ar mezglu potenciālu metodi (rezistīvi aizvietotāji C un L)
export function simulacijasSolis(moduli: KedesModulis[], vadi: Vads[], st: SimStavoklis, uE: number, h: number, rezims: Rezims) {
  for (let iter = 0; iter < 6; iter++) {
    const k = sagatavot(moduli, vadi, st, h, rezims);
    if (!k) return;
    // Strāvas avoti J: kondensatora lādiņš, spoles strāva, avota EDS
    const J = k.el.map((e) =>
      e.tips === 'kondensators' ? -e.G * (st.uC[e.id] || 0) : e.tips === 'spole' ? st.iL[e.id] || 0 : e.tips === 'avots' ? -e.G * uE : 0
    );
    const rhs = new Array(k.p.length).fill(0);
    k.el.forEach((e, i) => {
      rhs[e.a] -= J[i];
      rhs[e.b] += J[i];
    });
    const v = atrisinatLU(k.LU, k.p, rhs);

    const strav: Record<string, number> = {};
    const spr: Record<string, number> = {};
    k.el.forEach((e, i) => {
      spr[e.id] = v[e.a] - v[e.b];
      strav[e.id] = e.G * spr[e.id] + J[i];
    });

    let mainijas = false;
    for (const m of moduli) {
      if (m.tips === 'diode') {
        const jaunais = st.vada[m.id] ? strav[m.id] > 0 : (spr[m.id] || 0) > 0;
        if (jaunais !== !!st.vada[m.id]) { st.vada[m.id] = jaunais; mainijas = true; }
      } else if (m.tips === 'avots' && rezims === 'taisn') {
        const vadaTagad = st.vada.avots !== false;
        const jaunais = vadaTagad ? -(strav.avots ?? 0) >= 0 : uE - (spr.avots ?? 0) > 0;
        if (jaunais !== vadaTagad) { st.vada.avots = jaunais; mainijas = true; }
      }
    }
    if (mainijas && iter < 5) continue;

    for (const m of moduli) {
      if (m.tips === 'kondensators') st.uC[m.id] = spr[m.id] ?? 0;
      if (m.tips === 'spole') st.iL[m.id] = strav[m.id] ?? 0;
    }
    st.strav = strav;
    return;
  }
}

// Gatavu shēmu veidotāji
type Apraksts = { tips: ModulaTips } & Partial<KedesModulis>;
type Shema = { moduli: KedesModulis[]; vadi: Vads[] };

const M = (id: string, tips: ModulaTips, x: number, y: number, rot: 0 | 1 = 0): KedesModulis => ({
  id,
  tips,
  vertiba: MODULU_KATALOGS[tips].noklVertiba,
  x,
  y,
  rot,
  atverts: tips === 'sledzis' ? false : undefined,
  pargajis: tips === 'drosinatajs' ? false : undefined,
});
const V = (a: string, b: string): Vads => ({ id: `${a}>${b}`, a, b });

// Avots kreisajā pusē, moduļi augšējā vadā, apakšā atgriešanās caur diviem mezgliem
function virknesShema(saraksts: Apraksts[]): Shema {
  const moduli = [M('avots', 'avots', 60, 150, 1), M('ja', 'mezgls', 580, 250), M('jb', 'mezgls', 60, 250)];
  const vadi: Vads[] = [];
  let iepr = 'avots:0';
  saraksts.forEach((s, i) => {
    const id = `p${i + 1}`;
    const x = saraksts.length > 1 ? 150 + (i * 390) / (saraksts.length - 1) : 330;
    moduli.push({ ...M(id, s.tips, tuvak10(x), 50), ...s, id });
    vadi.push(V(iepr, `${id}:0`));
    iepr = `${id}:1`;
  });
  vadi.push(V(iepr, 'ja:2'), V('ja:0', 'jb:1'), V('jb:2', 'avots:1'));
  return { moduli, vadi };
}

// Avots → viens modulis augšā → mezgli sadala strāvu paralēlos zaros (līdz 3)
function paralelaShema(augsa: Apraksts, zari: Apraksts[]): Shema {
  const moduli = [M('avots', 'avots', 60, 150, 1), { ...M('p1', augsa.tips, 160, 50), ...augsa, id: 'p1' }, M('jb', 'mezgls', 60, 250)];
  const vadi = [V('avots:0', 'p1:0'), V('jb:2', 'avots:1')];
  zari.forEach((s, i) => {
    const x = 300 + i * 120;
    moduli.push(M(`j${i}`, 'mezgls', x, 50), M(`k${i}`, 'mezgls', x, 250), { ...M(`z${i}`, s.tips, x, 150, 1), ...s, id: `z${i}` });
    vadi.push(
      V(i === 0 ? 'p1:1' : `j${i - 1}:1`, `j${i}:0`),
      V(`j${i}:3`, `z${i}:0`),
      V(`z${i}:1`, `k${i}:2`),
      V(`k${i}:0`, i === 0 ? 'jb:1' : `k${i - 1}:1`)
    );
  });
  return { moduli, vadi };
}

export const PARAUGI: Record<string, { nosaukums: string; rezims: Rezims; U0: number; f: number; shema: () => Shema }> = {
  'ac-pamata': { nosaukums: 'AC pamats', rezims: 'ac', U0: 12, f: 1, shema: () => virknesShema([{ tips: 'rezistors', vertiba: 6 }, { tips: 'spuldze', vertiba: 6 }]) },
  diode: { nosaukums: 'Diode (½)', rezims: 'ac', U0: 14, f: 1, shema: () => virknesShema([{ tips: 'diode' }, { tips: 'spuldze', vertiba: 6 }, { tips: 'ampermetrs' }]) },
  'ac-dc': { nosaukums: 'AC → DC (tilts)', rezims: 'taisn', U0: 14, f: 1, shema: () => paralelaShema({ tips: 'ampermetrs' }, [{ tips: 'kondensators', vertiba: 50 }, { tips: 'spuldze', vertiba: 6 }]) },
  drosinatajs: { nosaukums: 'Drošinātājs', rezims: 'dc', U0: 12, f: 1, shema: () => virknesShema([{ tips: 'sledzis' }, { tips: 'drosinatajs', vertiba: 2 }, { tips: 'spuldze', vertiba: 5 }]) },
  rlc: { nosaukums: 'RLC ķēde', rezims: 'ac', U0: 16, f: 1.2, shema: () => virknesShema([{ tips: 'rezistors', vertiba: 4 }, { tips: 'kondensators', vertiba: 50 }, { tips: 'spole', vertiba: 1.2 }, { tips: 'spuldze', vertiba: 6 }]) },
  paraleli: { nosaukums: 'Paralēli', rezims: 'ac', U0: 12, f: 0.8, shema: () => paralelaShema({ tips: 'sledzis' }, [{ tips: 'spuldze', vertiba: 6 }, { tips: 'rezistors', vertiba: 12 }, { tips: 'spuldze', vertiba: 10 }]) },
};

interface VilksanasStavoklis {
  veids: 'palete' | 'modulis' | 'vads';
  tips: ModulaTips;
  modulaId?: string;
  gals?: string; // vada sākuma kontakts
  sakumaX: number;
  sakumaY: number;
  x: number; // klienta koordinātas
  y: number;
  bx: number; // dēļa koordinātas
  by: number;
  dx: number; // satvēriena nobīde no moduļa centra
  dy: number;
  aktiva: boolean;
  virsAudekla: boolean;
}

// Maiņstrāvas un līdzstrāvas ķēde uz brīva dēļa: moduļus var novietot jebkur un savienot ar vadiem
export default function MainstravaSim({ sakumaRezims = 'ac' }: { sakumaRezims?: 'ac' | 'dc' }) {
  const audeklsRef = useRef<HTMLCanvasElement | null>(null);

  const [rezims, setRezims] = useState<Rezims>(sakumaRezims);
  const [amplitudaU0, setAmplitudaU0] = useState(12);
  const [frekvenceF, setFrekvenceF] = useState(1);
  const [darbojas, setDarbojas] = useState(true);
  const [moduli, setModuli] = useState<KedesModulis[]>(() => PARAUGI['ac-pamata'].shema().moduli);
  const [vadi, setVadi] = useState<Vads[]>(() => PARAUGI['ac-pamata'].shema().vadi);
  const [izveletaisId, setIzveletaisId] = useState<string | null>('p2');
  const [vilksanaUi, setVilksanaUi] = useState<VilksanasStavoklis | null>(null);

  const parametriRef = useRef({ rezims, U0: amplitudaU0, f: frekvenceF, darbojas, moduli, vadi, izveletaisId });
  parametriRef.current = { rezims, U0: amplitudaU0, f: frekvenceF, darbojas, moduli, vadi, izveletaisId };

  const vilksanaRef = useRef<VilksanasStavoklis | null>(null);
  const stavoklisRef = useRef<SimStavoklis>(jaunsStavoklis());
  const merogsRef = useRef(1);
  const nakIdRef = useRef(100);

  const laiksTxtRef = useRef<HTMLSpanElement | null>(null);
  const spriegumsTxtRef = useRef<HTMLSpanElement | null>(null);
  const stravaTxtRef = useRef<HTMLSpanElement | null>(null);
  const jaudaTxtRef = useRef<HTMLSpanElement | null>(null);
  const impedanceTxtRef = useRef<HTMLSpanElement | null>(null);

  const pievienotModuli = (tips: ModulaTips, x?: number, y?: number) => {
    let px = x;
    let py = y;
    if (px === undefined || py === undefined) {
      // Klikšķis paletē: pirmā brīvā vieta dēļa vidusdaļā
      const brivs: [number, number][] = [];
      for (const yy of [150, 110, 190]) for (let xx = 160; xx <= 540; xx += 70) brivs.push([xx, yy]);
      [px, py] = brivs.find(([xx, yy]) => parametriRef.current.moduli.every((m) => Math.hypot(m.x - xx, m.y - yy) > 55)) ?? [300, 150];
    }
    const jauns = M(`m${nakIdRef.current++}`, tips, tuvak10(px), tuvak10(py));
    setModuli((iepr) => [...iepr, jauns]);
    setIzveletaisId(jauns.id);
  };

  const nonemtModuli = (id: string) => {
    if (id === 'avots') return;
    setModuli((iepr) => iepr.filter((m) => m.id !== id));
    setVadi((iepr) => iepr.filter((v) => !v.a.startsWith(`${id}:`) && !v.b.startsWith(`${id}:`)));
    setIzveletaisId((pasr) => (pasr === id ? null : pasr));
  };

  const mainitModuli = (id: string, izmainas: Partial<KedesModulis>) => {
    setModuli((iepr) => iepr.map((m) => (m.id === id ? { ...m, ...izmainas } : m)));
  };

  const izladetKondensatoru = () => {
    stavoklisRef.current.uC = {};
  };

  // Kas atrodas dēļa punktā: kontakts, modulis vai vads
  const atrastKontaktu = (bx: number, by: number, radiuss = 11) => {
    for (const m of parametriRef.current.moduli) {
      const k = kontakti(m).findIndex((p) => Math.hypot(p.x - bx, p.y - by) <= radiuss);
      if (k !== -1) return `${m.id}:${k}`;
    }
    return null;
  };

  const uzDela = (clientX: number, clientY: number) => {
    const t = audeklsRef.current?.getBoundingClientRect();
    if (!t) return { bx: 0, by: 0, virs: false };
    const s = merogsRef.current;
    const bx = (clientX - t.left) / s;
    const by = (clientY - t.top) / s;
    return { bx, by, virs: bx >= -10 && bx <= DW + 10 && by >= -10 && by <= DH + 10 };
  };

  // Vilkšanas un nomešanas apstrāde (pele + skārienekrāns)
  useEffect(() => {
    const uzKustibu = (notikums: PointerEvent) => {
      const pasr = vilksanaRef.current;
      if (!pasr) return;
      const aktiva = pasr.aktiva || Math.hypot(notikums.clientX - pasr.sakumaX, notikums.clientY - pasr.sakumaY) > 7;
      if (!aktiva) return;
      const { bx, by, virs } = uzDela(notikums.clientX, notikums.clientY);
      const jauns = { ...pasr, aktiva, x: notikums.clientX, y: notikums.clientY, bx, by, virsAudekla: virs };
      vilksanaRef.current = jauns;
      setVilksanaUi(jauns);
      if (pasr.veids === 'modulis' && pasr.modulaId && virs) {
        const x = Math.max(30, Math.min(DW - 30, tuvak10(bx - pasr.dx)));
        const y = Math.max(30, Math.min(DH - 30, tuvak10(by - pasr.dy)));
        mainitModuli(pasr.modulaId, { x, y });
      }
    };

    const uzAtlaidesanu = () => {
      const pasr = vilksanaRef.current;
      if (!pasr) return;
      vilksanaRef.current = null;
      setVilksanaUi(null);

      if (pasr.veids === 'palete') {
        if (!pasr.aktiva) pievienotModuli(pasr.tips);
        else if (pasr.virsAudekla) pievienotModuli(pasr.tips, Math.max(30, Math.min(DW - 30, pasr.bx)), Math.max(30, Math.min(DH - 30, pasr.by)));
      } else if (pasr.veids === 'modulis' && pasr.modulaId) {
        const id = pasr.modulaId;
        if (pasr.aktiva) {
          if (!pasr.virsAudekla) nonemtModuli(id);
          return;
        }
        // Īss klikšķis bez vilkšanas
        const m = parametriRef.current.moduli.find((item) => item.id === id);
        setIzveletaisId(id);
        if (m?.tips === 'sledzis') mainitModuli(id, { atverts: !m.atverts });
        else if (m?.tips === 'drosinatajs' && m.pargajis) mainitModuli(id, { pargajis: false });
      } else if (pasr.veids === 'vads' && pasr.gals && pasr.aktiva) {
        const merkis = atrastKontaktu(pasr.bx, pasr.by, 14);
        const a = pasr.gals;
        if (merkis && merkis !== a && merkis.split(':')[0] !== a.split(':')[0]) {
          setVadi((iepr) =>
            iepr.some((v) => (v.a === a && v.b === merkis) || (v.a === merkis && v.b === a))
              ? iepr
              : [...iepr, { id: `v${nakIdRef.current++}`, a, b: merkis }]
          );
        }
      }
    };

    window.addEventListener('pointermove', uzKustibu);
    window.addEventListener('pointerup', uzAtlaidesanu);
    window.addEventListener('pointercancel', uzAtlaidesanu);
    return () => {
      window.removeEventListener('pointermove', uzKustibu);
      window.removeEventListener('pointerup', uzAtlaidesanu);
      window.removeEventListener('pointercancel', uzAtlaidesanu);
    };
  }, []);

  const saktVilksanu = (dati: Partial<VilksanasStavoklis> & { veids: VilksanasStavoklis['veids']; tips: ModulaTips }, notikums: React.PointerEvent) => {
    notikums.preventDefault();
    const { bx, by } = uzDela(notikums.clientX, notikums.clientY);
    vilksanaRef.current = {
      sakumaX: notikums.clientX,
      sakumaY: notikums.clientY,
      x: notikums.clientX,
      y: notikums.clientY,
      bx,
      by,
      dx: 0,
      dy: 0,
      aktiva: false,
      virsAudekla: dati.veids !== 'palete',
      ...dati,
    };
  };

  const saktVilksanuAudekla = (notikums: React.PointerEvent<HTMLCanvasElement>) => {
    const { bx, by } = uzDela(notikums.clientX, notikums.clientY);
    const { moduli: aktModuli, vadi: aktVadi } = parametriRef.current;

    // 1) kontakts → velk jaunu vadu
    const gals = atrastKontaktu(bx, by);
    if (gals) {
      const m = aktModuli.find((x) => x.id === gals.split(':')[0])!;
      saktVilksanu({ veids: 'vads', tips: m.tips, gals }, notikums);
      return;
    }
    // 2) moduļa korpuss → pārvieto moduli
    const m = [...aktModuli].reverse().find((x) => Math.abs(x.x - bx) <= (x.rot ? 18 : 26) && Math.abs(x.y - by) <= (x.rot ? 26 : 18));
    if (m) {
      saktVilksanu({ veids: 'modulis', tips: m.tips, modulaId: m.id, dx: bx - m.x, dy: by - m.y }, notikums);
      return;
    }
    // 3) vads → uzklikšķinot to noņem
    const vads = aktVadi.find((v) => {
      const p = vadaPunkti(aktModuli, v);
      return p && (attalumsLidzNogrieznim(bx, by, p[0], p[1]) < 6 || attalumsLidzNogrieznim(bx, by, p[1], p[2]) < 6);
    });
    if (vads) setVadi((iepr) => iepr.filter((v) => v.id !== vads.id));
  };

  useEffect(() => {
    const audekls = audeklsRef.current;
    if (!audekls) return;
    const konteksts = audekls.getContext('2d');
    if (!konteksts) return;

    let animacijaId = 0;
    let ieprieksejaisLaiks = performance.now();
    let uzkrats = 0;
    let tekstiLaiks = 0;
    let redzams = true;
    let uzzimets: object | null = null; // pauzē zīmē tikai tad, ja kaut kas mainīts
    const H = 0.002;
    let platums = 640;
    let augstums = 460;

    const pielagotIzmeru = () => {
      const vecakaPlatums = audekls.parentElement?.clientWidth || 640;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      platums = Math.max(260, vecakaPlatums);
      merogsRef.current = Math.min(1.25, platums / DW);
      augstums = DH * merogsRef.current + (platums < 480 ? 140 : 170);
      audekls.width = Math.round(platums * dpr);
      audekls.height = Math.round(augstums * dpr);
      audekls.style.height = `${augstums}px`;
      konteksts.setTransform(dpr, 0, 0, dpr, 0, 0);
      uzzimets = null;
    };
    pielagotIzmeru();
    window.addEventListener('resize', pielagotIzmeru);
    const beigtVerot = redzamiba(audekls, (r) => (redzams = r));

    const zimetModuli = (m: KedesModulis, strava: number, irIzvelets: boolean, rezimsTagad: Rezims, U0: number) => {
      konteksts.save();
      konteksts.translate(m.x, m.y);

      if (irIzvelets) {
        konteksts.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        konteksts.lineWidth = 1.5;
        konteksts.setLineDash([4, 3]);
        konteksts.beginPath();
        konteksts.arc(0, 0, 26, 0, Math.PI * 2);
        konteksts.stroke();
        konteksts.setLineDash([]);
      }

      if (m.tips === 'mezgls') {
        konteksts.strokeStyle = '#64748b';
        konteksts.lineWidth = 3;
        konteksts.beginPath();
        konteksts.moveTo(-18, 0);
        konteksts.lineTo(18, 0);
        konteksts.moveTo(0, -18);
        konteksts.lineTo(0, 18);
        konteksts.stroke();
        konteksts.fillStyle = '#e2e8f0';
        konteksts.beginPath();
        konteksts.arc(0, 0, 5, 0, Math.PI * 2);
        konteksts.fill();
        konteksts.restore();
        return;
      }

      if (m.rot === 1) konteksts.rotate(Math.PI / 2);

      // Pievadi līdz kontaktiem; fons zem simbola paslēpj pievada daļu
      konteksts.strokeStyle = '#475569';
      konteksts.lineWidth = 3;
      konteksts.beginPath();
      konteksts.moveTo(-30, 0);
      konteksts.lineTo(30, 0);
      konteksts.stroke();
      const fons = ({ rezistors: 22, sledzis: 18, kondensators: 6, spole: 20, drosinatajs: 20 } as Partial<Record<ModulaTips, number>>)[m.tips];
      if (fons) {
        konteksts.fillStyle = '#070b18';
        konteksts.fillRect(-fons, -15, fons * 2, 30);
      }

      if (m.tips === 'avots') {
        konteksts.fillStyle = '#0f172a';
        konteksts.beginPath();
        konteksts.arc(0, 0, 19, 0, Math.PI * 2);
        konteksts.fill();
        konteksts.strokeStyle = '#38bdf8';
        konteksts.lineWidth = 2.4;
        konteksts.stroke();
      } else if (m.tips === 'rezistors') {
        konteksts.strokeStyle = '#c084fc';
        konteksts.lineWidth = 2.4;
        konteksts.beginPath();
        konteksts.moveTo(-26, 0);
        for (let z = 0; z < 6; z++) konteksts.lineTo(-21 + z * 8.4, z % 2 === 0 ? -8 : 8);
        konteksts.lineTo(26, 0);
        konteksts.stroke();
      } else if (m.tips === 'spuldze') {
        const spozums = Math.min(1, (strava * strava * m.vertiba) / 28);
        if (spozums > 0.02) {
          const spidums = konteksts.createRadialGradient(0, 0, 3, 0, 0, 18 + spozums * 28);
          spidums.addColorStop(0, `rgba(250, 204, 21, ${0.85 * spozums})`);
          spidums.addColorStop(1, 'rgba(250, 204, 21, 0)');
          konteksts.fillStyle = spidums;
          konteksts.beginPath();
          konteksts.arc(0, 0, 18 + spozums * 28, 0, Math.PI * 2);
          konteksts.fill();
        }
        konteksts.fillStyle = '#070b18';
        konteksts.beginPath();
        konteksts.arc(0, 0, 15, 0, Math.PI * 2);
        konteksts.fill();
        konteksts.fillStyle = `rgba(250, 204, 21, ${0.12 + 0.78 * spozums})`;
        konteksts.fill();
        konteksts.strokeStyle = spozums > 0.15 ? '#fde047' : '#94a3b8';
        konteksts.lineWidth = 2.2;
        konteksts.stroke();
        konteksts.beginPath();
        konteksts.moveTo(-7, 5);
        konteksts.lineTo(-2, -5);
        konteksts.lineTo(2, 3);
        konteksts.lineTo(7, -5);
        konteksts.stroke();
      } else if (m.tips === 'sledzis') {
        konteksts.fillStyle = '#38bdf8';
        konteksts.beginPath();
        konteksts.arc(-18, 0, 3.5, 0, Math.PI * 2);
        konteksts.arc(18, 0, 3.5, 0, Math.PI * 2);
        konteksts.fill();
        konteksts.strokeStyle = m.atverts ? '#ef4444' : '#22c55e';
        konteksts.lineWidth = 3;
        konteksts.beginPath();
        konteksts.moveTo(-18, 0);
        konteksts.lineTo(18, m.atverts ? -15 : 0);
        konteksts.stroke();
      } else if (m.tips === 'drosinatajs') {
        konteksts.strokeStyle = m.pargajis ? '#ef4444' : '#94a3b8';
        konteksts.lineWidth = 2;
        konteksts.strokeRect(-20, -9, 40, 18);
        konteksts.beginPath();
        if (m.pargajis) {
          konteksts.moveTo(-18, 0);
          konteksts.lineTo(-5, -4);
          konteksts.moveTo(5, 4);
          konteksts.lineTo(18, 0);
        } else {
          konteksts.moveTo(-18, 0);
          konteksts.bezierCurveTo(-6, -6, 6, 6, 18, 0);
        }
        konteksts.stroke();
      } else if (m.tips === 'kondensators') {
        konteksts.strokeStyle = '#38bdf8';
        konteksts.lineWidth = 3;
        konteksts.beginPath();
        konteksts.moveTo(-6, -13);
        konteksts.lineTo(-6, 13);
        konteksts.moveTo(6, -13);
        konteksts.lineTo(6, 13);
        konteksts.stroke();
        const lad = U0 > 0 ? (stavoklisRef.current.uC[m.id] || 0) / U0 : 0;
        if (Math.abs(lad) > 0.05) {
          konteksts.fillStyle = lad > 0 ? '#38bdf8' : '#fb923c';
          konteksts.font = '700 10px "Chakra Petch", sans-serif';
          konteksts.textAlign = 'center';
          konteksts.fillText(lad > 0 ? '+' : '−', -13, -7);
          konteksts.fillText(lad > 0 ? '−' : '+', 13, -7);
        }
      } else if (m.tips === 'spole') {
        konteksts.strokeStyle = '#a78bfa';
        konteksts.lineWidth = 2.4;
        konteksts.beginPath();
        for (let b = 0; b < 4; b++) konteksts.arc(-15 + b * 10, 0, 5, Math.PI, 0, false);
        konteksts.stroke();
      } else if (m.tips === 'diode') {
        konteksts.fillStyle = Math.abs(strava) > 0.01 ? '#22c55e' : '#64748b';
        konteksts.beginPath();
        konteksts.moveTo(-10, -10);
        konteksts.lineTo(-10, 10);
        konteksts.lineTo(8, 0);
        konteksts.closePath();
        konteksts.fill();
        konteksts.strokeStyle = '#e2e8f0';
        konteksts.lineWidth = 2.6;
        konteksts.beginPath();
        konteksts.moveTo(10, -10);
        konteksts.lineTo(10, 10);
        konteksts.stroke();
      } else if (m.tips === 'ampermetrs') {
        konteksts.fillStyle = '#0f172a';
        konteksts.beginPath();
        konteksts.arc(0, 0, 15, 0, Math.PI * 2);
        konteksts.fill();
        konteksts.strokeStyle = '#22c55e';
        konteksts.lineWidth = 2.2;
        konteksts.stroke();
      }
      konteksts.restore();

      // Uzraksti bez rotācijas
      konteksts.textAlign = 'center';
      if (m.tips === 'ampermetrs') {
        konteksts.fillStyle = '#22c55e';
        konteksts.font = '700 12px "Chakra Petch", sans-serif';
        konteksts.fillText('A', m.x, m.y + 4);
      } else if (m.tips === 'avots') {
        konteksts.fillStyle = '#38bdf8';
        konteksts.strokeStyle = '#38bdf8';
        konteksts.lineWidth = 2;
        if (rezimsTagad === 'dc') {
          const [p0] = kontakti(m);
          const dx = Math.sign(p0.x - m.x) * 7;
          const dy = Math.sign(p0.y - m.y) * 7;
          konteksts.font = '700 13px "Chakra Petch", sans-serif';
          konteksts.fillText('+', m.x + dx, m.y + dy + 4);
          konteksts.fillText('−', m.x - dx, m.y - dy + 4);
        } else {
          konteksts.beginPath();
          for (let dx = -9; dx <= 9; dx++) {
            const yy = m.y - Math.sin((dx / 9) * Math.PI) * 5.5;
            if (dx === -9) konteksts.moveTo(m.x + dx, yy);
            else konteksts.lineTo(m.x + dx, yy);
          }
          konteksts.stroke();
        }
      }

      konteksts.fillStyle = m.pargajis ? '#ef4444' : '#94a3b8';
      konteksts.font = '600 10px "Chakra Petch", sans-serif';
      let uzraksts = MODULU_KATALOGS[m.tips].nosaukums;
      if (m.tips === 'rezistors' || m.tips === 'spuldze') uzraksts = `${m.vertiba} Ω`;
      else if (m.tips === 'drosinatajs') uzraksts = m.pargajis ? 'Pārdeg!' : `≤${m.vertiba} A`;
      else if (m.tips === 'kondensators') uzraksts = `${m.vertiba} mF`;
      else if (m.tips === 'spole') uzraksts = `${m.vertiba} H`;
      else if (m.tips === 'sledzis') uzraksts = m.atverts ? 'Atvērts' : 'Aizvērts';
      else if (m.tips === 'ampermetrs') uzraksts = `${Math.abs(strava).toFixed(2)} A`;
      else if (m.tips === 'avots') uzraksts = rezimsTagad === 'dc' ? `= ${U0} V` : rezimsTagad === 'ac' ? `~ ${U0} V` : `~→= ${U0} V`;
      if (m.rot === 0) konteksts.fillText(uzraksts, m.x, m.y + 30);
      else {
        konteksts.textAlign = 'left';
        konteksts.fillText(uzraksts, m.x + 24, m.y + 4);
      }
    };

    const kadrs = (tagad: number) => {
      animacijaId = requestAnimationFrame(kadrs);
      const dt = Math.min(0.05, Math.max(0, (tagad - ieprieksejaisLaiks) / 1000));
      ieprieksejaisLaiks = tagad;

      const { rezims: aktRez, U0, f, darbojas: aktiva, moduli: aktModuli, vadi: aktVadi, izveletaisId: aktIzv } = parametriRef.current;
      const st = stavoklisRef.current;
      const omega = 2 * Math.PI * f;
      const avotaU = (t: number) => (aktRez === 'dc' ? U0 : aktRez === 'ac' ? U0 * Math.sin(omega * t) : Math.abs(U0 * Math.sin(omega * t)));

      if (aktiva && dt > 0) {
        // Fiksēts solis H, lai sadalītā matrica paliek kešā starp kadriem
        uzkrats += dt;
        for (; uzkrats >= H; uzkrats -= H) {
          st.laiks += H;
          simulacijasSolis(aktModuli, aktVadi, st, avotaU(st.laiks), H, aktRez);
        }
        for (const v of aktVadi) st.nobide[v.id] = (st.nobide[v.id] || 0) + (st.strav[v.id] || 0) * dt * 36;
      }
      st.avotaU = avotaU(st.laiks);
      const kopStrava = -(st.strav.avots || 0);

      // Drošinātāji pārdeg, ja strāva caur tiem pārsniedz nominālu
      if (aktiva) {
        const pargajusi = aktModuli.filter((m) => m.tips === 'drosinatajs' && !m.pargajis && Math.abs(st.strav[m.id] || 0) > m.vertiba);
        if (pargajusi.length) {
          const ids = new Set(pargajusi.map((m) => m.id));
          setModuli((iepr) => iepr.map((m) => (ids.has(m.id) ? { ...m, pargajis: true } : m)));
        }
        st.vesture.push({ t: st.laiks, u: st.avotaU, i: kopStrava });
        while (st.vesture.length > 0 && st.laiks - st.vesture[0].t > 2.5) st.vesture.shift();
      }

      const jauda = aktModuli.reduce((s, m) => s + (m.tips === 'rezistors' || m.tips === 'spuldze' ? (st.strav[m.id] || 0) ** 2 * m.vertiba : 0), 0);
      const maksI = st.vesture.reduce((s, p) => Math.max(s, Math.abs(p.i)), 0);
      const Z = aktRez === 'dc' ? (Math.abs(kopStrava) > 1e-4 ? U0 / Math.abs(kopStrava) : Infinity) : maksI > 1e-4 ? U0 / maksI : Infinity;
      if (tagad - tekstiLaiks > 100) {
        tekstiLaiks = tagad;
        const raksti = (ref: { current: HTMLSpanElement | null }, t: string) => {
          if (ref.current && ref.current.textContent !== t) ref.current.textContent = t;
        };
        raksti(laiksTxtRef, `${st.laiks.toFixed(2)} s`);
        raksti(spriegumsTxtRef, `${st.avotaU.toFixed(1)} V`);
        raksti(stravaTxtRef, `${kopStrava.toFixed(2)} A`);
        raksti(jaudaTxtRef, `${jauda.toFixed(1)} W`);
        raksti(impedanceTxtRef, isFinite(Z) ? `${Z.toFixed(2)} Ω` : '∞ Ω');
      }

      if (!redzams || (!aktiva && uzzimets === parametriRef.current)) return;
      uzzimets = parametriRef.current;
      konteksts.clearRect(0, 0, platums, augstums);
      const s = merogsRef.current;
      const siaurs = platums < 480;

      // 1. Dēlis ar režģi, vadiem un moduļiem
      konteksts.save();
      konteksts.scale(s, s);
      konteksts.fillStyle = 'rgba(148, 163, 184, 0.14)';
      for (let gx = 20; gx < DW; gx += 20) for (let gy = 20; gy < DH; gy += 20) konteksts.fillRect(gx - 0.75, gy - 0.75, 1.5, 1.5);

      const savienoti = new Set(aktVadi.flatMap((v) => [v.a, v.b]));
      for (const v of aktVadi) {
        const p = vadaPunkti(aktModuli, v);
        if (!p) continue;
        const iw = st.strav[v.id] || 0;
        konteksts.strokeStyle = '#475569';
        konteksts.lineWidth = 3;
        konteksts.beginPath();
        konteksts.moveTo(...p[0]);
        konteksts.lineTo(...p[1]);
        konteksts.lineTo(...p[2]);
        konteksts.stroke();
        // Elektronu punkti kustas strāvas virzienā
        if (Math.abs(iw) > 0.01) {
          const l1 = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
          const garums = l1 + Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]);
          konteksts.fillStyle = '#38bdf8';
          const nob = (((st.nobide[v.id] || 0) % 22) + 22) % 22;
          for (let d = nob; d < garums; d += 22) {
            const [ax, ay, bx, by, t] = d < l1 ? [...p[0], ...p[1], d / l1] : [...p[1], ...p[2], (d - l1) / (garums - l1)];
            konteksts.beginPath();
            konteksts.arc(ax + (bx - ax) * t, ay + (by - ay) * t, 3.4, 0, Math.PI * 2);
            konteksts.fill();
          }
        }
      }

      for (const m of aktModuli) zimetModuli(m, st.strav[m.id] || 0, m.id === aktIzv, aktRez, U0);

      // Kontakti: zaļi, ja pievienots vads
      for (const m of aktModuli) {
        kontakti(m).forEach((p, k) => {
          konteksts.fillStyle = savienoti.has(`${m.id}:${k}`) ? '#22c55e' : '#94a3b8';
          konteksts.beginPath();
          konteksts.arc(p.x, p.y, 4, 0, Math.PI * 2);
          konteksts.fill();
        });
      }

      // Jaunā vada priekšskatījums
      const vilk = vilksanaRef.current;
      if (vilk?.aktiva && vilk.veids === 'vads' && vilk.gals) {
        const a = kontaktaPoz(aktModuli, vilk.gals);
        if (a) {
          konteksts.strokeStyle = '#38bdf8';
          konteksts.lineWidth = 2.5;
          konteksts.setLineDash([6, 4]);
          konteksts.beginPath();
          konteksts.moveTo(a.x, a.y);
          if (a.ass === 'h') konteksts.lineTo(vilk.bx, a.y);
          else konteksts.lineTo(a.x, vilk.by);
          konteksts.lineTo(vilk.bx, vilk.by);
          konteksts.stroke();
          konteksts.setLineDash([]);
        }
      }
      konteksts.restore();

      // 2. Reāllaika grafiks u(t) un i(t)
      const gx0 = siaurs ? 28 : 42;
      const gy0 = DH * s + 12;
      const gw = platums - (siaurs ? 40 : 60);
      const gh = augstums - gy0 - 10;
      const gVidus = gy0 + gh / 2;

      konteksts.strokeStyle = '#334155';
      konteksts.lineWidth = 1;
      konteksts.strokeRect(gx0, gy0, gw, gh);
      konteksts.beginPath();
      konteksts.moveTo(gx0, gVidus);
      konteksts.lineTo(gx0 + gw, gVidus);
      konteksts.stroke();

      konteksts.font = siaurs ? '10px "Chakra Petch", sans-serif' : '11px "Chakra Petch", sans-serif';
      konteksts.textAlign = 'left';
      konteksts.fillStyle = '#94a3b8';
      konteksts.fillText('0', gx0 - 12, gVidus + 4);
      konteksts.fillStyle = '#38bdf8';
      konteksts.fillText('— u(t) (V)', gx0 + 8, gy0 + 14);
      konteksts.fillStyle = '#fb923c';
      konteksts.fillText('— i(t) (A)', gx0 + 84, gy0 + 14);
      if (aktiva && st.vesture.length > 20 && maksI < 1e-3) {
        konteksts.fillStyle = '#ef4444';
        konteksts.textAlign = 'right';
        konteksts.fillText('Ķēde nav noslēgta', gx0 + gw - 6, gy0 + 14);
        konteksts.textAlign = 'left';
      }

      const punkti = st.vesture;
      if (punkti.length > 1) {
        const maksU = Math.max(24, U0);
        const skala = Math.max(4, maksI);
        const linija = (krasa: string, y: (p: { u: number; i: number }) => number) => {
          konteksts.strokeStyle = krasa;
          konteksts.lineWidth = 2;
          konteksts.beginPath();
          punkti.forEach((p, idx) => {
            const px = gx0 + ((2.5 - (st.laiks - p.t)) / 2.5) * gw;
            const py = gVidus - y(p) * (gh * 0.42);
            if (idx === 0) konteksts.moveTo(px, py);
            else konteksts.lineTo(px, py);
          });
          konteksts.stroke();
        };
        linija('#38bdf8', (p) => p.u / maksU);
        linija('#fb923c', (p) => p.i / skala);
      }
    };

    animacijaId = requestAnimationFrame(kadrs);
    return () => {
      cancelAnimationFrame(animacijaId);
      window.removeEventListener('resize', pielagotIzmeru);
      beigtVerot();
    };
  }, []);

  const ieladetParaugu = (atslega: string) => {
    const p = PARAUGI[atslega];
    const { moduli: jm, vadi: jv } = p.shema();
    stavoklisRef.current = jaunsStavoklis();
    setRezims(p.rezims);
    setAmplitudaU0(p.U0);
    setFrekvenceF(p.f);
    setModuli(jm);
    setVadi(jv);
    setIzveletaisId(null);
    setDarbojas(true);
  };

  const atiestatit = () => {
    ieladetParaugu('ac-pamata');
    setRezims(sakumaRezims);
  };

  const periodsT = 1 / frekvenceF;
  const efektivaU = rezims === 'dc' ? amplitudaU0 : amplitudaU0 / Math.SQRT2;
  const sarakstaModuli = moduli.filter((m) => m.tips !== 'avots');

  return (
    <section className="ms-sim">
      <style>{`
        .ms-sim { display: flex; flex-direction: column; gap: 14px; color: var(--text, #f8fafc); }
        .ms-palete-bloks { padding: 12px 14px; border-radius: 14px; background: var(--panel, #0f172a); border: 1px solid var(--border, #1e293b); }
        .ms-palete-virs { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px; margin-bottom: 10px; }
        .ms-palete { display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 8px; }
        .ms-mod-poga {
          display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
          padding: 9px 8px; border-radius: 11px; border: 1px dashed var(--border-strong, #334155);
          background: rgba(255,255,255,.025); color: var(--text, #f8fafc);
          cursor: grab; touch-action: none; user-select: none; font-family: inherit; font-size: .82rem; font-weight: 600;
          transition: border-color .15s, transform .15s, background-color .15s;
        }
        .ms-mod-poga:hover { border-color: var(--accent, #38bdf8); border-style: solid; transform: translateY(-1px); }
        .ms-mod-poga:active { cursor: grabbing; }
        .ms-mod-poga svg { width: 26px; height: 26px; stroke: var(--accent, #38bdf8); fill: none; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
        .ms-augseja { display: grid; grid-template-columns: minmax(0, 1.38fr) minmax(290px, 1fr); gap: 14px; align-items: start; }
        .ms-bloks { padding: 14px; border-radius: 14px; background: var(--panel, #0f172a); border: 1px solid var(--border, #1e293b); box-shadow: var(--shadow, none); }
        .ms-audekls { width: 100%; display: block; border-radius: 10px; background: #070b18; border: 1px solid var(--border, #1e293b); cursor: crosshair; touch-action: none; }
        .ms-audekls.vilksana-merkis { border-color: var(--accent, #38bdf8); box-shadow: 0 0 0 2px rgba(56, 189, 248, .25); }
        .ms-riks { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .ms-seg { display: inline-flex; gap: 3px; padding: 3px; border-radius: 10px; background: var(--bg2, #020617); border: 1px solid var(--border, #334155); }
        .ms-seg button { border: none; background: transparent; color: var(--muted, #94a3b8); padding: 6px 11px; border-radius: 7px; font-weight: 600; font-size: .82rem; cursor: pointer; font-family: inherit; }
        .ms-seg button.on { background: var(--grad, #2563eb); color: #fff; }
        .ms-pogas { display: flex; flex-wrap: wrap; gap: 6px; }
        .ms-poga { min-height: 36px; padding: 6px 12px; border-radius: 9px; border: 1px solid var(--border-strong, #334155); background: var(--panel, #1e293b); color: var(--text, #f8fafc); font-weight: 600; font-size: .84rem; cursor: pointer; font-family: inherit; }
        .ms-poga.aktiva { background: var(--grad, #2563eb); border-color: transparent; color: #fff; }
        .ms-lauks { display: flex; flex-direction: column; gap: 4px; padding: 8px 10px; border-radius: 10px; background: rgba(255,255,255,.02); border: 1px solid var(--border, #334155); font-size: .86rem; margin-bottom: 8px; }
        .ms-lauks input[type="range"] { width: 100%; height: 24px; accent-color: var(--accent, #38bdf8); cursor: pointer; }
        .ms-moduli-list { display: flex; flex-direction: column; gap: 8px; max-height: 290px; overflow-y: auto; }
        .ms-mod-karte { padding: 8px 10px; border-radius: 10px; border: 1px solid var(--border, #334155); background: rgba(255,255,255,.025); display: flex; flex-direction: column; gap: 6px; }
        .ms-mod-karte.izvelets { border-color: var(--accent, #38bdf8); }
        .ms-mod-virs { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: .86rem; }
        .ms-mod-pogas { display: inline-flex; gap: 4px; }
        .ms-mod-pogas button { padding: 3px 7px; border-radius: 6px; border: 1px solid var(--border, #334155); background: transparent; color: var(--text, #f8fafc); cursor: pointer; font-size: .78rem; }
        .ms-formulas { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 8px; }
        .ms-kaste { padding: 9px 11px; border-radius: 10px; background: rgba(255,255,255,.025); border: 1px solid var(--border, #334155); font-size: .82rem; }
        .ms-kaste code { display: block; color: var(--muted, #94a3b8); margin-bottom: 3px; font-size: .78rem; }
        .ms-kaste b, .ms-kaste span { font-size: .98rem; font-variant-numeric: tabular-nums; }
        .ms-paraugi { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
        .ms-spoks {
          position: fixed; pointer-events: none; z-index: 999; transform: translate(-50%, -50%);
          padding: 8px 12px; border-radius: 12px; background: var(--panel-solid, #0f172a);
          border: 2px solid var(--accent, #38bdf8); color: var(--text, #f8fafc);
          box-shadow: 0 12px 30px rgba(0,0,0,.45); display: flex; align-items: center; gap: 8px; font-size: .86rem; font-weight: 700;
        }
        .ms-spoks.dzest { border-color: var(--bad, #ef4444); color: var(--bad, #ef4444); }
        .ms-spoks svg { width: 22px; height: 22px; stroke: currentColor; fill: none; stroke-width: 2; }
        @media (max-width: 960px) { .ms-augseja { grid-template-columns: 1fr; } }
        @media (max-width: 640px) {
          .ms-sim { gap: 10px; }
          .ms-palete-bloks, .ms-bloks { padding: 10px; border-radius: 12px; }
          .ms-palete { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
          .ms-mod-poga { padding: 7px 4px; font-size: .74rem; gap: 3px; }
          .ms-mod-poga svg { width: 21px; height: 21px; }
          .ms-seg { width: 100%; justify-content: space-between; }
          .ms-seg button { flex: 1; padding: 8px 6px; font-size: .78rem; min-height: 38px; }
          .ms-pogas { width: 100%; }
          .ms-poga { flex: 1; min-height: 40px; font-size: .8rem; padding: 6px 8px; }
          .ms-formulas { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .ms-spoks { transform: translate(-50%, -140%); }
        }
      `}</style>

      {/* Velkamo moduļu palete */}
      <div className="ms-palete-bloks">
        <div className="ms-palete-virs">
          <b>Saliec savu elektrisko ķēdi</b>
          <span className="muted" style={{ fontSize: '.82rem' }}>
            Velc moduli uz dēļa jebkurā vietā (vai uzklikšķini, lai pievienotu). Mezgls ļauj sadalīt vai apvienot vadus.
          </span>
        </div>
        <div className="ms-palete">
          {PALETE.map((tips) => {
            const ap = MODULU_KATALOGS[tips];
            return (
              <button key={tips} type="button" className="ms-mod-poga" title={ap.apraksts} onPointerDown={(e) => saktVilksanu({ veids: 'palete', tips }, e)}>
                <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ap.simbolsSvg }} />
                <span>{ap.nosaukums}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="ms-augseja">
        {/* Kreisā puse: dēlis + grafiks */}
        <div className="ms-bloks">
          <div className="ms-riks">
            <div className="ms-seg" role="group" aria-label="Strāvas veids">
              <button type="button" aria-pressed={rezims === 'ac'} className={rezims === 'ac' ? 'on' : ''} onClick={() => setRezims('ac')}>Maiņstrāva (AC ~)</button>
              <button type="button" aria-pressed={rezims === 'dc'} className={rezims === 'dc' ? 'on' : ''} onClick={() => setRezims('dc')}>Līdzstrāva (DC =)</button>
              <button type="button" aria-pressed={rezims === 'taisn'} className={rezims === 'taisn' ? 'on' : ''} onClick={() => setRezims('taisn')}>AC → DC (tilts)</button>
            </div>
            <div className="ms-pogas">
              <button type="button" className={`ms-poga ${darbojas ? 'aktiva' : ''}`} onClick={() => setDarbojas(true)}>Sākt</button>
              <button type="button" className={`ms-poga ${!darbojas ? 'aktiva' : ''}`} onClick={() => setDarbojas(false)}>Pauze</button>
              <button type="button" className="ms-poga" onClick={atiestatit}>Atiestatīt</button>
            </div>
          </div>

          <canvas
            ref={audeklsRef}
            className={`ms-audekls${vilksanaUi?.aktiva && vilksanaUi.veids === 'palete' && vilksanaUi.virsAudekla ? ' vilksana-merkis' : ''}`}
            onPointerDown={saktVilksanuAudekla}
          />
          <p className="muted" style={{ margin: '8px 0 0', fontSize: '.8rem' }}>
            Velc moduli, lai to pārvietotu, vai izvelc ārpus dēļa, lai noņemtu. Velc no kontakta (punkta) līdz citam kontaktam, lai savienotu ar vadu; uzklikšķini uz vada, lai to noņemtu. Klikšķis uz slēdža to pārslēdz.
          </p>
        </div>

        {/* Labā puse: avota parametri + moduļu saraksts */}
        <div className="ms-bloks">
          <h3 style={{ margin: '0 0 8px' }}>Avots un moduļi ({sarakstaModuli.length}) · vadi: {vadi.length}</h3>

          <div className="ms-paraugi">
            {Object.entries(PARAUGI).map(([atslega, p]) => (
              <button key={atslega} type="button" className="ms-poga" onClick={() => ieladetParaugu(atslega)}>{p.nosaukums}</button>
            ))}
          </div>

          <label className="ms-lauks">
            <span>{rezims === 'dc' ? 'Spriegums U' : 'Amplitūda U₀'}: <b>{amplitudaU0} V</b></span>
            <input type="range" min={2} max={24} step={1} value={amplitudaU0} onChange={(e) => setAmplitudaU0(Number(e.target.value))} />
          </label>

          {rezims !== 'dc' && (
            <label className="ms-lauks">
              <span>Frekvence f: <b>{frekvenceF.toFixed(1)} Hz</b></span>
              <input type="range" min={0.2} max={3} step={0.1} value={frekvenceF} onChange={(e) => setFrekvenceF(Number(e.target.value))} />
            </label>
          )}

          <div className="ms-moduli-list">
            {sarakstaModuli.length === 0 && (
              <p className="muted" style={{ fontSize: '.84rem', margin: 0 }}>
                Uz dēļa ir tikai avots — ievelc spuldzi, rezistoru vai slēdzi un savieno tos ar vadiem!
              </p>
            )}
            {sarakstaModuli.map((m, idx) => {
              const ap = MODULU_KATALOGS[m.tips];
              return (
                <div className={`ms-mod-karte${izveletaisId === m.id ? ' izvelets' : ''}`} key={m.id} onClick={() => setIzveletaisId(m.id)}>
                  <div className="ms-mod-virs">
                    <b>{idx + 1}. {ap.nosaukums}{ap.vieniba ? ` (${m.vertiba} ${ap.vieniba})` : ''}</b>
                    <div className="ms-mod-pogas">
                      {m.tips !== 'mezgls' && (
                        <button type="button" title="Pagriezt" onClick={(e) => { e.stopPropagation(); mainitModuli(m.id, { rot: m.rot ? 0 : 1 }); }}>⟳</button>
                      )}
                      <button type="button" title="Noņemt moduli" onClick={(e) => { e.stopPropagation(); nonemtModuli(m.id); }}>×</button>
                    </div>
                  </div>
                  {ap.vieniba && (
                    <input
                      type="range"
                      aria-label={`${ap.nosaukums} (${ap.vieniba})`}
                      min={ap.min}
                      max={ap.max}
                      step={ap.solis}
                      value={m.vertiba}
                      onChange={(e) => mainitModuli(m.id, { vertiba: Number(e.target.value) })}
                      style={{ width: '100%', accentColor: 'var(--accent, #38bdf8)' }}
                    />
                  )}
                  {m.tips === 'sledzis' && (
                    <button type="button" className="ms-poga" onClick={() => mainitModuli(m.id, { atverts: !m.atverts })}>
                      {m.atverts ? 'Slēdzis atvērts — aizvērt' : 'Slēdzis aizvērts — atvērt'}
                    </button>
                  )}
                  {m.tips === 'drosinatajs' && (
                    <div className="row between" style={{ fontSize: '.8rem' }}>
                      <span className={m.pargajis ? 'no' : 'ok'}>{m.pargajis ? '× Pārgājis!' : '✓ Darbojas'}</span>
                      {m.pargajis && (
                        <button type="button" className="ms-poga" onClick={() => mainitModuli(m.id, { pargajis: false })}>Nomainīt drošinātāju</button>
                      )}
                    </div>
                  )}
                  {m.tips === 'kondensators' && rezims === 'dc' && (
                    <button type="button" className="ms-poga" onClick={izladetKondensatoru}>Izlādēt kondensatoru</button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Apakšējais formulu un rādījumu panelis */}
      <div className="ms-bloks">
        <div className="ms-formulas">
          <div className="ms-kaste">
            <code>{rezims === 'dc' ? 'U = const' : rezims === 'ac' ? 'u = U₀·sin(2πft)' : 'u = |U₀·sin(2πft)|'} (t = <span ref={laiksTxtRef}>0.00 s</span>)</code>
            <span ref={spriegumsTxtRef}>0.0 V</span>
          </div>
          <div className="ms-kaste">
            <code>I = U / Z (strāva no avota)</code>
            <span ref={stravaTxtRef}>0.00 A</span>
          </div>
          <div className="ms-kaste">
            <code>{rezims === 'dc' ? 'R_kop = U / I' : 'Z ≈ U₀ / I_max'}</code>
            <span ref={impedanceTxtRef}>0.00 Ω</span>
          </div>
          <div className="ms-kaste">
            <code>{rezims === 'dc' ? 'U_eff = U' : 'T = 1 / f · U_eff = U₀/√2'}</code>
            <b>{rezims === 'dc' ? `${efektivaU.toFixed(2)} V` : `${periodsT.toFixed(2)} s · ${efektivaU.toFixed(2)} V`}</b>
          </div>
          <div className="ms-kaste">
            <code>P = I²·R (jauda rezistoros un spuldzēs)</code>
            <span ref={jaudaTxtRef}>0.0 W</span>
          </div>
        </div>
        <p className="muted" style={{ margin: '10px 0 0', fontSize: '.85rem' }}>
          Novērojums: viena diode no AC atlaiž tikai vienu pusvilni, bet 4 diožu tilts pārvērš abus pusviļņus vienvirziena strāvā; kondensators paralēli slodzei izlīdzina pulsējošo spriegumu par vienmērīgu DC.
        </p>
      </div>

      {/* Peldošais velkamā moduļa priekšskatījums */}
      {vilksanaUi?.aktiva && vilksanaUi.veids !== 'vads' && (vilksanaUi.veids === 'palete' || !vilksanaUi.virsAudekla) && (
        <div className={`ms-spoks${vilksanaUi.veids === 'modulis' ? ' dzest' : ''}`} style={{ left: vilksanaUi.x, top: vilksanaUi.y }}>
          <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: MODULU_KATALOGS[vilksanaUi.tips].simbolsSvg }} />
          <span>{vilksanaUi.veids === 'modulis' ? `Noņemt: ${MODULU_KATALOGS[vilksanaUi.tips].nosaukums}` : MODULU_KATALOGS[vilksanaUi.tips].nosaukums}</span>
        </div>
      )}
    </section>
  );
}
