// Nodarbības no Claude Docs dokumentiem (src/kursi/*.md)
import { esc, store, toast } from '../core/store';
import type { CleanupFn, ViewFn } from '../types';
import { isSimLocked } from './paywall';
import { sims } from './sims';
import { izvelies } from '../vizualizacijas/karte';
import { mountMini, mountMiniVelak } from '../vizualizacijas/mini';
import { salidzini } from './pasaule';
import { gaidamie, parbaude, tikaiSkaitliska } from './atbildes';

export const faili = import.meta.glob('../kursi/*.md', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;

// [id, klase, nosaukums, nodarbību skaits]
export const KURSI: [string, string, string, number][] = [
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
  ['10.1', '10. klase', 'Vielas uzbūve. Gāzu likumi', 10],
  ['10.2', '10. klase', 'Siltums un darbs', 10],
  ['10.3', '10. klase', 'Vielu siltumīpašības', 9],
  ['10.4', '10. klase', 'Elektriskie lādiņi un elektriskais lauks', 10],
  ['10.5', '10. klase', 'Elektriskā strāva', 9],
  ['10.6', '10. klase', 'Vielu elektrovadītspēja', 8],
  ['10.7', '10. klase', 'Magnētisms', 10],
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
  const ievads = dalas
    .shift()!
    .replace(/^# .*\n/, '')
    .replace(beigas, '');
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
    /<a href="https:\/\/phet\.colorado\.edu\/en\/simulations\/([a-z-]+)">(?:<span[^>]*>)?([^<]+)(?:<\/span>)?<\/a>/g,
    '<button type="button" class="btn sm phet" data-sim="$1">Atvērt: $2</button>',
  );
  return h.replace(/<a href="http/g, '<a target="_blank" rel="noopener" href="http');
}

/* ---------- Interaktivitāte nodarbībā ---------- */
function interaktivs(el: HTMLElement, pool: string[], terms: string[], teksts: string, gatavs: () => void): void {
  galvenais(el);
  viktorina(el, pool);
  if (!el.querySelector('.phet')) simulacija(el, teksts);
  el.querySelectorAll<HTMLButtonElement>('.phet').forEach((b) => {
    b.onclick = () => {
      const s = b.dataset.sim;
      const f = document.createElement('div');
      f.className = 'phet-ramis';
      f.innerHTML = `<iframe src="https://phet.colorado.edu/sims/html/${s}/latest/${s}_all.html?locale=lv" allowfullscreen loading="lazy" title="PhET simulācija"></iframe>`;
      b.replaceWith(f);
    };
  });
  soli(el, terms, gatavs, teksts.split('\n')[0]);
}

/* ---------- Soli pa solim ---------- */
const JAUNS_SOLIS = /^(Pārbaudi sevi|Uzdevumi|Piemēr|Pārbaudes darb|Praktiski|Eksperiments|Atkārtojums)/;

function soli(el: HTMLElement, terms: string[], gatavs: () => void, nodNos: string): void {
  const galv = el.querySelector(':scope > .galvenais');
  const rez = el.querySelector(':scope > .pasparb');
  const grupas: { nos: string; bloki: Element[] }[] = [];
  let gar = 0;
  for (const b of [...el.children]) {
    if (b === galv || b === rez) continue;
    const teksts = b.textContent || '';
    const sakasTrekni = b.tagName === 'P' && b.innerHTML.startsWith('<strong>');
    if (
      !grupas.length ||
      b.tagName === 'H4' ||
      b.classList.contains('sim-piemers') ||
      (sakasTrekni && (gar > 350 || JAUNS_SOLIS.test(teksts)))
    ) {
      const nos =
        b.tagName === 'H4'
          ? teksts
          : b.classList.contains('sim-piemers')
            ? 'Simulācija'
            : sakasTrekni
              ? b.querySelector('strong')!.textContent!.replace(/[.:]$/, '')
              : 'Teorija';
      grupas.push({ nos: nos.length > 40 ? 'Teorija' : nos, bloki: [] });
      gar = 0;
    }
    if (b.tagName === 'H4') b.remove();
    else {
      grupas.at(-1)!.bloki.push(b);
      gar += teksts.length;
    }
  }
  const soli = grupas.filter((g) => g.bloki.length);
  if (!soli.length) return gatavs();

  const kastes = soli.map((g) => {
    const k = document.createElement('section');
    k.className = 'solis';
    g.bloki.forEach((b) => k.appendChild(b));
    if (!k.querySelector('.jaut')) k.appendChild(autoJautajums(k, terms));
    return k;
  });
  // katram solim bez attēla vai simulācijas – vizualizācija pēc soļa teksta vai nodarbības tēmas
  const vizi = kastes.map((k) => {
    if (k.querySelector('.sim-piemers, .phet, .phet-ramis, iframe, img')) return null;
    const v = izvelies(k.textContent || '', nodNos);
    if (!v) return null;
    const box = document.createElement('div');
    box.className = 'viz';
    box.dataset.viz = v.id;
    k.insertBefore(box, [...k.children].find((b) => b.matches('.jaut') || b.querySelector('.jaut')) ?? null);
    return { box, v, tirit: null as CleanupFn | null };
  });
  // darbojas tikai redzamā soļa vizualizācija
  const vizuRadit = (i: number) =>
    vizi.forEach((z, j) => {
      if (!z) return;
      if (j === i && !z.tirit) z.tirit = mountMiniVelak(z.v.ielade, z.box, z.v.sakums);
      if (j !== i && z.tirit) (z.tirit(), (z.tirit = null));
    });
  tirit.push(() => vizuRadit(-1));
  const virs = document.createElement('div');
  virs.className = 'solis-virs';
  const nav = document.createElement('div');
  nav.className = 'soli-nav';
  nav.innerHTML = '<button type="button" class="btn">Atpakaļ</button><button type="button" class="btn primary">Tālāk</button>';
  const [atp, tal] = nav.querySelectorAll('button');
  el.insertBefore(virs, galv ? galv.nextSibling : el.firstChild);
  kastes.forEach((k) => el.insertBefore(k, rez));
  el.insertBefore(nav, rez);

  let i = 0;
  const izdarits = (k: HTMLElement) => [...k.querySelectorAll('.jaut')].every((j) => j.matches('.zinu, .nezinu'));
  const radit = () => {
    kastes.forEach((k, j) => (k.hidden = j !== i));
    vizuRadit(i);
    virs.innerHTML = `<small class="muted">Solis ${i + 1} no ${kastes.length}</small><h3>${esc(soli[i].nos)}</h3>${josla((i + 1) / kastes.length)}`;
    atp.hidden = i === 0;
    const ok = izdarits(kastes[i]);
    tal.disabled = !ok;
    tal.hidden = i === kastes.length - 1;
    tal.textContent = ok ? 'Tālāk' : 'Atbildi uz jautājumu, lai turpinātu';
    if (rez) (rez as HTMLElement).hidden = i !== kastes.length - 1;
    if (i === kastes.length - 1 && ok) gatavs();
  };
  atp.onclick = () => {
    i--;
    radit();
    virs.scrollIntoView({ behavior: 'smooth' });
  };
  tal.onclick = () => {
    i++;
    radit();
    virs.scrollIntoView({ behavior: 'smooth' });
  };
  el.addEventListener('atbildets', radit);
  radit();
}

// Automātisks pašpārbaudes jautājums solim: tukšā vieta trekninātam terminam vai skaitlim
function autoJautajums(k: HTMLElement, terms: string[]): HTMLElement {
  const li = document.createElement('div');
  li.className = 'jaut';
  const tirs = k.cloneNode(true) as HTMLElement;
  tirs.querySelectorAll('.katex, .formula-blk, button, .risin, .jaut').forEach((x) => x.remove());
  tirs.querySelectorAll('p > strong:first-child').forEach((x) => /\.$/.test(x.textContent || '') && x.remove());
  const teikumi = [...tirs.querySelectorAll('p, li, td')].flatMap((e) =>
    (e.textContent || '')
      .replace(/\(\d+\)/g, '')
      .split(/(?<=[.!?])\s+(?=[A-ZĀČĒĢĪĶĻŅŠŪŽ])/)
      .map((t) => t.trim()),
  );
  const sim = !!k.querySelector('.sim-piemers, .phet, .phet-ramis');
  let jaut = '',
    pareiza = '',
    varianti: string[] = [];

  const kandidati = (sim ? [] : [...tirs.querySelectorAll('strong')])
    .map((s) => (s.textContent || '').trim())
    .filter((t) => t.length > 2 && t.length <= 40 && t.split(' ').length <= 4 && !/[.:!?]$/.test(t));
  for (const t of kandidati) {
    const s = teikumi.find((x) => x.includes(t) && x.length > t.length + 15 && x.length < 240);
    const citi = jaukt(terms.filter((x) => x.toLowerCase() !== t.toLowerCase())).slice(0, 2);
    if (s && citi.length === 2) {
      jaut = s.replace(t, '_____');
      pareiza = t;
      varianti = jaukt([t, ...citi]);
      break;
    }
  }
  if (!jaut && !sim) {
    const s = teikumi.find((x) => /\d/.test(x) && x.length > 25 && x.length < 220);
    const m = s?.match(/\d+(?:,\d+)?/);
    if (s && m) {
      const n = parseFloat(m[0].replace(',', '.'));
      const gads = Number.isInteger(n) && n > 1500 && n < 2100;
      const f = (x: number) => String(+x.toFixed(3)).replace('.', ',');
      jaut = s.replace(m[0], '_____');
      pareiza = m[0];
      varianti = jaukt([m[0], ...(gads ? [n - 20, n + 30] : [n * 2, n / 2]).map(f)]);
    }
  }
  if (!jaut) {
    li.innerHTML = sim
      ? '<p><b>Pārbaudi sevi:</b> vai izpildīji piemēru simulācijā un rezultāts sakrita ar aprēķinu?</p><div class="jaut-pogas"><button type="button" class="btn sm ok-b">Jā, sakrita</button><button type="button" class="btn sm">Nesakrita</button></div>'
      : '<p><b>Pārbaudi sevi:</b> vai vari ar saviem vārdiem izstāstīt šo soli?</p><div class="jaut-pogas"><button type="button" class="btn sm ok-b">Jā, varu</button><button type="button" class="btn sm">Vēl neskaidrs</button></div>';
    li.querySelectorAll('button').forEach(
      (b, j) =>
        (b.onclick = () => {
          li.classList.add(j === 0 ? 'zinu' : 'nezinu');
          li.querySelector('.jaut-pogas')!.innerHTML = j === 0 ? '<span class="ok">Lieliski!</span>' : 'Izlasi soli vēlreiz.';
          li.dispatchEvent(new Event('atbildets', { bubbles: true }));
        }),
    );
    return li;
  }
  li.innerHTML =
    `<p><b>Pārbaudi sevi:</b> ${esc(jaut)}</p><div class="jaut-pogas">` +
    varianti.map((v) => `<button type="button" class="btn sm variants">${esc(v)}</button>`).join('') +
    '</div>';
  li.querySelectorAll<HTMLButtonElement>('.variants').forEach(
    (b) =>
      (b.onclick = () => {
        const ok = b.textContent === pareiza;
        li.classList.add(ok ? 'zinu' : 'nezinu');
        li.querySelector('.jaut-pogas')!.innerHTML =
          `<span class="${ok ? 'ok' : 'no'}">${ok ? 'Pareizi!' : 'Nepareizi.'}</span> Atbilde: <strong>${esc(pareiza)}</strong>`;
        li.dispatchEvent(new Event('atbildets', { bubbles: true }));
      }),
  );
  return li;
}

/* ---------- Galvenais ---------- */
function galvenais(el: HTMLElement): void {
  const merkis = [...el.querySelectorAll('p')].find((p) => p.textContent?.startsWith('Mērķis.'));
  const kops = [...el.querySelectorAll('h4')].find((h) => h.textContent === 'Kopsavilkums')?.nextElementSibling;
  if (merkis) {
    const box = document.createElement('div');
    box.className = 'galvenais';
    box.innerHTML =
      `<b>Galvenais:</b> ${esc(merkis.textContent!.replace('Mērķis.', '').trim())}` +
      (kops?.tagName === 'UL' ? `<ul>${kops.innerHTML}</ul>` : '');
    merkis.replaceWith(box);
    el.prepend(box);
  }
  // teorijas rindkopām bez treknraksta: pirmais teikums treknrakstā
  el.querySelectorAll<HTMLParagraphElement>(':scope > p').forEach((p) => {
    if (p.children.length || (p.textContent || '').length < 60) return;
    p.innerHTML = p.innerHTML.replace(/^(.+?[.!?])(?=\s+[A-ZĀČĒĢĪĶĻŅŠŪŽ]|$)/, '<strong>$1</strong>');
  });
}

/* ---------- Viktorīna ---------- */
const jaukt = <T>(a: T[]): T[] =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map((x) => x[1]);

/** Pievieno atbildei salīdzinājumu ar pazīstamu lietu (ja atbildē ir skaitlis ar mērvienību). */
function pasaule(kur: HTMLElement, atbilde: string): void {
  const t = salidzini(atbilde.replace(/<[^>]+>/g, ''));
  if (t) kur.insertAdjacentHTML('beforeend', `<span class="pasaule"><b>Pasaulē:</b> ${esc(t)}</span>`);
}

export function viktorina(el: HTMLElement, _pool: string[], meginajumiSkaitlim = 2): void {
  // "Pārbaudi sevi. (1) … (2) …" rindkopas sadala atsevišķos jautājumos
  el.querySelectorAll('p').forEach((p) => {
    if (!/^Pārbaudi sevi\./.test(p.textContent || '') || !p.querySelector('.atb')) return;
    const dalas = p.innerHTML
      .replace(/<strong>Pārbaudi sevi\.<\/strong>/, '')
      .split(/\(\d+\)\s*/)
      .filter((x) => x.trim());
    const ol = document.createElement('ol');
    ol.innerHTML = dalas.map((d) => `<li>${d}</li>`).join('');
    const h = document.createElement('p');
    h.innerHTML = '<strong>Pārbaudi sevi</strong>';
    p.replaceWith(h, ol);
  });

  // "Uzdevumi ar atbildēm" / "Piemēri": risinājums aiz pogas
  el.querySelectorAll('ol').forEach((ol) => {
    const prev = ol.previousElementSibling;
    if (!prev?.classList.contains('galvenais') && !/^(Uzdevumi ar atbildēm|Pārbaudes darba paraugs|Piemēri)/.test(prev?.textContent || ''))
      return;
    ol.querySelectorAll('li').forEach((li) => {
      if (li.querySelector('.atb')) return;
      const m = li.innerHTML.match(/^([\s\S]+?:)\s([\s\S]+)$/);
      if (!m) return;
      li.innerHTML = `${m[1]} <button type="button" class="btn sm">Rādīt risinājumu</button><span class="risin" hidden>${m[2]}</span>`;
      const b = li.querySelector('button')!;
      b.onclick = () => {
        b.remove();
        li.querySelector<HTMLElement>('.risin')!.hidden = false;
        pasaule(li, m[2]);
      };
    });
  });

  const jaut = [...el.querySelectorAll('li')].filter((li) => li.querySelector('.atb'));
  if (!jaut.length) return;
  const rez = document.createElement('p');
  rez.className = 'pasparb';
  let pareizi = 0,
    atbildeti = 0;
  const skaits = () =>
    (rez.innerHTML =
      `Pareizi: <b>${pareizi}</b> no ${jaut.length}` +
      (atbildeti === jaut.length ? `<i class="sep"></i>${pareizi === jaut.length ? 'Lieliski!' : 'Atkārto sarkanos jautājumus'}` : ''));

  jaut.forEach((li) => {
    // visas atbildes iekavās (var būt vairākas vienā jautājumā)
    const atbEls = [...li.querySelectorAll('.atb')];
    const pilna = atbEls.map((x) => x.textContent!.replace(/^\(|\.\)$/g, '')).join('; ');
    atbEls.forEach((x) => x.remove());
    li.classList.add('jaut');
    const box = document.createElement('div');
    box.className = 'jaut-pogas';
    li.appendChild(box);
    const beigt = (ok: boolean) => {
      atbildeti++;
      if (ok) pareizi++;
      li.classList.add(ok ? 'zinu' : 'nezinu');
      li.dispatchEvent(new Event('atbildets', { bubbles: true }));
      box.innerHTML = `<span class="${ok ? 'ok' : 'no'}">${ok ? 'Pareizi!' : 'Nepareizi.'}</span> Atbilde: <strong>${esc(pilna)}</strong>`;
      pasaule(box, pilna);
      skaits();
    };

    const jaNe = /^(Jā|Nē)(?=[,.\s]|$)/.exec(pilna);
    if (jaNe && atbEls.length === 1) {
      box.innerHTML = '<button type="button" class="btn sm variants">Jā</button><button type="button" class="btn sm variants">Nē</button>';
      box.querySelectorAll('button').forEach((b) => (b.onclick = () => beigt(b.textContent === jaNe[1])));
      return;
    }
    // rakstīta atbilde: skaitļi (ar vienībām, "m = …", izteiksmēm) un/vai vārdi
    const skaitliska = tikaiSkaitliska(pilna);
    const dalas = gaidamie(pilna).length;
    const padoms = skaitliska
      ? dalas > 1
        ? `Ieraksti ${dalas} atbildes, atdali ar ;`
        : 'Tava atbilde, piem. 12,5 vai 0,2 · 900'
      : 'Uzraksti savu atbildi';
    box.innerHTML = `<textarea rows="${skaitliska ? 1 : 2}" placeholder="${padoms}"></textarea><button type="button" class="btn sm">Pārbaudīt</button>`;
    const ta = box.querySelector('textarea')!;
    let meginajumi = 0;
    const parbaudit = () => {
      if (!ta.value.trim()) return ta.focus();
      if (parbaude(ta.value, pilna)) return beigt(true);
      if (skaitliska) {
        if (++meginajumi < meginajumiSkaitlim) {
          ta.value = '';
          ta.placeholder = 'Nav pareizi. Mēģini vēlreiz';
          return ta.focus();
        }
        return beigt(false);
      }
      box.innerHTML =
        `Tava atbilde: <em>${esc(ta.value.trim())}</em><br>Pareizā atbilde: <strong>${esc(pilna)}</strong><br>` +
        '<span class="muted">Vai tava atbilde nozīmē to pašu?</span> <button type="button" class="btn sm ok-b">Jā</button><button type="button" class="btn sm">Nē</button>';
      box.querySelectorAll('button').forEach((b, k) => (b.onclick = () => beigt(k === 0)));
    };
    box.querySelector('button')!.onclick = parbaudit;
    ta.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        parbaudit();
      }
    };
  });
  skaits();
  el.appendChild(rez);
}

/* ---------- Simulācija ar piemēru ---------- */
// [atslēgvārdi, 'app' | PhET nosaukums, id, piemērs]
const SIM: [RegExp, string, string, string][] = [
  // jaunās lietotnes simulācijas (src/simulacijas) – precīzākie atslēgvārdi pirmie
  [
    /gāzes darb|pirmais termodinamikas|adiabāt|izoproces|iekšējā enerģij/i,
    'app',
    'gaze-cilindra',
    'Izvēlies izobārisku procesu: 1 mol, 300 K, 10 L → 20 L. Gāzes darbs A = νRΔT ≈ 2493 J. Pārbaudi simulācijā un salīdzini Q ar ΔU + A.',
  ],
  [
    /gāzu likum|izoterm|izobār|izohor|molekulāri kinētisk|ideāl\S* gāze|stāvokļa vienādojum/i,
    'app',
    'gaze',
    'Iestati 1 mol, 300 K un 24,9 L. Pēc pV = νRT spiedienam jābūt ap 100 kPa. Divkāršo temperatūru – kā mainās spiediens? (Divkāršojas.)',
  ],
  [
    /mitrum|piesātināt|nokrišņ|kondensāc/i,
    'app',
    'mitrums',
    'Iestati 20 °C un 10 g/m³: φ ≈ 58 %. Pazemini temperatūru līdz 5 °C – kas notiek? (Tvaiks kondensējas, veidojas rasa.)',
  ],
  [
    /kulona|kondensator|kapacitāt|elektriskā lauka|dielektriķ|vadītāji elektriskajā/i,
    'app',
    'elektriskais-lauks',
    'Iestati q₁ = 2 μC, q₂ = 3 μC un r = 30 cm. Pēc Kulona likuma F = 0,6 N. Palielini attālumu 2 reizes – cik reizes samazinās spēks? (4 reizes.)',
  ],
  [
    /(?<!gaismas )spiedien|savienot|hidraul/i,
    'app',
    'spiediens',
    'Hidrauliskajā celtnī iestati F₁ = 600 N, S₁ = 200 cm², S₂ = 4000 cm². Aprēķini F₂ = F₁·S₂/S₁ = 12 000 N un pārbaudi.',
  ],
  [
    /svir|trīs(is|i)\b|spēka moment/i,
    'app',
    'svira',
    'Uz sviras kreisajā pusē 4 kg 1 m attālumā. Kur jāliek 2 kg labajā pusē, lai būtu līdzsvars? (2 m attālumā.)',
  ],
  [
    /siltuma bilanc|siltuma daudzuma mērīš|jaukti siltuma/i,
    'app',
    'bilance',
    'Sajauc 1 kg 80 °C ūdens ar 1 kg 20 °C ūdens. Aprēķini kopējo temperatūru (50 °C) un pārbaudi simulācijā.',
  ],
  [
    /izplešan/i,
    'app',
    'izplesanas',
    'Sildi 1 m alumīnija stieni par 100 °C. Pēc Δl = α·l₀·Δt pagarinājums ir 2,3 mm. Uz kuru pusi liecas alumīnija–tērauda bimetāls?',
  ],
  [
    /siltumvadīš|siltuma pārnes|konvekc/i,
    'app',
    'siltumvadisana',
    'Sildi vara un stikla stieni. Kurā naglas nokrīt ātrāk? (Varā – tas labāk vada siltumu.)',
  ],
  [
    /kušan|vārīš|sacietē|siltuma daudzum|siltumietilp|fāzu pāre|kristālisk|amorf|siltuma procesu grafik/i,
    'app',
    'sildisana',
    'Sildi 1 kg ledus no −20 °C ar 2000 W. Aprēķini kušanai vajadzīgo siltumu Q = λm = 334 kJ un pārbaudi formulu panelī.',
  ],
  [
    /oma likum|drošinātāj|avota jauda|maiņstrāv|pretestība maiņstrāvas/i,
    'app',
    'circuit',
    'Saslēdz 6 V avotu un 12 Ω rezistoru. Pēc Oma likuma I = U/R = 0,5 A. Pārbaudi ar ampērmetru.',
  ],
  [/otrā likuma|berz/i, 'app', 'newton', 'Iestati F = 20 N, berzi 6 N, m = 4 kg. Aprēķini a = (F − Fb)/m = 3,5 m/s² un pārbaudi.'],
  [/ceļa grafik/i, 'app', 'motion', 'Iestati v₀ = 2 m/s un a = 0. Kāds izskatās ceļa grafiks? (Taisne.)'],
  [
    /brīv\S* kriš|sviedien/i,
    'app',
    'freefall',
    'Iestati h = 45 m un g = 9,81 m/s². Vispirms aprēķini t = √(2h/g) ≈ 3,0 s, tad palaid simulāciju un pārbaudi.',
  ],
  [
    /slīp\S* plakn/i,
    'app',
    'incline',
    'Iestati α = 30° un μ = 0,2. Aprēķini a = g(sin α − μ cos α) ≈ 3,2 m/s² un salīdzini ar simulāciju.',
  ],
  [
    /svārst(s|a|u)\b|svārstību periods|svārstības\. period|matemātisk/i,
    'app',
    'pendulum',
    'Iestati L = 1 m. Pēc T = 2π√(L/g) periods ≈ 2,0 s. Palielini L četras reizes: kā mainās T? (Divkāršojas.)',
  ],
  [/Keplera/i, 'keplers-laws', '', 'Novēro, kur planēta kustas ātrāk: perihēlijā vai afēlijā? Salīdzini ar otro Keplera likumu.'],
  [
    /sadurs|impuls/i,
    'collision-lab',
    '',
    'Saduri 1 kg bumbu ar 2 m/s pret 1 kg bumbu mierā. Pārbaudi, ka kopējais impulss pirms un pēc ir 2 kg·m/s.',
  ],
  [
    /huka|elastīb/i,
    'hookes-law',
    '',
    'Iestati atsperes stingumu k = 200 N/m un spēku 10 N. Pēc Huka likuma pagarinājums Δl = F/k = 5 cm. Pārbaudi.',
  ],
  [/arhimēd|peld/i, 'buoyancy', '', 'Iegremdē 1 L tilpuma bloku ūdenī. Arhimēda spēks F = ρgV ≈ 10 N. Pārbaudi ar dinamometru simulācijā.'],
  [/lielu ātrumu|elementārdaļ|fundamentāl|pauli/i, '', '', ''],
  [
    /elektrizāc|lādēt|lādiņ|elektrostat|elektriskais lauks/i,
    'balloons-and-static-electricity',
    '',
    'Paberzē balonu pret džemperi un pietuvini sienai. Kāpēc balons pielīp? (Lādiņi sadalās, pretēji lādiņi pievelkas.)',
  ],
  [
    /siltumstarojum|luminisc/i,
    'blackbody-spectrum',
    '',
    'Iestati Saules temperatūru 5800 K: maksimums ap 500 nm. Samazini līdz 3000 K: kur pārvietojas maksimums? (Uz IS pusi.)',
  ],
  [
    /radioakt|pussabrukš|kodol|izotop|nuklon/i,
    'build-a-nucleus',
    '',
    'Uzbūvē kodolu ar 2 protoniem un 2 neitroniem (hēlijs). Pievieno vēl neitronus: kad kodols kļūst nestabils?',
  ],
  [
    /atom|spektr|Bora (teorij|model|postul)|fotoefekt|kvant|lāzer|rentgen|elektron/i,
    'models-of-the-hydrogen-atom',
    '',
    'Izvēlies Bora modeli un apstaro atomu. Kura pāreja dod sarkano līniju 656 nm? (3 → 2.)',
  ],
  [
    /interferenc|difrakc|polariz|hologr/i,
    'wave-interference',
    '',
    'Ieslēdz divas spraugas ar gaismu. Samazini attālumu starp spraugām: kā mainās joslu platums? (Pieaug.)',
  ],
  [
    /lēc|spoguļ|attēls\b|acs\b|teleskop|mikroskop|lupa/i,
    'geometric-optics',
    '',
    'Novieto priekšmetu 2F attālumā no lēcas. Attēls ir tikpat liels un apgriezts. Pārbaudi ar lēcas formulu.',
  ],
  [
    /krās/i,
    'app',
    'krasas',
    'Ieslēdz sarkano un zaļo lampu pa 100 %, zilo izslēdz. Kādu krāsu redz acs? (Dzeltenu.) Tad pieliec zilu filtru — kas notiek? (Kļūst tumšs.)',
  ],
  [
    /lauš|atstaroš|gaism|dispersij|prizm/i,
    'app',
    'refraction',
    'Iestati n₁ = 1, n₂ = 1,5 un α = 30°. Pēc Snella likuma β ≈ 19,5°. Pārbaudi simulācijā.',
  ],
  [
    /kontūr/i,
    'circuit-construction-kit-ac',
    '',
    'Uzlādē kondensatoru un pieslēdz spoli. Novēro, kā enerģija svārstās starp kondensatoru un spoli.',
  ],
  [
    /magnēt|indukc|ģenerator|transformator|motor/i,
    'faradays-electromagnetic-lab',
    '',
    'Kustini magnētu caur spoli un novēro spuldzīti. Kad strāva rodas un kad ne? (Tikai kustoties.)',
  ],
  [
    /elektr|strāv|spriegum|pretestīb|slēgum|lādiņ/i,
    'app',
    'circuit',
    'Saslēdz 6 V avotu un 12 Ω rezistoru. Pēc Oma likuma I = U/R = 0,5 A. Pārbaudi ar ampērmetru.',
  ],
  [
    /gravitāc|pavadoņ|orbīt|kosmisk|ķermeņa svar|bezsvar/i,
    'gravity-and-orbits',
    '',
    'Izslēdz gravitāciju un novēro, kā Zeme aiziet taisni. Ieslēdz atpakaļ: gravitācija ir centrtieces spēks.',
  ],
  [
    /enerģij|mehānisk\S* darb|jauda|lietderīb/i,
    'energy-skate-park-basics',
    '',
    'Palaid skeitbordistu no 5 m augstuma. Pēc v = √(2gh) apakšā ātrums ≈ 10 m/s. Pārbaudi ar ātruma mērītāju.',
  ],
  [
    /ņūton\S* likum|spēk(s|a|i|u)\b|berz|inerc/i,
    'app',
    'newton',
    'Iestati F = 20 N, berzi 6 N, m = 4 kg. Aprēķini a = (F − Fb)/m = 3,5 m/s² un salīdzini.',
  ],
  [
    /paātrin|kustīb|ātrum|pārvietojum|ceļ/i,
    'app',
    'motion',
    'Iestati v₀ = 0 un a = 2 m/s². Pēc 5 s ātrumam jābūt 10 m/s un ceļam 25 m. Pārbaudi.',
  ],
  [/skaņ|vil(ņ|n)|frekvenc|svārstīb/i, 'app', 'waves', 'Iestati f = 2 Hz un v = 4 m/s. Viļņa garums λ = v/f = 2 m. Pārbaudi simulācijā.'],
  [
    /siltum|temperatūr|kušan|iztvaik|vārīš|kurināmais|izplešan|vielas uzbūv/i,
    'states-of-matter-basics',
    '',
    'Sildi ūdeni un novēro molekulas. Kas notiek ar to kustību, kad temperatūra pieaug? (Tā kļūst ātrāka.)',
  ],
  [/blīvum|masa|tilpum/i, 'density', '', 'Novieto 5 kg bloku ūdenī un nolasi tilpumu. Aprēķini ρ = m/V un pārbaudi, vai bloks peld.'],
  [
    /zvaigzn|galakt|visum|planēt|Saule/i,
    'gravity-and-orbits',
    '',
    'Palielini Saules masu divreiz. Kā mainās Zemes orbīta? (Tā kļūst mazāka un ātrāka.)',
  ],
];

function simulacija(el: HTMLElement, teksts: string): void {
  const nos = teksts.split('\n')[0];
  if (/kopsavilkums|pārbaudes darbs/i.test(nos)) return;
  const s = SIM.find(([re]) => re.test(nos));
  if (!s || !s[1]) return;
  const [, kur, id, piemers] = s;
  const box = document.createElement('div');
  box.className = 'sim-piemers';
  box.innerHTML =
    `<h4>Simulācija ar piemēru</h4><p>${esc(piemers)}</p>` +
    (kur === 'app'
      ? `<button type="button" class="btn sm">Atvērt simulāciju</button> <a class="btn sm" href="#/simulacijas/${id}">Pilnā ekrānā</a><div class="nod-sim"></div>`
      : `<button type="button" class="btn sm phet" data-sim="${kur}">Atvērt simulāciju</button>`);
  el.appendChild(box);
  const sim = sims.find((x) => x.id === id);
  if (kur !== 'app' || !sim) return;
  // simulācija atveras turpat nodarbībā; maksas simulācijām paliek tikai saite uz to lapu (tur ir Pro aicinājums)
  const poga = box.querySelector('button')!;
  if (isSimLocked(sim)) return poga.remove();
  poga.onclick = () => {
    poga.remove();
    tirit.push(mountMini(sim, box.querySelector<HTMLElement>('.nod-sim')!, sakums(nos)));
  };
}

// kurā režīmā simulācija atveras konkrētajā nodarbībā (lieto tikai tos lielumus, kas simulācijai ir)
const SAKUMS: [RegExp, Record<string, string>][] = [
  [/hidraul/i, { rezims: 'hidraulika' }],
  [/šķidrum|savienot/i, { rezims: 'skidrums' }],
  [/konvekc/i, { rezims: 'konvekcija' }],
  [/kondensator|kapacitāt|lauka enerģij/i, { rezims: 'kond' }],
  [/amorf/i, { viela: 'stikls' }],
  [/adiabāt/i, { proc: 'adiabat' }],
];
const sakums = (nos: string) => Object.assign({}, ...SAKUMS.filter(([re]) => re.test(nos)).map(([, v]) => v));

// atvērto simulāciju apturēšana, pārejot uz citu lapu
let tirit: CleanupFn[] = [];
const tiritVisu = () => {
  tirit.forEach((f) => f());
  tirit = [];
};

/** Nodarbības, kurās atveras dotā lietotnes simulācija: [saite, nosaukums]. */
export async function nodarbibasArSim(simId: string): Promise<[string, string][]> {
  const visas = await Promise.all(
    KURSI.map(async ([id]) =>
      sadali(await faili[`../kursi/${id}.md`]()).nodarbibas.map((n, j): [string, string, string] => [id, String(j), n.nos + '\n' + n.md]),
    ),
  );
  return visas
    .flat()
    .filter(([, , t]) => {
      const nos = t.split('\n')[0];
      const s = SIM.find(([re]) => re.test(nos));
      return s?.[2] === simId && s[1] === 'app' && !/kopsavilkums|pārbaudes darbs/i.test(nos) && !/\[PhET/.test(t);
    })
    .map(([id, j, t]) => [`#/kurss/${id}/${j}`, `${id} · ${t.split('\n')[0]}`]);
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
          '</div></section>',
      )
      .join('');
}

export const renderKursiView: ViewFn = (root, params = []) => {
  tiritVisu();
  const [id, nr] = params;
  const kurss = KURSI.find((k) => k[0] === id);
  const ielade = faili[`../kursi/${id}.md`];
  if (!kurss || !ielade) return saraksts(root);

  root.innerHTML = '<p class="muted">Ielādē…</p>';
  ielade().then(async (md) => {
    const { ievads, nodarbibas } = sadali(md);
    const terms = [
      ...new Set(
        [...md.matchAll(/\*\*([^*]{3,40}?)\*\*/g)].map((m) => m[1].trim()).filter((t) => t.split(' ').length <= 4 && !/[.:!?]$/.test(t)),
      ),
    ];
    const pool = [...new Set([...md.matchAll(/\(([^()]{1,120})\.\)/g)].map((m) => m[1]).filter((x) => !/\d/.test(x)))];
    const prog = lasa();
    const i = nr === undefined ? -1 : +nr;
    const n = nodarbibas[i];
    const virsr = `<div class="crumbs"><a href="#/kurss">Nodarbības</a> / <a href="#/kurss/${id}">${id} ${esc(kurss[2])}</a></div>`;

    if (!n) {
      store.visit({ route: 'kurss', title: `${id} ${kurss[2]}` });
      const nakamais = Math.max(
        0,
        nodarbibas.findIndex((_, j) => !prog.includes(`${id}/${j}`)),
      );
      const d = cikPabeigts(id);
      const visi = nodarbibas.length === d;
      const merkis = ievads.match(/Temata mērķis:\s*(.+)/);
      root.innerHTML =
        virsr +
        `<div class="page-head"><h1>${esc(kurss[2])}</h1>${josla(d / nodarbibas.length)}<p class="muted">${d} no ${nodarbibas.length} nodarbībām pabeigtas</p></div>` +
        `<a class="card link glow tagad" href="#/kurss/${id}/${nakamais}"><small class="muted">${visi ? 'Viss pabeigts. Atkārto' : d ? 'Turpini' : 'Sāc ar'}</small><h2>${esc(nodarbibas[nakamais].nos)}</h2><span class="btn primary">${d ? 'Turpināt' : 'Sākt'}</span></a>` +
        `<details class="card nod-drop"><summary>Visas nodarbības (${nodarbibas.length})</summary>` +
        `<ol class="nod-list">${nodarbibas
          .map(
            (x, j) =>
              `<li><a class="card link${prog.includes(`${id}/${j}`) ? ' gatavs' : ''}" href="#/kurss/${id}/${j}">${esc(x.nos)}</a></li>`,
          )
          .join('')}</ol></details>` +
        (merkis ? `<p class="muted"><b>Mērķis:</b> ${esc(merkis[1])}</p>` : '');
      return;
    }

    store.visit({ route: 'kurss', title: n.nos });
    const atpakal = i > 0 ? `<a class="btn" href="#/kurss/${id}/${i - 1}">Iepriekšējā</a>` : '<span></span>';
    root.innerHTML =
      virsr +
      `<select class="nod-izvele" aria-label="Izvēlies nodarbību">${nodarbibas
        .map((x, j) => `<option value="${j}"${j === i ? ' selected' : ''}>${prog.includes(`${id}/${j}`) ? '✓ ' : ''}${esc(x.nos)}</option>`)
        .join('')}</select>` +
      `<div class="page-head"><h1>${esc(n.nos)}</h1><p class="muted">Nodarbība ${i + 1} no ${nodarbibas.length}</p>${josla((i + 1) / nodarbibas.length)}</div>` +
      `<article class="card kurss-teksts">${await html(n.md)}</article>` +
      `<div class="lesson-nav">${atpakal}<button type="button" class="btn primary" id="pabeigt" hidden>${
        i < nodarbibas.length - 1 ? 'Pabeigt un turpināt' : 'Pabeigt tematu'
      }</button></div>`;
    root.querySelector<HTMLSelectElement>('.nod-izvele')!.onchange = (e) =>
      (location.hash = `#/kurss/${id}/${(e.target as HTMLSelectElement).value}`);
    const pabeigtPoga = root.querySelector<HTMLButtonElement>('#pabeigt')!;
    interaktivs(root.querySelector('.kurss-teksts')!, pool, terms, n.nos + '\n' + n.md, () => (pabeigtPoga.hidden = false));
    root.querySelector<HTMLButtonElement>('#pabeigt')!.onclick = () => {
      pabeigt(`${id}/${i}`);
      toast('Nodarbība pabeigta');
      location.hash = i < nodarbibas.length - 1 ? `#/kurss/${id}/${i + 1}` : `#/kurss/${id}`;
    };
  });
  return tiritVisu;
};
