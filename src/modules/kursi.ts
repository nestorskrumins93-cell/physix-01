// Nodarbības no Claude Docs dokumentiem (src/kursi/*.md)
import { icon } from '../core/icons';
import { $, $$, esc, meklet, mekletajs, shuffle, store } from '../core/store';
import { type Joma, JOMAS, KLASES, KURSI } from '../data/kursi-saraksts';
import type { CleanupFn, ViewFn } from '../types';
import { isSimLocked } from './paywall';
import { sims } from './sims';
import { izvelies } from '../vizualizacijas/karte';
import { mountMini, mountMiniVelak } from '../vizualizacijas/mini';
import { salidzini } from './pasaule';
import { gaidamie, parbaude, tikaiSkaitliska } from './atbildes';
import {
  bosaCels,
  cikPabeigts,
  finiss,
  kronis,
  pabeigtNodarbibu,
  planeta,
  reakcija,
  skan,
  skanasPoga,
  temataZvaigznes,
  zvaigznes,
  zvaigznesPar,
  zvRinda,
} from './spele';

export const faili = import.meta.glob('../kursi/*.md', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;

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

export const nodarbibas = async (id: string) => sadali(await faili[`../kursi/${id}.md`]()).nodarbibas;

export const bibliotekas = () => Promise.all([import('katex'), import('marked'), import('katex/dist/katex.min.css')]);

// Markdown -> HTML; $$...$$ ar KaTeX; atbildes iekavās (ar punktu beigās) paslēptas, arī "(J/(mol·K).)"
export async function html(md: string, atbildes = true): Promise<string> {
  const [{ default: katex }, { marked }] = await bibliotekas();
  const formulas: string[] = [];
  md = md.replace(/\$\$([^$]+)\$\$/g, (_, f) => {
    formulas.push(katex.renderToString(f, { displayMode: true, throwOnError: false }));
    return `@@F${formulas.length - 1}@@`;
  });
  let h = marked.parse(md) as string;
  h = h.replace(/<p>@@F(\d+)@@<\/p>|@@F(\d+)@@/g, (_, a, b) => `<div class="formula-blk">${formulas[+(a ?? b)]}</div>`);
  if (atbildes) h = h.replace(/\(((?:[^()<>]|\([^()<>]*\)){1,200}\.)\)/g, '<span class="atb">($1)</span>');
  else h = h.replace(/^<p>.*?<\/p>/, (p) => p.replace(/ · /g, '<i class="sep"></i>'));
  // PhET saite -> poga, kas atver simulāciju turpat lapā
  h = h.replace(
    /<a href="https:\/\/phet\.colorado\.edu\/en\/simulations\/([a-z-]+)">(?:<span[^>]*>)?([^<]+)(?:<\/span>)?<\/a>/g,
    '<button type="button" class="btn sm phet" data-sim="$1">Atvērt: $2</button>',
  );
  return h.replace(/<a href="http/g, '<a target="_blank" rel="noopener" href="http');
}

/* ---------- Interaktivitāte nodarbībā ---------- */
function interaktivs(el: HTMLElement, terms: string[], teksts: string, gatavs: () => void): void {
  galvenais(el);
  viktorina(el);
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
const JAUNS_SOLIS = /^(Papilduzdevumi|Pārbaudi sevi|Uzdevumi|Piemēr|Pārbaudes darb|Praktiski|Eksperiments|Atkārtojums)/;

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
  const vizi = kastes.map((k, j) => {
    if (k.querySelector('.sim-piemers, .phet, .phet-ramis, iframe, img')) return null;
    // tikai soļa teksts: automātiskajā jautājumā ir nejauši vārdi no citām nodarbībām
    const v = izvelies(soli[j].bloki.map((b) => b.textContent).join(' '), nodNos);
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
    virs.innerHTML = `<small class="muted">Solis ${i + 1} no ${kastes.length}</small><h3>${esc(soli[i].nos)}</h3>`;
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
    const citi = shuffle(terms.filter((x) => x.toLowerCase() !== t.toLowerCase())).slice(0, 2);
    if (s && citi.length === 2) {
      jaut = s.replace(t, '_____');
      pareiza = t;
      varianti = shuffle([t, ...citi]);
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
      varianti = shuffle([m[0], ...(gads ? [n - 20, n + 30] : [n * 2, n / 2]).map(f)]);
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

/** Pievieno atbildei salīdzinājumu ar pazīstamu lietu (ja atbildē ir skaitlis ar mērvienību). */
function pasaule(kur: HTMLElement, atbilde: string): void {
  const t = salidzini(atbilde.replace(/<[^>]+>/g, ''));
  if (t) kur.insertAdjacentHTML('beforeend', `<span class="pasaule"><b>Pasaulē:</b> ${esc(t)}</span>`);
}

export function viktorina(el: HTMLElement, meginajumiSkaitlim = 2): void {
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
    box.ariaLive = 'polite'; // ekrāna lasītājs izlasa, vai atbilde ir pareiza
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
    box.innerHTML = `<textarea rows="${skaitliska ? 1 : 2}" placeholder="${padoms}" aria-label="Atbilde"></textarea><button type="button" class="btn sm">Pārbaudīt</button>`;
    const ta = box.querySelector('textarea')!;
    let meginajumi = 0;
    const parbaudit = () => {
      if (!ta.value.trim()) return ta.focus();
      if (parbaude(ta.value, pilna)) return beigt(true);
      if (skaitliska) {
        if (++meginajumi < meginajumiSkaitlim) {
          ta.value = '';
          box.insertAdjacentHTML('beforeend', '<span class="no">Nav pareizi. Mēģini vēlreiz.</span>');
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
  // papildus tēmas; tukšā rinda – tēmai nav piemērotas simulācijas
  [/junga modul/i, 'hookes-law', '', 'Iestati atsperes stingumu 200 N/m un spēku 10 N: pagarinājums ir 5 cm. Dubulto stingumu. Kā mainās pagarinājums? (Samazinās 2 reizes.)'],
  [/inerces moment|impulsa moment/i, '', '', ''],
  [/daltona/i, 'app', 'gaze', 'Iestati hēliju un otru gāzi vienādā daudzumā un salīdzini parciālspiedienus. (Tie ir vienādi, un kopā dod maisījuma spiedienu.)'],
  [
    /kirhofa/i,
    'app',
    'circuit',
    'Pieslēdz 12 V avotam paralēli 6 Ω un 12 Ω rezistoru. Zaros plūst 2 A un 1 A, no avota 3 A. Pārbaudi mezglu likumu ar ampērmetru.',
  ],
  [/atvasinājums/i, 'app', 'motion', 'Iestati v₀ = 5 m/s un a = 4 m/s². Pēc atvasinājuma v = 5 + 4t, tātad pēc 3 s ātrums ir 17 m/s. Pārbaudi.'],
  [/integrālis/i, 'app', 'motion', 'Iestati v₀ = 0 un a = 2 m/s². Laukums zem ātruma grafika pēc 5 s ir 5 · 10 / 2 = 25 m. Salīdzini ar ceļu.'],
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
      ? `<button type="button" class="btn sm">Atvērt simulāciju</button> <a class="btn sm" href="/simulacijas/${id}">Pilnā ekrānā</a><div class="nod-sim"></div>`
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
      (await nodarbibas(id)).map((n, j): [string, string, string] => [id, String(j), n.nos + '\n' + n.md]),
    ),
  );
  return visas
    .flat()
    .filter(([, , t]) => {
      const nos = t.split('\n')[0];
      const s = SIM.find(([re]) => re.test(nos));
      return s?.[2] === simId && s[1] === 'app' && !/kopsavilkums|pārbaudes darbs/i.test(nos) && !/\[PhET/.test(t);
    })
    .map(([id, j, t]) => [`/kurss/${id}/${j}`, `${id} · ${t.split('\n')[0]}`]);
}

/* ---------- Skati ---------- */
const bezNumura = (nos: string) => nos.replace(/^\d+\.\s*(nodarbība\.\s*)?/i, '');

/** Infografika: ko nozīmē planētas krāsa, gredzens, izmērs, līnija un kronis. */
function apzimejumi(): string {
  const paraugs: Record<Joma, string> = { M: '8.5', S: '8.4', E: '9.2', O: '8.3', A: '12.7' };
  const zime = (zim: string, nos: string, teksts: string) => `<li><span>${zim}</span><p><b>${nos}</b>${teksts}</p></li>`;
  return (
    '<section class="apzimejumi" aria-label="Kā lasīt karti"><h2>Krāsa ir fizikas joma</h2><p class="muted">Spied uz jomas, lai izceltu tās planētas.</p><div class="jomas">' +
    (Object.keys(JOMAS) as Joma[])
      .map((j) => {
        const temati = KURSI.filter((k) => k[4] === j);
        return `<button type="button" data-joma="${j}" aria-pressed="false">${planeta(paraugs[j], 78)}<b>${JOMAS[j][0]}</b><span>${JOMAS[j][1]}</span><small>${temati.length} temati, ${temati.reduce((a, k) => a + k[3], 0)} nodarbības</small></button>`;
      })
      .join('') +
    '</div><ul>' +
    zime(planeta('9.1', 64), 'Gredzens: 2. daļa', 'Temats turpina to, ko mācījies zemākā klasē.') +
    zime(planeta('8.5', 30) + planeta('8.5', 52), 'Izmērs: garums', 'Jo lielāka planēta, jo vairāk nodarbību.') +
    zime('<svg class="loks" width="46" height="46" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"/><circle class="gaita" cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="35 100"/></svg>', 'Dzeltenā līnija: progress', 'Cik nodarbību jau pabeigts.') +
    zime(`<i class="kronis">${icon('crown', 36)}</i>`, 'Kronis: uzvara', 'Temata boss ir uzvarēts.') +
    '</ul></section>'
  );
}

function saraksts(root: HTMLElement): void {
  store.visit('Nodarbības');
  root.innerHTML =
    '<div class="page-head kosmoss"><h1>Nodarbības</h1><p>Katrs temats ir planēta. Izej tās līmeņus, krāj zvaigznes un uzvari bosu.</p></div>' +
    apzimejumi() +
    mekletajs('Meklēt nodarbību (piem. svārsts, Oma likums, 10.5)') +
    KLASES
      .map(
        (kl) =>
          `<section class="class-section" id="kl${kl.split('.')[0]}"><h2>${kl}</h2><div class="planetas">` +
          KURSI.filter((k) => k[1] === kl)
            .map(
              ([id, , nos, n, joma, turpina]) =>
                `<a href="/kurss/${id}" data-j="${joma}" data-meklet="${esc(`${id} ${nos} ${kl} ${JOMAS[joma][0]}`)}"><span class="orbita" style="--d:${66 + n * 3.5}px"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48"/><circle class="gaita" cx="50" cy="50" r="48" pathLength="100" stroke-dasharray="${(cikPabeigts(id) / n) * 100} 100"/></svg>` +
                `<span>${planeta(id, 66 + n * 3.5)}</span>${kronis(id) ? `<i class="kronis">${icon('crown', 26)}</i>` : ''}</span>` +
                `<b>${id} ${esc(nos)}</b>${turpina ? `<em>2. daļa, turpina ${turpina}</em>` : ''}<small>${icon('star', 13)} ${temataZvaigznes(id, n)} no ${n * 3}</small></a>`,
            )
            .join('') +
          '</div></section>',
      )
      .join('');
  meklet(root);
  // joma izceļ savas planētas; otrs klikšķis atceļ
  const jomas = $$<HTMLButtonElement>('[data-joma]', root);
  jomas.forEach((b) => {
    b.onclick = () => {
      const izvele = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.joma;
      jomas.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.joma === izvele)));
      $$('[data-j]', root).forEach((a) => a.classList.toggle('blava', !!izvele && a.dataset.j !== izvele));
    };
  });
  // nodarbību nosaukumus ielādē tikai, kad sāk meklēt (jāielādē visi temati)
  const lauks = $<HTMLInputElement>('.meklet', root)!;
  const ieladet = async () => {
    const visas = await Promise.all(KURSI.map(async ([id]) => (await nodarbibas(id)).map((n, j) => [`${id}/${j}`, `${id} · ${n.nos}`, n.md])));
    if (!lauks.isConnected) return;
    const sadala = (virsraksts: string, kur: 1 | 2) =>
      `<section class="class-section atrastas"><h2>${virsraksts}</h2><ol class="nod-list">${visas
        .flat()
        .map((n) => `<li data-meklet="${esc(n[kur])}"><a class="card link" href="/kurss/${n[0]}">${esc(n[1])}</a></li>`)
        .join('')}</ol></section>`;
    root.insertAdjacentHTML('beforeend', sadala('Nodarbības', 1) + sadala('Atrasts nodarbības tekstā', 2));
    const [nosaukumi, teksti] = $$('.atrastas', root).map((s) => $$('li', s));
    // nodarbību, kas jau atrasta pēc nosaukuma, otrajā sarakstā neatkārto
    lauks.addEventListener('input', () => teksti.forEach((li, i) => (li.hidden ||= !nosaukumi[i].hidden)));
    lauks.dispatchEvent(new Event('input'));
  };
  lauks.addEventListener('focus', ieladet, { once: true });
}

/** Temata karte: līmeņi uz viļņota ceļa, beigās boss. */
function karte(root: HTMLElement, [id, , nos, n, joma, turpina]: (typeof KURSI)[number], ievads: string, visas: { nos: string }[]): void {
  store.visit(`${id} ${nos}`);
  const irKronis = kronis(id);
  const pirma = visas.findIndex((_, j) => !zvaigznes(`${id}/${j}`));
  const tagad = pirma < 0 ? n : pirma; // n – boss
  const x = (t: number) => 50 + 28 * Math.sin(t * 0.9);
  const linija = (lidz: number) =>
    Array.from({ length: lidz * 10 + 1 }, (_, k) => `${x(k / 10).toFixed(1)},${((k / 10 + 0.5) * 100).toFixed(0)}`).join(' ');
  const limenis = (j: number, cels: string, mezgls: string, teksts: string, klase: string) =>
    `<li class="${klase}${j === tagad ? ' tagad' : ''}${x(j) >= 50 ? ' pa-kreisi' : ''}" style="--x:${x(j).toFixed(1)}%"><a href="${cels}">` +
    `<span class="mezgls">${mezgls}${j === tagad ? '<img src="/logo.svg" alt="Tu esi šeit" />' : ''}</span><span class="uzraksts">${teksts}</span></a></li>`;
  const saite = (k: (typeof KURSI)[number]) => `<a href="/kurss/${k[0]}">${k[0]} ${esc(k[2])}</a>`;
  const talak = KURSI.filter((k) => k[5] === id);
  const merkis = ievads.match(/Temata mērķis:\s*(.+)/);
  root.innerHTML =
    `<div class="page-head kosmoss temats">${planeta(id, 190)}<div><a href="/kurss">Visas planētas</a><h1>${esc(nos)}</h1>` +
    `<p class="skaits"><span>${icon('star', 17)} ${temataZvaigznes(id, n)} no ${n * 3}</span><span>${icon('crown', 18)} ${irKronis ? 'Kronis iegūts' : 'Kronis vēl nav iegūts'}</span></p>` +
    `<p>${JOMAS[joma][0]}. ${turpina ? `Šī ir 2. daļa, sākums: ${saite(KURSI.find((k) => k[0] === turpina)!)}. ` : ''}${talak.length ? `Turpinājums: ${talak.map(saite).join(', ')}.` : ''}</p>` +
    (merkis ? `<p>Mērķis: ${esc(merkis[1])}</p>` : '') +
    `<a class="btn primary" href="${tagad < n ? `/kurss/${id}/${tagad}` : bosaCels(id)}">${tagad < n ? `${tagad ? 'Turpināt' : 'Sākt'}: ${tagad + 1}. līmenis` : 'Cīnīties ar bosu'}</a></div></div>` +
    `<ol class="cels"><svg viewBox="0 0 100 ${(n + 1) * 100}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${linija(n)}"/><polyline class="gaita" points="${linija(tagad)}"/></svg>` +
    visas
      .map((v, j) => {
        const zv = zvaigznes(`${id}/${j}`);
        return limenis(j, `/kurss/${id}/${j}`, String(j + 1), `<b>${esc(bezNumura(v.nos))}</b>${zv ? zvRinda(zv) : ''}`, zv ? 'gatavs' : '');
      })
      .join('') +
    limenis(
      n,
      bosaCels(id),
      planeta(id, 128, irKronis ? 'priecigs' : 'dusmigs') + (irKronis ? `<i class="kronis">${icon('crown', 32)}</i>` : ''),
      `<b>Boss</b><small>${irKronis ? 'Uzvarēts' : id === '11.2' ? 'Trāpi mērķī' : 'Temata pārbaudes darbs'}</small>`,
      'boss',
    ) +
    '</ol>';
}

export const renderKursiView: ViewFn = (root, params = []) => {
  tiritVisu();
  const [id, nr] = params;
  const kurss = KURSI.find((k) => k[0] === id);
  const ielade = faili[`../kursi/${id}.md`];
  if (!kurss || !ielade) {
    saraksts(root);
    const klase = KURSI.find((k) => k[0].startsWith(`${id}.`))?.[1];
    if (klase) store.visit(`Nodarbības: ${klase}`);
    document.getElementById(`kl${id}`)?.scrollIntoView({ behavior: 'instant' }); // /kurss/9 – uzreiz pie 9. klases
    return;
  }

  root.innerHTML = '';
  const cels = location.pathname;
  if (cels === '/kurss/11.2/boss') {
    store.visit('Boss: trāpi mērķī');
    void import('./merkis').then((m) => location.pathname === cels && tirit.push(m.mountMerkis(root)));
    return tiritVisu;
  }
  if (nr !== undefined) void bibliotekas(); // reizē ar tekstu, nevis pēc tā
  ielade().then(async (md) => {
    const { ievads, nodarbibas } = sadali(md);
    const terms = [
      ...new Set(
        [...md.matchAll(/\*\*([^*]{3,40}?)\*\*/g)].map((m) => m[1].trim()).filter((t) => t.split(' ').length <= 4 && !/[.:!?]$/.test(t)),
      ),
    ];
    const i = nr === undefined ? -1 : +nr;
    const n = nodarbibas[i];
    if (!n) {
      karte(root, kurss, ievads, nodarbibas);
      return void bibliotekas(); // nākamais klikšķis parasti atver līmeni
    }

    store.visit(`${bezNumura(n.nos)} · ${id} ${kurss[2]}`);
    const saturs = await html(n.md);
    if (location.pathname !== cels) return; // lietotājs jau pārgāja uz citu lapu
    root.innerHTML =
      `<div class="spele"><div class="hud"><a class="icon-btn" href="/kurss/${id}" aria-label="Atpakaļ uz karti">${icon('close', 18)}</a>` +
      `<div class="bar"><i style="width:0"></i></div><span class="kombo" aria-live="polite"></span>${skanasPoga('icon-btn')}</div>` +
      `<div class="page-head"><p class="muted">${i + 1}. līmenis no ${nodarbibas.length}</p><h1>${esc(n.nos)}</h1></div>` +
      `<article class="card kurss-teksts">${saturs}</article>` +
      '<div class="lesson-nav"><button type="button" class="btn primary" id="pabeigt" hidden>Pabeigt līmeni</button></div></div>';
    const el = root.querySelector<HTMLElement>('.kurss-teksts')!;
    const poga = root.querySelector<HTMLButtonElement>('#pabeigt')!;
    const komboEl = root.querySelector<HTMLElement>('.kombo')!;
    const key = `${id}/${i}`;
    const pirmoreiz = !zvaigznes(key);
    let kombo = 0,
      bonuss = 0;
    interaktivs(el, terms, n.nos + '\n' + n.md, () => (poga.hidden = false));
    const cik = (q: string) => el.querySelectorAll(q).length;
    el.addEventListener('atbildets', (e) => {
      kombo = reakcija(e.target as HTMLElement) ? kombo + 1 : 0;
      const trijnieks = kombo > 0 && kombo % 3 === 0;
      if (trijnieks) {
        skan('kombo');
        if (pirmoreiz) bonuss += 5;
      }
      komboEl.textContent = kombo > 1 ? `Kombo ×${kombo}${trijnieks && pirmoreiz ? ' +5 XP' : ''}` : '';
      komboEl.classList.toggle('karsts', trijnieks);
      root.querySelector<HTMLElement>('.hud .bar i')!.style.width = `${(cik('.jaut:is(.zinu, .nezinu)') / cik('.jaut')) * 100}%`;
    });
    poga.onclick = () => {
      const pareizi = cik('.jaut.zinu'),
        kopa = cik('.jaut'),
        zv = zvaigznesPar(pareizi, kopa),
        xp = pabeigtNodarbibu(key, zv, bonuss);
      tiritVisu();
      finiss(root, {
        id,
        virsraksts: 'Līmenis pabeigts!',
        teksts: kopa ? `Pareizi: ${pareizi} no ${kopa}` : bezNumura(n.nos),
        zv,
        xp,
        talak: i < nodarbibas.length - 1 ? [`/kurss/${id}/${i + 1}`, 'Nākamais līmenis'] : [bosaCels(id), 'Cīnīties ar bosu'],
      });
    };
  });
  return tiritVisu;
};
