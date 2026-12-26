// Treniņš: bezgalīgi aprēķinu uzdevumi ar risinājumiem (uzdevumu rāda arī eksāmena „Līdzīgs uzdevums”)
import { $, $$, esc, store } from '../core/store';
import { KLASES, KURSI } from '../data/kursi-saraksts';
import type { ViewFn } from '../types';
import { viktorina } from './kursi';
import { isPro, renderPaywallGate } from './paywall';
import { reakcija } from './spele';
import { genereti, sakumaTemati, treninaTemati, type Uzd } from './uzdevumi';

export const risinajums = (risin: string[]): string =>
  `<div class="galvenais mt"><b>Risinājums</b><ol>${risin.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>`;

/** Uzdevums ar atbildes pārbaudi; pēc atbildes – risinājums un poga, kas paņem nākamo. */
export function uzdevums(el: HTMLElement, nakamais: () => Uzd, poga: string): void {
  const u = nakamais();
  el.tabIndex = -1;
  el.innerHTML = `<ul class="uzd-viens"><li>${esc(u.q)} <span class="atb">(${esc(u.a)}.)</span></li></ul>`;
  viktorina(el);
  $('.pasparb', el)!.remove();
  const li = $('li', el)!;
  li.addEventListener('atbildets', (e) => {
    e.stopPropagation(); // eksāmens šo atbildi neskaita
    reakcija(li);
    el.insertAdjacentHTML('beforeend', `${risinajums(u.risin)}<button type="button" class="btn primary">${poga}</button>`);
    $<HTMLButtonElement>(':scope > button', el)!.onclick = () => {
      uzdevums(el, nakamais, poga);
      el.focus();
    };
  });
}

export const renderTreninsView: ViewFn = (root) => {
  store.visit('Treniņš');
  const { eksameni: rez, level } = store.get();
  const temati = treninaTemati(rez);
  const galva = (teksts: string) => `<div class="page-head"><h1>Treniņš</h1><p>${teksts}</p></div>`;

  if (!isPro()) {
    const [u] = genereti(['8.5'], 1);
    root.innerHTML =
      galva('Aprēķinu uzdevumi bez gala: atbildi, pārbaudi un izlasi risinājumu. Sākumā – tavi vājākie eksāmenu temati.') +
      `<div class="card"><h2>Piemērs: tā izskatās risinājums</h2><p>${esc(u.q)}</p><p>Atbilde: <strong>${esc(u.a)}</strong></p>${risinajums(u.risin)}</div>` +
      `<div class="card mt">${renderPaywallGate({
        title: 'Trenējies pirms kontroldarba',
        subtitle: 'Treniņš ir pieejams ar Physix Pro. Eksāmeni ir bez maksas, un katrā vari apskatīt vienu risinājumu.',
      })}</div>`;
    return;
  }

  const izveleti = new Set(sakumaTemati(rez, level));
  root.innerHTML =
    galva(
      temati.some(([id]) => id in rez)
        ? 'Sākam ar tematiem, kuros tev eksāmenos ir zemākais rezultāts.'
        : 'Tematu pārbaudes darbi vēl nav kārtoti, tāpēc sākam ar tava līmeņa tematiem.',
    ) +
    '<details class="card nod-drop"><summary></summary>' +
    KLASES.map((kl) => [kl, KURSI.filter((k) => k[1] === kl && temati.includes(k))] as const)
      .filter(([, k]) => k.length)
      .map(
        ([kl, k]) =>
          `<h3 class="mt">${kl}</h3><div class="chips" role="group" aria-label="${kl}">${k
            .map(([id, , nos]) => `<button type="button" class="chip" data-id="${id}">${id} ${esc(nos)}${id in rez ? ` <b>${rez[id]}%</b>` : ''}</button>`)
            .join('')}</div>`,
      )
      .join('') +
    '</details><div class="card"><h2 role="status"></h2><div></div></div>';

  const nos = $('h2', root)!;
  const vieta = nos.nextElementSibling as HTMLElement;
  let tagad = '';
  let pedejais: (() => Uzd) | undefined;
  const nakamais = () => {
    const rinda = temati.filter(([id]) => izveleti.has(id));
    const [id, , nosaukums] = rinda[(rinda.findIndex((k) => k[0] === tagad) + 1) % rinda.length];
    const [a, b] = genereti([id], 2);
    const u = b && a.gen === pedejais ? b : a;
    pedejais = u.gen;
    tagad = id;
    nos.textContent = `${id} ${nosaukums}`;
    return u;
  };
  const atjaunot = () => {
    $$('.chip', root).forEach((c) => {
      const ir = izveleti.has(c.dataset.id!);
      c.classList.toggle('on', ir);
      c.setAttribute('aria-pressed', String(ir));
    });
    $('summary', root)!.textContent = `Mainīt tematus (izvēlēti ${izveleti.size})`;
    if (izveleti.has(tagad)) return;
    if (izveleti.size) return uzdevums(vieta, nakamais, 'Nākamais uzdevums');
    tagad = vieta.innerHTML = '';
    nos.textContent = 'Izvēlies vismaz vienu tematu';
  };
  $('details', root)!.addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('.chip')?.dataset.id;
    if (!id) return;
    if (!izveleti.delete(id)) izveleti.add(id);
    atjaunot();
  });
  atjaunot();
};
