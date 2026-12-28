import { $, esc, iet, setOnSaveHook, store, toast } from '../core/store';
import type { StoreState } from '../types';
import { setPaywallAccountState } from './paywall';

interface Konts {
  email: string;
  admin: boolean;
  dati: Partial<StoreState> | null;
  pro: boolean;
  proLidz: string | null;
}

const PAZIME = 'physix:konts'; // sesijas sīkdatni JavaScript neredz, tāpēc atceras, ka šajā pārlūkā ir pieteikšanās

let lietotajs: Konts | null = null;
let pirmaIelade: Promise<boolean> | null = null;
let taimeris: ReturnType<typeof setTimeout> | null = null;
let rerouteCb: (() => void) | null = null;

export const isLoggedIn = (): boolean => !!lietotajs;
export const isAdmin = (): boolean => !!lietotajs?.admin;
export const getUserEmail = (): string => lietotajs?.email || '';
export const isPasswordRecovery = (): boolean => /[?&]token=/.test(location.search);

export function setRerouteHook(fn: () => void): void {
  rerouteCb = fn;
}

function irPazime(): boolean {
  try {
    return !!localStorage.getItem(PAZIME);
  } catch {
    return false;
  }
}

const KLUDAS: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Nepareizs e-pasts vai parole.',
  EMAIL_NOT_VERIFIED: 'E-pasts vēl nav apstiprināts. Tikko nosūtījām tev jaunu saiti; pārbaudi arī mēstules.',
  INVALID_EMAIL: 'Ieraksti derīgu e-pasta adresi.',
  PASSWORD_TOO_SHORT: 'Parolei jābūt vismaz 8 simbolus garai.',
  PASSWORD_TOO_LONG: 'Parole ir pārāk gara.',
  INVALID_TOKEN: 'Šī saite vairs neder. Pieprasi jaunu.',
};

/** Pieprasījums Physix serverim; kļūda ir gatavs teksts lietotājam. */
export async function api<T>(cels: string, dati?: unknown, method = dati ? 'POST' : 'GET'): Promise<{ data: T | null; kluda: string }> {
  try {
    const r = await fetch(`/api/${cels}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: dati ? JSON.stringify(dati) : undefined,
    });
    const data = await r.json().catch(() => null);
    if (r.ok) return { data, kluda: '' };
    if (r.status === 429) return { data: null, kluda: 'Pārāk daudz mēģinājumu. Pagaidi minūti un mēģini vēlreiz.' };
    return { data: null, kluda: KLUDAS[data?.code] || data?.error || 'Neizdevās. Mēģini vēlreiz vēlāk.' };
  } catch {
    return { data: null, kluda: 'Neizdevās. Pārbaudi interneta savienojumu un mēģini vēlreiz.' };
  }
}

function saplust(a: any, b: any): any {
  if (a?.laiks && b?.laiks) return a.laiks >= b.laiks ? a : b; // piezīme: paliek jaunākā
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (typeof a === 'boolean') return a || !!b;
  if (Array.isArray(a) && Array.isArray(b)) {
    const seen = new Set<string>();
    const out: any[] = [];
    for (const x of [...a, ...b]) {
      const key = typeof x === 'string' || typeof x === 'number' ? String(x) : JSON.stringify(x);
      if (!seen.has(key)) {
        seen.add(key);
        out.push(x);
      }
    }
    return out;
  }
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const r: Record<string, any> = { ...b };
    for (const k in a) {
      r[k] = k in b ? saplust(a[k], b[k]) : a[k];
    }
    return r;
  }
  return a === '' || a == null ? b : a;
}

/** Iestatījumi nav progress: tos neapvieno, bet ņem no vienas puses. */
const iestatijumi = ({ theme, level, fontScale, highContrast, wideReading, klusums, reduceMotion }: StoreState) => ({
  theme,
  level,
  fontScale,
  highContrast,
  wideReading,
  klusums,
  reduceMotion,
});

/** Progress no citas ierīces (m) klāt šīs ierīces progresam; iestatījumi un solis paliek no šīs ierīces, dienu sērija – no jaunākās. */
function arMakoni(s: StoreState, m: Partial<StoreState>): StoreState {
  const r: StoreState = saplust(s, m);
  const { lastDay, streak } = !m.lastDay || m.lastDay === s.lastDay ? r : m.lastDay > s.lastDay ? (m as StoreState) : s;
  return { ...r, ...iestatijumi(s), lastStep: s.lastStep, lastDay, streak, history: r.history.slice(0, 30) };
}
console.assert(
  JSON.stringify(
    arMakoni(
      { kursi: ['a'], xp: 5, klusums: false, highContrast: false, lastDay: '2', streak: 1, history: [] } as unknown as StoreState,
      { kursi: ['b'], xp: 9, klusums: true, highContrast: true, lastDay: '1', streak: 8 },
    ),
  ) === '{"kursi":["a","b"],"xp":9,"klusums":false,"highContrast":false,"lastDay":"2","streak":1,"history":[]}',
);

/** Konts no servera: null, ja nav pieteicies; undefined, ja to neizdevās uzzināt. */
async function ieladetKontu(): Promise<Konts | null | undefined> {
  const { data, kluda } = await api<Konts>('konts');
  if (kluda) return undefined;
  if (lietotajs && lietotajs.email !== data?.email) {
    location.reload(); // citā cilnē izrakstījās vai pieteicās cits: šīs cilnes progress nedrīkst nonākt svešā kontā
    return undefined;
  }
  lietotajs = data;
  try {
    if (data) localStorage.setItem(PAZIME, '1');
    else localStorage.removeItem(PAZIME);
  } catch {
    // krātuve nav pieejama
  }
  return data;
}

const uzliktPro = () =>
  setPaywallAccountState(lietotajs && { email: lietotajs.email, premium: lietotajs.pro, premiumUntil: lietotajs.proLidz });

async function sutit(dati?: unknown): Promise<boolean> {
  if (taimeris) clearTimeout(taimeris);
  const konts = await ieladetKontu();
  if (konts && !dati) {
    // citā ierīcē iegūto progresu un piezīmes nedrīkst pārrakstīt
    const s = store.get();
    dati = Object.assign(s, arMakoni(s, konts.dati ?? {}));
  }
  const labi = !!konts && !(await api('konts', dati, 'PUT')).kluda;
  if (!labi) toast('Neizdevās saglabāt mākonī');
  return labi;
}

/** Dzēš progresu arī mākonī, citādi nākamā sinhronizācija to atjaunotu. */
export const dzestMakoni = async (): Promise<boolean> => !irPazime() || sutit({});

export async function refreshPremiumStatus(): Promise<boolean> {
  if (!(await ieladetKontu())) return false;
  if (uzliktPro() && !location.pathname.startsWith('/admin')) rerouteCb?.();
  return lietotajs!.pro;
}

async function sinhronizet(): Promise<boolean> {
  const tikkoPieteicies = !irPazime();
  const konts = await ieladetKontu();
  uzliktPro();
  if (!konts) return konts === null;
  const s = store.get();
  const m = konts.dati ?? {};
  // tikko piesakoties, konta iestatījumi ir svarīgāki par jaunas ierīces noklusējumiem
  Object.assign(s, saplust(s, m), iestatijumi(tikkoPieteicies ? { ...s, ...m } : s));
  store.save();
  rerouteCb?.();
  return true;
}

const pirmoreiz = (): Promise<boolean> =>
  (pirmaIelade ??= sinhronizet().then((labi) => {
    if (!labi) pirmaIelade = null;
    return labi;
  }));

/** Kontu ielādē uzreiz tikai tad, ja šajā pārlūkā ir pieteikšanās; viesim – kad atver konta lapu. */
export function initAccountSyncBackground(): void {
  setOnSaveHook(() => {
    if (!lietotajs) return;
    if (taimeris) clearTimeout(taimeris);
    taimeris = setTimeout(() => void sutit(), 2000);
  });
  try {
    for (const k of Object.keys(localStorage)) if (/^sb-.*-auth-token/.test(k) || k === 'fizikalv:atjaunot') localStorage.removeItem(k); // vecās pieteikšanās pilnvaras
  } catch {
    // krātuve nav pieejama
  }
  if (irPazime() || location.pathname.startsWith('/admin'))
    void pirmoreiz().then((labi) => {
      if (!labi) toast('Neizdevās ielādēt kontu');
    });
}

export function renderAccountView(root: HTMLElement): void {
  const galva = (n: string) => `<h2 style="margin-bottom:12px">${n}</h2>`;
  const zina = (teksts: string, klase = 'no') => ($('#zin', root)!.innerHTML = `<span class="${klase}">${teksts}</span>`);

  if (isPasswordRecovery()) {
    root.innerHTML =
      `${galva('Jauna parole')}<form class="card glow konta-forma" novalidate>` +
      '<label class="f">Jaunā parole (vismaz 8 simboli)<input type="password" id="jp" autocomplete="new-password"></label>' +
      '<button class="btn primary">Saglabāt jauno paroli</button><div id="zin" role="status"></div></form>';
    $<HTMLFormElement>('form', root)!.onsubmit = async (e) => {
      e.preventDefault();
      zina('Brīdi…', 'muted');
      const { kluda } = await api('auth/reset-password', {
        newPassword: $<HTMLInputElement>('#jp', root)!.value,
        token: new URLSearchParams(location.search).get('token'),
      });
      if (kluda) zina(`${kluda} <a href="/konts">Uz konta lapu</a>`);
      else location.replace('/konts?mainita');
    };
    return;
  }

  if (!pirmaIelade) {
    root.innerHTML = `${galva('Konts')}<div class="card"><p class="muted">Pieslēdzas kontam…</p></div>`;
    void pirmoreiz().then((labi) => {
      if (lietotajs || !root.isConnected) return; // pieteikušos lietotāja lapu pārzīmē rerouteCb
      if (labi) renderAccountView(root);
      else root.innerHTML = `${galva('Konts')}<div class="card"><p>Konts tagad nav pieejams. Pārbaudi interneta savienojumu un atver lapu vēlreiz.</p><p class="mt"><a href="/">Turpināt bez konta</a></p></div>`;
    });
    return;
  }

  if (lietotajs) {
    root.innerHTML =
      `${galva('Konts')}<div class="card"><p>Pieteicies kā <b>${esc(lietotajs.email)}</b></p>` +
      '<p class="muted">Progress tiek saglabāts mākonī un ir pieejams visās ierīcēs.</p><button class="btn" id="iz">Izrakstīties</button></div>';
    $<HTMLButtonElement>('#iz', root)!.onclick = async () => {
      // vispirms apvieno ar mākoni; ja tas neizdodas, neizraksta, lai progress nepazustu
      if (!(await sutit())) return;
      const { kluda } = await api('auth/sign-out', {});
      if (kluda) {
        toast(kluda);
        return;
      }
      lietotajs = null;
      try {
        localStorage.removeItem(PAZIME);
      } catch {
        // krātuve nav pieejama
      }
      store.reset();
      iet('/');
      location.reload();
    };
    return;
  }

  let epasts = '';
  const REZIMI = {
    pieteikties: ['Pieteikties', 'Pieteikties'],
    jauns: ['Reģistrēties', 'Izveidot kontu'],
    aizmirsta: ['', 'Nosūtīt saiti'],
  };

  function forma(rezims: keyof typeof REZIMI): void {
    const jauns = rezims === 'jauns';
    const aizmirsta = rezims === 'aizmirsta';
    root.innerHTML =
      '<form class="card glow konta-forma" novalidate>' +
      (aizmirsta
        ? '<h2>Aizmirsi paroli?</h2><p class="muted">Ieraksti sava konta e-pastu, un nosūtīsim saiti jaunas paroles izvēlei.</p>'
        : '<div class="seg-tabs" role="tablist" aria-label="Konts">' +
          (['pieteikties', 'jauns'] as const)
            .map((r) => `<button type="button" class="seg-tab${r === rezims ? ' on' : ''}" role="tab" aria-selected="${r === rezims}" data-r="${r}">${REZIMI[r][0]}</button>`)
            .join('') +
          '</div>') +
      `<label class="f">E-pasts<input type="email" id="ep" autocomplete="email" value="${esc(epasts)}"></label>` +
      (aizmirsta
        ? ''
        : `<label class="f">Parole${jauns ? ' (vismaz 8 simboli)' : ''}<input type="password" id="pa" autocomplete="${jauns ? 'new' : 'current'}-password"></label>`) +
      `<button class="btn primary">${REZIMI[rezims][1]}</button><div id="zin" role="status"></div>` +
      (jauns
        ? '<p class="muted sikais">Izveidojot kontu, tu apliecini, ka tev ir vismaz 13 gadi (vai vecāku piekrišana) un piekrīti <a href="/noteikumi">lietošanas noteikumiem</a> un <a href="/privatums">privātuma politikai</a>.</p>'
        : `<button type="button" class="saite" data-r="${aizmirsta ? 'pieteikties' : 'aizmirsta'}">${aizmirsta ? 'Atpakaļ uz pieteikšanos' : 'Aizmirsu paroli'}</button>`) +
      '</form>';

    root.querySelectorAll<HTMLButtonElement>('[data-r]').forEach((b) => {
      b.onclick = () => {
        epasts = $<HTMLInputElement>('#ep', root)!.value.trim();
        forma(b.dataset.r as keyof typeof REZIMI);
        $<HTMLElement>(`[data-r="${b.dataset.r}"], #ep`, root)!.focus();
      };
    });
    $<HTMLFormElement>('form', root)!.onsubmit = async (e) => {
      e.preventDefault();
      const email = $<HTMLInputElement>('#ep', root)!.value.trim();
      const password = $<HTMLInputElement>('#pa', root)?.value;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        zina(KLUDAS.INVALID_EMAIL);
        $('#ep', root)!.focus();
        return;
      }
      const poga = $<HTMLButtonElement>('.btn', root)!;
      poga.disabled = true;
      zina('Brīdi…', 'muted');
      const { kluda } = await (aizmirsta
        ? api('auth/request-password-reset', { email, redirectTo: '/konts' })
        : jauns
          ? api('auth/sign-up/email', { email, password, name: '', callbackURL: '/konts' })
          : api('auth/sign-in/email', { email, password, callbackURL: '/konts' }));
      poga.disabled = false;
      if (kluda) {
        zina(kluda);
      } else if (aizmirsta || jauns) {
        root.innerHTML =
          `<div class="card glow konta-forma" role="status"><h2>Pārbaudi e-pastu</h2><p>Ja adrese <b>${esc(email)}</b> ir pareiza, pēc brīža saņemsi vēstuli ar saiti. Ieskaties arī mēstulēs.</p>` +
          `<p class="muted">${jauns ? 'Vēstules nav? Piesakies ar savu e-pastu un paroli, un nosūtīsim to vēlreiz.' : 'Vēstules nav? Pārbaudi, vai konts ir ar šo e-pastu.'}</p><a class="btn" href="/konts">Atpakaļ</a></div>`;
        $<HTMLAnchorElement>('a', root)!.onclick = (ev) => {
          ev.preventDefault();
          epasts = email;
          forma('pieteikties');
        };
      } else {
        toast('Pieteikšanās veiksmīga!', 'good');
        if (!(await sinhronizet())) zina('Neizdevās ielādēt kontu. Atver lapu vēlreiz.');
      }
    };
  }
  forma('pieteikties');
  if (location.search.includes('error=')) zina('Šī saite vairs neder. Piesakies vai pieprasi jaunu saiti.');
  if (location.search.includes('mainita')) zina('Parole nomainīta! Piesakies ar jauno paroli.', 'ok');
}
