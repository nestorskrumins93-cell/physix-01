// Spēles noteikumi un izskats: zvaigznes, kroņi, planētas, skaņas un finiša ekrāns
import { icon, type IconName } from '../core/icons';
import { createRng, esc, hashStr, iet, store } from '../core/store';
import { type Joma, JOMAS, KURSI } from '../data/kursi-saraksts';

/* ---------- Noteikumi ---------- */
const XP = [0, 10, 15, 20];
export const BOSA_PROC = 60;

export const zvaigznesPar = (pareizi: number, kopa: number): number =>
  !kopa || pareizi / kopa >= 0.9 ? 3 : pareizi / kopa >= BOSA_PROC / 100 ? 2 : 1;
/** Zvaigznes nodarbībā "8.1/0"; pirms zvaigžņu ieviešanas pabeigtajām – viena. */
export const zvaigznes = (key: string): number => store.get().zvaigznes[key] ?? (store.get().kursi.includes(key) ? 1 : 0);
export const temataZvaigznes = (id: string, n: number): number =>
  Array.from({ length: n }, (_, i) => zvaigznes(`${id}/${i}`)).reduce((a, b) => a + b, 0);
export const cikPabeigts = (id: string): number => store.get().kursi.filter((k) => k.startsWith(id + '/')).length;
export const kronis = (id: string): boolean => (store.get().eksameni[id] ?? 0) >= BOSA_PROC || !!store.get().zvaigznes[`${id}/boss`];
/** Temata boss: 11.2 – mērķa spēle, pārējiem – temata pārbaudes darbs. */
export const bosaCels = (id: string): string => (id === '11.2' ? '/kurss/11.2/boss' : `/eksameni/${id.split('.')[0]}/${id}`);

/** Saglabā labāko rezultātu un piešķir tikai XP starpību; kombo bonuss – tikai pirmajā reizē. */
export function pabeigtNodarbibu(key: string, zv: number, bonuss: number): number {
  const s = store.get();
  const bija = zvaigznes(key);
  s.zvaigznes[key] = Math.max(bija, zv);
  if (!bija) s.kursi.push(key);
  const xp = Math.max(0, XP[zv] - XP[bija]) + (bija ? 0 : bonuss);
  if (xp) store.addXP(xp, 'nodarbība');
  else store.save();
  return xp;
}
/** Izsauc pēc uzvaras; bija – vai kronis jau bija pirms tās. */
export function kronet(bija: boolean): number {
  if (bija) store.save();
  else store.addXP(50, 'kronis');
  return bija ? 0 : 50;
}

console.assert([zvaigznesPar(9, 10), zvaigznesPar(6, 10), zvaigznesPar(5, 10), zvaigznesPar(0, 0)].join() === '3,2,1,3');

/* ---------- Skaņas ---------- */
// [frekvence, sākums (s), ilgums (s)]
const SKANAS = {
  pareizi: [[660, 0, 0.1], [990, 0.09, 0.18]],
  nepareizi: [[196, 0, 0.16], [147, 0.13, 0.25]],
  kombo: [[660, 0, 0.08], [880, 0.07, 0.08], [1320, 0.14, 0.25]],
  zvaigzne: [[1047, 0, 0.3]],
  uzvara: [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.5]],
  suviens: [[110, 0, 0.18], [70, 0.04, 0.3]],
  trapits: [[90, 0, 0.35], [330, 0.1, 0.12], [660, 0.2, 0.3]],
};
let ac: AudioContext | undefined;
export function skan(kas: keyof typeof SKANAS): void {
  if (store.get().klusums) return;
  ac ??= new AudioContext();
  void ac.resume();
  for (const [hz, no, ilg] of SKANAS[kas]) {
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime + no;
    o.type = 'triangle';
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + ilg);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + ilg);
  }
}
export function skanasPoga(klase: string, teksts = false): string {
  const kluss = store.get().klusums;
  return `<button type="button" class="${klase}" data-skana aria-pressed="${!kluss}" aria-label="Skaņa">${icon(kluss ? 'mute' : 'sound', 17)}${
    teksts ? `<span>Skaņa ${kluss ? 'izslēgta' : 'ieslēgta'}</span>` : ''
  }</button>`;
}

/* ---------- Kustība ---------- */
const ierice = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Vai animācijas ierobežotas – lietotnē vai ierīces iestatījumos. */
export const mazKustibas = (): boolean => !!store.get().reduceMotion || ierice();
export const animacijuPoga = (): string =>
  `<button type="button" class="side-util-btn" id="anim-btn" aria-pressed="${!mazKustibas()}"${
    ierice() ? ' disabled title="Animācijas ierobežo tavas ierīces iestatījumi"' : ''
  }>${icon('simulations', 17)}<span>Animācijas ${mazKustibas() ? 'ierobežotas' : 'ieslēgtas'}</span></button>`;

/** Teksta izmēra, kontrasta un platās lasīšanas slēdži izvēlnē. */
export function lasisanasPogas(): string {
  const { fontScale = 'md', highContrast, wideReading } = store.get();
  const poga = (id: string, ikona: IconName, teksts: string, ieslegts?: boolean) =>
    `<button type="button" class="side-util-btn" id="${id}"${ieslegts === undefined ? '' : ` aria-pressed="${ieslegts}"`}>${icon(ikona, 17)}<span>${teksts}</span></button>`;
  return (
    poga('font-btn', 'expand', `Teksts ${{ md: 'parasts', lg: 'liels', xl: 'ļoti liels' }[fontScale]}`) +
    poga('contrast-btn', 'optics', `Kontrasts ${highContrast ? 'augsts' : 'parasts'}`, !!highContrast) +
    poga('reading-btn', 'lessons', `Platā lasīšana ${wideReading ? 'ieslēgta' : 'izslēgta'}`, !!wideReading)
  );
}

/** Atbildes reakcija: skaņa un dzirksteles vai sakratīšana. */
export function reakcija(jaut: HTMLElement): boolean {
  const ok = jaut.classList.contains('zinu');
  skan(ok ? 'pareizi' : 'nepareizi');
  if (mazKustibas()) return ok;
  if (!ok) jaut.animate({ transform: [0, -7, 6, -4, 0].map((x) => `translateX(${x}px)`) }, 320);
  else {
    const r = jaut.getBoundingClientRect();
    for (let i = 0; i < 16; i++) {
      const d = document.createElement('i');
      d.className = 'dzirkstele';
      d.style.cssText = `left:${r.left + 40}px;top:${r.bottom - 24}px;background:var(--${['good', 'accent', 'accent2', 'warn'][i % 4]})`;
      document.body.append(d);
      const a = -Math.PI * Math.random(),
        s = 50 + Math.random() * 90;
      d.animate(
        { transform: ['none', `translate(${Math.cos(a) * s}px, ${Math.sin(a) * s + 30}px) scale(0)`] },
        { duration: 600 + Math.random() * 300, easing: 'cubic-bezier(.1,.7,.4,1)' },
      ).onfinish = () => d.remove();
    }
  }
  return ok;
}

/* ---------- Zvaigznes un līmenis ---------- */
export const zvRinda = (n: number, izm = 16): string =>
  `<span class="zv" role="img" aria-label="${n} no 3 zvaigznēm">${[1, 2, 3]
    .map((i) => `<i class="${i <= n ? 'on' : ''}">${icon('star', izm)}</i>`)
    .join('')}</span>`;

export function limenaJosla(): string {
  const s = store.get();
  return (
    `<div class="limenis-josla"><div><b>${store.level()}. līmenis</b><span>${icon('streak', 15)} ${s.streak} d.</span></div>` +
    `<div class="bar"><i style="width:${s.xp % 100}%"></i></div><small class="muted">${s.xp % 100} no 100 XP</small></div>`
  );
}

/* ---------- Planētas ---------- */
let planetasNr = 0;
const liela = (n: number, a: number, b: number) => (a + n * (b - a)).toFixed(1);

/** Virsmas raksts katrai jomai, lai to atšķirtu arī bez krāsas; r – temata nejaušie skaitļi. */
const RAKSTI: Record<Joma, (r: () => number, gaisa: string, tumsa: string) => string> = {
  // krāteri
  M: (r, g, t) =>
    Array.from({ length: 8 }, () => `<circle cx="${liela(r(), -40, 40)}" cy="${liela(r(), -40, 40)}" r="${liela(r(), 3, 12)}" fill="${r() < 0.4 ? g : t}"/>`).join(''),
  // lavas viļņi
  S: (r, g, t) =>
    [-34, -19, -4, 11, 26, 38]
      .map((y, i) => `<path d="M${liela(r(), -70, -50)} ${y}q12-${liela(r(), 5, 14)} 25 0t25 0 25 0 25 0 25 0" fill="none" stroke="${i % 2 ? g : t}" stroke-width="${liela(r(), 3, 8)}"/>`)
      .join(''),
  // zibeņi
  E: (r, g, t) =>
    [-30, 0, 30]
      .map((x) => {
        const d = `M${liela(r(), x - 8, x + 8)}-46l-9 27 12 3-11 25 13 4-10 34`;
        return `<path d="${d}" fill="none" stroke="${t}" stroke-width="9"/><path d="${d}" fill="none" stroke="${g}" stroke-width="3"/>`;
      })
      .join(''),
  // viļņu frontes
  O: (r, g, t) => {
    const x = r() < 0.5 ? -44 : 44,
      y = liela(r(), -30, 30);
    return [12, 26, 40, 54, 68, 82].map((R, i) => `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="${i % 2 ? g : t}" stroke-width="5"/>`).join('');
  },
  // elektronu orbītas
  A: (r, g, t) => {
    const a = r() * 60;
    return (
      [0, 60, 120].map((d) => `<ellipse rx="39" ry="13" transform="rotate(${(a + d).toFixed(0)})" fill="none" stroke="${g}" stroke-width="2.5"/>`).join('') +
      Array.from({ length: 7 }, () => `<circle cx="${liela(r(), -36, 36)}" cy="${liela(r(), -36, 36)}" r="${liela(r(), 2, 5)}" fill="${t}"/>`).join('')
    );
  },
};

/** Temata planēta (SVG): krāsa un raksts – fizikas joma, gredzens – temata 2. daļa; seja – bosam un finišam (bez gredzena). */
export function planeta(id: string, izm: number, seja: '' | 'dusmigs' | 'priecigs' = ''): string {
  const [, , , , joma, turpina] = KURSI.find((k) => k[0] === id)!;
  const [, , gaisa, pamata, tumsa] = JOMAS[joma];
  const n = ++planetasNr;
  const raksts = `<g opacity=".5">${RAKSTI[joma](createRng(hashStr(id)), gaisa, tumsa)}</g>`;
  const gredzens = turpina && !seja;
  const loks = (d: string) => `<path d="${d}" fill="none" stroke="${gaisa}" stroke-width="5" opacity=".75" transform="rotate(-18)"/>`;
  const acis =
    seja &&
    '<g fill="#fff"><ellipse cx="-14" cy="-4" rx="8" ry="9.5"/><ellipse cx="14" cy="-4" rx="8" ry="9.5"/></g>' +
      '<g fill="#12091f"><circle cx="-12" cy="-2" r="4"/><circle cx="12" cy="-2" r="4"/></g>' +
      `<g fill="none" stroke="#12091f" stroke-width="4" stroke-linecap="round">${
        seja === 'dusmigs'
          ? '<path d="M-26-18-7-11M26-18 7-11"/><path d="M-12 21Q0 11 12 21"/>'
          : '<path d="M-24-19Q-15-24-7-19M24-19Q15-24 7-19"/><path d="M-13 14Q0 28 13 14"/>'
      }</g>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" class="planeta" width="${izm}" height="${izm}" viewBox="-60 -60 120 120" aria-hidden="true">` +
    `<defs><clipPath id="pc${n}"><circle r="42"/></clipPath><radialGradient id="pg${n}" cx=".32" cy=".28" r=".85"><stop offset="0" stop-color="${gaisa}" stop-opacity=".55"/><stop offset=".45" stop-color="${tumsa}" stop-opacity="0"/><stop offset="1" stop-color="#05020f" stop-opacity=".75"/></radialGradient></defs>` +
    (gredzens ? loks('M-57 0A57 14 0 0 1 57 0') : '') +
    `<g clip-path="url(#pc${n})"><circle r="42" fill="${pamata}"/>${raksts}<circle r="42" fill="url(#pg${n})"/></g>` +
    (gredzens ? loks('M-57 0A57 14 0 0 0 57 0') : '') +
    `${acis}</svg>`
  );
}

/** Temats, kurā turpināt: pēdējais mācītais vai, ja tas pabeigts, nākamais. */
export function tagadejais(): (typeof KURSI)[number] {
  const i = Math.max(0, KURSI.findIndex(([id]) => id === store.get().kursi.at(-1)?.split('/')[0]));
  return (cikPabeigts(KURSI[i][0]) >= KURSI[i][3] && KURSI[i + 1]) || KURSI[i];
}

/* ---------- Finiša ekrāns ---------- */
export function finiss(
  root: HTMLElement,
  o: { id: string; virsraksts: string; teksts: string; zv: number; xp: number; talak?: [string, string] },
): void {
  root.innerHTML =
    `<section class="spele finiss">${planeta(o.id, 170, 'priecigs')}<h1 tabindex="-1">${esc(o.virsraksts)}</h1>` +
    `${zvRinda(o.zv, 54)}<p>${esc(o.teksts)}</p>${o.xp ? `<p class="xp-liels">+${o.xp} XP</p>` : ''}${limenaJosla()}` +
    `<div class="row">${o.talak ? `<a class="btn primary" href="${o.talak[0]}">${esc(o.talak[1])}</a>` : ''}` +
    `<a class="btn${o.talak ? '' : ' primary'}" href="/kurss/${o.id}">Uz karti</a>` +
    `${o.zv < 3 ? '<button type="button" class="btn" id="velreiz">Mēģināt vēlreiz</button>' : ''}</div></section>`;
  window.scrollTo(0, 0);
  root.querySelector('h1')!.focus();
  const velreiz = root.querySelector<HTMLButtonElement>('#velreiz');
  if (velreiz) velreiz.onclick = () => iet(location.pathname);
  skan('uzvara');
  for (let i = 0; i < o.zv; i++) setTimeout(() => skan('zvaigzne'), 700 + i * 250);
}
