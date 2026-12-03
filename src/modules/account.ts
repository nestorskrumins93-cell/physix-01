import { $, esc, setOnSaveHook, store, toast } from '../core/store';
import { setPaywallAccountState } from './paywall';

const ADRESE = 'https://banicoctqitrflusyshm.supabase.co';
const ATSLEGA = 'sb_publishable_gcuurQACvO8-8QxAAv6YAg_79NTMevD';
const AT = 'fizikalv:atjaunot';

interface SupabaseClientLike {
  from: (table: string) => any;
  auth: {
    onAuthStateChange: (cb: (ev: string, ses: { user: { id: string; email?: string } } | null) => void) => void;
    updateUser: (args: { password: string }) => Promise<{ error: { message: string } | null }>;
    signOut: () => Promise<void>;
    signInWithPassword: (args: { email: string; password: string }) => Promise<{ error: { message: string } | null }>;
    signUp: (args: any) => Promise<{ data?: { session?: unknown }; error: { message: string } | null }>;
    resetPasswordForEmail: (email: string, opts: { redirectTo: string }) => Promise<{ error: { message: string } | null }>;
  };
}

declare global {
  interface Window {
    supabase?: { createClient: (url: string, key: string, opts?: any) => SupabaseClientLike };
  }
}

let sb: SupabaseClientLike | null = null;
let loadPromise: Promise<SupabaseClientLike | null> | null = null;
let lietotajs: { id: string; email?: string } | null = null;
let ielade = false;
let taimeris: ReturnType<typeof setTimeout> | null = null;
let jaunaParole = false;
let rerouteCb: (() => void) | null = null;

export function isLoggedIn(): boolean {
  return !!lietotajs;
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
  if (!lietotajs || !sb) return;
  const { error } = await sb
    .from('progress')
    .upsert({ lietotajs_id: lietotajs.id, dati: store.get(), atjaunots: new Date().toISOString() });
  if (error) toast('Neizdevās saglabāt mākonī');
}

async function ieladetPremium(): Promise<boolean> {
  if (!lietotajs || !sb) return false;
  try {
    const { data, error } = await sb.from('profili').select('premium').eq('id', lietotajs.id).maybeSingle();
    if (error) return false;
    return !!(data && data.premium);
  } catch {
    return false;
  }
}

export async function refreshPremiumStatus(): Promise<boolean> {
  if (!lietotajs || !sb) return false;
  const prem = await ieladetPremium();
  setPaywallAccountState({
    loggedIn: true,
    userId: lietotajs.id,
    email: lietotajs.email,
    premium: prem,
  });
  return prem;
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
    premium: prem,
  });
  if (progRes.error) {
    toast('Neizdevās ielādēt progresu');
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
    taimeris = setTimeout(sutit, 2000);
  });

  client.auth.onAuthStateChange((ev, ses) => {
    lietotajs = ses ? ses.user : null;
    if (!lietotajs) {
      ielade = false;
      setPaywallAccountState({ loggedIn: false, userId: '', premium: false });
    } else {
      setPaywallAccountState({ loggedIn: true, userId: lietotajs.id, email: lietotajs.email, premium: false });
    }
    if (ev === 'PASSWORD_RECOVERY' || (ev === 'SIGNED_IN' && atjaunosana())) {
      jaunaParole = true;
      location.hash = '#/konts';
      setTimeout(() => rerouteCb?.(), 0);
    }
    if (lietotajs && !ielade && (ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION')) {
      setTimeout(sinhronizet, 0);
    }
  });
}

function loadSupabase(): Promise<SupabaseClientLike | null> {
  if (sb) return Promise.resolve(sb);
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve) => {
    if (window.supabase?.createClient) {
      wireClient(window.supabase.createClient(ADRESE, ATSLEGA, { auth: { flowType: 'pkce' } }));
      resolve(sb);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1';
    script.async = true;
    const timer = setTimeout(() => resolve(null), 6000);
    script.onload = () => {
      clearTimeout(timer);
      if (window.supabase?.createClient) {
        wireClient(window.supabase.createClient(ADRESE, ATSLEGA, { auth: { flowType: 'pkce' } }));
        resolve(sb);
      } else {
        resolve(null);
      }
    };
    script.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    document.head.appendChild(script);
  });

  return loadPromise;
}

export function initAccountSyncBackground(): void {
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
    opts?.embedded ? `<h2 style="margin-bottom:12px">🔐 ${n}</h2>` : `<div class="page-head"><h1>🔐 ${n}</h1></div>`;

  if (!sb) {
    root.innerHTML = `${galva('Konts')}<div class="card"><p class="muted">Pieslēdzas konta servisam…</p></div>`;
    void loadSupabase().then((client) => {
      if (!client) {
        root.innerHTML = `${galva('Konts')}<div class="card"><p>Konts nav pieejams bez interneta vai mākoņa savienojuma.</p><p class="mt"><a href="#/sakums">Turpināt lokāli →</a></p></div>`;
        return;
      }
      renderAccountView(root, opts);
    });
    return;
  }

  if (jaunaParole) {
    root.innerHTML =
      `${galva('Jauna parole')}<div class="card"><label class="f">Jaunā parole<input type="password" id="jp" autocomplete="new-password"></label>` +
      '<button class="btn primary mt" id="sg">Saglabāt</button><div id="zin" class="mt"></div></div>';
    $<HTMLButtonElement>('#sg', root)!.onclick = async () => {
      const { error } = await sb!.auth.updateUser({ password: $<HTMLInputElement>('#jp', root)!.value });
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
      toast('Parole nomainīta');
      rerouteCb?.();
    };
    return;
  }

  if (lietotajs) {
    root.innerHTML =
      `${galva('Konts')}<div class="card"><p>Pieteicies kā <b>${esc(lietotajs.email || '')}</b></p>` +
      '<p class="muted">Progress tiek saglabāts mākonī un ir pieejams visās ierīcēs.</p><button class="btn" id="iz">Izrakstīties</button></div>';
    $<HTMLButtonElement>('#iz', root)!.onclick = async () => {
      if (taimeris) clearTimeout(taimeris);
      await sutit();
      await sb!.auth.signOut();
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
    '<div id="zin" class="mt"></div><p class="mt"><a href="#/sakums">Turpināt kā viesis →</a></p></div>';

  const dati = () => ({
    email: $<HTMLInputElement>('#ep', root)!.value.trim(),
    password: $<HTMLInputElement>('#pa', root)!.value,
  });
  const atpakal = location.origin + location.pathname;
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
    const r = await sb!.auth.signUp({ ...dati(), options: { emailRedirectTo: atpakal } });
    return {
      error: r.error,
      zinojums: r.data?.session ? 'Konts izveidots!' : 'Pārbaudi e-pastu un apstiprini reģistrāciju.',
    };
  });
  darit('#ai', async () => {
    try {
      localStorage.setItem(AT, String(Date.now()));
    } catch {
      // ignore
    }
    const r = await sb!.auth.resetPasswordForEmail(dati().email, { redirectTo: atpakal });
    return { error: r.error, zinojums: 'Ja šāds konts pastāv, uz e-pastu atnāks saite paroles maiņai.' };
  });
}
