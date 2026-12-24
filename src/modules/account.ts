import { $, esc, iet, setOnSaveHook, store, toast } from '../core/store';
import { setPaywallAccountState } from './paywall';

const ADRESE =
  ((import.meta as any).env?.VITE_SUPABASE_URL as string | undefined) || 'https://tmwfoaopkkftncurdlds.supabase.co';
const ATSLEGA =
  ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string | undefined) ||
  'sb_publishable_2wRTPLdt0P2KITC_cEWhLw_L7Q1ht5S';
const SITE_URL = ((import.meta as any).env?.VITE_SITE_URL as string | undefined) || 'https://physixlv.com';
const ADMIN_EMAIL = (((import.meta as any).env?.VITE_ADMIN_EMAIL as string | undefined) || 'nestorsgames1337@gmail.com')
  .trim()
  .toLowerCase();
const AT = 'fizikalv:atjaunot';

function getAuthRedirectUrl(recovery = false): string {
  const base =
    typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
      ? `${location.origin}/`
      : `${SITE_URL.replace(/\/$/, '')}/`;
  return recovery ? `${base}konts?recovery=1` : `${base}konts`;
}

interface SupabaseUserLike {
  id: string;
  email?: string;
  app_metadata?: Record<string, unknown>;
}

interface SupabaseClientLike {
  from: (table: string) => any;
  rpc: (fn: string, params?: Record<string, unknown>) => Promise<{ data: any; error: { message: string; code?: string } | null }>;
  auth: {
    getSession: () => Promise<{ data: { session: { access_token: string; expires_at?: number; user: SupabaseUserLike } | null } }>;
    refreshSession?: () => Promise<{ data: { session: { access_token: string; expires_at?: number; user: SupabaseUserLike } | null } }>;
    getUser?: () => Promise<{ data: { user: SupabaseUserLike | null }; error: { message: string } | null }>;
    onAuthStateChange: (cb: (ev: string, ses: { user: SupabaseUserLike } | null) => void) => void;
    updateUser: (args: { password: string }) => Promise<{ error: { message: string } | null }>;
    signOut: () => Promise<void>;
    signInWithPassword: (args: { email: string; password: string }) => Promise<{ error: { message: string } | null }>;
    signUp: (args: any) => Promise<{ data?: { session?: unknown }; error: { message: string } | null }>;
    resetPasswordForEmail: (email: string, opts: { redirectTo: string }) => Promise<{ error: { message: string } | null }>;
  };
}

let sb: SupabaseClientLike | null = null;
let loadPromise: Promise<SupabaseClientLike | null> | null = null;
let lietotajs: SupabaseUserLike | null = null;
let ielade = false;
let taimeris: ReturnType<typeof setTimeout> | null = null;
let jaunaParole = false;
let rerouteCb: (() => void) | null = null;

export function isLoggedIn(): boolean {
  return !!lietotajs;
}

export function isAdmin(): boolean {
  return !!(lietotajs?.email && lietotajs.email.trim().toLowerCase() === ADMIN_EMAIL);
}

export function getUserEmail(): string {
  return lietotajs?.email || '';
}

export async function getAccessToken(forceRefresh = false): Promise<string | null> {
  const client = await loadSupabase();
  if (!client) return null;
  try {
    if (forceRefresh && client.auth.refreshSession) {
      const refreshed = await client.auth.refreshSession();
      if (refreshed?.data?.session?.access_token) {
        return refreshed.data.session.access_token;
      }
    }
    const { data } = await client.auth.getSession();
    const session = data?.session;
    if (!session) return null;
    const expiresSoon = typeof session.expires_at === 'number' && session.expires_at * 1000 < Date.now() + 60_000;
    if (expiresSoon && client.auth.refreshSession) {
      const refreshed = await client.auth.refreshSession();
      if (refreshed?.data?.session?.access_token) {
        return refreshed.data.session.access_token;
      }
    }
    return session.access_token || null;
  } catch {
    return null;
  }
}

export async function hasVerifiedClientSession(): Promise<boolean> {
  const client = await loadSupabase();
  if (!client || !client.auth.getUser) return false;
  try {
    const { data, error } = await client.auth.getUser();
    return !error && !!data?.user;
  } catch {
    return false;
  }
}

export async function callSupabaseRpc<T = any>(
  fn: string,
  params?: Record<string, unknown>
): Promise<{ data: T | null; error: { message: string; code?: string } | null }> {
  const client = await loadSupabase();
  if (!client) return { data: null, error: { message: 'Nav savienojuma ar Supabase.' } };
  return client.rpc(fn, params);
}

export function isPasswordRecovery(): boolean {
  return jaunaParole;
}

export function setRerouteHook(fn: () => void): void {
  rerouteCb = fn;
}

const atjaunosana = (): boolean => {
  try {
    return Date.now() - Number(localStorage.getItem(AT)) < 36e5;
  } catch {
    return false;
  }
};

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

async function sutit(dati?: unknown): Promise<boolean> {
  if (!lietotajs || !sb) return false;
  if (taimeris) clearTimeout(taimeris);
  if (!dati) {
    // citā ierīcē rakstītās piezīmes nedrīkst pārrakstīt
    const s = store.get();
    const { data, error } = await sb.from('progress').select('piezimes:dati->piezimes').eq('lietotajs_id', lietotajs.id).maybeSingle();
    if (error) {
      toast('Neizdevās saglabāt mākonī');
      return false;
    }
    s.piezimes = saplust(s.piezimes, data?.piezimes ?? {});
    dati = s;
  }
  const { error } = await sb
    .from('progress')
    .upsert({ lietotajs_id: lietotajs.id, dati, atjaunots: new Date().toISOString() });
  if (error) toast('Neizdevās saglabāt mākonī');
  return !error;
}

/** Dzēš progresu arī mākonī, citādi nākamā sinhronizācija to atjaunotu. */
export const dzestMakoni = async (): Promise<boolean> => !lietotajs || sutit({});

async function ieladetPremium(): Promise<{ active: boolean; until: string | null }> {
  const nav = { active: false, until: null };
  if (!lietotajs || !sb) return nav;
  const { data, error } = await sb
    .from('profili')
    .select('premium, premium_lidz, stripe_klients')
    .eq('id', lietotajs.id)
    .maybeSingle();
  if (error) toast('Neizdevās pārbaudīt Physix Pro statusu');
  if (!data?.premium) return nav;
  if (data.stripe_klients || !data.premium_lidz) return { active: true, until: null };
  return Date.parse(data.premium_lidz) > Date.now() ? { active: true, until: data.premium_lidz } : nav;
}

export async function refreshPremiumStatus(): Promise<boolean> {
  if (!lietotajs || !sb) return false;
  const prem = await ieladetPremium();
  const changed = setPaywallAccountState({
    loggedIn: true,
    userId: lietotajs.id,
    email: lietotajs.email,
    premium: prem.active,
    premiumUntil: prem.until,
  });
  if (changed && !location.pathname.startsWith('/admin')) {
    rerouteCb?.();
  }
  return prem.active;
}

async function sinhronizet(): Promise<void> {
  if (!lietotajs || !sb) return;
  const [progRes, prem] = await Promise.all([
    sb.from('progress').select('dati').eq('lietotajs_id', lietotajs.id).maybeSingle(),
    ieladetPremium(),
  ]);
  setPaywallAccountState({
    loggedIn: true,
    userId: lietotajs.id,
    email: lietotajs.email,
    premium: prem.active,
    premiumUntil: prem.until,
  });
  if (progRes.error) {
    toast('Neizdevās ielādēt progresu');
    rerouteCb?.();
    return;
  }
  const s = store.get();
  Object.assign(s, saplust(s, progRes.data ? progRes.data.dati : {}));
  s.visited = s.visited.slice(0, 5);
  ielade = true;
  store.save();
  rerouteCb?.();
}

function wireClient(client: SupabaseClientLike): void {
  sb = client;
  setOnSaveHook(() => {
    if (!lietotajs || !ielade) return;
    if (taimeris) clearTimeout(taimeris);
    taimeris = setTimeout(() => void sutit(), 2000);
  });

  const recoveryHash = /type=recovery|recovery=1/.test(location.hash + location.search);

  client.auth.onAuthStateChange((ev, ses) => {
    lietotajs = ses ? ses.user : null;
    if (!lietotajs) {
      ielade = false;
      setPaywallAccountState({ loggedIn: false, userId: '', premium: false, premiumUntil: null });
    } else {
      setPaywallAccountState({ loggedIn: true, userId: lietotajs.id, email: lietotajs.email });
    }
    if (ev === 'PASSWORD_RECOVERY' || ((ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION') && (atjaunosana() || recoveryHash))) {
      jaunaParole = true;
      try {
        if (location.search.includes('code=') || location.hash.includes('access_token=')) {
          history.replaceState(null, '', '/konts');
        } else {
          iet('/konts');
        }
      } catch {
        iet('/konts');
      }
      setTimeout(() => rerouteCb?.(), 0);
    }
    if (lietotajs && !ielade && (ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION')) {
      setTimeout(sinhronizet, 0);
    } else if (lietotajs && (ev === 'SIGNED_IN' || ev === 'TOKEN_REFRESHED' || ev === 'USER_UPDATED')) {
      setTimeout(() => void refreshPremiumStatus(), 0);
    }
  });
}

function loadSupabase(): Promise<SupabaseClientLike | null> {
  if (sb) return Promise.resolve(sb);
  if (loadPromise) return loadPromise;

  // bibliotēka ir bundle, bet ielādējas atsevišķi tikai tad, kad vajag kontu
  loadPromise = import('@supabase/supabase-js')
    .then(({ createClient }) => {
      wireClient(createClient(ADRESE, ATSLEGA, { auth: { flowType: 'pkce' } }) as unknown as SupabaseClientLike);
      return sb;
    })
    .catch(() => null);

  return loadPromise;
}

function hasStoredSupabaseSession(): boolean {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && /^sb-.*-auth-token$/.test(k) && localStorage.getItem(k)) {
        return true;
      }
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

export function initAccountSyncBackground(): void {
  const hasAuthCallback =
    /[?&]code=/.test(location.search) ||
    /access_token=|type=recovery/.test(location.hash) ||
    location.pathname.startsWith('/admin') ||
    hasStoredSupabaseSession();
  if (hasAuthCallback) {
    void loadSupabase();
    return;
  }
  if ('requestIdleCallback' in window) {
    (window as Window & { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(() => {
      void loadSupabase();
    });
  } else {
    setTimeout(() => void loadSupabase(), 1200);
  }
}

export function renderAccountView(root: HTMLElement, opts?: { embedded?: boolean }): void {
  const galva = (n: string) =>
    opts?.embedded ? `<h2 style="margin-bottom:12px">${n}</h2>` : `<div class="page-head"><h1>${n}</h1></div>`;

  if (!sb) {
    root.innerHTML = `${galva('Konts')}<div class="card"><p class="muted">Pieslēdzas konta servisam…</p></div>`;
    void loadSupabase().then((client) => {
      if (!client) {
        root.innerHTML = `${galva('Konts')}<div class="card"><p>Konts nav pieejams bez interneta vai mākoņa savienojuma.</p><p class="mt"><a href="/">Turpināt lokāli</a></p></div>`;
        return;
      }
      renderAccountView(root, opts);
    });
    return;
  }

  if (jaunaParole) {
    root.innerHTML =
      `${galva('Jauna parole')}<div class="card glow"><p class="muted">Ievadi jaunu paroli savam kontam (vismaz 6 simboli).</p>` +
      '<label class="f">Jaunā parole<input type="password" id="jp" autocomplete="new-password" minlength="6"></label>' +
      '<button class="btn primary mt" id="sg">Saglabāt jauno paroli</button><div id="zin" class="mt"></div></div>';
    $<HTMLButtonElement>('#sg', root)!.onclick = async () => {
      const pw = $<HTMLInputElement>('#jp', root)!.value;
      if (pw.length < 6) {
        $<HTMLElement>('#zin', root)!.innerHTML = '<span class="no">Parolei jābūt vismaz 6 simbolus garai.</span>';
        return;
      }
      const { error } = await sb!.auth.updateUser({ password: pw });
      if (error) {
        $<HTMLElement>('#zin', root)!.innerHTML = `<span class="no">${esc(error.message)}</span>`;
        return;
      }
      jaunaParole = false;
      try {
        localStorage.removeItem(AT);
      } catch {
        // ignore
      }
      toast('Parole nomainīta!', 'good');
      rerouteCb?.();
    };
    return;
  }

  if (lietotajs) {
    root.innerHTML =
      `${galva('Konts')}<div class="card"><p>Pieteicies kā <b>${esc(lietotajs.email || '')}</b></p>` +
      '<p class="muted">Progress tiek saglabāts mākonī un ir pieejams visās ierīcēs.</p><button class="btn" id="iz">Izrakstīties</button></div>';
    $<HTMLButtonElement>('#iz', root)!.onclick = async () => {
      // vispirms apvieno ar mākoni; ja tas neizdodas, neizraksta, lai progress nepazustu
      if (!ielade) await sinhronizet();
      if (!ielade || !(await sutit())) return;
      await sb!.auth.signOut();
      store.reset();
      iet('/');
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
    '<p class="muted" style="font-size:.82rem;margin-top:12px">Izveidojot kontu, tu apliecini, ka tev ir vismaz 13 gadi (vai vecāku piekrišana) un piekrīti <a href="/noteikumi">lietošanas noteikumiem</a> un <a href="/privatums">privātuma politikai</a>.</p>' +
    '<p class="mt"><a href="/">Turpināt kā viesis</a></p></div>';

  const dati = () => ({
    email: $<HTMLInputElement>('#ep', root)!.value.trim(),
    password: $<HTMLInputElement>('#pa', root)!.value,
  });
  const atpakal = getAuthRedirectUrl(false);
  const atpakalParolei = getAuthRedirectUrl(true);
  const darit = (id: string, f: () => Promise<{ error: { message: string } | null; zinojums: string }>) => {
    $<HTMLButtonElement>(id, root)!.onclick = async () => {
      $<HTMLElement>('#zin', root)!.innerHTML = '<span class="muted">Brīdi…</span>';
      const { error, zinojums } = await f();
      $<HTMLElement>('#zin', root)!.innerHTML = error
        ? `<span class="no">${esc(error.message)}</span>`
        : `<span class="ok">${zinojums}</span>`;
    };
  };

  darit('#pi', async () => {
    try {
      localStorage.removeItem(AT);
    } catch {
      // ignore
    }
    const r = await sb!.auth.signInWithPassword(dati());
    if (!r.error) toast('Pieteikšanās veiksmīga!', 'good');
    return { error: r.error, zinojums: '' };
  });
  darit('#re', async () => {
    const d = dati();
    if (!d.email || !d.email.includes('@')) {
      $<HTMLInputElement>('#ep', root)?.focus();
      return { error: { message: 'Ieraksti derīgu e-pasta adresi.' }, zinojums: '' };
    }
    const r = await sb!.auth.signUp({ ...d, options: { emailRedirectTo: atpakal } });
    return {
      error: r.error,
      zinojums: r.data?.session ? 'Konts izveidots!' : 'Pārbaudi e-pastu un apstiprini reģistrāciju.',
    };
  });
  darit('#ai', async () => {
    const email = dati().email;
    if (!email || !email.includes('@')) {
      $<HTMLInputElement>('#ep', root)?.focus();
      return { error: { message: 'Vispirms ieraksti savu e-pasta adresi augstāk esošajā laukā.' }, zinojums: '' };
    }
    try {
      localStorage.setItem(AT, String(Date.now()));
    } catch {
      // ignore
    }
    const r = await sb!.auth.resetPasswordForEmail(email, { redirectTo: atpakalParolei });
    return {
      error: r.error,
      zinojums: 'Saite paroles maiņai nosūtīta uz e-pastu! Pārbaudi iesūtni (arī mēstules) — tā atvērs paroles maiņas formu.',
    };
  });
}
