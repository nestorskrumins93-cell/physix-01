/* ===== Piezīmes: katrs raksta savas, pievieno nodarbības un saglabā PDF ===== */
import { esc, iet, store } from '../core/store';
import type { Piezime, ViewFn } from '../types';
import { FORMULAS, SADALAS } from '../data/formulas';
import { html, KURSI, nodarbibas } from './kursi';
import { isLoggedIn } from './account';

type Bloks = Piezime['bloki'][number];

const bibliotekas = () => Promise.all([import('katex'), import('marked'), import('katex/dist/katex.min.css')]);

// Skolēna teksts: markdown, $formula$ rindā un $$formula$$ atsevišķi
async function tekstaHtml(t: string): Promise<string> {
  const [{ default: katex }, { marked }] = await bibliotekas();
  const formulas: string[] = [];
  const bez = t.replace(/\$\$([^$]+)\$\$|\$([^$\n]+)\$/g, (_, liela, maza) => {
    formulas.push(katex.renderToString(liela ?? maza, { displayMode: !!liela, throwOnError: false }));
    return `@@${formulas.length - 1}@@`;
  });
  return (marked.parse(esc(bez), { breaks: true }) as string).replace(/@@(\d+)@@/g, (_, i) => formulas[i] ?? '');
}

// Nodarbība drukai: bez simulāciju sadaļas un pogām
async function nodarbibasHtml(n: string): Promise<string> {
  const [id, i] = n.split('/');
  const nod = (await nodarbibas(id))[+i];
  if (!nod) return '';
  const h = await html(nod.md.replace(/#### Simulācija[\s\S]*?(?=\n#### |$)/, ''));
  return `<h2>${esc(nod.nos)}</h2>${h.replace(/<button[^>]*>Atvērt: (.*?)<\/button>/g, '$1')}`;
}

function saraksts(root: HTMLElement): void {
  store.visit({ route: 'piezimes', title: 'Piezīmes' });
  const visas = Object.entries(store.get().piezimes)
    .filter(([, p]) => !p.dzesta)
    .sort((a, b) => b[1].laiks - a[1].laiks);
  root.innerHTML =
    '<div class="page-head"><h1>Piezīmes</h1><p>Raksti savas piezīmes, pievieno formulas un nodarbības un saglabā visu vienā PDF. Citi lietotāji tās neredz.</p></div>' +
    `<button type="button" class="btn primary" id="jauna">Jauna piezīme</button>` +
    (isLoggedIn() ? '' : '<p class="muted mt">Piezīmes glabājas šajā pārlūkā. <a href="/konts">Piesakies</a>, lai tās būtu visās ierīcēs.</p>') +
    `<div class="grid auto mt">${visas
      .map(
        ([id, p]) =>
          `<a class="card link" href="/piezimes/${id}"><h2>${esc(p.nos || 'Bez nosaukuma')}</h2><small class="muted">${new Date(p.laiks).toLocaleDateString('lv-LV')}<i class="sep"></i>Nodarbības: ${p.bloki.filter((b) => b.n).length}</small></a>`,
      )
      .join('')}</div>`;
  root.querySelector<HTMLButtonElement>('#jauna')!.onclick = () => {
    const id = Date.now().toString(36);
    store.get().piezimes[id] = { nos: '', bloki: [{ t: '' }], laiks: Date.now() };
    store.save();
    iet(`/piezimes/${id}`);
  };
}

function redaktors(root: HTMLElement, id: string): () => void {
  const p = () => store.get().piezimes[id];
  store.visit({ route: 'piezimes', title: p().nos || 'Piezīme' });
  root.innerHTML =
    `<div class="nedruka"><div class="crumbs"><a href="/piezimes">Piezīmes</a></div>` +
    `<input type="text" id="p-nos" maxlength="120" aria-label="Nosaukums" placeholder="Nosaukums" value="${esc(p().nos)}">` +
    '<div id="p-bloki"></div>' +
    '<button type="button" class="btn" id="p-teksts">+ Teksts</button>' +
    `<details class="card nod-drop"><summary>+ Nodarbība</summary><select id="p-temats" aria-label="Temats"><option value="">Izvēlies tematu</option>${KURSI.map(
      ([t, , nos]) => `<option value="${t}">${t} ${esc(nos)}</option>`,
    ).join('')}</select><div class="p-izvele" id="p-nod"></div></details>` +
    '<details class="card nod-drop" id="p-form"><summary>+ Formula</summary><p class="muted">Savu formulu raksti tekstā starp $ zīmēm, piemēram, $F = ma$.</p><div></div></details>' +
    '<div class="row mt"><button type="button" class="btn primary" id="p-pdf">Saglabāt PDF</button><button type="button" class="btn danger" id="p-dzest">Dzēst piezīmi</button></div>' +
    '<p class="muted">Drukas logā izvēlies „Saglabāt kā PDF”.</p></div>' +
    '<article class="card kurss-teksts p-dok" aria-label="Priekšskatījums"></article>';

  const el = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const dok = el('.p-dok');
  let taimeris = 0;
  let reize = 0;
  let aktivs = -1; // teksta lauks, kurā ielikt formulu

  async function priekssk(): Promise<void> {
    const r = ++reize;
    const dalas = await Promise.all(p().bloki.map((b) => (b.n ? nodarbibasHtml(b.n) : tekstaHtml(b.t || ''))));
    if (r !== reize) return;
    dok.innerHTML = `<h1>${esc(p().nos || 'Bez nosaukuma')}</h1>${dalas.map((d) => `<section>${d}</section>`).join('')}<p class="muted">Sagatavots ar Physix · physixlv.com</p>`;
  }
  function mainits(): void {
    p().laiks = Date.now();
    store.save();
    clearTimeout(taimeris);
    taimeris = window.setTimeout(priekssk, 300);
  }
  function bloki(): void {
    const visi = p().bloki;
    el('#p-bloki').innerHTML = visi
      .map(
        (b, i) =>
          `<div class="card p-bloks" data-i="${i}">${
            b.n ? `<b>${esc(b.nos)}</b>` : `<textarea rows="5" maxlength="20000" aria-label="Teksts" placeholder="Raksti šeit…">${esc(b.t)}</textarea>`
          }<div class="row"><button type="button" class="btn sm" data-d="-1" aria-label="Pārvietot uz augšu"${i ? '' : ' disabled'}>↑</button><button type="button" class="btn sm" data-d="1" aria-label="Pārvietot uz leju"${i < visi.length - 1 ? '' : ' disabled'}>↓</button><button type="button" class="btn sm" data-d="0" aria-label="Noņemt">×</button></div></div>`,
      )
      .join('');
  }
  function pievienot(...jauni: Bloks[]): void {
    p().bloki.push(...jauni);
    bloki();
    mainits();
  }

  el<HTMLInputElement>('#p-nos').oninput = (e) => {
    p().nos = (e.target as HTMLInputElement).value;
    document.title = `${p().nos || 'Piezīme'} – Physix`; // arī PDF faila nosaukums
    mainits();
  };
  const indekss = (e: Event) => +(e.target as Element).closest<HTMLElement>('.p-bloks')!.dataset.i!;
  el('#p-bloki').oninput = (e) => {
    p().bloki[indekss(e)].t = (e.target as HTMLTextAreaElement).value;
    mainits();
  };
  el('#p-bloki').addEventListener('focusin', (e) => {
    if (e.target instanceof HTMLTextAreaElement) aktivs = indekss(e);
  });
  el('#p-bloki').onclick = (e) => {
    const d = (e.target as Element).closest<HTMLElement>('[data-d]')?.dataset.d;
    if (!d) return;
    const i = indekss(e);
    const visi = p().bloki;
    if (d === '0' && visi[i].t && !confirm('Dzēst šo tekstu?')) return;
    const [b] = visi.splice(i, 1);
    if (d !== '0') visi.splice(i + +d, 0, b);
    aktivs = -1;
    bloki();
    mainits();
  };
  el('#p-teksts').onclick = () => {
    pievienot({ t: '' });
    el('.p-bloks:last-child textarea').focus();
  };
  el<HTMLSelectElement>('#p-temats').onchange = async (e) => {
    const t = (e.target as HTMLSelectElement).value;
    const nod: Bloks[] = t ? (await nodarbibas(t)).map((n, i) => ({ n: `${t}/${i}`, nos: `${t} · ${n.nos}` })) : [];
    const kur = el('#p-nod');
    kur.innerHTML = nod.length
      ? ['Viss temats', ...nod.map((n) => n.nos)].map((x) => `<button type="button" class="btn sm">+ ${esc(x)}</button>`).join('')
      : '';
    kur.querySelectorAll('button').forEach((b, i) => (b.onclick = () => pievienot(...(i ? [{ ...nod[i - 1] }] : nod.map((n) => ({ ...n }))))));
  };
  el('#p-form').addEventListener(
    'toggle',
    async () => {
      const [{ default: katex }] = await bibliotekas();
      const kur = el('#p-form div');
      kur.innerHTML = SADALAS.map(
        ([nod, apaks, kr], i) =>
          `<h3>${nod}: ${apaks}</h3><div class="fl-rezgis">${FORMULAS.map(([sad, , f], j) =>
            sad === i ? `<button type="button" class="fl-formula fl-s${kr}" data-f="${j}" aria-label="Formula ${esc(f)}">${katex.renderToString(f, { throwOnError: false })}</button>` : '',
          ).join('')}</div>`,
      ).join('');
      kur.onclick = (e) => {
        const j = (e.target as Element).closest<HTMLElement>('[data-f]')?.dataset.f;
        if (!j) return;
        const formula = `$$${FORMULAS[+j][2]}$$`;
        const lauks = root.querySelector<HTMLTextAreaElement>(`.p-bloks[data-i="${aktivs}"] textarea`);
        if (!lauks) return pievienot({ t: formula });
        lauks.setRangeText(formula, lauks.selectionStart, lauks.selectionEnd, 'end');
        p().bloki[aktivs].t = lauks.value;
        mainits();
      };
    },
    { once: true },
  );
  el('#p-pdf').onclick = async () => {
    await priekssk();
    await document.fonts.ready;
    print();
  };
  el('#p-dzest').onclick = () => {
    if (!confirm('Dzēst šo piezīmi?')) return;
    // paliek atzīme, lai cita ierīce piezīmi neatjaunotu
    store.get().piezimes[id] = { nos: '', bloki: [], laiks: Date.now(), dzesta: true };
    store.save();
    iet('/piezimes');
  };

  bloki();
  void priekssk();
  return () => clearTimeout(taimeris);
}

export const renderPiezimesView: ViewFn = (root, [id] = []) => {
  const p = store.get().piezimes[id];
  return p && !p.dzesta ? redaktors(root, id) : saraksts(root);
};
