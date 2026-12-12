import { icon } from '../core/icons';
import { $, $$, esc, fmt, parseNum, store, toast } from '../core/store';
import { mountIdealGasLab } from '../modules/gasSim';
import { mountSim, registerSim } from '../modules/sims';
import { quiz, tasks, type QuizResultItem } from '../modules/tests';
import type { LessonStep, MCQuestion, NumQuestion, Palette, Question, SimDef, TopicDef, TutorEntry } from '../types';

const R = 8.31;
const BOLCMANA_K = 1.38e-23;
const AVOGADRO = 6.02e23;

interface GasKind {
  nosaukums: string;
  i: number;
  M: number;
  piemeri: string;
}

const GAZES: Record<string, GasKind> = {
  viena: { nosaukums: 'Vienatomu (He)', i: 3, M: 0.004, piemeri: 'He, Ne, Ar' },
  diva: { nosaukums: 'Divatomu (O₂)', i: 5, M: 0.032, piemeri: 'H₂, N₂, O₂, gaiss' },
  daudz: { nosaukums: 'Daudzatomu (CO₂)', i: 6, M: 0.044, piemeri: 'CO₂, H₂O, CH₄' },
};

const sk = (x: number) => fmt(+Number(x).toPrecision(4));
const AUGSTAIS: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};

function zinatniski(x: number): string {
  if (!x) return '0';
  const pakape = Math.floor(Math.log10(Math.abs(x)));
  const mantisa = x / Math.pow(10, pakape);
  return `${fmt(+mantisa.toPrecision(3))}·10${String(pakape).split('').map((c) => AUGSTAIS[c]).join('')}`;
}

const TRAUKA_AUGSTUMS = 10;
const PIKSELI_UZ_VIENIBU = 19;
const ATRUMA_MERKS = 0.18;

function attelotuAtrumu(p: { T: number; V: number; veids: string }): number {
  const raw = (ATRUMA_MERKS * Math.sqrt((3 * R * p.T) / GAZES[p.veids].M)) / PIKSELI_UZ_VIENIBU;
  const maxStepVel = Math.max(4, Math.min(28, p.V * 6));
  return Math.min(raw, maxStepVel);
}

function gausa(): number {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

function jaunaDalina(p: { V: number }, atrums: number): Particle {
  const sigma = atrums / Math.SQRT2;
  return {
    x: Math.random() * p.V,
    y: Math.random() * TRAUKA_AUGSTUMS,
    vx: gausa() * sigma,
    vy: gausa() * sigma,
  };
}

const dalinuSkaits = (p: { nu: number }) => Math.max(2, Math.min(100, Math.round(p.nu * 20)));

interface GasState {
  dalinas: Particle[];
  zibsnis: number;
  t: number;
  atrums: number;
}

const gazesSimulacija: SimDef<GasState> = {
  id: 'gaze',
  icon: icon('gas', 24),
  title: 'Ideālā gāze',
  desc: 'Maini temperatūru, tilpumu un gāzes daudzumu — redzi, kā mainās spiediens un iekšējā enerģija.',
  theory: 'pV = νRT · U = (i/2)·νRT',
  bezLaika: true,
  customMount: mountIdealGasLab,
  params: [
    {
      id: 'veids',
      type: 'select',
      label: 'Gāzes veids (brīvības pakāpes i)',
      options: Object.keys(GAZES).map((k) => [k, `${GAZES[k].nosaukums} — i = ${GAZES[k].i}`]),
      value: 'diva',
    },
    { id: 'T', label: 'Temperatūra T', unit: 'K', min: 1, max: 100000, step: 10, value: 300 },
    { id: 'V', label: 'Tilpums V', unit: 'L', min: 0.1, max: 10000, step: 1, value: 10 },
    { id: 'nu', label: 'Vielas daudzums ν', unit: 'mol', min: 0.01, max: 10000, step: 0.1, value: 1 },
  ],
  reset(p) {
    const atrums = attelotuAtrumu(p);
    const dalinas: Particle[] = [];
    for (let k = 0; k < dalinuSkaits(p); k++) dalinas.push(jaunaDalina(p, atrums));
    return { dalinas, zibsnis: 0, t: 0, atrums };
  },
  step(st, p, dt) {
    st.t += dt;
    st.zibsnis = Math.max(0, st.zibsnis - dt);
    const jaunais = attelotuAtrumu(p);
    if (st.atrums && Math.abs(jaunais - st.atrums) > 1e-9) {
      const k = jaunais / st.atrums;
      for (const d of st.dalinas) {
        d.vx *= k;
        d.vy *= k;
      }
    }
    st.atrums = jaunais;
    const merkis = dalinuSkaits(p);
    while (st.dalinas.length < merkis) st.dalinas.push(jaunaDalina(p, jaunais));
    if (st.dalinas.length > merkis) st.dalinas.length = merkis;
    for (const d of st.dalinas) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < 0) {
        d.x = -d.x;
        d.vx = Math.abs(d.vx);
      }
      if (d.x > p.V) {
        d.x = Math.max(0, 2 * p.V - d.x);
        d.vx = -Math.abs(d.vx);
        st.zibsnis = 0.12;
      }
      if (d.y < 0) {
        d.y = -d.y;
        d.vy = Math.abs(d.vy);
      }
      if (d.y > TRAUKA_AUGSTUMS) {
        d.y = 2 * TRAUKA_AUGSTUMS - d.y;
        d.vy = -Math.abs(d.vy);
      }
      d.x = Math.min(Math.max(d.x, 0), p.V);
      d.y = Math.min(Math.max(d.y, 0), TRAUKA_AUGSTUMS);
    }
  },
  draw(ctx, W, H, p, st, c: Palette) {
    const x0 = 24;
    const y0 = 18;
    const vMaxVis = p.V <= 20 ? 20 : Math.pow(10, Math.ceil(Math.log10(p.V)));
    const platums = Math.max(28, (p.V / vMaxVis) * (W - 110));
    const sx = platums / p.V;
    const sy = (H - 70) / TRAUKA_AUGSTUMS;
    const augstums = TRAUKA_AUGSTUMS * sy;

    const alpha = Math.min(0.32, Math.max(0.03, 0.04 + (0.16 * (p.T - 100)) / 900));
    ctx.fillStyle = `rgba(143,30,174,${alpha.toFixed(3)})`;
    ctx.fillRect(x0, y0, platums, augstums);
    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0 + platums, y0);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x0, y0 + augstums);
    ctx.lineTo(x0 + platums, y0 + augstums);
    ctx.stroke();

    ctx.strokeStyle = st.zibsnis > 0 ? c.warn : c.accent2;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x0 + platums, y0 - 4);
    ctx.lineTo(x0 + platums, y0 + augstums + 4);
    ctx.stroke();

    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0 + platums + 4, y0 + augstums / 2);
    ctx.lineTo(x0 + platums + 36, y0 + augstums / 2);
    ctx.stroke();
    ctx.fillStyle = c.muted;
    ctx.font = '11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('virzulis', x0 + platums + 8, y0 + augstums / 2 - 8);

    // Batched particle path draw (1 fill call instead of 100)
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    for (const d of st.dalinas) {
      const px = x0 + d.x * sx;
      const py = y0 + d.y * sy;
      ctx.moveTo(px + 3.4, py);
      ctx.arc(px, py, 3.4, 0, Math.PI * 2);
    }
    ctx.fill();

    ctx.fillStyle = c.text;
    ctx.font = '12px "Chakra Petch", sans-serif';
    ctx.fillText(`T = ${sk(p.T)} K  (${sk(p.T - 273)} °C)   |   V = ${sk(p.V)} L   |   ${GAZES[p.veids].nosaukums}`, x0, H - 28);
    ctx.fillStyle = c.muted;
    ctx.fillText(`Attēlotas ${st.dalinas.length} daļiņas (simbolisks skaits, ν = ${sk(p.nu)} mol)`, x0, H - 10);
  },
  read(p) {
    const g = GAZES[p.veids];
    const V = p.V * 1e-3;
    const spiediens = (p.nu * R * p.T) / V;
    const U = (g.i / 2) * p.nu * R * p.T;
    const Ek = (g.i / 2) * BOLCMANA_K * p.T;
    return [
      ['Spiediens p', `${sk(spiediens / 1000)} kPa`],
      ['Iekšējā enerģija U', `${sk(U)} J`],
      ['Vidējā enerģija uz molekulu Ē', `${zinatniski(Ek)} J`],
      ['Molekulu skaits N', zinatniski(p.nu * AVOGADRO)],
    ];
  },
};

registerSim(gazesSimulacija, (p) => {
  const g = GAZES[p.veids];
  const V = p.V * 1e-3;
  const spiediens = (p.nu * R * p.T) / V;
  const U = (g.i / 2) * p.nu * R * p.T;
  return [
    ['Stāvokļa vienādojums', 'p = ν·R·T / V', `p = ${sk(p.nu)} · 8,31 · ${sk(p.T)} / ${sk(V)} = ${sk(spiediens)} Pa = ${sk(spiediens / 1000)} kPa`],
    ['Iekšējā enerģija', 'U = (i/2)·ν·R·T', `U = (${g.i}/2) · ${sk(p.nu)} · 8,31 · ${sk(p.T)} = ${sk(U)} J`],
    ['Vidējā enerģija uz molekulu', 'Ē = (i/2)·k·T', `Ē = (${g.i}/2) · 1,38·10⁻²³ · ${sk(p.T)} = ${zinatniski((g.i / 2) * BOLCMANA_K * p.T)} J`],
    ['Molekulu skaits', 'N = ν·N_A', `N = ${sk(p.nu)} · 6,02·10²³ = ${zinatniski(p.nu * AVOGADRO)}`],
    ['Temperatūra', 'T = t + 273', `${sk(p.T)} K = ${sk(p.T - 273)} °C`],
  ];
});

function ievietotSimulaciju(sakne: HTMLElement, konteineraId: string) {
  return mountSim(gazesSimulacija, $<HTMLElement>(`#${konteineraId}`, sakne)!);
}

interface GasTask {
  q: string;
  answer: number;
  unit: string;
  risinajums: string[];
}

function uzdevumuBloks(konteiners: HTMLElement, generators: () => GasTask, karogs?: string): void {
  let uzd: GasTask;
  let meginajumi = 0;
  function jauns(): void {
    uzd = generators();
    meginajumi = 0;
    konteiners.innerHTML =
      `<p>${esc(uzd.q)}</p><div class="row" style="flex-wrap:nowrap"><input type="text" inputmode="decimal" class="uzd-ievade" placeholder="Atbilde (${esc(uzd.unit)})" autocomplete="off"><button class="btn primary uzd-parbaudit">Pārbaudīt</button></div><div class="uzd-atbilde mt"></div>`;
    const ievade = $<HTMLInputElement>('.uzd-ievade', konteiners)!;
    const atbilde = $<HTMLElement>('.uzd-atbilde', konteiners)!;
    const parbaudit = () => {
      const r = tasks.check({ answer: uzd.answer }, ievade.value);
      if (r.bad) {
        toast('Ieraksti tikai skaitli (piem., 12,5)');
        return;
      }
      meginajumi++;
      if (r.ok) {
        atbilde.innerHTML =
          `<div class="card glow"><span class="ok">✓ Pareizi!</span> ${esc(sk(uzd.answer))} ${esc(uzd.unit)}` +
          `<ol class="muted" style="margin:8px 0 0 18px">${uzd.risinajums.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` +
          '<button class="btn sm uzd-nakamais" style="margin-top:10px">Nākamais uzdevums</button></div>';
        if (karogs) store.flag(karogs, 5, 'gāzes uzdevums');
        $<HTMLButtonElement>('.uzd-nakamais', konteiners)!.onclick = jauns;
      } else {
        atbilde.innerHTML =
          `<span class="no">× Vēl nē.</span> <span class="muted">${esc(tasks.hint({ answer: uzd.answer }, r.x))}</span>` +
          (meginajumi >= 2 ? '<div class="mt"><button class="btn sm uzd-risinajums">Parādīt risinājumu</button></div>' : '');
        const b = $<HTMLButtonElement>('.uzd-risinajums', konteiners);
        if (b) {
          b.onclick = () => {
            atbilde.innerHTML =
              `<div class="card"><b>Risinājums:</b><ol class="muted" style="margin:6px 0 0 18px">${uzd.risinajums
                .map((x) => `<li>${esc(x)}</li>`)
                .join('')}</ol>Atbilde: <b>${esc(sk(uzd.answer))} ${esc(uzd.unit)}</b><br><button class="btn sm uzd-nakamais" style="margin-top:10px">Nākamais uzdevums</button></div>`;
            $<HTMLButtonElement>('.uzd-nakamais', konteiners)!.onclick = jauns;
          };
        }
      }
    };
    $<HTMLButtonElement>('.uzd-parbaudit', konteiners)!.onclick = parbaudit;
    ievade.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') parbaudit();
    });
  }
  jauns();
}

const nejausaIzvele = <T>(masivs: T[]): T => masivs[Math.floor(Math.random() * masivs.length)];

function generatorsSpiediens(): GasTask {
  const nu = nejausaIzvele([1, 2, 3, 0.5, 1.5]);
  const T = nejausaIzvele([300, 400, 250, 500]);
  const VL = nejausaIzvele([10, 20, 5, 25]);
  const V = VL * 1e-3;
  const p = (nu * R * T) / V;
  return {
    q: `Gāzes daudzums ir ${fmt(nu)} mol, temperatūra ${T} K, tilpums ${VL} L. Cik liels ir gāzes spiediens (kPa)?`,
    answer: p / 1000,
    unit: 'kPa',
    risinajums: [
      `Tilpums SI: V = ${VL} L = ${fmt(V)} m³.`,
      'Stāvokļa vienādojums: pV = νRT, tātad p = νRT / V.',
      `p = ${fmt(nu)} · 8,31 · ${T} / ${fmt(V)} = ${sk(p)} Pa = ${sk(p / 1000)} kPa.`,
    ],
  };
}

function generatorsEnergija(): GasTask {
  const veids = nejausaIzvele(Object.keys(GAZES));
  const g = GAZES[veids];
  const nu = nejausaIzvele([1, 2, 3, 0.5, 1.5]);
  const t = nejausaIzvele([27, 127, -23, 227]);
  const T = t + 273;
  const U = (g.i / 2) * nu * R * T;
  return {
    q: `${g.nosaukums} gāze, ν = ${fmt(nu)} mol, temperatūra t = ${t} °C. Cik liela ir tās iekšējā enerģija U (J)?`,
    answer: U,
    unit: 'J',
    risinajums: [
      `Temperatūra kelvinos: T = t + 273 = ${t} + 273 = ${T} K.`,
      `Brīvības pakāpes: i = ${g.i} (${g.piemeri}).`,
      `U = (i/2)·ν·R·T = (${g.i}/2) · ${fmt(nu)} · 8,31 · ${T} = ${sk(U)} J.`,
    ],
  };
}

function generatorsIzmaina(): GasTask {
  const veids = nejausaIzvele(Object.keys(GAZES));
  const g = GAZES[veids];
  const nu = nejausaIzvele([1, 2, 3, 0.5]);
  const t1 = nejausaIzvele([20, 27, 0, 100]);
  const dT = nejausaIzvele([30, 50, 100, 200]);
  const dU = (g.i / 2) * nu * R * dT;
  return {
    q: `${g.nosaukums} gāze (ν = ${fmt(nu)} mol) tiek sasildīta no ${t1} °C līdz ${t1 + dT} °C. Cik liela ir iekšējās enerģijas izmaiņa ΔU (J)?`,
    answer: dU,
    unit: 'J',
    risinajums: [
      `Temperatūras izmaiņa: ΔT = ${t1 + dT} − ${t1} = ${dT} K (ΔT ir vienāda kelvinos un °C).`,
      `Brīvības pakāpes: i = ${g.i}.`,
      `ΔU = (i/2)·ν·R·ΔT = (${g.i}/2) · ${fmt(nu)} · 8,31 · ${dT} = ${sk(dU)} J.`,
    ],
  };
}

function ierakstitRezultatu(nosaukums: string, rezultati: QuizResultItem[]) {
  const s = store.get();
  const pareizi = rezultati.filter((r) => r.ok).length;
  const kopa = rezultati.length;
  const proc = Math.round((pareizi / kopa) * 100);
  const tagad = new Date();
  s.history.unshift({
    date: `${tagad.toLocaleDateString('lv-LV')} ${tagad.toLocaleTimeString('lv-LV', { hour: '2-digit', minute: '2-digit' })}`,
    name: nosaukums,
    score: pareizi,
    total: kopa,
    pct: proc,
  });
  s.history = s.history.slice(0, 30);
  s.solved += pareizi;
  s.bestTest = Math.max(s.bestTest, proc);
  store.addXP(pareizi * 3 + (proc === 100 ? 10 : 0), 'tests');
  return { ok: pareizi, total: kopa, pct: proc };
}

const TEMAS_ID = 'ideala-gaze';
const mc = (q: string, options: string[], explain: string, tag: string): MCQuestion => ({ type: 'mc', q, options, explain, tag });
const skaitlaUzdevums = (q: string, answer: number, unit: string, explain: string, tag: string): NumQuestion => ({
  type: 'num', q, answer, unit, explain, tag,
});

const pasparbaude: Question[] = [
  mc('Kad reālo gāzi var uzskatīt par ideālu?', ['Kad tā ir reta (zems spiediens) un karsta', 'Kad tā ir blīva un auksta', 'Kad tā ir sašķidrināta', 'Kad molekulas stipri pievelk viena otru'], 'Ideālas gāzes modelī molekulas nepievelkas — tas der retai un karstai gāzei.', 'Gāzes modelis'),
  mc('Kā aprēķina vielas daudzumu ν?', ['ν = m / M', 'ν = M / m', 'ν = m · M', 'ν = N · N_A'], 'Vielas daudzums ir masa dalīta ar molmasu: ν = m / M (vai ν = N / N_A).', 'Lielumi'),
  skaitlaUzdevums('Pārvērs 27 °C kelvinos.', 300, 'K', 'T = t + 273 = 27 + 273 = 300 K.', 'Lielumi'),
  mc('Kurš no šiem ir ideālas gāzes stāvokļa vienādojums?', ['pV = νRT', 'p = νRT·V', 'V = pνRT', 'pT = νRV'], 'Stāvokļa vienādojums saista spiedienu, tilpumu, temperatūru un daudzumu: pV = νRT.', 'Stāvokļa vienādojums'),
  mc('No kā atkarīga ideālas gāzes iekšējā enerģija?', ['No temperatūras un gāzes daudzuma', 'No tilpuma un spiediena', 'Tikai no tilpuma', 'No molekulu pievilkšanās'], 'Ideālai gāzei U ir tikai kinētiskā enerģija — tā atkarīga no T un ν, nevis no tilpuma.', 'Enerģija'),
  mc('Cik brīvības pakāpju ir divatomu gāzei (piem., O₂)?', ['5', '3', '6', '2'], 'Divatomu gāzei i = 5: 3 translācijas un 2 rotācijas.', 'Enerģija'),
  mc('Gāzi izotermiski saspiež. Kas notiek ar ideālas gāzes iekšējo enerģiju?', ['Nemainās', 'Palielinās', 'Samazinās', 'Kļūst nulle'], 'Izotermiskā procesā T nemainās, tāpēc ideālas gāzes U arī nemainās.', 'Enerģija'),
  skaitlaUzdevums('Vienatoma gāzes daudzums ir 2 mol, temperatūra 300 K. Cik liela ir iekšējā enerģija U? (R = 8,31 J/(mol·K))', 7479, 'J', 'U = (3/2)·νRT = 1,5 · 2 · 8,31 · 300 = 7479 J.', 'Enerģija'),
];

const soli: LessonStep[] = [
  {
    title: 'Gāzes modelis',
    render(r) {
      const kartinas = [
        [icon('gas', 24), 'Ideāla gāze', 'Izdomāts modelis: molekulas ir sīki punkti, kas viena otru nepievelk, tikai atsitas.'],
        [icon('wave', 24), 'Haotiska kustība', 'Molekulas skrien visos virzienos un ar dažādu ātrumu.'],
        [icon('force', 24), 'Elastīga sadursme', 'Pēc sadursmes enerģija nepazūd.'],
        [icon('sliders', 24), 'Spiediens p', 'Molekulu sitieni pret trauka sieniņām (mēra paskālos, Pa).'],
        [icon('target', 24), 'Koncentrācija n', 'Cik molekulu ir vienā tilpuma vienībā: n = N / V.'],
      ];
      r.innerHTML =
        "<h2>Gāzes modelis</h2><p class='muted'>Reālas gāzes ir sarežģītas, tāpēc fiziķi izmanto vienkāršotu modeli — <b>ideālo gāzi</b>.</p><div class='grid cols-3'>" +
        kartinas.map((k) => `<div class="card"><div class="icon-lg">${k[0]}</div><h3>${esc(k[1])}</h3><p class="muted">${esc(k[2])}</p></div>`).join('') +
        '</div><h3 class="mt">Kad gāze ir kā ideāla?</h3><div class="card"><p class="muted">Izvēlies gāzes stāvokli un paskaties, vai modelis der.</p>' +
        '<div class="row"><span>Spiediens:</span><span class="chips" id="g-p"><button class="chip on" data-v="zems">zems (reta)</button><button class="chip" data-v="augsts">augsts (blīva)</button></span>' +
        '<span>Temperatūra:</span><span class="chips" id="g-t"><button class="chip on" data-v="karsta">karsta</button><button class="chip" data-v="auksta">auksta</button></span></div><div id="g-rez" class="mt"></div></div>';
      let spiediens = 'zems';
      let temp = 'karsta';
      function atjaunot(): void {
        const ideala = spiediens === 'zems' && temp === 'karsta';
        $<HTMLElement>('#g-rez', r)!.innerHTML = ideala
          ? '<span class="ok">✓ Gāze ir reta un karsta — molekulas atrodas tālu viena no otras un pievilkšanās ir niecīga. <b>Ideālās gāzes modelis der.</b></span>'
          : `<span class="no">× ${spiediens === 'augsts' ? 'Gāze ir blīva — molekulas ir tuvu un jūtami pievelkas. ' : ''}${temp === 'auksta' ? 'Gāze ir auksta — molekulas kustas lēni, un pievilkšanās kļūst svarīga. ' : ''}<b>Modelis der sliktāk.</b></span>`;
      }
      $<HTMLElement>('#g-p', r)!.onclick = (e) => {
        const b = (e.target as Element).closest<HTMLElement>('[data-v]');
        if (!b || !b.dataset.v) return;
        spiediens = b.dataset.v;
        $$<HTMLElement>('#g-p .chip', r).forEach((x) => x.classList.toggle('on', x === b));
        atjaunot();
      };
      $<HTMLElement>('#g-t', r)!.onclick = (e) => {
        const b = (e.target as Element).closest<HTMLElement>('[data-v]');
        if (!b || !b.dataset.v) return;
        temp = b.dataset.v;
        $$<HTMLElement>('#g-t .chip', r).forEach((x) => x.classList.toggle('on', x === b));
        atjaunot();
      };
      atjaunot();
    },
  },
  {
    title: 'Lielumi un konstantes',
    render(r) {
      const rindas = [
        ['Vielas daudzums', 'ν', 'mēra molos; ν = m / M = N / N_A'],
        ['Mols', 'mol', '6,02·10²³ daļiņu'],
        ['Avogadro skaitlis', 'N_A', '6,02·10²³ mol⁻¹'],
        ['Molmasa', 'M', 'viena mola masa (kg/mol); O₂: 0,032 kg/mol'],
        ['Molekulas masa', 'm₀', 'm₀ = M / N_A'],
        ['Bolcmana konstante', 'k', '1,38·10⁻²³ J/K'],
        ['Gāzu konstante', 'R', '8,31 J/(mol·K); R = k·N_A'],
        ['Temperatūra', 'T', 'kelvinos: T = t + 273'],
        ['Normālie apstākļi', '—', 'p = 101 325 Pa, T = 273 K'],
        ['Molārais tilpums', '—', '1 mols normālos apstākļos aizņem 22,4 L'],
      ];
      r.innerHTML =
        `<h2>Lielumi un konstantes</h2><table><tr><th>Lielums</th><th>Simbols</th><th>Nozīme</th></tr>${rindas
          .map((x) => `<tr><td>${esc(x[0])}</td><td><b>${esc(x[1])}</b></td><td>${esc(x[2])}</td></tr>`)
          .join('')}</table>` +
        '<h3 class="mt">Vielas daudzuma kalkulators</h3><div class="card"><p class="muted">Izvēlies gāzi un ieraksti masu — kalkulators atrod ν, molekulu skaitu N un vienas molekulas masu m₀.</p>' +
        '<div class="row"><label class="f">Gāze<select id="k-gaze"><option value="2">H₂ (2 g/mol)</option><option value="4">He (4 g/mol)</option><option value="28">N₂ (28 g/mol)</option><option value="32" selected>O₂ (32 g/mol)</option><option value="44">CO₂ (44 g/mol)</option></select></label>' +
        '<label class="f">Masa m (g)<input type="number" id="k-masa" value="64" min="0" step="any"></label></div><div class="readout mt" id="k-rez"></div></div>';
      function rekinat(): void {
        const Mg = parseFloat($<HTMLSelectElement>('#k-gaze', r)!.value);
        const m = parseNum($<HTMLInputElement>('#k-masa', r)!.value);
        const kaste = $<HTMLElement>('#k-rez', r)!;
        if (!isFinite(m) || m < 0) {
          kaste.innerHTML = '<span class="no">Ieraksti masu (skaitli, kas nav negatīvs).</span>';
          return;
        }
        const M = Mg / 1000;
        const mkg = m / 1000;
        const nu = mkg / M;
        const N = nu * AVOGADRO;
        const m0 = M / AVOGADRO;
        kaste.innerHTML = [
          ['Molmasa M', `${sk(M)} kg/mol`],
          ['Vielas daudzums ν = m / M', `${sk(nu)} mol`],
          ['Molekulu skaits N = ν·N_A', zinatniski(N)],
          ['Molekulas masa m₀ = M / N_A', `${zinatniski(m0)} kg`],
        ]
          .map((x) => `<div><small>${esc(x[0])}</small><b>${esc(x[1])}</b></div>`)
          .join('');
      }
      $<HTMLSelectElement>('#k-gaze', r)!.onchange = rekinat;
      $<HTMLInputElement>('#k-masa', r)!.oninput = rekinat;
      rekinat();
    },
  },
  {
    title: 'Pārveidojumi SI vienībās',
    render(r) {
      const parveidotaji: [string, string, string, (x: number) => number, string, number][] = [
        ['t (°C) → T (K)', '°C', 'K', (x) => x + 273, 'T = t + 273', 27],
        ['L → m³', 'L', 'm³', (x) => x * 1e-3, '1 L = 10⁻³ m³', 10],
        ['kPa → Pa', 'kPa', 'Pa', (x) => x * 1e3, '1 kPa = 10³ Pa', 101.3],
        ['g → kg', 'g', 'kg', (x) => x * 1e-3, '1 g = 10⁻³ kg', 32],
        ['g/mol → kg/mol', 'g/mol', 'kg/mol', (x) => x / 1000, 'dala ar 1000', 32],
      ];
      r.innerHTML =
        "<h2>Pārveidojumi SI vienībās</h2><p class='muted'>Formulās vienmēr liec SI vienības: kelvinus, m³, Pa, kg, kg/mol. Izmēģini pārveidotājus:</p><div class='grid cols-3'>" +
        parveidotaji
          .map(
            (p, k) =>
              `<div class="card"><h3>${esc(p[0])}</h3><p class="muted">${esc(p[4])}</p><div class="row" style="flex-wrap:nowrap"><input type="number" step="any" data-k="${k}" value="${p[5]}" style="max-width:110px"><span>${esc(p[1])}</span></div><div class="big-word" style="font-size:1.3rem" id="p-${k}"></div></div>`
          )
          .join('') +
        '</div><p class="muted mt">Padoms: temperatūras <b>izmaiņa</b> ΔT ir vienāda kelvinos un °C: ja gāze sasilst par 50 °C, tā sasilst par 50 K.</p>';
      const zinatniski2 = (v: number) => (Math.abs(v) < 0.01 && v !== 0 ? zinatniski(v) : sk(v));
      function atjaunot(k: number): void {
        const ievade = $<HTMLInputElement>(`[data-k="${k}"]`, r)!;
        const x = parseNum(ievade.value);
        const p = parveidotaji[k];
        $<HTMLElement>(`#p-${k}`, r)!.textContent = isFinite(x) ? `${zinatniski2(p[3](x))} ${p[2]}` : '—';
      }
      $$<HTMLInputElement>('[data-k]', r).forEach((i) => {
        const idx = Number(i.dataset.k);
        i.oninput = () => atjaunot(idx);
        atjaunot(idx);
      });
    },
  },
  {
    title: 'Stāvokļa vienādojums',
    render(r) {
      r.innerHTML =
        '<h2>Stāvokļa vienādojums</h2><p><b>Stāvokļa vienādojums</b> parāda, kā gāzes spiediens, tilpums, temperatūra un daudzums ir saistīti. Stāvokļa lielumi ir <b>p</b>, <b>V</b> un <b>T</b>.</p>' +
        '<div class="card glow center"><div class="formula" style="font-size:1.3rem">pV = νRT = (m/M)·RT = N·k·T</div></div>' +
        "<p class='muted mt'>Ja temperatūra augstāka, molekulas sit pret sieniņām biežāk un stiprāk — spiediens aug. Ja tilpums mazāks, molekulas atsitas biežāk — spiediens arī aug.</p>" +
        '<h3 class="mt">Izmēģini simulācijā</h3><p class="muted">Maini T, V un ν kreisajā kalkulatorā un vēro spiedienu p. Piemēram: <b>dubulto T</b>, tad <b>samazini V uz pusi</b>.</p><div id="g-sim3"></div>' +
        '<h3 class="mt">Uzdevums</h3><div class="card" id="g-uzd3"></div>';
      uzdevumuBloks($<HTMLElement>('#g-uzd3', r)!, generatorsSpiediens, 'gaze:p');
      return ievietotSimulaciju(r, 'g-sim3');
    },
  },
  {
    title: 'Enerģija',
    render(r) {
      const apgalvojumi: [string, boolean, string][] = [
        ['Gāzi izotermiski saspiež. Vai ideālas gāzes iekšējā enerģija mainās?', false, 'Izotermiskā procesā T nemainās, tāpēc ideālas gāzes U nemainās.'],
        ['Gāzi sasilda no 300 K līdz 600 K. Vai iekšējā enerģija palielinās?', true, 'U ir proporcionāla T — dubultojot T, dubultojas arī U.'],
        ['Ideālas gāzes tilpumu palielina, temperatūra paliek tā pati. Vai iekšējā enerģija mainās?', false, 'U ideālai gāzei nav atkarīga no tilpuma, jo molekulas nemijiedarbojas.'],
        ['Vai hēlija un skābekļa molekulu vidējā translācijas kinētiskā enerģija ir vienāda pie vienas temperatūras?', true, 'Translācijas kustības vidējā kinētiskā enerģija Ē_k = (3/2)·k·T ir atkarīga tikai no T — tā ir vienāda visām gāzēm pie vienas temperatūras.'],
      ];
      r.innerHTML =
        "<h2>Enerģija</h2><div class='grid cols-3'>" +
        [
          [icon('bolt', 24), 'Iekšējā enerģija U', 'visu molekulu kustības enerģijas un mijiedarbības enerģijas summa.'],
          [icon('gas', 24), 'Ideālas gāzes U', 'tikai kustības (kinētiskā) enerģija, jo molekulas nemijiedarbojas. Atkarīga no temperatūras un gāzes daudzuma, nevis no tilpuma.'],
          [icon('flame', 24), 'Vidējā kin. enerģija Ē_k', 'vienas molekulas vidējā translācijas kustības enerģija: Ē_k = (3/2)·k·T. Vienāda visām gāzēm pie vienas temperatūras.'],
        ]
          .map((x) => `<div class="card"><div class="icon-lg">${x[0]}</div><h3>${esc(x[1])}</h3><p class="muted">${esc(x[2])}</p></div>`)
          .join('') +
        "</div><div class='grid cols-3 mt'>" +
        [
          [icon('flame', 24), 'Siltums Q', 'enerģija, ko pārnes siltuma apmaiņā.'],
          [icon('cog', 24), 'Darbs A', 'enerģijas izmaiņa, kad spēks kaut ko pārvieto (piemēram, saspiež gāzi).'],
          [icon('sliders', 24), 'Temperatūra', 'rāda molekulu vidējo kustības enerģiju.'],
        ]
          .map((x) => `<div class="card"><div class="icon-lg">${x[0]}</div><h3>${esc(x[1])}</h3><p class="muted">${esc(x[2])}</p></div>`)
          .join('') +
        '</div><p class="mt"><b>Izotermisks process:</b> temperatūra nemainās, tāpēc ideālas gāzes U arī nemainās.</p>' +
        '<h3 class="mt">Patiesi vai aplami?</h3><div id="g-ap"></div>';
      const kaste = $<HTMLElement>('#g-ap', r)!;
      kaste.innerHTML = apgalvojumi
        .map(
          (a, k) =>
            `<div class="card" style="margin-bottom:10px"><p>${esc(a[0])}</p><div class="row"><button class="btn sm" data-k="${k}" data-a="1">Patiesi</button><button class="btn sm" data-k="${k}" data-a="0">Aplami</button></div><div class="fb mt" id="ap-${k}"></div></div>`
        )
        .join('');
      kaste.onclick = (e) => {
        const b = (e.target as Element).closest<HTMLElement>('[data-a]');
        if (!b || !b.dataset.k) return;
        const k = Number(b.dataset.k);
        const ok = (b.dataset.a === '1') === apgalvojumi[k][1];
        $<HTMLElement>(`#ap-${k}`, kaste)!.innerHTML = `${ok ? '<span class="ok">✓ Pareizi!</span> ' : '<span class="no">× Nē.</span> '}${esc(apgalvojumi[k][2])}`;
      };
    },
  },
  {
    title: 'Vienatomu un divatomu gāzes',
    render(r) {
      r.innerHTML =
        "<h2>Vienatomu un divatomu gāzes</h2><p><b>Brīvības pakāpes i</b> — cik veidos molekula var kustēties un uzkrāt enerģiju. <b>Translācija</b> ir kustība uz priekšu (3 veidi), <b>rotācija</b> — griešanās (divatomu 2 veidi, daudzatomu 3 veidi). Vidējā enerģija uz molekulu: <span class='formula'>Ē = (i/2)·k·T</span></p>" +
        '<table><tr><th>Gāze</th><th>Piemēri</th><th>i</th><th>Kā kustas</th></tr>' +
        '<tr><td>Vienatomu</td><td>He, Ne, Ar</td><td><b>3</b></td><td>tikai uz priekšu</td></tr>' +
        '<tr><td>Divatomu</td><td>H₂, N₂, O₂, gaiss</td><td><b>5</b></td><td>uz priekšu un griežas</td></tr>' +
        '<tr><td>Daudzatomu</td><td>CO₂, H₂O, CH₄</td><td><b>6</b></td><td>uz priekšu un griežas (vairāk)</td></tr></table>' +
        '<h3 class="mt">Salīdzini gāzes</h3><p class="muted">Kreisajā kalkulatorā maini <b>gāzes veidu</b>, bet T, V un ν atstāj tos pašus. Kā mainās U? Kā mainās Ē? Pievērs uzmanību arī tam, cik ātri kustas vieglais hēlijs.</p><div id="g-sim5"></div>';
      return ievietotSimulaciju(r, 'g-sim5');
    },
  },
  {
    title: 'Iekšējās enerģijas formulas',
    render(r) {
      r.innerHTML =
        "<h2>Iekšējās enerģijas formulas</h2><p>Vispārīgi:</p><div class='card glow center'><div class='formula' style='font-size:1.2rem'>U = (i/2)·ν·R·T = (i/2)·p·V</div></div>" +
        "<div class='grid cols-3 mt'><div class='card'><h3>Vienatomu (i = 3)</h3><div class='formula'>U = (3/2)·νRT</div></div><div class='card'><h3>Divatomu (i = 5)</h3><div class='formula'>U = (5/2)·νRT</div></div><div class='card'><h3>Izmaiņa</h3><div class='formula'>ΔU = (i/2)·ν·R·ΔT</div><p class='muted'>ΔT ir vienāda kelvinos un °C.</p></div></div>" +
        '<h3 class="mt">Uzdevumi — iekšējā enerģija</h3><div class="card" id="g-uzd6a"></div><h3 class="mt">Uzdevumi — enerģijas izmaiņa</h3><div class="card" id="g-uzd6b"></div>';
      uzdevumuBloks($<HTMLElement>('#g-uzd6a', r)!, generatorsEnergija, 'gaze:u');
      uzdevumuBloks($<HTMLElement>('#g-uzd6b', r)!, generatorsIzmaina, 'gaze:du');
    },
  },
  {
    title: 'Eksperimentē ar simulāciju',
    render(r) {
      const uzdevumi: [string, string][] = [
        ['Dubulto temperatūru (piem., 300 → 600 K).', 'Spiediens un iekšējā enerģija abi dubultojas, jo p ∝ T un U ∝ T (ja V un ν nemainās).'],
        ['Samazini tilpumu uz pusi (piem., 10 → 5 L), temperatūru atstājot tādu pašu.', 'Spiediens dubultojas (p ∝ 1/V), bet iekšējā enerģija NEMAINĀS — ideālas gāzes U nav atkarīga no tilpuma.'],
        ['Nomaini gāzi no hēlija uz CO₂ pie vienas temperatūras.', 'Spiediens paliek tāds pats (pV = νRT neatkarīgs no gāzes veida), bet U aug, jo palielinās brīvības pakāpes i (3 → 6). Hēlija molekulas gan kustas daudz ātrāk, jo tās ir vieglākas.'],
        ['Divkāršo gāzes daudzumu ν.', 'Spiediens un U abi dubultojas — gāzē ir divreiz vairāk molekulu.'],
        ['Atrodi tādus T, V un ν, lai spiediens būtu apmēram 100 kPa (normālie apstākļi ir 101,3 kPa).', 'Piemēram: ν = 1 mol, T = 240 K, V = 20 L dod apmēram 99,7 kPa. Normālos apstākļos (273 K) 1 mols aizņem 22,4 L, bet simulācijā maksimālais tilpums ir 20 L.'],
      ];
      r.innerHTML =
        "<h2>Eksperimentē ar simulāciju</h2><p class='muted'>Izmēģini katru izaicinājumu un tikai tad atver atbildi. Vispirms pieraksti savu prognozi!</p>" +
        '<div id="g-sim7"></div><h3 class="mt">Izaicinājumi</h3>' +
        uzdevumi
          .map(
            (u, k) =>
              `<div class="card" style="margin-bottom:10px"><p><b>${k + 1}.</b> ${esc(u[0])}</p><button class="btn sm" data-k="${k}">Parādīt atbildi</button><div class="fb mt" id="iz-${k}" style="display:none">${esc(u[1])}</div></div>`
          )
          .join('');
      $$<HTMLButtonElement>('[data-k]', r).forEach((b) => {
        b.onclick = () => {
          const a = $<HTMLElement>(`#iz-${b.dataset.k}`, r)!;
          a.style.display = a.style.display === 'none' ? 'block' : 'none';
          store.flag('gaze:izaicinajums', 5, 'izaicinājums');
        };
      });
      return ievietotSimulaciju(r, 'g-sim7');
    },
  },
  {
    title: 'Pārbaudi sevi',
    render(r) {
      let handle: { destroy: () => void } | null = null;
      function sakt(): void {
        r.innerHTML = "<h2>Pārbaudi sevi</h2><div id='qz' class='card'></div>";
        handle = quiz.mount($<HTMLElement>('#qz', r)!, pasparbaude, {
          onFinish(rez) {
            const o = ierakstitRezultatu('Tēma 2: ideālā gāze', rez);
            r.innerHTML =
              `<h2>Pašpārbaude</h2><div class="card glow center"><div class="big-word" style="border:0;background:none;font-size:3rem">${o.ok} / ${o.total}</div>` +
              `<p>${o.pct >= 80 ? 'Teicami! Tu saproti ideālo gāzi un iekšējo enerģiju.' : 'Atkārto nodarbības soļus un izmēģini simulāciju vēlreiz.'}</p>` +
              '<button class="btn primary" id="rt">Mēģināt vēlreiz</button></div>';
            $<HTMLButtonElement>('#rt', r)!.onclick = sakt;
          },
        });
      }
      sakt();
      return () => handle?.destroy();
    },
  },
  {
    title: 'Ko atcerēties',
    render(r) {
      const pabeigta = store.get().completed.includes(TEMAS_ID);
      r.innerHTML =
        "<h2>Ko atcerēties</h2><div class='timeline'>" +
        [
          'Ideāla gāze ir modelis: molekulas ir punkti, kas nepievelkas un elastīgi atsitas. Der retai un karstai gāzei.',
          'Stāvokļa vienādojums: pV = νRT = (m/M)RT = NkT. Formulās lieto SI vienības un T = t + 273.',
          'Ideālas gāzes iekšējā enerģija ir tikai kinētiskā: U = (i/2)νRT. Tā atkarīga no T un ν, nevis no V.',
          'Brīvības pakāpes: vienatomu i = 3, divatomu i = 5, daudzatomu i = 6. Izotermiskā procesā U nemainās.',
        ]
          .map((x) => `<div class="st">${esc(x)}</div>`)
          .join('') +
        '</div><p class="muted mt">Nākamajā tēmā: <b>gāzu procesi (izotermisks, izobārs, izohors)</b></p><div class="row mt">' +
        (pabeigta ? '<span class="tag good">✓ Tēma pabeigta</span>' : '<button class="btn primary" id="beigt">✓ Pabeigt tēmu</button>') +
        '<a class="btn" href="#/eksameni">Uz eksāmeniem</a><a class="btn" href="#/simulacijas/gaze">Atvērt gāzes simulāciju</a></div>';
      const poga = $<HTMLButtonElement>('#beigt', r);
      if (poga) {
        poga.onclick = () => {
          if (store.markCompleted(TEMAS_ID)) {
            soli[9].render(r);
          }
        };
      }
    },
  },
];

export const lesson2Topic: TopicDef = {
  id: TEMAS_ID,
  no: 8,
  icon: icon('gas', 24),
  title: 'Ideāla gāze un iekšējā enerģija',
  klase: '10.–12. klase',
  grade: 'Siltumfizika',
  desc: 'Gāzes modelis, stāvokļa vienādojums, brīvības pakāpes un iekšējā enerģija ar interaktīvu simulāciju.',
  freeSteps: [0, 1],
  steps: soli,
};

export const lesson2TutorEntries: TutorEntry[] = [
  {
    keys: ['ideal', 'gaz', 'gazes modelis', 'molekul', 'haotisk'],
    title: 'Ideāla gāze',
    l: [
      'Ideāla gāze ir izdomāts modelis: molekulas ir sīki punkti, kas viena otru nepievelk un tikai elastīgi atsitas. Spiedienu rada molekulu sitieni pret trauka sieniņām.',
      'Reāla gāze ir kā ideāla, ja tā ir reta (zems spiediens) un karsta. Koncentrācija n = N / V rāda, cik molekulu ir vienā tilpuma vienībā.',
      'Molekulu kustība ir haotiska: tās skrien visos virzienos ar dažādiem ātrumiem. Sadursmes ir elastīgas, tāpēc enerģija nepazūd. Izmēģini simulāciju „Ideālā gāze”.',
    ],
  },
  {
    keys: ['stavokl', 'vienadojum', 'pv', 'nrt', 'bolcman', 'gazu konstant', 'avogadro', 'molmas', 'mol'],
    title: 'Stāvokļa vienādojums',
    l: [
      'Ideālas gāzes stāvokļa vienādojums: pV = νRT. Tas saista spiedienu p, tilpumu V, temperatūru T un vielas daudzumu ν.',
      'Citas formas: pV = (m/M)·RT = N·k·T. Konstantes: R = 8,31 J/(mol·K), k = 1,38·10⁻²³ J/K, N_A = 6,02·10²³ mol⁻¹, un R = k·N_A. T = t + 273 (kelvinos).',
      'Uzdevumos vienmēr pārvērs SI: 1 L = 10⁻³ m³, 1 kPa = 10³ Pa, 1 g = 10⁻³ kg. Normālie apstākļi: p = 101 325 Pa, T = 273 K, un 1 mols aizņem 22,4 L.',
    ],
  },
  {
    keys: ['ieksej', 'energij', 'brivibas', 'vienatom', 'divatom', 'izotermisk'],
    title: 'Iekšējā enerģija',
    l: [
      'Ideālas gāzes iekšējā enerģija ir tikai molekulu kinētiskā enerģija: U = (i/2)·ν·R·T. Tā atkarīga no temperatūras un gāzes daudzuma, nevis no tilpuma.',
      'Brīvības pakāpes i: vienatomu gāzei 3 (He, Ne, Ar), divatomu 5 (H₂, N₂, O₂, gaiss), daudzatomu 6 (CO₂, H₂O, CH₄). Izmaiņa: ΔU = (i/2)·ν·R·ΔT, un ΔT ir vienāda kelvinos un °C.',
      'Vienas molekulas vidējā enerģija ir Ē = (i/2)·k·T. Translācijas kustības vidējā kinētiskā enerģija (3/2)·k·T pie vienas temperatūras ir vienāda visām gāzēm. Izotermiskā procesā T nemainās, tāpēc ideālas gāzes U arī nemainās.',
    ],
  },
];
