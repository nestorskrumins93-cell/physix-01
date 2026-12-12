import { $, $$, esc, fmt, getPalette, parseNum } from '../core/store';
import type { CleanupFn, Palette } from '../types';

const R = 8.314;
const BOLTZMANN_K = 1.38e-23;
const AVOGADRO = 6.022e23;
const ATM_PA = 101325;

type GasBKey = 'o2' | 'n2' | 'co2';
type LockMode = 'none' | 'V' | 'T' | 'p';

interface GasSpecies {
  key: string;
  formula: string;
  name: string;
  M: number; // kg/mol
  i: number; // degrees of freedom
  radius: number;
}

const GAS_A: GasSpecies = {
  key: 'he',
  formula: 'He',
  name: 'Hēlijs (He)',
  M: 0.004,
  i: 3,
  radius: 3.1,
};

const GAS_B_OPTIONS: Record<GasBKey, GasSpecies> = {
  o2: { key: 'o2', formula: 'O₂', name: 'Skābeklis (O₂)', M: 0.032, i: 5, radius: 4.5 },
  n2: { key: 'n2', formula: 'N₂', name: 'Slāpeklis (N₂)', M: 0.028, i: 5, radius: 4.3 },
  co2: { key: 'co2', formula: 'CO₂', name: 'Ogļskābā gāze (CO₂)', M: 0.044, i: 6, radius: 5.0 },
};

const SUP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};

const sk = (x: number): string => fmt(+Number(x).toPrecision(5));

function sci(x: number): string {
  if (!x || !isFinite(x)) return '0';
  const exp = Math.floor(Math.log10(Math.abs(x)));
  const mant = x / Math.pow(10, exp);
  return `${fmt(+mant.toPrecision(3))}·10${String(exp)
    .split('')
    .map((c) => SUP[c] || c)
    .join('')}`;
}

function gauss(): number {
  const u1 = Math.max(1e-7, 1 - Math.random());
  const u2 = Math.random();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

interface SimParticle {
  kind: 'A' | 'B';
  x: number; // 0..V (normalized in liters along x)
  y: number; // 0..CHAMBER_H_UNITS
  vx: number; // L/s visual
  vy: number; // units/s visual
}

const CHAMBER_H_UNITS = 10;
const V_MIN = 1;
const V_MAX = 200;
const V_INPUT_MAX = 10000;
const T_MIN = 50;
const T_MAX = 5000;
const T_INPUT_MAX = 50000;
const NU_MAX = 100;
const NU_INPUT_MAX = 10000;

function rmsPhysical(T: number, M: number): number {
  return Math.sqrt((3 * R * T) / M);
}

// Convert physical RMS speed (m/s) to visual canvas speed (units/s) keeping exact relative species ratios
function visualSpeedScale(T: number, M: number): number {
  // Reference: O2 at 300 K (~483 m/s) -> ~5.6 chamber-units/s
  const vPhys = rmsPhysical(T, M);
  return Math.max(0.6, Math.min(48, (vPhys / 483) * 5.6));
}

function spawnParticle(kind: 'A' | 'B', V: number, T: number, M: number): SimParticle {
  const speedMean = visualSpeedScale(T, M);
  const sigma = speedMean / Math.SQRT2;
  return {
    kind,
    x: (0.04 + 0.92 * Math.random()) * V,
    y: (0.04 + 0.92 * Math.random()) * CHAMBER_H_UNITS,
    vx: gauss() * sigma,
    vy: gauss() * sigma,
  };
}

function visualParticleCount(moles: number): number {
  if (moles <= 0.001) return 0;
  return Math.max(2, Math.min(120, Math.round(10 + Math.sqrt(moles) * 11)));
}

export function mountIdealGasLab(box: HTMLElement): CleanupFn {
  const state = {
    gasB: 'o2' as GasBKey,
    nuA: 2,
    nuB: 2,
    T: 300,
    V: 50,
    lock: 'none' as LockMode,
    lockedP_kPa: 199.54,
    running: true,
    showSpeedChart: true,
    thermalFlash: 0, // >0 heating, <0 cooling
    pumpFlashA: 0,
    pumpFlashB: 0,
    pistonFlash: 0,
    wallFlash: 0,
    hitTimestamps: [] as number[],
    impactsPerSec: 0,
    simTime: 0,
    draggingPiston: false,
    hoverPiston: false,
    limitWarning: '',
    prevT: 300,
    prevSpeedA: visualSpeedScale(300, GAS_A.M),
    prevSpeedB: visualSpeedScale(300, GAS_B_OPTIONS.o2.M),
    particles: [] as SimParticle[],
  };

  function currentPressureKPa(): number {
    const nu = state.nuA + state.nuB;
    const Vm3 = state.V * 1e-3;
    return (nu * R * state.T) / Vm3 / 1000;
  }

  function syncParticles(): void {
    const gasB = GAS_B_OPTIONS[state.gasB];
    const targetA = visualParticleCount(state.nuA);
    const targetB = visualParticleCount(state.nuB);

    const newSpeedA = visualSpeedScale(state.T, GAS_A.M);
    const newSpeedB = visualSpeedScale(state.T, gasB.M);
    const ratioA = state.prevSpeedA > 0 ? newSpeedA / state.prevSpeedA : 1;
    const ratioB = state.prevSpeedB > 0 ? newSpeedB / state.prevSpeedB : 1;

    const listA: SimParticle[] = [];
    const listB: SimParticle[] = [];

    for (const pt of state.particles) {
      if (pt.kind === 'A') {
        pt.vx *= ratioA;
        pt.vy *= ratioA;
        pt.x = Math.min(pt.x, state.V);
        listA.push(pt);
      } else {
        pt.vx *= ratioB;
        pt.vy *= ratioB;
        pt.x = Math.min(pt.x, state.V);
        listB.push(pt);
      }
    }

    while (listA.length < targetA) listA.push(spawnParticle('A', state.V, state.T, GAS_A.M));
    if (listA.length > targetA) listA.length = targetA;

    while (listB.length < targetB) listB.push(spawnParticle('B', state.V, state.T, gasB.M));
    if (listB.length > targetB) listB.length = targetB;

    state.particles = [...listA, ...listB];
    state.prevSpeedA = newSpeedA;
    state.prevSpeedB = newSpeedB;
    state.prevT = state.T;
  }

  function resetParticles(): void {
    state.particles = [];
    state.prevSpeedA = visualSpeedScale(state.T, GAS_A.M);
    state.prevSpeedB = visualSpeedScale(state.T, GAS_B_OPTIONS[state.gasB].M);
    state.hitTimestamps = [];
    state.impactsPerSec = 0;
    syncParticles();
  }

  function applyIsobaricVolume(): void {
    if (state.lock !== 'p') return;
    const nu = state.nuA + state.nuB;
    if (nu <= 0 || state.lockedP_kPa <= 0) return;
    const rawV = ((nu * R * state.T) / (state.lockedP_kPa * 1000)) * 1000;
    if (rawV < V_MIN) {
      state.V = V_MIN;
      state.limitWarning = `Virzulis sasniedza minimālo tilpumu (${V_MIN} L) — spiediens vairs nevar palikt konstants.`;
    } else if (rawV > V_INPUT_MAX) {
      state.V = V_INPUT_MAX;
      state.limitWarning = `Virzulis sasniedza maksimālo tilpumu (${V_INPUT_MAX} L) — spiediens vairs nevar palikt konstants.`;
    } else {
      state.V = Math.round(rawV * 10) / 10;
      state.limitWarning = '';
    }
  }

  box.innerHTML =
    '<div class="gas-lab">' +
    '  <div class="gas-lab-top">' +
    '    <div class="gas-stage-col">' +
    '      <div class="card gas-stage-card">' +
    '        <div class="gas-stage-toolbar">' +
    '          <div class="gas-lock-group" role="tablist" aria-label="Fiksētais lielums">' +
    '            <button type="button" role="tab" class="seg-tab on" data-lock="none">Brīvs režīms</button>' +
    '            <button type="button" role="tab" class="seg-tab" data-lock="V">Fiksēt V (Izohors)</button>' +
    '            <button type="button" role="tab" class="seg-tab" data-lock="T">Fiksēt T (Izoterms)</button>' +
    '            <button type="button" role="tab" class="seg-tab" data-lock="p">Fiksēt p (Izobārs)</button>' +
    '          </div>' +
    '          <div class="row" style="gap:6px">' +
    '            <button type="button" class="btn sm" id="gas-pp">Pauze</button>' +
    '            <button type="button" class="btn sm" id="gas-rs">↻ No sākuma</button>' +
    '          </div>' +
    '        </div>' +
    '        <canvas class="sim gas-canvas" id="gas-cv"></canvas>' +
    '        <div id="gas-warn" class="gas-warn" style="display:none"></div>' +
    '        <div class="gas-legend">' +
    '          <span><i class="dot-a"></i> Gāze A: Hēlijs (He, 4 g/mol, i = 3)</span>' +
    '          <span><i class="dot-b"></i> Gāze B: <b id="gas-b-leg">Skābeklis (O₂, 32 g/mol, i = 5)</b></span>' +
    '          <span class="muted">Velc virzuli tieši uz zīmējuma, lai mainītu tilpumu</span>' +
    '        </div>' +
    '      </div>' +
    '      <div class="card gas-dist-card">' +
    '        <div class="row between" style="margin-bottom:6px">' +
    '          <div><b style="font-size:.95rem">Molekulu ātrumu sadalījums</b> <span class="muted" style="font-size:.82rem">(Maksvella sadalījums · v_rms parādīts ar raustītu līniju)</span></div>' +
    '          <button type="button" class="btn sm" id="gas-chart-toggle">Paslēpt grafiku</button>' +
    '        </div>' +
    '        <canvas class="sim gas-dist-cv" id="gas-dist-cv"></canvas>' +
    '      </div>' +
    '    </div>' +
    '    <div class="gas-ctrl-col">' +
    '      <div class="card gas-ctrl-card">' +
    '        <h2 style="margin:0 0 4px">Laboratorijas vadība</h2>' +
    '        <p class="muted" style="margin:0 0 10px;font-size:.86rem">Sūknē gāzes A un B, maini temperatūru vai bīdi virzuli.</p>' +
    '        <div class="gas-presets" id="gas-presets">' +
    '          <button type="button" class="btn sm" data-preset="stp">Normālie apst. (STP)</button>' +
    '          <button type="button" class="btn sm" data-preset="boyle">Boila likums (T = const)</button>' +
    '          <button type="button" class="btn sm" data-preset="charles">Šarla likums (p = const)</button>' +
    '          <button type="button" class="btn sm" data-preset="he">Tikai He (i = 3)</button>' +
    '          <button type="button" class="btn sm" data-preset="o2">Tikai O₂ (i = 5)</button>' +
    '        </div>' +
    '        <div class="gas-ctrl-block">' +
    '          <div class="gas-ctrl-head"><span class="gas-dot-label"><i class="dot-a"></i><b>Gāze A: Hēlijs (He)</b></span><span class="gas-val" id="val-nua">2 mol</span></div>' +
    '          <div class="gas-pump-row">' +
    '            <button type="button" class="btn sm" id="nua-dec">−5</button>' +
    '            <input type="range" id="rng-nua" min="0" max="100" step="1" value="2" aria-label="Gāzes A daudzums molos">' +
    '            <button type="button" class="btn sm" id="nua-inc">+5</button>' +
    '            <input type="number" id="num-nua" min="0" max="10000" step="1" value="2" aria-label="Gāze A mol">' +
    '          </div>' +
    '        </div>' +
    '        <div class="gas-ctrl-block">' +
    '          <div class="gas-ctrl-head">' +
    '            <span class="gas-dot-label"><i class="dot-b"></i><select id="sel-gasb" aria-label="Gāze B veids">' +
    '              <option value="o2" selected>Gāze B: O₂ (i = 5)</option>' +
    '              <option value="n2">Gāze B: N₂ (i = 5)</option>' +
    '              <option value="co2">Gāze B: CO₂ (i = 6)</option>' +
    '            </select></span>' +
    '            <span class="gas-val" id="val-nub">2 mol</span>' +
    '          </div>' +
    '          <div class="gas-pump-row">' +
    '            <button type="button" class="btn sm" id="nub-dec">−5</button>' +
    '            <input type="range" id="rng-nub" min="0" max="100" step="1" value="2" aria-label="Gāzes B daudzums molos">' +
    '            <button type="button" class="btn sm" id="nub-inc">+5</button>' +
    '            <input type="number" id="num-nub" min="0" max="10000" step="1" value="2" aria-label="Gāze B mol">' +
    '          </div>' +
    '        </div>' +
    '        <div class="gas-ctrl-block" id="blk-T">' +
    '          <div class="gas-ctrl-head"><span><b>Temperatūra T</b> <small class="muted" id="val-tc">(27 °C)</small></span><span class="gas-val" id="val-T">300 K</span></div>' +
    '          <div class="gas-pump-row">' +
    '            <button type="button" class="btn sm" id="t-cool" title="Dzesēt par 100 K">−100 K</button>' +
    '            <input type="range" id="rng-T" min="50" max="5000" step="10" value="300" aria-label="Temperatūra kelvinos">' +
    '            <button type="button" class="btn sm" id="t-heat" title="Sildīt par 100 K">+100 K</button>' +
    '            <input type="number" id="num-T" min="50" max="50000" step="10" value="300" aria-label="Temperatūra K">' +
    '          </div>' +
    '        </div>' +
    '        <div class="gas-ctrl-block" id="blk-V">' +
    '          <div class="gas-ctrl-head"><span><b>Tilpums V</b> <small class="muted" id="v-lock-note"></small></span><span class="gas-val" id="val-V">50 L</span></div>' +
    '          <div class="gas-pump-row">' +
    '            <button type="button" class="btn sm" id="v-dec">−10 L</button>' +
    '            <input type="range" id="rng-V" min="1" max="200" step="1" value="50" aria-label="Tilpums litros">' +
    '            <button type="button" class="btn sm" id="v-inc">+10 L</button>' +
    '            <input type="number" id="num-V" min="1" max="10000" step="1" value="50" aria-label="Tilpums L">' +
    '          </div>' +
    '        </div>' +
    '      </div>' +
    '    </div>' +
    '  </div>' +
    '  <div class="card gas-bottom-panel">' +
    '    <div class="gas-readout-grid" id="gas-readouts"></div>' +
    '    <div class="gas-eq-grid" id="gas-eqs"></div>' +
    '  </div>' +
    '</div>';

  const cv = $<HTMLCanvasElement>('#gas-cv', box)!;
  const ctx = cv.getContext('2d')!;
  const distCv = $<HTMLCanvasElement>('#gas-dist-cv', box)!;
  const distCtx = distCv.getContext('2d')!;

  const rngNuA = $<HTMLInputElement>('#rng-nua', box)!;
  const numNuA = $<HTMLInputElement>('#num-nua', box)!;
  const rngNuB = $<HTMLInputElement>('#rng-nub', box)!;
  const numNuB = $<HTMLInputElement>('#num-nub', box)!;
  const selGasB = $<HTMLSelectElement>('#sel-gasb', box)!;
  const rngT = $<HTMLInputElement>('#rng-T', box)!;
  const numT = $<HTMLInputElement>('#num-T', box)!;
  const rngV = $<HTMLInputElement>('#rng-V', box)!;
  const numV = $<HTMLInputElement>('#num-V', box)!;
  const warnBox = $<HTMLElement>('#gas-warn', box)!;
  const readoutsBox = $<HTMLElement>('#gas-readouts', box)!;
  const eqsBox = $<HTMLElement>('#gas-eqs', box)!;

  let W = 620;
  const H = 310;
  let distW = 620;
  const distH = 112;
  let raf = 0;
  let last = performance.now();
  let lastUiSync = 0;

  let readoutNodes: { labelEl: HTMLElement; valEl: HTMLElement; prevLabel: string; prevVal: string }[] = [];
  let eqNodes: { titleEl: HTMLElement; fEl: HTMLElement; numEl: HTMLElement; prevTitle: string; prevF: string; prevNum: string }[] = [];
  let skeletonBuilt = false;

  function currentScaleVMax(): number {
    return Math.max(V_MAX, Math.ceil(state.V / 50) * 50);
  }

  // Chamber layout helper shared between draw() and pointer hit-testing
  function getLayout(w: number, h: number) {
    const x0 = 76;
    const y0 = 64;
    const maxW = Math.max(160, w - 134);
    const chH = h - 108;
    const scaleV = currentScaleVMax();
    const pistonX = x0 + Math.max(24, (state.V / scaleV) * maxW);
    return { x0, y0, maxW, chH, pistonX, scaleV };
  }

  function fit(): void {
    const w = cv.parentElement?.clientWidth ? cv.parentElement.clientWidth - 28 : 600;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(280, w);
    cv.width = Math.round(W * d);
    cv.height = Math.round(H * d);
    cv.style.height = `${H}px`;
    ctx.setTransform(d, 0, 0, d, 0, 0);

    if (state.showSpeedChart) {
      const dw = distCv.parentElement?.clientWidth ? distCv.parentElement.clientWidth - 28 : W;
      distW = Math.max(280, dw);
      distCv.width = Math.round(distW * d);
      distCv.height = Math.round(distH * d);
      distCv.style.height = `${distH}px`;
      distCtx.setTransform(d, 0, 0, d, 0, 0);
    }
    drawAll();
  }

  function syncControls(): void {
    rngNuA.value = String(Math.min(NU_MAX, state.nuA));
    numNuA.value = String(state.nuA);
    $<HTMLElement>('#val-nua', box)!.textContent = `${fmt(state.nuA)} mol`;

    rngNuB.value = String(Math.min(NU_MAX, state.nuB));
    numNuB.value = String(state.nuB);
    $<HTMLElement>('#val-nub', box)!.textContent = `${fmt(state.nuB)} mol`;
    selGasB.value = state.gasB;
    $<HTMLElement>('#gas-b-leg', box)!.textContent = `${GAS_B_OPTIONS[state.gasB].name}, ${Math.round(GAS_B_OPTIONS[state.gasB].M * 1000)} g/mol, i = ${GAS_B_OPTIONS[state.gasB].i}`;

    rngT.value = String(Math.min(T_MAX, state.T));
    numT.value = String(state.T);
    $<HTMLElement>('#val-T', box)!.textContent = `${sk(state.T)} K`;
    $<HTMLElement>('#val-tc', box)!.textContent = `(${sk(state.T - 273)} °C)`;

    rngV.value = String(Math.min(V_MAX, state.V));
    numV.value = String(state.V);
    $<HTMLElement>('#val-V', box)!.textContent = `${sk(state.V)} L`;

    const lockT = state.lock === 'T';
    const lockV = state.lock === 'V' || state.lock === 'p';

    rngT.disabled = lockT;
    numT.disabled = lockT;
    $<HTMLButtonElement>('#t-cool', box)!.disabled = lockT;
    $<HTMLButtonElement>('#t-heat', box)!.disabled = lockT;

    rngV.disabled = lockV;
    numV.disabled = lockV;
    $<HTMLButtonElement>('#v-dec', box)!.disabled = lockV;
    $<HTMLButtonElement>('#v-inc', box)!.disabled = lockV;

    const note = $<HTMLElement>('#v-lock-note', box)!;
    if (state.lock === 'V') note.textContent = '(fiksēts)';
    else if (state.lock === 'p') note.textContent = `(pielāgojas, lai p = ${sk(state.lockedP_kPa)} kPa)`;
    else note.textContent = '';

    $$<HTMLButtonElement>('[data-lock]', box).forEach((b) => {
      const active = b.dataset.lock === state.lock;
      b.classList.toggle('on', active);
      b.setAttribute('aria-selected', String(active));
    });

    if (state.limitWarning) {
      warnBox.style.display = 'block';
      warnBox.textContent = state.limitWarning;
    } else {
      warnBox.style.display = 'none';
    }
  }

  function computeReadoutsAndEqs() {
    const gasB = GAS_B_OPTIONS[state.gasB];
    const nuTotal = state.nuA + state.nuB;
    const Vm3 = state.V * 1e-3;
    const pPa = (nuTotal * R * state.T) / Vm3;
    const pKPa = pPa / 1000;
    const pAtm = pPa / ATM_PA;
    const pA_kPa = (state.nuA * R * state.T) / Vm3 / 1000;
    const pB_kPa = (state.nuB * R * state.T) / Vm3 / 1000;

    const UA = (GAS_A.i / 2) * state.nuA * R * state.T;
    const UB = (gasB.i / 2) * state.nuB * R * state.T;
    const U = UA + UB;

    const rmsA = state.nuA > 0 ? rmsPhysical(state.T, GAS_A.M) : 0;
    const rmsB = state.nuB > 0 ? rmsPhysical(state.T, gasB.M) : 0;
    const EkTrans = 1.5 * BOLTZMANN_K * state.T;

    const values: [string, string][] = [
      ['Spiediens p', `${sk(pKPa)} kPa (${sk(pAtm)} atm)`],
      ['Parciālie spiedieni', `He: ${sk(pA_kPa)} · ${gasB.formula}: ${sk(pB_kPa)} kPa`],
      ['Iekšējā enerģija U', `${sk(U)} J`],
      ['Molekulu skaits N', `${sci(nuTotal * AVOGADRO)} (${fmt(nuTotal)} mol)`],
      ['Ātrums v_rms (He / ' + gasB.formula + ')', `${state.nuA > 0 ? Math.round(rmsA) : '—'} / ${state.nuB > 0 ? Math.round(rmsB) : '—'} m/s`],
      ['Vid. transl. kin. en. Ē_k', `${sci(EkTrans)} J`],
    ];

    const lawEq: [string, string, string] =
      state.lock === 'T'
        ? ['Boila–Mariota likums (T = const)', 'p·V = const', `p·V = ${sk(pKPa)} · ${sk(state.V)} = ${sk(pKPa * state.V)} kPa·L`]
        : state.lock === 'V'
          ? ['Šarla / Geja-Lisaka likums (V = const)', 'p / T = const', `p / T = ${sk(pKPa)} / ${sk(state.T)} = ${sk(pKPa / state.T)} kPa/K`]
          : state.lock === 'p'
            ? ['Izobārs process (p = const)', 'V / T = const', `V / T = ${sk(state.V)} / ${sk(state.T)} = ${sk(state.V / state.T)} L/K`]
            : ['Daltona parciālo spiedienu likums', 'p = p_A + p_B', `p = ${sk(pA_kPa)} + ${sk(pB_kPa)} = ${sk(pKPa)} kPa`];

    const eqs: [string, string, string][] = [
      [
        'Ideālas gāzes stāvokļa vienādojums',
        'p = ν·R·T / V',
        `p = ${sk(nuTotal)} · 8,314 · ${sk(state.T)} / ${sk(Vm3)} = ${sk(pPa)} Pa = ${sk(pKPa)} kPa`,
      ],
      [
        'Iekšējā enerģija (maisījums)',
        `U = (3/2·ν_A + ${gasB.i}/2·ν_B)·R·T`,
        `U = ${sk(UA)} + ${sk(UB)} = ${sk(U)} J`,
      ],
      [
        'Vidējais kvadrātiskais ātrums',
        'v_rms = √(3·R·T / M)',
        `${state.nuA > 0 ? `He: ${Math.round(rmsA)} m/s` : 'He: —'} · ${state.nuB > 0 ? `${gasB.formula}: ${Math.round(rmsB)} m/s` : `${gasB.formula}: —`}`,
      ],
      lawEq,
    ];

    return { values, eqs };
  }

  function renderReadoutsAndEqs(force = false): void {
    const { values, eqs } = computeReadoutsAndEqs();
    if (!skeletonBuilt || force || values.length !== readoutNodes.length || eqs.length !== eqNodes.length) {
      readoutsBox.innerHTML = values
        .map((v) => `<div class="gas-ro"><small>${esc(v[0])}</small><b>${esc(v[1])}</b></div>`)
        .join('');
      eqsBox.innerHTML = eqs
        .map(
          (r) =>
            `<div class="eq"><small>${esc(r[0])}</small><div class="formula">${esc(r[1])}</div><div class="eqnum">${esc(r[2])}</div></div>`
        )
        .join('');

      readoutNodes = Array.from(readoutsBox.querySelectorAll<HTMLElement>('.gas-ro')).map((div, idx) => ({
        labelEl: div.querySelector('small')!,
        valEl: div.querySelector('b')!,
        prevLabel: values[idx]?.[0] ?? '',
        prevVal: values[idx]?.[1] ?? '',
      }));
      eqNodes = Array.from(eqsBox.querySelectorAll<HTMLElement>('.eq')).map((div, idx) => ({
        titleEl: div.querySelector('small')!,
        fEl: div.querySelector('.formula')!,
        numEl: div.querySelector('.eqnum')!,
        prevTitle: eqs[idx]?.[0] ?? '',
        prevF: eqs[idx]?.[1] ?? '',
        prevNum: eqs[idx]?.[2] ?? '',
      }));
      skeletonBuilt = true;
      return;
    }

    for (let i = 0; i < values.length; i++) {
      const n = readoutNodes[i];
      if (values[i][0] !== n.prevLabel) {
        n.labelEl.textContent = values[i][0];
        n.prevLabel = values[i][0];
      }
      if (values[i][1] !== n.prevVal) {
        n.valEl.textContent = values[i][1];
        n.prevVal = values[i][1];
      }
    }
    for (let i = 0; i < eqs.length; i++) {
      const n = eqNodes[i];
      if (eqs[i][0] !== n.prevTitle) {
        n.titleEl.textContent = eqs[i][0];
        n.prevTitle = eqs[i][0];
      }
      if (eqs[i][1] !== n.prevF) {
        n.fEl.textContent = eqs[i][1];
        n.prevF = eqs[i][1];
      }
      if (eqs[i][2] !== n.prevNum) {
        n.numEl.textContent = eqs[i][2];
        n.prevNum = eqs[i][2];
      }
    }
  }

  function stepPhysics(dt: number): void {
    state.simTime += dt;
    state.pistonFlash = Math.max(0, state.pistonFlash - dt);
    state.wallFlash = Math.max(0, state.wallFlash - dt);
    state.pumpFlashA = Math.max(0, state.pumpFlashA - dt);
    state.pumpFlashB = Math.max(0, state.pumpFlashB - dt);
    if (state.thermalFlash > 0) state.thermalFlash = Math.max(0, state.thermalFlash - dt);
    else if (state.thermalFlash < 0) state.thermalFlash = Math.min(0, state.thermalFlash + dt);

    const nowSec = state.simTime;
    let hitsThisStep = 0;

    for (const pt of state.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;

      if (pt.x < 0) {
        pt.x = -pt.x;
        pt.vx = Math.abs(pt.vx);
        state.wallFlash = 0.08;
        hitsThisStep++;
      }
      if (pt.x > state.V) {
        pt.x = Math.max(0, 2 * state.V - pt.x);
        pt.vx = -Math.abs(pt.vx);
        state.pistonFlash = 0.1;
        hitsThisStep++;
      }
      if (pt.y < 0) {
        pt.y = -pt.y;
        pt.vy = Math.abs(pt.vy);
        hitsThisStep++;
      }
      if (pt.y > CHAMBER_H_UNITS) {
        pt.y = Math.max(0, 2 * CHAMBER_H_UNITS - pt.y);
        pt.vy = -Math.abs(pt.vy);
        hitsThisStep++;
      }
      pt.x = Math.min(Math.max(pt.x, 0), state.V);
      pt.y = Math.min(Math.max(pt.y, 0), CHAMBER_H_UNITS);
    }

    for (let h = 0; h < hitsThisStep; h++) state.hitTimestamps.push(nowSec);
    const cutoff = nowSec - 1.0;
    while (state.hitTimestamps.length && state.hitTimestamps[0] < cutoff) state.hitTimestamps.shift();
    state.impactsPerSec = state.hitTimestamps.length;
  }

  function drawMainCanvas(c: Palette): void {
    ctx.clearRect(0, 0, W, H);
    const { x0, y0, maxW, chH, pistonX, scaleV } = getLayout(W, H);
    const platums = pistonX - x0;
    const sx = platums / state.V;
    const sy = chH / CHAMBER_H_UNITS;
    const gasB = GAS_B_OPTIONS[state.gasB];
    const pKPa = currentPressureKPa();

    // 1. Thermometer on left
    const thX = 28;
    const thTop = y0 + 8;
    const thBot = y0 + chH - 22;
    const thH = thBot - thTop;
    const tNorm = Math.min(1, Math.max(0, (state.T - T_MIN) / (T_MAX - T_MIN)));
    ctx.strokeStyle = c.border;
    ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.beginPath();
    ctx.roundRect(thX - 6, thTop, 12, thH, 6);
    ctx.fill();
    ctx.stroke();

    const fillH = Math.max(6, tNorm * (thH - 4));
    const thermCol = state.T >= 1500 ? c.bad : state.T >= 273 ? c.warn : c.accent;
    ctx.fillStyle = thermCol;
    ctx.beginPath();
    ctx.roundRect(thX - 4, thBot - fillH, 8, fillH + 4, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(thX, thBot + 10, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c.border;
    ctx.stroke();

    ctx.fillStyle = c.text;
    ctx.font = '600 11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(state.T)} K`, thX, thTop - 8);
    if (state.lock === 'T') {
      ctx.fillStyle = c.warn;
      ctx.fillText('FIKSĒTS', thX, thTop - 21);
    }

    // 2. Pressure Gauge (Manometrs) connected at top-left of chamber
    const gx = x0 + 52;
    const gy = 30;
    const gRad = 22;
    // Pipe from chamber top to gauge
    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(gx, y0);
    ctx.lineTo(gx, gy + gRad);
    ctx.stroke();

    ctx.fillStyle = 'rgba(15, 18, 42, 0.45)';
    ctx.beginPath();
    ctx.arc(gx, gy, gRad, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = state.lock === 'p' ? c.warn : c.border;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const gaugeMax = pKPa <= 500 ? 500 : Math.pow(10, Math.ceil(Math.log10(pKPa)));
    const jitter = state.running && state.impactsPerSec > 0 ? (Math.sin(state.simTime * 37) * 0.015) : 0;
    const pRatio = Math.min(1, Math.max(0, pKPa / gaugeMax + jitter));
    const ang = Math.PI * 0.75 + pRatio * Math.PI * 1.5;
    ctx.strokeStyle = pKPa > gaugeMax * 0.85 ? c.bad : c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.cos(ang) * (gRad - 5), gy + Math.sin(ang) * (gRad - 5));
    ctx.stroke();
    ctx.fillStyle = c.text;
    ctx.beginPath();
    ctx.arc(gx, gy, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = c.text;
    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`p = ${sk(pKPa)} kPa`, gx + gRad + 10, gy + 4);
    ctx.fillStyle = c.muted;
    ctx.font = '11px "Chakra Petch", sans-serif';
    ctx.fillText(
      state.lock === 'p'
        ? `Fiksēts spiediens · Sitieni: ${state.impactsPerSec}/s`
        : `Sitieni pret sieniņu: ${state.impactsPerSec}/s`,
      gx + gRad + 10,
      gy + 19
    );

    // 3. Chamber background & thermal hint
    const heatAlpha = Math.min(0.24, Math.max(0.03, 0.04 + (0.16 * (state.T - 100)) / 900));
    ctx.fillStyle = `rgba(143, 30, 174, ${heatAlpha.toFixed(3)})`;
    ctx.fillRect(x0, y0, platums, chH);

    // Heating / Cooling indicator bar below chamber
    if (Math.abs(state.thermalFlash) > 0.02) {
      const isHeat = state.thermalFlash > 0;
      ctx.fillStyle = isHeat ? c.bad : c.accent;
      ctx.globalAlpha = Math.min(0.85, Math.abs(state.thermalFlash));
      ctx.fillRect(x0 + 8, y0 + chH + 5, Math.max(24, platums - 16), 4);
      ctx.globalAlpha = 1;
      ctx.font = '600 11px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(isHeat ? '▲ Sildīšana' : '▼ Dzesēšana', x0 + 8, y0 + chH + 20);
    }

    // Pump inlet indicator on top of chamber
    if (state.pumpFlashA > 0 || state.pumpFlashB > 0) {
      const pumpCol = state.pumpFlashA > 0 ? c.accent : c.accent2;
      ctx.fillStyle = pumpCol;
      ctx.globalAlpha = Math.max(state.pumpFlashA, state.pumpFlashB);
      ctx.beginPath();
      ctx.moveTo(x0 + 22, y0 - 12);
      ctx.lineTo(x0 + 34, y0 - 12);
      ctx.lineTo(x0 + 28, y0);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Chamber walls (3 fixed walls)
    ctx.strokeStyle = state.wallFlash > 0 ? c.warn : c.muted;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pistonX, y0);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x0, y0 + chH);
    ctx.lineTo(pistonX, y0 + chH);
    ctx.stroke();

    // Ghost cylinder outline up to V_MAX
    ctx.strokeStyle = c.border;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pistonX, y0);
    ctx.lineTo(x0 + maxW, y0);
    ctx.lineTo(x0 + maxW, y0 + chH);
    ctx.lineTo(pistonX, y0 + chH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Volume scale ticks along bottom of cylinder
    ctx.fillStyle = c.muted;
    ctx.strokeStyle = c.border;
    ctx.lineWidth = 1;
    ctx.font = '10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    const vStep = scaleV / 4;
    for (let vTick = 0; vTick <= scaleV; vTick += vStep) {
      const tx = x0 + (vTick / scaleV) * maxW;
      ctx.beginPath();
      ctx.moveTo(tx, y0 + chH);
      ctx.lineTo(tx, y0 + chH + 5);
      ctx.stroke();
      ctx.fillText(`${Math.round(vTick)} L`, tx, y0 + chH + 17);
    }

    // 4. Particles (batched by species for crisp 60fps performance)
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    for (const pt of state.particles) {
      if (pt.kind !== 'A') continue;
      const px = x0 + pt.x * sx;
      const py = y0 + pt.y * sy;
      ctx.moveTo(px + GAS_A.radius, py);
      ctx.arc(px, py, GAS_A.radius, 0, Math.PI * 2);
    }
    ctx.fill();

    ctx.fillStyle = c.accent2;
    ctx.beginPath();
    for (const pt of state.particles) {
      if (pt.kind !== 'B') continue;
      const px = x0 + pt.x * sx;
      const py = y0 + pt.y * sy;
      ctx.moveTo(px + gasB.radius, py);
      ctx.arc(px, py, gasB.radius, 0, Math.PI * 2);
    }
    ctx.fill();

    // 5. Movable Piston & Handle
    const pistonLocked = state.lock === 'V' || state.lock === 'p';
    ctx.strokeStyle =
      state.draggingPiston || state.hoverPiston
        ? c.accent
        : state.pistonFlash > 0
          ? c.warn
          : c.accent2;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(pistonX, y0 - 4);
    ctx.lineTo(pistonX, y0 + chH + 4);
    ctx.stroke();

    // Piston rod & grip handle
    const midY = y0 + chH / 2;
    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pistonX + 4, midY);
    ctx.lineTo(pistonX + 32, midY);
    ctx.stroke();

    ctx.fillStyle = pistonLocked ? c.muted : state.draggingPiston || state.hoverPiston ? c.accent : c.accent2;
    ctx.beginPath();
    ctx.roundRect(pistonX + 28, midY - 14, 14, 28, 4);
    ctx.fill();

    ctx.fillStyle = c.text;
    ctx.font = '600 11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'left';
    const vLabel = `V = ${sk(state.V)} L`;
    const labelX = Math.min(W - 56, pistonX + 8);
    ctx.fillText(vLabel, labelX, midY - 20);
    if (pistonLocked) {
      ctx.fillStyle = c.warn;
      ctx.font = '10px "Chakra Petch", sans-serif';
      ctx.fillText(state.lock === 'V' ? 'FIKSĒTS' : 'IZOBĀRS', labelX, midY + 26);
    }

    // Bottom status line
    ctx.fillStyle = c.muted;
    ctx.font = '11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      `Kopā ν = ${fmt(state.nuA + state.nuB)} mol (He: ${fmt(state.nuA)} · ${gasB.formula}: ${fmt(state.nuB)}) · attēlotas ${state.particles.length} daļiņas`,
      x0,
      H - 8
    );
  }

  function drawSpeedChart(c: Palette): void {
    if (!state.showSpeedChart) return;
    distCtx.clearRect(0, 0, distW, distH);

    const padL = 36;
    const padR = 14;
    const padT = 14;
    const padB = 22;
    const plotW = Math.max(120, distW - padL - padR);
    const plotH = distH - padT - padB;
    const gasB = GAS_B_OPTIONS[state.gasB];

    // Physical speed scale 0..maxSpeed m/s
    const rmsA = rmsPhysical(state.T, GAS_A.M);
    const rmsB = rmsPhysical(state.T, gasB.M);
    const maxSpeed = Math.max(1200, Math.ceil((Math.max(rmsA, rmsB) * 1.8) / 400) * 400);

    // Axes
    distCtx.strokeStyle = c.border;
    distCtx.lineWidth = 1;
    distCtx.beginPath();
    distCtx.moveTo(padL, padT);
    distCtx.lineTo(padL, padT + plotH);
    distCtx.lineTo(padL + plotW, padT + plotH);
    distCtx.stroke();

    // Maxwell-Boltzmann 2D analytical curve or particle histogram
    // Combining smooth analytical Maxwell-Boltzmann curves with live speed bins makes it super readable even at small N
    const samples = 90;
    const kB = BOLTZMANN_K;
    const mA = GAS_A.M / AVOGADRO;
    const mB = gasB.M / AVOGADRO;

    function maxwell3D(v: number, m: number): number {
      const a = m / (2 * kB * state.T);
      return 4 * Math.PI * Math.pow(a / Math.PI, 1.5) * v * v * Math.exp(-a * v * v);
    }

    let maxPDF = 1e-6;
    const ptsA: number[] = [];
    const ptsB: number[] = [];
    for (let idx = 0; idx <= samples; idx++) {
      const v = (idx / samples) * maxSpeed;
      const fA = state.nuA > 0 ? maxwell3D(v, mA) : 0;
      const fB = state.nuB > 0 ? maxwell3D(v, mB) : 0;
      ptsA.push(fA);
      ptsB.push(fB);
      if (fA > maxPDF) maxPDF = fA;
      if (fB > maxPDF) maxPDF = fB;
    }

    function plotCurve(pts: number[], strokeCol: string, fillCol: string, rms: number, label: string): void {
      distCtx.beginPath();
      distCtx.moveTo(padL, padT + plotH);
      for (let idx = 0; idx <= samples; idx++) {
        const x = padL + (idx / samples) * plotW;
        const y = padT + plotH - (pts[idx] / maxPDF) * (plotH - 6);
        distCtx.lineTo(x, y);
      }
      distCtx.lineTo(padL + plotW, padT + plotH);
      distCtx.closePath();
      distCtx.fillStyle = fillCol;
      distCtx.fill();

      distCtx.beginPath();
      for (let idx = 0; idx <= samples; idx++) {
        const x = padL + (idx / samples) * plotW;
        const y = padT + plotH - (pts[idx] / maxPDF) * (plotH - 6);
        if (idx === 0) distCtx.moveTo(x, y);
        else distCtx.lineTo(x, y);
      }
      distCtx.strokeStyle = strokeCol;
      distCtx.lineWidth = 2.2;
      distCtx.stroke();

      // v_rms dashed marker
      const rx = padL + Math.min(1, rms / maxSpeed) * plotW;
      distCtx.save();
      distCtx.strokeStyle = strokeCol;
      distCtx.setLineDash([4, 3]);
      distCtx.lineWidth = 1.4;
      distCtx.beginPath();
      distCtx.moveTo(rx, padT + 4);
      distCtx.lineTo(rx, padT + plotH);
      distCtx.stroke();
      distCtx.restore();

      distCtx.fillStyle = strokeCol;
      distCtx.font = '600 10px "Chakra Petch", sans-serif';
      distCtx.textAlign = rx > padL + plotW - 60 ? 'right' : 'left';
      distCtx.fillText(`${label}: ${Math.round(rms)} m/s`, rx + (rx > padL + plotW - 60 ? -4 : 4), padT + 12);
    }

    if (state.nuB > 0) plotCurve(ptsB, c.accent2, 'rgba(178, 63, 214, 0.16)', rmsB, gasB.formula);
    if (state.nuA > 0) plotCurve(ptsA, c.accent, 'rgba(56, 182, 255, 0.16)', rmsA, 'He');

    // X-axis labels
    distCtx.fillStyle = c.muted;
    distCtx.font = '10px "Chakra Petch", sans-serif';
    distCtx.textAlign = 'center';
    for (let k = 0; k <= 4; k++) {
      const v = Math.round((k / 4) * maxSpeed);
      const x = padL + (k / 4) * plotW;
      distCtx.fillText(`${v} m/s`, x, distH - 6);
    }
  }

  function drawAll(): void {
    const c = getPalette();
    drawMainCanvas(c);
    drawSpeedChart(c);
  }

  function loop(now: number): void {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (state.running) stepPhysics(dt);
    drawAll();
    if (now - lastUiSync > 140) {
      lastUiSync = now;
      renderReadoutsAndEqs();
    }
    if (state.running && !document.hidden) {
      raf = requestAnimationFrame(loop);
    }
  }

  function startLoop(): void {
    if (raf || !state.running || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function stopLoop(): void {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function applyStateChange(opts?: { resetFlash?: 'heat' | 'cool' | 'pumpA' | 'pumpB' }): void {
    if (opts?.resetFlash === 'heat') state.thermalFlash = 0.7;
    if (opts?.resetFlash === 'cool') state.thermalFlash = -0.7;
    if (opts?.resetFlash === 'pumpA') state.pumpFlashA = 0.8;
    if (opts?.resetFlash === 'pumpB') state.pumpFlashB = 0.8;
    state.limitWarning = '';
    if (state.lock === 'p') applyIsobaricVolume();
    syncParticles();
    syncControls();
    renderReadoutsAndEqs(true);
    drawAll();
  }

  // Controls binding
  function setNuA(val: number, flash = false): void {
    state.nuA = Math.min(NU_INPUT_MAX, Math.max(0, Math.round(val * 10) / 10));
    if (state.nuA === 0 && state.nuB === 0) state.nuA = 1;
    applyStateChange(flash ? { resetFlash: 'pumpA' } : undefined);
  }

  function setNuB(val: number, flash = false): void {
    state.nuB = Math.min(NU_INPUT_MAX, Math.max(0, Math.round(val * 10) / 10));
    if (state.nuA === 0 && state.nuB === 0) state.nuB = 1;
    applyStateChange(flash ? { resetFlash: 'pumpB' } : undefined);
  }

  function setTemp(val: number): void {
    if (state.lock === 'T') return;
    const clamped = Math.min(T_INPUT_MAX, Math.max(T_MIN, Math.round(val)));
    const flash = clamped > state.T ? 'heat' : clamped < state.T ? 'cool' : undefined;
    state.T = clamped;
    applyStateChange(flash ? { resetFlash: flash } : undefined);
  }

  function setVol(val: number): void {
    if (state.lock === 'V' || state.lock === 'p') return;
    state.V = Math.min(V_INPUT_MAX, Math.max(V_MIN, Math.round(val * 10) / 10));
    applyStateChange();
  }

  rngNuA.oninput = () => setNuA(parseFloat(rngNuA.value), parseFloat(rngNuA.value) > state.nuA);
  numNuA.onchange = () => {
    const v = parseNum(numNuA.value);
    if (isFinite(v)) setNuA(v, v > state.nuA);
    else syncControls();
  };
  $<HTMLButtonElement>('#nua-dec', box)!.onclick = () => setNuA(state.nuA - 5);
  $<HTMLButtonElement>('#nua-inc', box)!.onclick = () => setNuA(state.nuA + 5, true);

  rngNuB.oninput = () => setNuB(parseFloat(rngNuB.value), parseFloat(rngNuB.value) > state.nuB);
  numNuB.onchange = () => {
    const v = parseNum(numNuB.value);
    if (isFinite(v)) setNuB(v, v > state.nuB);
    else syncControls();
  };
  $<HTMLButtonElement>('#nub-dec', box)!.onclick = () => setNuB(state.nuB - 5);
  $<HTMLButtonElement>('#nub-inc', box)!.onclick = () => setNuB(state.nuB + 5, true);

  selGasB.onchange = () => {
    state.gasB = selGasB.value as GasBKey;
    applyStateChange();
  };

  rngT.oninput = () => setTemp(parseFloat(rngT.value));
  numT.onchange = () => {
    const v = parseNum(numT.value);
    if (isFinite(v)) setTemp(v);
    else syncControls();
  };
  $<HTMLButtonElement>('#t-cool', box)!.onclick = () => setTemp(state.T - 100);
  $<HTMLButtonElement>('#t-heat', box)!.onclick = () => setTemp(state.T + 100);

  rngV.oninput = () => setVol(parseFloat(rngV.value));
  numV.onchange = () => {
    const v = parseNum(numV.value);
    if (isFinite(v)) setVol(v);
    else syncControls();
  };
  $<HTMLButtonElement>('#v-dec', box)!.onclick = () => setVol(state.V - 10);
  $<HTMLButtonElement>('#v-inc', box)!.onclick = () => setVol(state.V + 10);

  // Lock mode selector
  $$<HTMLButtonElement>('[data-lock]', box).forEach((btn) => {
    btn.onclick = () => {
      const next = (btn.dataset.lock as LockMode) || 'none';
      if (next === 'p') state.lockedP_kPa = currentPressureKPa();
      state.lock = next;
      state.limitWarning = '';
      syncControls();
      renderReadoutsAndEqs(true);
      drawAll();
    };
  });

  // Presets
  $<HTMLElement>('#gas-presets', box)!.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-preset]');
    if (!b) return;
    const preset = b.dataset.preset;
    state.limitWarning = '';
    if (preset === 'stp') {
      state.lock = 'none';
      state.nuA = 0;
      state.nuB = 1;
      state.gasB = 'n2';
      state.T = 273;
      state.V = 22;
    } else if (preset === 'boyle') {
      state.lock = 'T';
      state.T = 300;
      state.V = 50;
      state.nuA = 2;
      state.nuB = 2;
    } else if (preset === 'charles') {
      state.nuA = 0;
      state.nuB = 5;
      state.T = 300;
      state.V = 40;
      state.lock = 'p';
      state.lockedP_kPa = currentPressureKPa();
    } else if (preset === 'he') {
      state.lock = 'none';
      state.nuA = 5;
      state.nuB = 0;
      state.T = 300;
      state.V = 50;
    } else if (preset === 'o2') {
      state.lock = 'none';
      state.gasB = 'o2';
      state.nuA = 0;
      state.nuB = 5;
      state.T = 300;
      state.V = 50;
    }
    resetParticles();
    syncControls();
    renderReadoutsAndEqs(true);
    drawAll();
  };

  // Pause / Reset
  const ppBtn = $<HTMLButtonElement>('#gas-pp', box)!;
  ppBtn.onclick = () => {
    state.running = !state.running;
    ppBtn.textContent = state.running ? 'Pauze' : 'Atsākt';
    if (state.running) startLoop();
    else stopLoop();
  };

  $<HTMLButtonElement>('#gas-rs', box)!.onclick = () => {
    state.gasB = 'o2';
    state.nuA = 2;
    state.nuB = 2;
    state.T = 300;
    state.V = 50;
    state.lock = 'none';
    state.limitWarning = '';
    state.running = true;
    ppBtn.textContent = 'Pauze';
    resetParticles();
    syncControls();
    renderReadoutsAndEqs(true);
    drawAll();
    startLoop();
  };

  // Speed distribution toggle
  const chartToggle = $<HTMLButtonElement>('#gas-chart-toggle', box)!;
  chartToggle.onclick = () => {
    state.showSpeedChart = !state.showSpeedChart;
    distCv.style.display = state.showSpeedChart ? 'block' : 'none';
    chartToggle.textContent = state.showSpeedChart ? 'Paslēpt grafiku' : 'Rādīt grafiku';
    if (state.showSpeedChart) fit();
  };

  // Direct canvas piston dragging
  function canvasX(ev: PointerEvent): number {
    const rect = cv.getBoundingClientRect();
    return ev.clientX - rect.left;
  }

  function isNearPiston(cx: number, extraTouch = false): boolean {
    const { pistonX } = getLayout(W, H);
    const pad = extraTouch ? 34 : 20;
    return cx >= pistonX - pad && cx <= pistonX + 56 + (extraTouch ? 14 : 0);
  }

  const onPointerDown = (ev: PointerEvent) => {
    if (state.lock === 'V' || state.lock === 'p') return;
    const cx = canvasX(ev);
    if (isNearPiston(cx, ev.pointerType === 'touch')) {
      ev.preventDefault();
      state.draggingPiston = true;
      cv.setPointerCapture(ev.pointerId);
      cv.style.cursor = 'ew-resize';
      drawAll();
    }
  };

  const onPointerMove = (ev: PointerEvent) => {
    const cx = canvasX(ev);
    if (state.draggingPiston) {
      const { x0, maxW, scaleV } = getLayout(W, H);
      const nextV = ((cx - x0) / maxW) * scaleV;
      state.V = Math.min(scaleV, Math.max(V_MIN, Math.round(nextV)));
      applyStateChange();
      return;
    }
    const locked = state.lock === 'V' || state.lock === 'p';
    const near = !locked && isNearPiston(cx);
    if (near !== state.hoverPiston) {
      state.hoverPiston = near;
      cv.style.cursor = near ? 'ew-resize' : 'default';
      if (!state.running) drawAll();
    }
  };

  const onPointerUp = (ev: PointerEvent) => {
    if (!state.draggingPiston) return;
    state.draggingPiston = false;
    if (cv.hasPointerCapture(ev.pointerId)) cv.releasePointerCapture(ev.pointerId);
    cv.style.cursor = state.hoverPiston ? 'ew-resize' : 'default';
    if (!state.running) drawAll();
  };

  cv.addEventListener('pointerdown', onPointerDown);
  cv.addEventListener('pointermove', onPointerMove);
  cv.addEventListener('pointerup', onPointerUp);
  cv.addEventListener('pointercancel', onPointerUp);

  const ro =
    typeof ResizeObserver !== 'undefined' && cv.parentElement
      ? new ResizeObserver(() => fit())
      : null;
  if (ro && cv.parentElement) ro.observe(cv.parentElement);
  else window.addEventListener('resize', fit);

  const onVis = () => {
    if (document.hidden) stopLoop();
    else if (state.running) startLoop();
  };
  document.addEventListener('visibilitychange', onVis);

  const onTheme = () => drawAll();
  window.addEventListener('fz:theme', onTheme);

  resetParticles();
  syncControls();
  renderReadoutsAndEqs(true);
  fit();
  startLoop();

  return () => {
    stopLoop();
    ro?.disconnect();
    window.removeEventListener('resize', fit);
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('fz:theme', onTheme);
    cv.removeEventListener('pointerdown', onPointerDown);
    cv.removeEventListener('pointermove', onPointerMove);
    cv.removeEventListener('pointerup', onPointerUp);
    cv.removeEventListener('pointercancel', onPointerUp);
  };
}
