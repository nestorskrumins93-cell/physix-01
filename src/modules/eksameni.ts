// Eksāmeni pa klasēm: jautājumi no nodarbību dokumentiem (src/kursi/*.md)
import { esc, store } from '../core/store';
import type { ViewFn } from '../types';
import { faili, KURSI, viktorina } from './kursi';
import { BOSA_PROC, kronet, kronis, planeta, reakcija, skan } from './spele';
import { genereti } from './uzdevumi';

type Jaut = { q: string; a: string };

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
export function jautajumi(md: string): Jaut[] {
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
export function navAcimredzams({ q, a }: Jaut): boolean {
  if (/^(Jā|Nē)(?=[,.;\s]|$)/.test(a)) return false;
  if (q.replace(/\$[^$]*\$/g, '').length < 35) return false; // pārāk īss – bez nodarbības konteksta nav saprotams
  // 1–2 vārdu atbilde bez skaitļiem, kuras vārds jau ir jautājumā (piem., "izobāriska … → Izobāra")
  const vardi = a.toLowerCase().match(/[a-zā-ž]+/g) ?? [];
  return /\d/.test(a) || vardi.length > 2 || !vardi.some((v) => v.length >= 5 && q.toLowerCase().includes(v.slice(0, 5)));
}

/* ---------- Labākie rezultāti ---------- */
const labakais = (key: string) => {
  const proc = store.get().eksameni[key];
  return proc === undefined ? 'Vēl nav kārtots' : `Labākais: ${proc}%`;
};
// 10 ballu skala
const atzime = (p: number) =>
  p >= 95 ? 10 : p >= 85 ? 9 : p >= 75 ? 8 : p >= 65 ? 7 : p >= 55 ? 6 : p >= 45 ? 5 : p >= 35 ? 4 : p >= 25 ? 3 : p >= 15 ? 2 : 1;

const jaukt = <T>(a: T[]): T[] =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map((x) => x[1]);
const KLASES = [...new Set(KURSI.map((k) => k[1]))];
// klases daļa adresē ir temata numura sākums: 8.1 -> 8, P.1 -> P
const klasesNos = (nr: string) => KURSI.find(([id]) => id.startsWith(`${nr}.`))?.[1];
const ielasit = (ids: string[]) => Promise.all(ids.map(async (id) => ({ id, j: jautajumi(await faili[`../kursi/${id}.md`]()) })));

/* ---------- Skati ---------- */
function saraksts(root: HTMLElement): void {
  store.visit({ route: 'eksameni', title: 'Eksāmeni' });
  root.innerHTML =
    '<div class="page-head"><h1>Eksāmeni</h1><p>Izvēlies klasi un kārto klases eksāmenu vai atsevišķa temata pārbaudes darbu.</p></div>' +
    '<div class="grid auto">' +
    KLASES.map((kl) => {
      const temati = KURSI.filter((k) => k[1] === kl);
      const nr = temati[0][0].split('.')[0];
      return `<a class="card link glow" href="/eksameni/${nr}"><h2>${kl}</h2><p class="muted">${temati.length} temati</p><small>${labakais(nr)}</small></a>`;
    }).join('') +
    '</div>';
}

async function klase(root: HTMLElement, nr: string): Promise<void> {
  const kl = klasesNos(nr)!;
  const temati = KURSI.filter((k) => k[1] === kl);
  store.visit({ route: 'eksameni', title: `Eksāmeni: ${kl}` });
  root.innerHTML = '<p class="muted">Ielādē…</p>';
  const dati = await ielasit(temati.map((k) => k[0]));
  const kopa = dati.reduce((s, d) => s + d.j.length, 0);
  root.innerHTML =
    `<div class="crumbs"><a href="/eksameni">Eksāmeni</a> / ${kl}</div>` +
    `<div class="page-head"><h1>${kl}</h1></div>` +
    `<a class="card link glow tagad" href="/eksameni/${nr}/visi"><small class="muted">Eksāmens</small><h2>${Math.min(20, kopa)} jautājumi no visiem tematiem</h2><small>${labakais(nr)}</small><br><span class="btn primary mt">Sākt eksāmenu</span></a>` +
    '<h2>Temata pārbaudes darbi</h2><div class="grid auto">' +
    temati
      .map(([id, , nos]) => {
        const n = dati.find((d) => d.id === id)!.j.length;
        return n < 3
          ? `<div class="card"><h3>${id} ${esc(nos)}</h3><p class="muted">Šim tematam vēl nav pietiekami daudz jautājumu.</p></div>`
          : `<a class="card link" href="/eksameni/${nr}/${id}"><h3>${id} ${esc(nos)}</h3><p class="muted">${Math.min(15, n)} jautājumi</p><small>${labakais(id)}</small></a>`;
      })
      .join('') +
    '</div>';
}

async function eksamens(root: HTMLElement, nr: string, kas: string): Promise<void> {
  const kl = klasesNos(nr)!;
  const visi = kas === 'visi';
  const temats = KURSI.find((k) => k[0] === kas);
  const ids = visi ? KURSI.filter((k) => k[1] === kl).map((k) => k[0]) : temats ? [kas] : [];
  if (!ids.length) return klase(root, nr);
  const virsraksts = visi ? `${kl}: eksāmens` : `${kas} ${temats![2]}: pārbaudes darbs`;
  const key = visi ? nr : kas;
  store.visit({ route: 'eksameni', title: virsraksts });
  root.innerHTML = '<p class="muted">Ielādē…</p>';

  const [{ marked }, dati] = await Promise.all([import('marked'), ielasit(ids)]);
  // apmēram puse – jauni dzīves situāciju uzdevumi ar citiem skaitļiem katrā reizē
  const n = visi ? 20 : 15;
  const jauni = genereti(visi ? [`${nr}.`] : [kas], visi ? 12 : 10);
  const visiJ = dati.flatMap((d) => d.j);
  // vispirms grūtie; ja to par maz (mazi temati), papildina ar pārējiem, izņemot Jā/Nē
  const gruti = jaukt(visiJ.filter(navAcimredzams));
  const parejie = jaukt(visiJ.filter((x) => !gruti.includes(x) && !/^(Jā|Nē)(?=[,.;\s]|$)/.test(x.a)));
  const izlase = jaukt([...jauni, ...[...gruti, ...parejie].slice(0, n - jauni.length)]);
  root.innerHTML =
    `<div class="crumbs"><a href="/eksameni">Eksāmeni</a> / <a href="/eksameni/${nr}">${kl}</a></div>` +
    `<div class="page-head"><h1>${esc(virsraksts)}</h1><p class="muted">${izlase.length} jautājumi. Formulas nav dotas, skaitļi katrā mēģinājumā citi, katrai skaitliskai atbildei viens mēģinājums.</p><div id="eks-josla"></div></div>` +
    `<article class="card kurss-teksts"><ol class="eks-list">${izlase
      .map((x) => `<li>${marked.parseInline(x.q)} <span class="atb">(${esc(x.a)}.)</span></li>`)
      .join('')}</ol><div id="eks-rez"></div></article>`;

  const el = root.querySelector<HTMLElement>('.kurss-teksts')!;
  viktorina(el, [], 1); // eksāmenā skaitliskai atbildei viens mēģinājums
  el.querySelector('.pasparb')?.remove();
  const josla = root.querySelector<HTMLElement>('#eks-josla')!;
  const vajag = Math.ceil((izlase.length * BOSA_PROC) / 100);
  const atjaunot = () => {
    const atb = el.querySelectorAll('.jaut.zinu, .jaut.nezinu').length;
    const pareizi = el.querySelectorAll('.jaut.zinu').length;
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
      `<a class="btn primary" href="/eksameni/${nr}/${kas}?${Date.now()}">Mēģināt vēlreiz</a> <a class="btn" href="/eksameni/${nr}">Visi darbi: ${kl}</a></div>`;
    el.querySelector('#eks-rez')!.scrollIntoView({ behavior: 'smooth' });
  };
  el.addEventListener('atbildets', (e) => {
    reakcija(e.target as HTMLElement);
    atjaunot();
  });
  atjaunot();
}

export const renderEksameniView: ViewFn = (root, params = []) => {
  const [nr, kas] = params;
  if (!nr || !klasesNos(nr)) return saraksts(root);
  if (!kas) return void klase(root, nr);
  void eksamens(root, nr, kas.split('?')[0]);
};
