// Nodarbības no Claude Docs dokumentiem (src/kursi/*.md)
import { esc, store, toast } from '../core/store';
import type { ViewFn } from '../types';

const faili = import.meta.glob('../kursi/*.md', { query: '?raw', import: 'default' }) as Record<
  string,
  () => Promise<string>
>;

// [id, klase, nosaukums, nodarbību skaits]
const KURSI: [string, string, string, number][] = [
  ['8.1', '8. klase', 'Ko mācās fizikā?', 10],
  ['8.2', '8. klase', 'Skaņa ikdienā', 8],
  ['8.3', '8. klase', 'Gaisma un krāsas', 12],
  ['8.4', '8. klase', 'Siltuma procesi', 14],
  ['8.5', '8. klase', 'Kustība', 8],
  ['8.6', '8. klase', 'Spēks un drošība', 12],
  ['9.1', '9. klase', 'Kā siltums izplatās un maina ķermeņu īpašības?', 12],
  ['9.2', '9. klase', 'Kur un kā rodas elektrība?', 10],
  ['9.3', '9. klase', 'Kā mēs ikdienā izmantojam elektrību?', 11],
  ['9.4', '9. klase', 'Kā magnētisms darbojas cilvēku labā?', 9],
  ['9.5', '9. klase', 'Kā elektromagnētiskie viļņi palīdz uztvert pasauli?', 12],
  ['9.6', '9. klase', 'Kur es atrodos Visumā?', 10],
  ['11.1', '11. klase', 'Ievads pētniecībā. Vienmērīga un nevienmērīga kustība', 12],
  ['11.2', '11. klase', 'Vienmērīgi paātrināta kustība', 14],
  ['11.3', '11. klase', 'Mijiedarbība un spēki', 15],
  ['11.4', '11. klase', 'Gravitācijas lauks un kustība', 10],
  ['11.5', '11. klase', 'Enerģija un darbs', 13],
  ['12.1', '12. klase', 'Maiņstrāva', 9],
  ['12.2', '12. klase', 'Elektromagnētiskie viļņi', 6],
  ['12.3', '12. klase', 'Gaismas izplatīšanās', 5],
  ['12.4', '12. klase', 'Apgaismojums un attēli', 9],
  ['12.5', '12. klase', 'Gaismas interference un polarizācija', 6],
  ['12.6', '12. klase', 'Gaismas kvanti', 8],
  ['12.7', '12. klase', 'Atoms', 5],
  ['12.8', '12. klase', 'Atoma kodols', 9],
  ['12.9', '12. klase', 'Visums un daļiņas', 7],
];

/* ---------- Progress (pārlūka krātuvē) ---------- */
const PROG = 'physix-kursi';
function lasa(): string[] {
  try {
    return JSON.parse(localStorage.getItem(PROG) || '[]');
  } catch {
    return [];
  }
}
function pabeigt(key: string): void {
  const p = lasa();
  if (!p.includes(key)) p.push(key);
  try {
    localStorage.setItem(PROG, JSON.stringify(p));
  } catch {
    // krātuve nav pieejama
  }
}
const cikPabeigts = (id: string): number => lasa().filter((k) => k.startsWith(id + '/')).length;
const josla = (dalis: number) => `<div class="bar"><i style="width:${Math.round(dalis * 100)}%"></i></div>`;

/* ---------- Markdown ---------- */
function sadali(md: string): { ievads: string; nodarbibas: { nos: string; md: string }[] } {
  const beigas = /\n## Nodarbī\S+( saturs)?\s*$/;
  const dalas = md.split(/\n(?=### )/);
  const ievads = dalas.shift()!.replace(/^# .*\n/, '').replace(beigas, '');
  const nodarbibas = dalas.map((d) => {
    const [pirma, ...cits] = d.split('\n');
    return { nos: pirma.replace(/^### /, ''), md: cits.join('\n').replace(beigas, '') };
  });
  return { ievads, nodarbibas };
}

// Markdown -> HTML; $$...$$ ar KaTeX; atbildes iekavās (ar punktu beigās) paslēptas
async function html(md: string, atbildes = true): Promise<string> {
  const [{ default: katex }, { marked }] = await Promise.all([import('katex'), import('marked')]);
  await import('katex/dist/katex.min.css');
  const formulas: string[] = [];
  md = md.replace(/\$\$([^$]+)\$\$/g, (_, f) => {
    formulas.push(katex.renderToString(f, { displayMode: true, throwOnError: false }));
    return `@@F${formulas.length - 1}@@`;
  });
  let h = marked.parse(md) as string;
  h = h.replace(/<p>@@F(\d+)@@<\/p>|@@F(\d+)@@/g, (_, a, b) => `<div class="formula-blk">${formulas[+(a ?? b)]}</div>`);
  if (atbildes) h = h.replace(/\(([^()<>]{1,200}\.)\)/g, '<span class="atb">($1)</span>');
  else h = h.replace(/^<p>.*?<\/p>/, (p) => p.replace(/ · /g, '<i class="sep"></i>'));
  // PhET saite -> poga, kas atver simulāciju turpat lapā
  h = h.replace(
    /<a href="https:\/\/phet\.colorado\.edu\/en\/simulations\/([a-z-]+)">([^<]+)<\/a>/g,
    '<button type="button" class="btn sm phet" data-sim="$1">Atvērt: $2</button>'
  );
  return h.replace(/<a href="http/g, '<a target="_blank" rel="noopener" href="http');
}

/* ---------- Interaktivitāte nodarbībā ---------- */
function interaktivs(el: HTMLElement): void {
  // 1) Sadaļas (#### Teorija, Paškontrole …) kā cilnes
  const h4 = [...el.querySelectorAll('h4')];
  if (h4.length > 1) {
    const cilnes = document.createElement('div');
    cilnes.className = 'seg-tabs';
    const sadalas = h4.map((h) => {
      const box = document.createElement('section');
      while (h.nextSibling && (h.nextSibling as Element).tagName !== 'H4') box.appendChild(h.nextSibling);
      h.replaceWith(box);
      return { nos: h.textContent || '', box };
    });
    const radi = (j: number) =>
      sadalas.forEach((s, k) => {
        s.box.hidden = k !== j;
        cilnes.children[k].classList.toggle('on', k === j);
      });
    sadalas.forEach((s, j) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'seg-tab';
      b.textContent = s.nos;
      b.onclick = () => radi(j);
      cilnes.appendChild(b);
    });
    el.prepend(cilnes);
    radi(0);
  }

  // 2) Saraksta jautājumi ar atbildi -> pašpārbaudes kartītes
  const rezultats = document.createElement('p');
  rezultats.className = 'pasparb';
  let zin = 0,
    atb = 0;
  const jaut = [...el.querySelectorAll('li')].filter((li) => li.querySelector('.atb'));
  const skaits = () =>
    (rezultats.innerHTML = `Pašpārbaude: <b>${zin}</b> no ${jaut.length} zināji${atb < jaut.length ? `<i class="sep"></i>atlikuši ${jaut.length - atb}` : ''}`);
  jaut.forEach((li) => {
    li.classList.add('jaut');
    const pogas = document.createElement('div');
    pogas.className = 'jaut-pogas';
    pogas.innerHTML = '<button type="button" class="btn sm">Rādīt atbildi</button>';
    li.appendChild(pogas);
    pogas.firstElementChild!.addEventListener('click', () => {
      li.querySelectorAll('.atb').forEach((a) => a.classList.add('vala'));
      pogas.innerHTML =
        '<button type="button" class="btn sm ok-b">Zināju</button><button type="button" class="btn sm">Vēl jāmācās</button>';
      pogas.querySelectorAll('button').forEach((b, k) =>
        b.addEventListener('click', () => {
          atb++;
          if (k === 0) zin++;
          li.classList.add(k === 0 ? 'zinu' : 'nezinu');
          pogas.remove();
          skaits();
        })
      );
    });
  });
  if (jaut.length) {
    skaits();
    el.appendChild(rezultats);
  }

  // 3) Pārējās atbildes atver ar pieskārienu
  el.querySelectorAll<HTMLElement>('.atb').forEach((a) => (a.onclick = () => a.classList.toggle('vala')));

  // 4) PhET simulācija lapā
  el.querySelectorAll<HTMLButtonElement>('.phet').forEach((b) => {
    b.onclick = () => {
      const s = b.dataset.sim;
      const f = document.createElement('div');
      f.className = 'phet-ramis';
      f.innerHTML = `<iframe src="https://phet.colorado.edu/sims/html/${s}/latest/${s}_all.html?locale=lv" allowfullscreen loading="lazy" title="PhET simulācija"></iframe>`;
      b.replaceWith(f);
    };
  });
}

/* ---------- Skati ---------- */
function saraksts(root: HTMLElement): void {
  store.visit({ route: 'kurss', title: 'Nodarbības' });
  const klases = [...new Set(KURSI.map((k) => k[1]))];
  root.innerHTML =
    '<div class="page-head"><h1>Nodarbības</h1><p>Visa mācību programma pa nodarbībām: teorija, simulācijas un pašpārbaude.</p></div>' +
    klases
      .map(
        (kl) =>
          `<section class="class-section"><h2>${kl}</h2><div class="grid auto">` +
          KURSI.filter((k) => k[1] === kl)
            .map(([id, , nos, n]) => {
              const d = cikPabeigts(id);
              return `<a class="card link glow" href="#/kurss/${id}"><h3>${id} ${esc(nos)}</h3>${josla(d / n)}<small class="muted">${d} no ${n} nodarbībām${d === n ? '<i class="sep"></i>✓ pabeigts' : ''}</small></a>`;
            })
            .join('') +
          '</div></section>'
      )
      .join('');
}

export const renderKursiView: ViewFn = (root, params = []) => {
  const [id, nr] = params;
  const kurss = KURSI.find((k) => k[0] === id);
  const ielade = faili[`../kursi/${id}.md`];
  if (!kurss || !ielade) return saraksts(root);

  root.innerHTML = '<p class="muted">Ielādē…</p>';
  ielade().then(async (md) => {
    const { ievads, nodarbibas } = sadali(md);
    const prog = lasa();
    const i = nr === undefined ? -1 : +nr;
    const n = nodarbibas[i];
    const virsr = `<div class="crumbs"><a href="#/kurss">Nodarbības</a> / <a href="#/kurss/${id}">${id} ${esc(kurss[2])}</a></div>`;

    if (!n) {
      store.visit({ route: 'kurss', title: `${id} ${kurss[2]}` });
      const nakamais = Math.max(0, nodarbibas.findIndex((_, j) => !prog.includes(`${id}/${j}`)));
      const d = cikPabeigts(id);
      root.innerHTML =
        virsr +
        `<div class="page-head"><h1>${esc(kurss[2])}</h1>${josla(d / nodarbibas.length)}<p class="muted">${d} no ${nodarbibas.length} nodarbībām pabeigtas</p>` +
        `<a class="btn primary" href="#/kurss/${id}/${nakamais}">${d ? 'Turpināt' : 'Sākt'}</a></div>` +
        `<ol class="nod-list">${nodarbibas
          .map(
            (x, j) =>
              `<li><a class="card link${prog.includes(`${id}/${j}`) ? ' gatavs' : ''}" href="#/kurss/${id}/${j}">${esc(x.nos)}</a></li>`
          )
          .join('')}</ol>` +
        `<article class="card kurss-teksts">${await html(ievads, false)}</article>`;
      return;
    }

    store.visit({ route: 'kurss', title: n.nos });
    const atpakal = i > 0 ? `<a class="btn" href="#/kurss/${id}/${i - 1}">Iepriekšējā</a>` : '<span></span>';
    root.innerHTML =
      virsr +
      `<div class="page-head"><h1>${esc(n.nos)}</h1><p class="muted">Nodarbība ${i + 1} no ${nodarbibas.length}</p>${josla((i + 1) / nodarbibas.length)}</div>` +
      `<article class="card kurss-teksts">${await html(n.md)}</article>` +
      `<div class="lesson-nav">${atpakal}<button type="button" class="btn primary" id="pabeigt">${
        i < nodarbibas.length - 1 ? 'Pabeigt un turpināt' : 'Pabeigt tematu'
      }</button></div>`;
    interaktivs(root.querySelector('.kurss-teksts')!);
    root.querySelector<HTMLButtonElement>('#pabeigt')!.onclick = () => {
      pabeigt(`${id}/${i}`);
      toast('Nodarbība pabeigta');
      location.hash = i < nodarbibas.length - 1 ? `#/kurss/${id}/${i + 1}` : `#/kurss/${id}`;
    };
  });
};
