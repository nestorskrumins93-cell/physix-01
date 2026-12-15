import { $, esc, setOnSaveHook, store, toast } from '../core/store';
import { setPaywallAccountState } from './paywall';

interface Lietotajs {
  id: number;
  epasts: string;
  admins: boolean;
  premium: boolean;
  expiresAt: string | null;
}

declare global {
  interface Window {
    PHYSIX?: { lietotajs: Lietotajs | null; zinojums: string | null };
  }
}

// Laravel ieliek lietotāja datus lapā (resources/views/lietotne.blade.php)
const lietotajs: Lietotajs | null = window.PHYSIX?.lietotajs ?? null;
let ielade = false;
let taimeris: ReturnType<typeof setTimeout> | null = null;
let rerouteCb: (() => void) | null = null;

/** Pieprasījums Laravel serverim ar sesijas sīkdatni un CSRF žetonu. */
export async function api<T = any>(metode: string, cels: string, dati?: unknown): Promise<{ ok: boolean; status: number; data: T }> {
  try {
    const res = await fetch(cels, {
      method: metode,
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-CSRF-TOKEN': document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content || '',
      },
      body: dati !== undefined ? JSON.stringify(dati) : undefined,
    });
    const data = (res.status === 204 ? {} : await res.json().catch(() => ({}))) as T;
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 503, data: { message: 'Nav savienojuma ar serveri.' } as T };
  }
}

const kluda = (data: any): string => data?.message || data?.error || 'Kļūda. Mēģini vēlreiz.';

export function isLoggedIn(): boolean {
  return !!lietotajs;
}

export function isAdmin(): boolean {
  return !!lietotajs?.admins;
}

export function getUserEmail(): string {
  return lietotajs?.epasts || '';
}

// paroles maiņa notiek atsevišķā Laravel lapā (/parole/atjaunot/...)
export function isPasswordRecovery(): boolean {
  return false;
}

export function setRerouteHook(fn: () => void): void {
  rerouteCb = fn;
}

function setPro(premium: boolean, until: string | null): boolean {
  return setPaywallAccountState({
    loggedIn: true,
    userId: String(lietotajs!.id),
    email: lietotajs!.epasts,
    premium,
    premiumUntil: until,
  });
}

function saplust(a: any, b: any): any {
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

async function sutit(): Promise<void> {
  if (!lietotajs) return;
  const res = await api('PUT', '/api/progress', { dati: store.get() });
  if (!res.ok) toast('Neizdevās saglabāt mākonī');
}

export async function refreshPremiumStatus(): Promise<boolean> {
  if (!lietotajs) return false;
  const res = await api<{ premium?: boolean; expiresAt?: string | null }>('GET', '/api/me/premium');
  if (!res.ok || typeof res.data.premium !== 'boolean') return false;
  if (setPro(res.data.premium, res.data.expiresAt || null) && !location.hash.startsWith('#/admin')) {
    rerouteCb?.();
  }
  return res.data.premium;
}

async function sinhronizet(): Promise<void> {
  if (!lietotajs) return;
  const res = await api<{ dati?: Record<string, unknown> }>('GET', '/api/progress');
  if (!res.ok) {
    toast('Neizdevās ielādēt progresu');
    rerouteCb?.();
    return;
  }
  const s = store.get();
  Object.assign(s, saplust(s, res.data.dati || {}));
  s.visited = s.visited.slice(0, 5);
  ielade = true;
  store.save();
  rerouteCb?.();
}

export function initAccountSyncBackground(): void {
  if (window.PHYSIX?.zinojums) toast(window.PHYSIX.zinojums, 'good');
  if (!lietotajs) {
    setPaywallAccountState({ loggedIn: false, userId: '', premium: false, premiumUntil: null });
    return;
  }
  setPro(lietotajs.premium, lietotajs.expiresAt);
  setOnSaveHook(() => {
    if (!ielade) return;
    if (taimeris) clearTimeout(taimeris);
    taimeris = setTimeout(sutit, 2000);
  });
  void sinhronizet();
}

export function renderAccountView(root: HTMLElement, opts?: { embedded?: boolean }): void {
  const galva = (n: string) =>
    opts?.embedded ? `<h2 style="margin-bottom:12px">${n}</h2>` : `<div class="page-head"><h1>${n}</h1></div>`;

  if (lietotajs) {
    root.innerHTML =
      `${galva('Konts')}<div class="card"><p>Pieteicies kā <b>${esc(lietotajs.epasts)}</b></p>` +
      '<p class="muted">Progress tiek saglabāts mākonī un ir pieejams visās ierīcēs.</p><button class="btn" id="iz">Izrakstīties</button></div>';
    $<HTMLButtonElement>('#iz', root)!.onclick = async () => {
      if (taimeris) clearTimeout(taimeris);
      await sutit();
      await api('POST', '/izrakstities');
      store.reset();
      location.hash = '#/sakums';
      location.reload();
    };
    return;
  }

  root.innerHTML =
    `${galva('Konts')}<div class="card"><p class="muted">Piesakies, lai progress būtu pieejams visās ierīcēs.</p>` +
    '<label class="f">E-pasts<input type="email" id="ep" autocomplete="email"></label>' +
    '<label class="f">Parole<input type="password" id="pa" autocomplete="current-password"></label>' +
    '<div class="row mt"><button class="btn primary" id="pi">Pieteikties</button><button class="btn" id="re">Reģistrēties</button><button class="btn" id="ai">Aizmirsu paroli</button></div>' +
    '<div id="zin" class="mt"></div>' +
    '<p class="muted" style="font-size:.82rem;margin-top:12px">Izveidojot kontu, tu apliecini, ka tev ir vismaz 13 gadi (vai vecāku piekrišana) un piekrīti <a href="#/noteikumi">lietošanas noteikumiem</a> un <a href="#/privatums">privātuma politikai</a>.</p>' +
    '<p class="mt"><a href="#/sakums">Turpināt kā viesis</a></p></div>';

  const dati = () => ({
    email: $<HTMLInputElement>('#ep', root)!.value.trim(),
    password: $<HTMLInputElement>('#pa', root)!.value,
  });
  const zin = (html: string) => ($<HTMLElement>('#zin', root)!.innerHTML = html);
  const pieteikts = () => {
    location.hash = '#/sakums';
    location.reload();
  };
  const darit = (id: string, f: () => Promise<void>) => {
    $<HTMLButtonElement>(id, root)!.onclick = async () => {
      if (!dati().email.includes('@')) {
        $<HTMLInputElement>('#ep', root)?.focus();
        zin('<span class="no">Ieraksti derīgu e-pasta adresi.</span>');
        return;
      }
      zin('<span class="muted">Brīdi…</span>');
      await f();
    };
  };

  darit('#pi', async () => {
    const r = await api('POST', '/pieteikties', dati());
    r.ok ? pieteikts() : zin(`<span class="no">${esc(kluda(r.data))}</span>`);
  });
  darit('#re', async () => {
    const r = await api('POST', '/registreties', dati());
    r.ok ? pieteikts() : zin(`<span class="no">${esc(kluda(r.data))}</span>`);
  });
  darit('#ai', async () => {
    const r = await api<{ zinojums?: string }>('POST', '/parole/aizmirsu', { email: dati().email });
    zin(r.ok ? `<span class="ok">${esc(r.data.zinojums || '')}</span>` : `<span class="no">${esc(kluda(r.data))}</span>`);
  });
}
