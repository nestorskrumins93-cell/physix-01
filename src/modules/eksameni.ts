// Eksāmeni pa klasēm: jautājumi no nodarbību dokumentiem (src/kursi/*.md)
import { esc, shuffle, store } from '../core/store';
import { KLASES, KURSI } from '../data/kursi-saraksts';
import type { ViewFn } from '../types';
import { faili, viktorina } from './kursi';
import { isPro } from './paywall';
import { BOSA_PROC, kronet, kronis, planeta, reakcija, skan } from './spele';
import { risinajums, uzdevums as jaunsUzdevums } from './trenins';
import { genereti, type Uzd } from './uzdevumi';

/** risin un gen ir tikai ģenerētajiem aprēķinu uzdevumiem */
type Jaut = { q: string; a: string } & Partial<Uzd & { gen: () => Uzd }>;

const VARDS = /(?:^|[\s,;(])([A-Za-zĀ-žΑ-ωℰ][A-Za-zĀ-žΑ-ω₀-₉ᵢ0-9_]*)\s*[=≈]\s*[-−\d]/g;
// "uzdevums: R = 25 Ω, I = 0,4 A" -> "uzdevums. Atrodi: R, I."
function uzdevums(t: string): Jaut | null {
  t = t.trim().replace(/\.$/, '');
  const i = t.indexOf(': ');
  if (i < 0) return null;
  const a = t.slice(i + 2);
  const vars = [...new Set([...a.matchAll(VARDS)].map((x) => x[1]))];
  return { q: vars.length ? `${t.slice(0, i)}. Atrodi: ${vars.join(', ')}.` : `${t.slice(0, i)}?`, a };
}

// Visi jautājumi ar atbildēm no viena temata dokumenta
function jautajumi(md: string): Jaut[] {
  const out: Jaut[] = [];
  let uzdevumi = false;
  for (const rinda of md.split('\n')) {
    const l = rinda.trim();
    if (!l) continue;
    if (l.startsWith('#')) {
      uzdevumi = false;
      continue;
    }
    const saraksts = /^(?:\d+\.|-)\s+/.test(l);
    if (!saraksts) uzdevumi = /^\*\*(Uzdevumi ar atbildēm|Pārbaudes darb|Papildu jautājumi)/.test(l);
    // "3. Jautājums? (Atbilde.)"
    const m = l.match(/^(?:\d+\.|-)\s+(.+?)\s*\(([^()]{1,200})\.\)\s*$/);
    if (m) {
      if (!/\([^()]*\.\)/.test(m[1])) out.push({ q: m[1], a: m[2] });
      continue;
    }
    // "2. 10 Ω un 15 Ω virknē pie 10 V: R = 25 Ω, I = 0,4 A."
    if (saraksts) {
      const u = uzdevumi && uzdevums(l.replace(/^(?:\d+\.|-)\s+/, ''));
      if (u && /=/.test(u.a)) out.push(u);
      continue;
    }
    // "(1) Jautājums? (Atbilde.) (2) …"
    for (const x of l.matchAll(/\((\d+)\)\s*([^()]+?\?)\s*\(([^()]{1,200})\.\)/g)) out.push({ q: x[2], a: x[3] });
    // "**Uzdevumi ar atbildēm.** 1) Marss: g ≈ 3,7 m/s². 2) …"
    if (uzdevumi && /\s1\)\s/.test(l))
      for (const d of l
        .replace(/^\*\*[^*]+\*\*/, '')
        .split(/\s\d+[a-z]?\)\s/)
        .slice(1)) {
        const u = uzdevums(d);
        if (u) out.push(u);
      }
  }
  return out;
}

/** Eksāmenam tikai jautājumi, kuru atbilde nav acīmredzama: bez Jā/Nē un bez atbildes vārdiem jautājumā. */
function navAcimredzams({ q, a }: Jaut): boolean {
  if (/^(Jā|Nē)(?=[,.;\s]|$)/.test(a)) return false;
  if (q.replace(/\$[^$]*\$/g, '').length < 35) return false; // pārāk īss – bez nodarbības konteksta nav saprotams
  // 1–2 vārdu atbilde bez skaitļiem, kuras vārds jau ir jautājumā (piem., "izobāriska … → Izobāra")
  const vardi = a.toLowerCase().match(/[a-zā-ž]+/g) ?? [];
  return /\d/.test(a) || vardi.length > 2 || !vardi.some((v) => v.length >= 5 && q.toLowerCase().includes(v.slice(0, 5)));
}

const PRO = ' <span class="tag pro">Pro</span>';

/* ---------- Labākie rezultāti ---------- */
const labakais = (key: string) => {
  const proc = store.get().eksameni[key];
  return proc === undefined ? 'Vēl nav kārtots' : `Labākais: ${proc}%`;
};
// 10 ballu skala
const atzime = (p: number) =>
  p >= 95 ? 10 : p >= 85 ? 9 : p >= 75 ? 8 : p >= 65 ? 7 : p >= 55 ? 6 : p >= 45 ? 5 : p >= 35 ? 4 : p >= 25 ? 3 : p >= 15 ? 2 : 1;

// klases daļa adresē ir temata numura sākums: 8.1 -> 8, P.1 -> P
const klasesNos = (nr: string) => KURSI.find(([id]) => id.startsWith(`${nr}.`))?.[1];
const ielasit = (ids: string[]) => Promise.all(ids.map(async (id) => ({ id, j: jautajumi(await faili[`../kursi/${id}.md`]()) })));

/* ---------- Skati ---------- */
const SOLIS = 100; // cik pikseļu jāritina līdz nākamajai lapai

/** Eksāmenu grāmata: vāks un katrai klasei lapa; ritinot lapas šķiras, grāmatzīme atver klasi uzreiz. */
function gramata(root: HTMLElement, nr?: string): void {
  store.visit(nr && klasesNos(nr) ? `Eksāmeni: ${klasesNos(nr)}` : 'Eksāmeni');
  const klases = KLASES.map((kl) => ({ kl, temati: KURSI.filter((k) => k[1] === kl) }));
  const numuri = klases.map((k) => k.temati[0][0].split('.')[0]);
  const lapas = [
    `<div class="gr-vaks" data-lpp="1">${planeta('12.9', 170)}<b>Fizikas eksāmeni</b><span>8.–12. klase</span></div>`,
    ...klases.map(
      ({ kl, temati }, i) =>
        `<h2>${kl}</h2><a class="btn primary" href="/eksameni/${numuri[i]}/visi">Sākt klases eksāmenu</a>` +
        `<small class="muted">20 jautājumi no visiem tematiem. ${labakais(numuri[i])}</small><h3>Temata pārbaudes darbi</h3>` +
        temati
          .map(([id, , nos]) => {
            const proc = store.get().eksameni[id];
            return `<a class="gr-temats" href="/eksameni/${numuri[i]}/${id}"><b>${id}</b><span>${esc(nos)}</span>${proc === undefined ? '' : `<b>${proc}%</b>`}</a>`;
          })
          .join(''),
    ),
  ];
  root.innerHTML =
    `<div class="page-head"><h1>Eksāmeni</h1><p>Ritini, lai šķirtu lapas, vai atver savu klasi ar grāmatzīmi. Vājākos tematus vari atkārtot <a href="/trenins">treniņā</a>${isPro() ? '' : ' (Pro)'}.</p></div>` +
    '<section class="gramata" tabindex="0" aria-label="Eksāmenu grāmata"><div class="gr-skats"><nav aria-label="Klases">' +
    klases.map(({ kl }, i) => `<button type="button" data-lpp="${i + 1}" style="--i:${i}" aria-label="${kl}">${numuri[i]}</button>`).join('') +
    '</nav>' +
    lapas
      .map(
        (l, i) =>
          `<div class="lapa" style="--i:${i}"><div class="gr-prieksa">${l}</div>` +
          `<div class="gr-aizmugure" aria-hidden="true">${klases[i]?.temati.map(([id]) => planeta(id, 96)).join('') ?? ''}</div></div>`,
      )
      .join('') +
    `</div>${'<i></i>'.repeat(klases.length)}</section>`;

  const g = root.querySelector<HTMLElement>('.gramata')!;
  let lpp = -1;
  const skirt = (n: number) => {
    if (n === lpp) return;
    lpp = n;
    g.classList.toggle('ciet', !n);
    g.querySelectorAll<HTMLElement>('.lapa').forEach((l, i) => {
      l.classList.toggle('skirta', i < n);
      l.inert = i !== n;
    });
    g.querySelectorAll('nav button').forEach((p, i) => p.setAttribute('aria-current', String(i + 1 === n)));
  };
  skirt(numuri.indexOf(nr ?? '') + 1);
  g.scrollTo({ top: lpp * SOLIS, behavior: 'instant' });
  g.addEventListener('scroll', () => skirt(Math.round(g.scrollTop / SOLIS)));
  g.addEventListener('click', (e) => {
    const m = e.target as Element;
    const uz = m.closest<HTMLElement>('[data-lpp]');
    if (uz) g.scrollTop = +uz.dataset.lpp! * SOLIS;
    // lai pārlūka poga „Atpakaļ” atver to pašu lapu
    else if (m.closest('a')) history.replaceState(null, '', `/eksameni/${numuri[lpp - 1]}`);
  });
}

async function eksamens(root: HTMLElement, nr: string, kas: string): Promise<void> {
  const kl = klasesNos(nr)!;
  const visi = kas === 'visi';
  const temats = KURSI.find((k) => k[0] === kas);
  const ids = visi ? KURSI.filter((k) => k[1] === kl).map((k) => k[0]) : temats ? [kas] : [];
  if (!ids.length) return gramata(root, nr);
  const virsraksts = visi ? `${kl}: eksāmens` : `${kas} ${temats![2]}: pārbaudes darbs`;
  const key = visi ? nr : kas;
  store.visit(virsraksts);
  root.innerHTML = '';

  const [{ marked }, dati] = await Promise.all([import('marked'), ielasit(ids)]);
  // apmēram puse – jauni dzīves situāciju uzdevumi ar citiem skaitļiem katrā reizē
  const n = visi ? 20 : 15;
  const jauni = genereti(visi ? [`${nr}.`] : [kas], visi ? 12 : 10);
  const visiJ = dati.flatMap((d) => d.j);
  // vispirms grūtie; ja to par maz (mazi temati), papildina ar pārējiem, izņemot Jā/Nē
  const gruti = shuffle(visiJ.filter(navAcimredzams));
  const parejie = shuffle(visiJ.filter((x) => !gruti.includes(x) && !/^(Jā|Nē)(?=[,.;\s]|$)/.test(x.a)));
  const izlase: Jaut[] = shuffle([...jauni, ...[...gruti, ...parejie].slice(0, n - jauni.length)]);
  root.innerHTML =
    `<div class="crumbs"><a href="/eksameni">Eksāmeni</a> / <a href="/eksameni/${nr}">${kl}</a></div>` +
    `<div class="page-head"><h1>${esc(virsraksts)}</h1><p class="muted">${izlase.length} jautājumi. Formulas nav dotas, skaitļi katrā mēģinājumā citi, katrai skaitliskai atbildei viens mēģinājums.</p><div id="eks-josla"></div></div>` +
    `<article class="card kurss-teksts"><ol class="eks-list">${izlase
      .map((x) => `<li>${marked.parseInline(x.q)} <span class="atb">(${esc(x.a)}.)</span></li>`)
      .join('')}</ol><div id="eks-rez"></div></article>`;

  const el = root.querySelector<HTMLElement>('.kurss-teksts')!;
  viktorina(el, 1); // eksāmenā skaitliskai atbildei viens mēģinājums
  el.querySelector('.pasparb')?.remove();
  const josla = root.querySelector<HTMLElement>('#eks-josla')!;
  const vajag = Math.ceil((izlase.length * BOSA_PROC) / 100);
  const atjaunot = () => {
    // bez „Līdzīgs uzdevums” atbildēm, kas ir dziļāk
    const atb = el.querySelectorAll('.eks-list > :is(.zinu, .nezinu)').length;
    const pareizi = el.querySelectorAll('.eks-list > .zinu').length;
    const dzivibas = Math.max(0, vajag - pareizi);
    josla.innerHTML =
      (visi
        ? ''
        : `<div class="bosa-josla">${planeta(kas, 96, dzivibas ? 'dusmigs' : 'priecigs')}<div><b>${dzivibas ? `Bosam atlikušas ${dzivibas} no ${vajag} dzīvībām` : 'Boss uzvarēts!'}</b><div class="bar bosa"><i style="width:${(dzivibas / vajag) * 100}%"></i></div><small class="muted">Katra pareizā atbilde atņem vienu dzīvību.</small></div></div>`) +
      `<div class="bar"><i style="width:${Math.round((atb / izlase.length) * 100)}%"></i></div><small class="muted">Atbildēti ${atb} no ${izlase.length}</small>`;
    if (atb < izlase.length) return;
    const labakie = store.get().eksameni;
    const bija = kronis(kas);
    const proc = Math.round((pareizi / izlase.length) * 100);
    labakie[key] = Math.max(proc, labakie[key] ?? 0);
    store.addResult(virsraksts, pareizi, izlase.length);
    const uzvara = !visi && !dzivibas;
    if (uzvara) {
      kronet(bija);
      skan('uzvara');
    }
    el.querySelector<HTMLElement>('#eks-rez')!.innerHTML =
      `<div class="galvenais eks-gala"><h2>Rezultāts: ${pareizi} no ${izlase.length} (${proc}%)</h2><p>Atzīme: <b>${atzime(proc)}</b><i class="sep"></i>${labakais(key)}</p>` +
      (visi ? '' : `<p>${uzvara ? 'Boss uzvarēts, kronis ir tavs!' : `Boss izdzīvoja. Lai uzvarētu, vajag ${vajag} pareizas atbildes.`} <a href="/kurss/${kas}">Uz temata karti</a></p>`) +
      `<a class="btn primary" href="/eksameni/${nr}/${kas}?${Date.now()}">Mēģināt vēlreiz</a> <a class="btn" href="/eksameni/${nr}">Visi darbi: ${kl}</a> <a class="btn" href="/trenins">Trenēt vājākos tematus${isPro() ? '' : PRO}</a></div>`;
    el.querySelector('#eks-rez')!.scrollIntoView({ behavior: 'smooth' });
  };
  let paraugs = true; // bez Pro katrā mēģinājumā viens risinājums ir bez maksas
  const palidziba = (li: HTMLElement, risin: string[], gen: () => Uzd) => {
    const p = document.createElement('div');
    p.innerHTML =
      `<div class="jaut-pogas"><button type="button" class="btn sm">Rādīt risinājumu${isPro() ? '' : paraugs ? ' <span class="tag good paraugs">1 paraugs bez maksas</span>' : PRO}</button>` +
      `<button type="button" class="btn sm">Līdzīgs uzdevums${isPro() ? '' : PRO}</button></div><div tabindex="-1"></div><div tabindex="-1"></div>`;
    li.append(p);
    const [ris, lidz] = p.querySelectorAll('button');
    const [risVieta, lidzVieta] = p.querySelectorAll<HTMLElement>('[tabindex]');
    // saite jaunā cilnē, lai nepazustu iesāktais eksāmens
    const vajagPro = (kur: HTMLElement) =>
      (kur.innerHTML = '<p>Visi risinājumi un līdzīgi uzdevumi ir pieejami ar <a href="/abonements" target="_blank">Physix Pro</a> (atvērsies jaunā cilnē).</p>');
    ris.onclick = () => {
      if (isPro() || paraugs) {
        ris.remove();
        risVieta.innerHTML = risinajums(risin);
        if (!isPro()) {
          paraugs = false;
          el.querySelectorAll('.paraugs').forEach((z) => (z.outerHTML = PRO));
        }
      } else vajagPro(risVieta);
      risVieta.focus();
    };
    lidz.onclick = () => {
      if (isPro()) {
        lidz.remove();
        jaunsUzdevums(lidzVieta, gen, 'Vēl viens līdzīgs');
      } else vajagPro(lidzVieta);
      lidzVieta.focus();
    };
  };
  el.addEventListener('atbildets', (e) => {
    const li = e.target as HTMLElement;
    reakcija(li);
    const x = izlase[[...li.parentElement!.children].indexOf(li)];
    if (x.risin && x.gen) palidziba(li, x.risin, x.gen);
    atjaunot();
  });
  atjaunot();
}

export const renderEksameniView: ViewFn = (root, params = []) => {
  const [nr, kas] = params;
  if (!kas || !klasesNos(nr)) return gramata(root, nr);
  void eksamens(root, nr, kas.split('?')[0]);
};
