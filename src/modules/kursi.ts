// Nodarbības no Claude Docs dokumentiem (src/kursi/*.md)
import { esc, store } from '../core/store';
import type { ViewFn } from '../types';

const faili = import.meta.glob('../kursi/*.md', { query: '?raw', import: 'default' }) as Record<
  string,
  () => Promise<string>
>;

// [id, klase, nosaukums]
const KURSI: [string, string, string][] = [
  ['8.1', '8. klase', 'Ko mācās fizikā?'],
  ['8.2', '8. klase', 'Skaņa ikdienā'],
  ['8.3', '8. klase', 'Gaisma un krāsas'],
  ['8.4', '8. klase', 'Siltuma procesi'],
  ['8.5', '8. klase', 'Kustība'],
  ['8.6', '8. klase', 'Spēks un drošība'],
  ['9.1', '9. klase', 'Kā siltums izplatās un maina ķermeņu īpašības?'],
  ['9.2', '9. klase', 'Kur un kā rodas elektrība?'],
  ['9.3', '9. klase', 'Kā mēs ikdienā izmantojam elektrību?'],
  ['9.4', '9. klase', 'Kā magnētisms darbojas cilvēku labā?'],
  ['9.5', '9. klase', 'Kā elektromagnētiskie viļņi palīdz uztvert pasauli?'],
  ['9.6', '9. klase', 'Kur es atrodos Visumā?'],
  ['11.1', '11. klase', 'Ievads pētniecībā. Vienmērīga un nevienmērīga kustība'],
  ['11.2', '11. klase', 'Vienmērīgi paātrināta kustība'],
  ['11.3', '11. klase', 'Mijiedarbība un spēki'],
  ['11.4', '11. klase', 'Gravitācijas lauks un kustība'],
  ['11.5', '11. klase', 'Enerģija un darbs'],
  ['12.1', '12. klase', 'Maiņstrāva'],
  ['12.2', '12. klase', 'Elektromagnētiskie viļņi'],
  ['12.3', '12. klase', 'Gaismas izplatīšanās'],
  ['12.4', '12. klase', 'Apgaismojums un attēli'],
  ['12.5', '12. klase', 'Gaismas interference un polarizācija'],
  ['12.6', '12. klase', 'Gaismas kvanti'],
  ['12.7', '12. klase', 'Atoms'],
  ['12.8', '12. klase', 'Atoma kodols'],
  ['12.9', '12. klase', 'Visums un daļiņas'],
];

// Sadala tēmu: ievads (formulas, plāns) un nodarbības pa "### " virsrakstiem
function sadali(md: string): { ievads: string; nodarbibas: { nos: string; md: string }[] } {
  const dalas = md.split(/\n(?=### )/);
  const ievads = dalas.shift()!.replace(/^# .*\n/, '').replace(/\n## Nodarbī\S+( saturs)?\s*$/, '');
  const nodarbibas = dalas.map((d) => {
    const [pirma, ...cits] = d.split('\n');
    return { nos: pirma.replace(/^### /, ''), md: cits.join('\n').replace(/\n## Nodarbī\S+( saturs)?\s*$/, '') };
  });
  return { ievads, nodarbibas };
}

// Markdown -> HTML; $$...$$ ar KaTeX; atbildes iekavās ar punktu beigās paslēptas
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
  if (atbildes) h = h.replace(/\(([^()<>]{1,200}\.)\)/g, '<span class="atb" title="Rādīt atbildi">($1)</span>');
  else h = h.replace(/ · /g, '<i class="sep"></i>');
  return h.replace(/<a href="http/g, '<a target="_blank" rel="noopener" href="http');
}

function saraksts(root: HTMLElement): void {
  store.visit({ route: 'kurss', title: 'Nodarbības' });
  const klases = [...new Set(KURSI.map((k) => k[1]))];
  root.innerHTML =
    '<div class="page-head"><h1>Nodarbības</h1><p>Visa mācību programma pa nodarbībām: teorija, piemēri, uzdevumi un pašpārbaude.</p></div>' +
    klases
      .map(
        (kl) =>
          `<section class="class-section"><h2>${kl}</h2><div class="grid auto">` +
          KURSI.filter((k) => k[1] === kl)
            .map(([id, , nos]) => `<a class="card link glow" href="#/kurss/${id}"><h3>${id} ${esc(nos)}</h3></a>`)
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
    const i = nr === undefined ? -1 : +nr;
    const n = nodarbibas[i];
    const virsr = `<div class="crumbs"><a href="#/kurss">Nodarbības</a> / <a href="#/kurss/${id}">${id} ${esc(kurss[2])}</a></div>`;

    if (!n) {
      store.visit({ route: 'kurss', title: `${id} ${kurss[2]}` });
      root.innerHTML =
        virsr +
        `<div class="page-head"><h1>${esc(kurss[2])}</h1></div>` +
        `<ol class="nod-list">${nodarbibas
          .map((x, j) => `<li><a class="card link" href="#/kurss/${id}/${j}">${esc(x.nos)}</a></li>`)
          .join('')}</ol>` +
        `<article class="card kurss-teksts">${await html(ievads, false)}</article>`;
      return;
    }

    store.visit({ route: 'kurss', title: n.nos });
    const iepr = i > 0 ? `<a class="btn" href="#/kurss/${id}/${i - 1}">Iepriekšējā</a>` : '<span></span>';
    const nak = i < nodarbibas.length - 1 ? `<a class="btn primary" href="#/kurss/${id}/${i + 1}">Nākamā</a>` : '';
    root.innerHTML =
      virsr +
      `<div class="page-head"><h1>${esc(n.nos)}</h1><p class="muted">Pieskaries atbildei iekavās, lai to redzētu.</p></div>` +
      `<article class="card kurss-teksts">${await html(n.md)}</article>` +
      `<div class="lesson-nav">${iepr}${nak}</div>`;
    root.querySelectorAll<HTMLElement>('.atb').forEach((a) => (a.onclick = () => a.classList.toggle('vala')));
  });
};
