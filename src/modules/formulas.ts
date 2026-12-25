/* ===== Formulu lapa: katra formula atver lielumu skaidrojumu un kalkulatoru ===== */
import { $, $$, esc, fmt, meklet, mekletajs, parseNum, store, velak } from '../core/store';
import type { CleanupFn, ViewFn } from '../types';
import { APZIMEJUMI, FORMULAS, SADALAS, atrisini, lielumi, nodarbibasNos, type Aprekins, type Formula } from '../data/formulas';
import { KOSMOSS, VIETAS } from '../data/vietas';
import { globuss } from './globuss';
import skala from '../vizualizacijas/emv-skala';
import { vizualizacija } from '../vizualizacijas/karte';
import { mountMini, mountMiniVelak } from '../vizualizacijas/mini';
import { mazKustibas } from './spele';

type Tex = (s: string) => string;

/* Konstantes: 2026. gada lapa, astronomija – arī no 2008. gada lapas */
const KONSTANTES: [string, string, string][] = [
  ['Avogadro skaitlis', 'N_\\text{A}', '6{,}02 \\cdot 10^{23}\\ \\text{mol}^{-1}'],
  ['Bolcmaņa konstante', 'k_\\text{B}', '1{,}38 \\cdot 10^{-23}\\ \\text{J/K}'],
  ['Elektriskā konstante', '\\varepsilon_0', '8{,}85 \\cdot 10^{-12}\\ \\text{F/m}'],
  ['Elektrona miera masa', 'm_\\text{e}', '9{,}11 \\cdot 10^{-31}\\ \\text{kg}'],
  ['Elementārlādiņš', 'e', '1{,}60 \\cdot 10^{-19}\\ \\text{C}'],
  ['Gaismas ātrums vakuumā', 'c', '3{,}00 \\cdot 10^{8}\\ \\text{m/s}'],
  ['Gravitācijas konstante', 'G', '6{,}67 \\cdot 10^{-11}\\ \\text{m}^3\\text{/(kg·s}^2)'],
  ['Kulona likuma konstante', 'k', '8{,}99 \\cdot 10^{9}\\ \\text{N·m}^2\\text{/C}^2'],
  ['Magnētiskā konstante', '\\mu_0', '1{,}26 \\cdot 10^{-6}\\ \\text{H/m}'],
  ['Neitrona miera masa', 'm_\\text{n}', '1{,}67 \\cdot 10^{-27}\\ \\text{kg}'],
  ['Planka konstante', 'h', '6{,}63 \\cdot 10^{-34}\\ \\text{J·s}'],
  ['Protona miera masa', 'm_\\text{p}', '1{,}67 \\cdot 10^{-27}\\ \\text{kg}'],
  ['Universālā gāzu konstante', 'R', '8{,}31\\ \\text{J/(mol·K)}'],
  ['Stefana–Bolcmaņa konstante', '\\sigma', '5{,}67 \\cdot 10^{-8}\\ \\text{W/(m}^2\\text{·K}^4)'],
  ['Brīvās krišanas paātrinājums', 'g', '9{,}81\\ \\text{m/s}^2'],
  ['Habla konstante', 'H_0', '73\\ \\text{(km/s)/Mpc}'],
  ['Normālais atmosfēras spiediens', 'p_0', '1{,}0 \\cdot 10^{5}\\ \\text{Pa}'],
];
const ASTRONOMIJA: [string, string, string][] = [
  ['1. kosmiskais ātrums', 'v_\\text{I}', '7{,}91\\ \\text{km/s}'],
  ['2. kosmiskais ātrums', 'v_\\text{II}', '11{,}2\\ \\text{km/s}'],
  ['3. kosmiskais ātrums', 'v_\\text{III}', '16{,}7\\ \\text{km/s}'],
  ['Zemes rādiuss', 'R_\\text{Z}', '6{,}4 \\cdot 10^{6}\\ \\text{m}'],
  ['Zemes masa', 'M_\\text{Z}', '6{,}0 \\cdot 10^{24}\\ \\text{kg}'],
  ['Zemes orbītas rādiuss', 'r_\\text{Z}', '1{,}5 \\cdot 10^{11}\\ \\text{m}'],
  ['Saules rādiuss', 'R_\\text{S}', '7{,}0 \\cdot 10^{8}\\ \\text{m}'],
  ['Saules masa', 'M_\\text{S}', '2{,}0 \\cdot 10^{30}\\ \\text{kg}'],
  ['Saules konstante', '', '1{,}4\\ \\text{kW/m}^2'],
  ['Mēness rādiuss', 'R_\\text{M}', '1{,}7 \\cdot 10^{6}\\ \\text{m}'],
  ['Mēness masa', 'M_\\text{M}', '7{,}4 \\cdot 10^{22}\\ \\text{kg}'],
  ['Mēness orbītas rādiuss', 'r_\\text{M}', '3{,}8 \\cdot 10^{8}\\ \\text{m}'],
];
const VIENIBAS: [string, string, string][] = [
  ['Astronomiskā vienība', '1\\ \\text{au}', '1{,}50 \\cdot 10^{11}\\ \\text{m}'],
  ['Atommasas vienība', '1\\ \\text{u}', '1{,}66 \\cdot 10^{-27}\\ \\text{kg}'],
  ['Elektronvolts', '1\\ \\text{eV}', '1{,}60 \\cdot 10^{-19}\\ \\text{J}'],
  ['Gaismas gads', '1\\ \\text{ly}', '9{,}46 \\cdot 10^{15}\\ \\text{m}'],
  ['Grāds', '1^\\circ', '0{,}0175\\ \\text{rad}'],
  ['Parseks', '1\\ \\text{pc}', '3{,}09 \\cdot 10^{16}\\ \\text{m}'],
];
const PRIEDEKLI: [string, string, string][] = [
  ['tera', 'T', '12'], ['giga', 'G', '9'], ['mega', 'M', '6'], ['kilo', 'k', '3'], ['hekto', 'h', '2'], ['deka', 'da', '1'],
  ['deci', 'd', '-1'], ['centi', 'c', '-2'], ['mili', 'm', '-3'], ['mikro', 'µ', '-6'], ['nano', 'n', '-9'], ['piko', 'p', '-12'],
].map(([n, z, pak]) => [n, `\\text{${z}}`, `10^{${pak}}`]);

const tabula = (nos: string, rindas: [string, string, string][], tex: Tex) =>
  `<section class="fl-sadala"><h2>${nos}</h2><div class="card"><table class="fl-tabula"><tbody>${rindas
    .map(([n, s, v]) => `<tr data-meklet="${n}"><td>${n}</td><td>${tex(s)}</td><td>${tex(v)}</td></tr>`)
    .join('')}</tbody></table></div></section>`;

function atvert(logs: HTMLDialogElement, [sad, lim, f, cels, ...apr]: Formula, tex: Tex): void {
  // lauku vērtības glabājas, kamēr logs ir atvērts, lai, mainot meklējamo, nav jāraksta no jauna
  const lauki: Record<string, string> = {};
  const izveles = (a: Aprekins, i: number) =>
    lielumi(a).map((l, nr) => (l.periodisks && l.id !== 't' ? '' : `<option value="${i}/${nr}">${esc(l.nos)}${l.mv && ` (${l.mv})`}</option>`)).join('');

  logs.innerHTML =
    `<div class="fl-galva"><small class="muted">${SADALAS[sad][0]}${lim === 2 ? ' · augstākais līmenis' : ''}</small><button type="button" class="btn sm" data-aizvert aria-label="Aizvērt">✕</button></div>` +
    `<div class="fl-liela">${tex('\\displaystyle ' + f)}</div>` +
    `<label>Ko aprēķināt?<select>${apr.length > 1 ? apr.map((a, i) => `<optgroup label="${i + 1}. vienādība">${izveles(a, i)}</optgroup>`).join('') : izveles(apr[0], 0)}</select></label>` +
    `<div class="fl-lielumi"></div><div class="fl-rezultats" role="status"></div>` +
    `<a class="btn" href="/kurss/${cels}">Mācīties: ${esc(nodarbibasNos(cels))}</a>`;

  const izvele = $<HTMLSelectElement>('select', logs)!;
  const kur = $('.fl-lielumi', logs)!;
  const rez = $('.fl-rezultats', logs)!;

  const rekinat = () => {
    const [i, nr] = izvele.value.split('/').map(Number);
    const l = lielumi(apr[i]);
    const x = l.map((z) => parseNum(lauki[z.id] ?? ''));
    const citi = l.filter((_, j) => j !== nr);
    const nederigs = citi.find((z) => lauki[z.id] && isNaN(parseNum(lauki[z.id])));
    const negativs = citi.find((z) => !z.negativs && parseNum(lauki[z.id] ?? '') < 0);
    if (nederigs) rez.textContent = `Laukā „${nederigs.nos}” ieraksti skaitli, piem. 2,5 vai 1,6*10^-19.`;
    else if (negativs) rez.textContent = `Lielums „${negativs.nos}” nevar būt negatīvs.`;
    else if (citi.some((z) => !lauki[z.id])) rez.textContent = 'Ieraksti pārējos lielumus, un rezultāts parādīsies šeit.';
    else {
      const y = atrisini(apr[i], nr, x).map((u) => fmt(u).replace(',', '{,}').replace(/e\+?(-?\d+)/, ' \\cdot 10^{$1}'));
      rez.innerHTML = y.length
        ? `${tex(`${l[nr].tex} = ${[...new Set(y)].join('\\ \\text{vai}\\ ')}`)} ${l[nr].mv}${l[nr].periodisks ? '<small class="muted">mazākā derīgā vērtība</small>' : ''}`
        : 'Ar šādiem skaitļiem atrisinājuma nav. Pārbaudi vērtības un mērvienības.';
    }
  };
  const zimet = () => {
    const [i, nr] = izvele.value.split('/').map(Number);
    kur.innerHTML = lielumi(apr[i])
      .map((z, j) => {
        lauki[z.id] ??= z.konst ? fmt(z.konst) : '';
        return `<label class="${j === nr ? 'on' : ''}"><span>${tex(z.tex)}</span><span>${esc(z.nos)}</span>${
          j === nr ? '<b>?</b>' : `<input type="text" autocomplete="off" data-id="${z.id}" value="${esc(lauki[z.id])}">`
        }<span class="muted">${z.mv}</span></label>`;
      })
      .join('');
    rekinat();
  };

  izvele.onchange = zimet;
  kur.oninput = (e) => {
    const lauks = e.target as HTMLInputElement;
    lauki[lauks.dataset.id!] = lauks.value.trim();
    rekinat();
  };
  zimet();
  logs.showModal();
}

export const renderFormulasView: ViewFn = (root) => {
  store.visit('Formulas');
  root.innerHTML = '';

  const ielade = Promise.all([import('katex'), import('katex/dist/katex.min.css')]);
  return velak(() => ielade.then(([{ default: katex }]) => () => {
    const tex: Tex = (s) => katex.renderToString(s, { throwOnError: false });

    root.innerHTML =
      '<div class="globuss nedruka"><div class="gl-lode"><canvas aria-hidden="true"></canvas><i></i></div></div>' +
      '<div class="page-head"><h1>Formulas</h1><p class="muted">Eksāmena formulu lapa (VIAA, 2026) ar papildinājumiem no 2008. gada lapas. Spied uz formulas: uzzini, ko nozīmē katrs burts, un aprēķini jebkuru lielumu. Planēta parādīs, kur un kā formula darbojas dzīvē.</p></div>' +
      mekletajs('Meklēt formulu, lielumu vai konstanti (piem. berze, F = mg, 10.5)') +
      '<label class="fl-limenis"><input type="checkbox" id="fl-augst" checked> Rādīt arī augstākā līmeņa formulas (Fizika II)</label>' +
      SADALAS.map(
        ([nod, apaks, kr], s) =>
          `<section class="fl-sadala fl-s${kr}"><h2><small class="muted">${nod}</small>${apaks}</h2><div class="fl-rezgis">${FORMULAS.map((f, i) => {
            if (f[0] !== s) return '';
            const [, lim, t, cels, ...apr] = f;
            const nosaukumi = apr.flatMap(lielumi).map((l) => l.nos);
            const bezIndeksiem = t.replace(/_(\\text)?(\{[^}]*\}|\w)/g, ''); // lai "F = mg" atrod arī F_sm = mg
            const vardi = [nod, apaks, ...nosaukumi, nodarbibasNos(cels), ...[t, bezIndeksiem].map((x) => x.replace(/\\[a-z]+/gi, ''))];
            return `<button type="button" class="fl-formula fl-${lim}" data-f="${i}" data-meklet="${esc(vardi.join(' '))}">${tex('\\displaystyle ' + t)}<small>${esc(nosaukumi[0])}</small></button>`;
          }).join('')}</div></section>`,
      ).join('') +
      '<section class="fl-sadala"><h2>Apzīmējumi</h2><p class="muted">Spied uz lieluma, lai redzētu formulas ar to.</p><div class="card fl-apz">' +
      APZIMEJUMI.map(([t, nos, mv]) => `<button type="button" data-apz="${esc(nos)}" data-meklet="${esc(nos)}"><span>${tex(t)}</span><span>${esc(nos)}</span><small class="muted">${mv}</small></button>`).join('') +
      '</div></section>' +
      tabula('Konstantes', KONSTANTES, tex) +
      tabula('Astronomiskās konstantes', ASTRONOMIJA, tex) +
      tabula('Ārpussistēmas mērvienības', VIENIBAS, tex) +
      tabula('SI priedēkļi', PRIEDEKLI, tex) +
      '<section class="fl-sadala"><h2>Elektromagnētisko viļņu skala</h2><div class="card" id="fl-skala" data-meklet="Elektromagnētisko viļņu skala radioviļņi mikroviļņi gaisma infrasarkanais ultravioletais rentgens gamma"></div>' +
      '<p><a href="/kurss/12.2/2">Atvērt nodarbību par viļņu skalu</a></p></section>' +
      '<dialog class="fl-logs" aria-label="Formulas kalkulators"></dialog>';

    meklet(root);
    const beigtSkalu = mountMini(skala, $('#fl-skala', root)!);
    $<HTMLDetailsElement>('#fl-skala details', root)!.open = true;
    const logs = $<HTMLDialogElement>('dialog', root)!;
    const kaste = $('.globuss', root)!;
    const lode = globuss(kaste);
    let beigtViz: CleanupFn | undefined;
    let atvertTulit: (() => void) | undefined; // tikai, kamēr rit animācija
    let laiki: ReturnType<typeof setTimeout>[] = [];
    const aizvakt = () => {
      laiki.forEach(clearTimeout);
      beigtViz?.();
      beigtViz = undefined;
      root.classList.remove('izklist', 'tuvina', 'talina');
    };
    logs.onclose = () => {
      aizvakt();
      root.prepend(kaste);
      lode.fona();
    };
    // kartītes aizlido uz sāniem, planēta iznāk priekšā un tuvinās vai tālinās, tad atveras logs ar vizualizāciju
    const radit = (formula: Formula) => {
      const [platums, garums, vieta, stasts, , viz, sakums] = VIETAS.find((v) => v[4].includes(formula[3]))!;
      const menes = viz === 'menes';
      atvertTulit = () => {
        atvertTulit = undefined;
        laiki.forEach(clearTimeout);
        atvert(logs, formula, tex);
        $('.fl-liela', logs)!.insertAdjacentHTML('afterend', `<div class="viz"></div><p class="fl-vieta"><b>${esc(vieta)}.</b> ${esc(stasts)}</p>`);
        const viz1 = $('.viz', logs)!;
        if (menes) viz1.append(kaste);
        else beigtViz = mountMiniVelak(() => vizualizacija(viz), viz1, sakums);
      };
      if (menes || !mazKustibas()) lode.uz(platums, garums, menes);
      if (mazKustibas()) return atvertTulit();
      const vidus = root.getBoundingClientRect().left + root.clientWidth / 2;
      $$('.fl-formula', root).forEach((k) => {
        const r = k.getBoundingClientRect();
        k.style.setProperty('--puse', r.left + r.width / 2 < vidus ? '-1' : '1');
      });
      root.classList.add('izklist');
      laiki = [
        setTimeout(() => !menes && root.classList.add(KOSMOSS.includes(viz) ? 'talina' : 'tuvina'), 550),
        setTimeout(atvertTulit, menes ? 1600 : 850),
      ];
    };
    root.onclick = (e) => {
      if (atvertTulit) return atvertTulit(); // vēl viens spiediens izlaiž animāciju
      const kas = e.target as Element;
      const f = kas.closest<HTMLElement>('[data-f]');
      const apz = kas.closest<HTMLElement>('[data-apz]')?.dataset.apz;
      if (apz) {
        const lauks = $<HTMLInputElement>('.meklet', root)!;
        lauks.value = apz;
        lauks.dispatchEvent(new Event('input'));
        scrollTo(0, 0);
      } else if (f) {
        radit(FORMULAS[+f.dataset.f!]);
      } else if (kas === logs || kas.closest('[data-aizvert]')) logs.close(); // spiediens blakus logam
    };

    return () => {
      aizvakt();
      lode.beigt();
      beigtSkalu();
      root.onclick = null;
    };
  }));
};
