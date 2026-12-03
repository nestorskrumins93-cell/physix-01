import { $, $$, esc, fmt, parseNum, store } from '../core/store';
import type { FormulaDef, FormulaVar, QuantityDef } from '../types';

export const Q: Record<string, QuantityDef> = {
  length: { name: 'Garums', si: 'm', units: { m: 1, km: 1000, cm: 0.01, mm: 0.001 } },
  time: { name: 'Laiks', si: 's', units: { s: 1, min: 60, h: 3600 } },
  mass: { name: 'Masa', si: 'kg', units: { kg: 1, g: 0.001, t: 1000 } },
  speed: { name: 'Ātrums', si: 'm/s', units: { 'm/s': 1, 'km/h': 1 / 3.6 } },
  accel: { name: 'Paātrinājums', si: 'm/s²', units: { 'm/s²': 1 } },
  force: { name: 'Spēks', si: 'N', units: { N: 1, kN: 1000 } },
  energy: { name: 'Enerģija / darbs', si: 'J', units: { J: 1, kJ: 1000, MJ: 1e6 } },
  power: { name: 'Jauda', si: 'W', units: { W: 1, kW: 1000 } },
  voltage: { name: 'Spriegums', si: 'V', units: { V: 1, mV: 0.001, kV: 1000 } },
  current: { name: 'Strāva', si: 'A', units: { A: 1, mA: 0.001 } },
  resistance: { name: 'Pretestība', si: 'Ω', units: { Ω: 1, kΩ: 1000 } },
  density: { name: 'Blīvums', si: 'kg/m³', units: { 'kg/m³': 1, 'g/cm³': 1000 } },
  volume: { name: 'Tilpums', si: 'm³', units: { 'm³': 1, l: 0.001, 'cm³': 1e-6 } },
};

const V = (sym: string, name: string, q: string): FormulaVar => ({ sym, name, q });

export const formulas: FormulaDef[] = [
  {
    id: 'speed', name: 'Ātrums',
    vars: { v: V('v', 'ātrums', 'speed'), s: V('s', 'ceļš', 'length'), t: V('t', 'laiks', 'time') },
    eq: { v: 'v = s / t', s: 's = v · t', t: 't = s / v' },
    tpl: { v: '{s} / {t}', s: '{v} · {t}', t: '{s} / {v}' },
    f: { v: (x) => x.s / x.t, s: (x) => x.v * x.t, t: (x) => x.s / x.v },
    kw: { v: ['atrum', 'cik atr', 'atrs'], s: ['cel', 'attalum', 'nobrauc', 'noiet', 'veiks', 'garum', 'cik talu', 'cik metr'], t: ['laik', 'cik ilgi', 'cik ilg', 'cik sekund', 'cik minut', 'cik stund'] },
  },
  {
    id: 'accel', name: 'Paātrinājums',
    vars: { a: V('a', 'paātrinājums', 'accel'), dv: V('Δv', 'ātruma izmaiņa', 'speed'), t: V('t', 'laiks', 'time') },
    eq: { a: 'a = Δv / t', dv: 'Δv = a · t', t: 't = Δv / a' },
    tpl: { a: '{dv} / {t}', dv: '{a} · {t}', t: '{dv} / {a}' },
    f: { a: (x) => x.dv / x.t, dv: (x) => x.a * x.t, t: (x) => x.dv / x.a },
    kw: { a: ['paatr'], dv: ['izmain', 'pieaug', 'samazin'], t: ['laik', 'cik ilgi', 'cik ilg'] },
  },
  {
    id: 'force', name: 'Ņūtona 2. likums',
    vars: { F: V('F', 'spēks', 'force'), m: V('m', 'masa', 'mass'), a: V('a', 'paātrinājums', 'accel') },
    eq: { F: 'F = m · a', m: 'm = F / a', a: 'a = F / m' },
    tpl: { F: '{m} · {a}', m: '{F} / {a}', a: '{F} / {m}' },
    f: { F: (x) => x.m * x.a, m: (x) => x.F / x.a, a: (x) => x.F / x.m },
    kw: { F: ['spek', 'cik stipr', 'cik niuton', 'cik nuton'], m: ['masa', 'masu', 'masas', 'masai', 'cik kg', 'cik smag'], a: ['paatr'] },
  },
  {
    id: 'work', name: 'Darbs',
    vars: { A: V('A', 'darbs', 'energy'), F: V('F', 'spēks', 'force'), s: V('s', 'ceļš', 'length') },
    eq: { A: 'A = F · s', F: 'F = A / s', s: 's = A / F' },
    tpl: { A: '{F} · {s}', F: '{A} / {s}', s: '{A} / {F}' },
    f: { A: (x) => x.F * x.s, F: (x) => x.A / x.s, s: (x) => x.A / x.F },
    kw: { A: ['darb', 'cik dzoul'], F: ['spek'], s: ['cel', 'attalum', 'cik talu', 'parviet'] },
  },
  {
    id: 'power', name: 'Jauda',
    vars: { P: V('P', 'jauda', 'power'), A: V('A', 'darbs', 'energy'), t: V('t', 'laiks', 'time') },
    eq: { P: 'P = A / t', A: 'A = P · t', t: 't = A / P' },
    tpl: { P: '{A} / {t}', A: '{P} · {t}', t: '{A} / {P}' },
    f: { P: (x) => x.A / x.t, A: (x) => x.P * x.t, t: (x) => x.A / x.P },
    kw: { P: ['jaud', 'cik vat', 'cik kilovat'], A: ['darb', 'energij'], t: ['laik', 'cik ilgi', 'cik ilg'] },
  },
  {
    id: 'ek', name: 'Kinētiskā enerģija',
    vars: { E: V('E', 'kinētiskā enerģija', 'energy'), m: V('m', 'masa', 'mass'), v: V('v', 'ātrums', 'speed') },
    eq: { E: 'E = m · v² / 2', m: 'm = 2E / v²', v: 'v = √(2E / m)' },
    tpl: { E: '{m} · {v}² / 2', m: '2 · {E} / {v}²', v: '√(2 · {E} / {m})' },
    f: { E: (x) => (x.m * x.v * x.v) / 2, m: (x) => (2 * x.E) / (x.v * x.v), v: (x) => Math.sqrt((2 * x.E) / x.m) },
    kw: { E: ['energ', 'kinetisk'], m: ['masa', 'masu', 'masas', 'masai'], v: ['atrum', 'cik atr'] },
  },
  {
    id: 'density', name: 'Blīvums',
    vars: { rho: V('ρ', 'blīvums', 'density'), m: V('m', 'masa', 'mass'), V: V('V', 'tilpums', 'volume') },
    eq: { rho: 'ρ = m / V', m: 'm = ρ · V', V: 'V = m / ρ' },
    tpl: { rho: '{m} / {V}', m: '{rho} · {V}', V: '{m} / {rho}' },
    f: { rho: (x) => x.m / x.V, m: (x) => x.rho * x.V, V: (x) => x.m / x.rho },
    kw: { rho: ['bliv'], m: ['masa', 'masu', 'masas', 'masai', 'cik sver'], V: ['tilpum', 'cik litr'] },
  },
  {
    id: 'ohm', name: 'Oma likums',
    vars: { I: V('I', 'strāva', 'current'), U: V('U', 'spriegums', 'voltage'), R: V('R', 'pretestība', 'resistance') },
    eq: { I: 'I = U / R', U: 'U = I · R', R: 'R = U / I' },
    tpl: { I: '{U} / {R}', U: '{I} · {R}', R: '{U} / {I}' },
    f: { I: (x) => x.U / x.R, U: (x) => x.I * x.R, R: (x) => x.U / x.I },
    kw: { I: ['strav', 'cik amper'], U: ['spriegum', 'cik volt'], R: ['pretest', 'cik om'] },
  },
];

const formulaMap = new Map(formulas.map((f) => [f.id, f]));

export interface SolveInput {
  value: number;
  unit: string;
}

export type SolveResult =
  | { ok: false; error: string }
  | { ok: true; value: number; unit: string; valueSI: number; unitSI: string; steps: string[] };

export function solve(fid: string, unk: string, inp: Record<string, SolveInput>, outUnit?: string): SolveResult {
  const f = formulaMap.get(fid);
  if (!f) return { ok: false, error: 'Formula nav atrasta.' };
  const si: Record<string, number> = {};
  const steps: string[] = [];

  for (const k of Object.keys(f.vars)) {
    if (k === unk) continue;
    const v = inp[k];
    if (!v || !isFinite(v.value)) {
      return { ok: false, error: `Ieraksti skaitli laukā „${f.vars[k].name}”.` };
    }
    if (k !== 'dv' && v.value < 0) {
      return { ok: false, error: `Lielums „${f.vars[k].name}” nedrīkst būt negatīvs.` };
    }
    si[k] = v.value * Q[f.vars[k].q].units[v.unit];
  }

  const val = f.f[unk](si);
  if (!isFinite(val)) {
    return { ok: false, error: 'Aprēķins nav iespējams (dalīšana ar nulli vai sakne no negatīva skaitļa).' };
  }
  const q = f.vars[unk].q;
  const siU = Q[q].si;
  const out = outUnit || siU;

  steps.push(`Meklējam: <b>${esc(f.vars[unk].name)} (${esc(f.vars[unk].sym)})</b>.`);
  steps.push(`Formula: <code>${esc(f.eq[unk])}</code>`);

  const conv = Object.keys(si).filter((k) => inp[k].unit !== Q[f.vars[k].q].si);
  if (conv.length) {
    steps.push(
      'Pārrēķinām SI vienībās: ' +
        conv
          .map((k) => `${esc(f.vars[k].sym)} = ${fmt(inp[k].value)} ${esc(inp[k].unit)} = ${fmt(si[k])} ${esc(Q[f.vars[k].q].si)}`)
          .join('; ') +
        '.'
    );
  }
  const filled = f.tpl[unk].replace(/\{(\w+)\}/g, (_, k) => fmt(si[k]));
  steps.push(`Ievietojam skaitļus: <code>${esc(f.vars[unk].sym)} = ${esc(filled)}</code>`);
  steps.push(`Rezultāts: <b>${esc(f.vars[unk].sym)} = ${fmt(val)} ${esc(siU)}</b>`);

  let outVal = val;
  if (out !== siU) {
    outVal = val / Q[q].units[out];
    steps.push(`Pārrēķinām: <b>${fmt(outVal)} ${esc(out)}</b>`);
  }
  return { ok: true, value: outVal, unit: out, valueSI: val, unitSI: siU, steps };
}

/* ---- teksta uzdevuma atpazīšana (skolotājam) ---- */
const UNITMAP: Record<string, [string, string]> = {
  'km/h': ['speed', 'km/h'], 'm/s': ['speed', 'm/s'],
  'm/s²': ['accel', 'm/s²'], 'm/s2': ['accel', 'm/s²'], 'm/s^2': ['accel', 'm/s²'],
  'kg/m³': ['density', 'kg/m³'], 'g/cm³': ['density', 'g/cm³'],
  kg: ['mass', 'kg'], g: ['mass', 'g'],
  kn: ['force', 'kN'], n: ['force', 'N'],
  kj: ['energy', 'kJ'], mj: ['energy', 'MJ'], j: ['energy', 'J'],
  kw: ['power', 'kW'], w: ['power', 'W'],
  kv: ['voltage', 'kV'], mv: ['voltage', 'mV'], v: ['voltage', 'V'],
  ma: ['current', 'mA'], a: ['current', 'A'],
  'ω': ['resistance', 'Ω'], 'kω': ['resistance', 'kΩ'],
  km: ['length', 'km'], cm: ['length', 'cm'], mm: ['length', 'mm'], m: ['length', 'm'],
  min: ['time', 'min'], h: ['time', 'h'], s: ['time', 's'], l: ['volume', 'l'],
};

const WORDS: [RegExp, string][] = [
  [/^sekund|^sek$/, 's'], [/^minūt/, 'min'], [/^stund/, 'h'], [/^kilometr/, 'km'], [/^metr/, 'm'],
  [/^kilogram/, 'kg'], [/^gram/, 'g'], [/^ņūton/, 'n'], [/^džoul/, 'j'], [/^vat/, 'w'],
  [/^volt/, 'v'], [/^ampēr/, 'a'], [/^om/, 'ω'],
];

export interface ExtractedQuantity {
  q: string;
  unit: string;
  value: number;
}

export function extract(text: string): ExtractedQuantity[] {
  const t = text.toLowerCase().replace(/(\d),(\d)/g, '$1.$2');
  const found: ExtractedQuantity[] = [];
  const re = /(-?\d+(?:\.\d+)?)\s*(km\/h|m\/s²|m\/s\^2|m\/s2|m\/s|kg\/m³|g\/cm³|kg|kn|kj|mj|kw|kv|mv|ma|kω|km|cm|mm|min|ω|n|j|w|v|a|g|h|s|m|l|[a-zāčēģīķļņšūž]+)(?![a-zāčēģīķļņšūž0-9²³\/])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    let u = m[2];
    if (!UNITMAP[u]) {
      const w = WORDS.find((x) => x[0].test(u));
      if (!w) continue;
      u = w[1];
    }
    const [q, unit] = UNITMAP[u];
    found.push({ q, unit, value: parseFloat(m[1]) });
  }
  return found;
}

export const strip = (x: string): string =>
  x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ļ/g, 'l');

export function kwHit(norm: string, kw: string): boolean {
  const escKw = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escKw}`).test(norm);
}

export interface AnalyseCandidate {
  f: FormulaDef;
  u: string;
  inp: Record<string, SolveInput>;
  score: number;
  hit: boolean;
}

export function analyse(text: string): { ex: ExtractedQuantity[]; cands: AnalyseCandidate[] } | null {
  const ex = extract(text);
  if (ex.length < 1) return null;
  const norm = strip(text);
  const byQ: Record<string, ExtractedQuantity[]> = {};
  for (const e of ex) {
    (byQ[e.q] = byQ[e.q] || []).push(e);
  }
  const cands: AnalyseCandidate[] = [];
  for (const f of formulas) {
    for (const u of Object.keys(f.vars)) {
      const others = Object.keys(f.vars).filter((k) => k !== u);
      const used: Record<string, number> = {};
      let ok = true;
      const inp: Record<string, SolveInput> = {};
      for (const k of others) {
        const q = f.vars[k].q;
        used[q] = used[q] || 0;
        const e = byQ[q]?.[used[q]];
        if (!e) {
          ok = false;
          break;
        }
        inp[k] = { value: e.value, unit: e.unit };
        used[q]++;
      }
      if (!ok) continue;
      let score = 0;
      if ((f.kw[u] || []).some((k) => kwHit(norm, k))) score += 10;
      const unused = ex.length - others.length;
      score -= Math.max(0, unused) * 2;
      cands.push({ f, u, inp, score, hit: score >= 8 });
    }
  }
  cands.sort((a, b) => b.score - a.score);
  return { ex, cands };
}

export function renderCalcView(root: HTMLElement): void {
  store.visit({ route: 'kalkulators', title: 'Formulu kalkulators' });
  let fid = formulas[0].id;
  let unk = 'v';

  root.innerHTML =
    '<div class="page-head"><h1>🧮 Formulu kalkulators</h1><p>Izvēlies formulu, norādi, ko meklē, ievadi pārējos lielumus — kalkulators parādīs risinājumu pa soļiem un pārrēķinās mērvienības.</p></div>' +
    '<div class="grid auto" id="cat"></div>' +
    '<div class="grid cols-2 mt2"><div class="card" id="calc"></div><div class="card" id="res"><h2>Risinājums</h2><p class="muted">Ievadi lielumus un nospied „Aprēķināt”.</p></div></div>' +
    '<div class="card mt2" id="conv"></div>';

  const cat = $<HTMLElement>('#cat', root)!;
  const calc = $<HTMLElement>('#calc', root)!;
  const res = $<HTMLElement>('#res', root)!;

  cat.innerHTML = formulas
    .map(
      (f) =>
        `<div class="card link" data-f="${f.id}"><div class="muted">${esc(f.name)}</div><div class="formula">${esc(f.eq[Object.keys(f.vars)[0]])}</div></div>`
    )
    .join('');

  cat.addEventListener('click', (e) => {
    const c = (e.target as Element).closest<HTMLElement>('[data-f]');
    if (!c) return;
    const f = formulaMap.get(c.dataset.f || '');
    if (!f) return;
    fid = f.id;
    unk = Object.keys(f.vars)[0];
    draw();
  });

  function run(): void {
    const f = formulaMap.get(fid)!;
    const inp: Record<string, SolveInput> = {};
    for (const k of Object.keys(f.vars)) {
      if (k === unk) continue;
      const inEl = $<HTMLInputElement>(`[data-in="${k}"]`, calc)!;
      const unEl = $<HTMLSelectElement>(`[data-un="${k}"]`, calc)!;
      inp[k] = { value: parseNum(inEl.value), unit: unEl.value };
    }
    const outUnit = $<HTMLSelectElement>('#outu', calc)!.value;
    const r = solve(fid, unk, inp, outUnit);
    if (!r.ok) {
      res.innerHTML = `<h2>Risinājums</h2><p class="no">${esc(r.error)}</p>`;
      return;
    }
    res.innerHTML =
      `<h2>Risinājums</h2><ol>${r.steps.map((s) => `<li>${s}</li>`).join('')}</ol>` +
      `<div class="big-word">${fmt(r.value)} ${esc(r.unit)}</div>`;
    store.flag('calc', 5, 'kalkulators');
  }

  function draw(): void {
    const f = formulaMap.get(fid)!;
    $$<HTMLElement>('[data-f]', cat).forEach((card) =>
      card.classList.toggle('glow', card.dataset.f === fid)
    );
    calc.innerHTML =
      `<h2>${esc(f.name)}</h2><div class="formula">${esc(f.eq[unk])}</div>` +
      '<p class="muted" style="margin-top:12px">Ko aprēķināt?</p>' +
      `<div class="chips" id="unk">${Object.keys(f.vars)
        .map((k) => `<button class="chip ${k === unk ? 'on' : ''}" data-k="${k}">${esc(f.vars[k].sym)} · ${esc(f.vars[k].name)}</button>`)
        .join('')}</div><div id="ins" style="margin-top:14px"></div>` +
      `<label class="f">Atbildi parādīt vienībās: <select id="outu">${Object.keys(Q[f.vars[unk].q].units)
        .map((u) => `<option>${esc(u)}</option>`)
        .join('')}</select></label><button class="btn primary" id="go">Aprēķināt</button>`;

    $<HTMLElement>('#ins', calc)!.innerHTML = Object.keys(f.vars)
      .filter((k) => k !== unk)
      .map((k) => {
        const v = f.vars[k];
        return (
          `<label class="f">${esc(v.sym)} — ${esc(v.name)}<div class="row" style="flex-wrap:nowrap">` +
          `<input type="text" inputmode="decimal" data-in="${k}" placeholder="0">` +
          `<select data-un="${k}" style="width:110px">${Object.keys(Q[v.q].units)
            .map((u) => `<option>${esc(u)}</option>`)
            .join('')}</select></div></label>`
        );
      })
      .join('');

    $<HTMLElement>('#unk', calc)!.onclick = (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-k]');
      if (b && b.dataset.k) {
        unk = b.dataset.k;
        draw();
      }
    };
    $<HTMLElement>('#go', calc)!.onclick = run;
    $$<HTMLInputElement>('input', calc).forEach((i) =>
      i.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') run();
      })
    );
  }
  draw();

  const conv = $<HTMLElement>('#conv', root)!;
  conv.innerHTML =
    '<h2>🔁 Mērvienību pārveidotājs</h2><div class="grid cols-4">' +
    `<label class="f">Lielums<select id="cq">${Object.keys(Q)
      .map((k) => `<option value="${k}">${esc(Q[k].name)}</option>`)
      .join('')}</select></label>` +
    '<label class="f">Vērtība<input type="text" id="cv" value="1"></label>' +
    '<label class="f">No<select id="cf"></select></label>' +
    '<label class="f">Uz<select id="ct"></select></label></div><div class="big-word" id="cr"></div>';

  const cq = $<HTMLSelectElement>('#cq', conv)!;
  const cf = $<HTMLSelectElement>('#cf', conv)!;
  const ct = $<HTMLSelectElement>('#ct', conv)!;
  const cv = $<HTMLInputElement>('#cv', conv)!;
  const cr = $<HTMLElement>('#cr', conv)!;

  function calcConv(): void {
    const x = parseNum(cv.value);
    if (isNaN(x)) {
      cr.textContent = '—';
      return;
    }
    const u = Q[cq.value].units;
    cr.textContent = `${fmt((x * u[cf.value]) / u[ct.value])} ${ct.value}`;
  }
  function fill(): void {
    const o = Object.keys(Q[cq.value].units).map((u) => `<option>${esc(u)}</option>`).join('');
    cf.innerHTML = o;
    ct.innerHTML = o;
    if (ct.options.length > 1) ct.selectedIndex = 1;
    calcConv();
  }
  cq.onchange = fill;
  [cv, cf, ct].forEach((el) => el.addEventListener('input', calcConv));
  fill();
}

export const calc = { Q, formulas, solve, analyse, extract, strip, kwHit };
