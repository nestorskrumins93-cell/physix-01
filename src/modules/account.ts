import type { AuthError, SupabaseClient, User } from '@supabase/supabase-js';
import { $, esc, iet, setOnSaveHook, store, toast } from '../core/store';
import type { StoreState } from '../types';
import { setPaywallAccountState } from './paywall';

const env = import.meta.env;
const ADRESE: string = env.VITE_SUPABASE_URL || 'https://tmwfoaopkkftncurdlds.supabase.co';
const ATSLEGA: string = env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_2wRTPLdt0P2KITC_cEWhLw_L7Q1ht5S';
const SITE_URL: string = env.VITE_SITE_URL || 'https://physixlv.com';
const ADMIN_EMAIL = String(env.VITE_ADMIN_EMAIL || 'nestorsgames1337@gmail.com').trim().toLowerCase();
const AT = 'fizikalv:atjaunot';

function getAuthRedirectUrl(recovery = false): string {
  const base = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? location.origin : SITE_URL.replace(/\/$/, '');
  return `${base}/konts${recovery ? '?recovery=1' : ''}`;
}

let sb: SupabaseClient | null = null;
let loadPromise: Promise<SupabaseClient | null> | null = null;
let lietotajs: User | null = null;
let ielade = false;
let taimeris: ReturnType<typeof setTimeout> | null = null;
let jaunaParole = false;
let tikkoPieteicies = /[?&]code=/.test(location.search); // SIGNED_IN pienāk arī, ielādējot lapu, tāpēc īstu pieteikšanos atzīmē atsevišķi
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
    // getSession pati atjauno pilnvaru, kurai beidzas termiņš
    const { data } = await (forceRefresh ? client.auth.refreshSession() : client.auth.getSession());
    return data.session?.access_token || null;
  } catch {
    return null;
  }
}

export async function hasVerifiedClientSession(): Promise<boolean> {
  const client = await loadSupabase();
  if (!client) return false;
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
): Promise<{ data: T | null; error: { message: string } | null }> {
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

async function sutit(dati?: unknown): Promise<boolean> {
  if (!lietotajs || !sb) return false;
  if (taimeris) clearTimeout(taimeris);
  if (!dati) {
    // citā ierīcē iegūto progresu un piezīmes nedrīkst pārrakstīt
    const { data, error } = await sb.from('progress').select('dati').eq('lietotajs_id', lietotajs.id).maybeSingle();
    if (error) {
      toast('Neizdevās saglabāt mākonī');
      return false;
    }
    const s = store.get();
    dati = Object.assign(s, arMakoni(s, data?.dati ?? {}));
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
  const changed = setPaywallAccountState({ email: lietotajs.email, premium: prem.active, premiumUntil: prem.until });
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
  setPaywallAccountState({ email: lietotajs.email, premium: prem.active, premiumUntil: prem.until });
  if (progRes.error) {
    toast('Neizdevās ielādēt progresu');
    rerouteCb?.();
    return;
  }
  const s = store.get();
  const m = progRes.data?.dati ?? {};
  // tikko piesakoties, konta iestatījumi ir svarīgāki par jaunas ierīces noklusējumiem
  Object.assign(s, saplust(s, m), iestatijumi(tikkoPieteicies ? { ...s, ...m } : s));
  tikkoPieteicies = false;
  ielade = true;
  store.save();
  rerouteCb?.();
}

function wireClient(client: SupabaseClient): void {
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
      tikkoPieteicies = !hasStoredSupabaseSession(); // bez interneta sesija paliek krātuvē, un tā nav jauna pieteikšanās
      setPaywallAccountState(null);
    } else {
      setPaywallAccountState({ email: lietotajs.email });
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

function loadSupabase(): Promise<SupabaseClient | null> {
  if (sb) return Promise.resolve(sb);
  if (loadPromise) return loadPromise;

  // bibliotēka ir bundle, bet ielādējas atsevišķi tikai tad, kad vajag kontu
  loadPromise = import('@supabase/supabase-js')
    .then(({ createClient }) => {
      wireClient(createClient(ADRESE, ATSLEGA, { auth: { flowType: 'pkce' } }));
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

/** Kontu pieslēdz uzreiz tikai ar saglabātu sesiju, e-pasta saiti vai /admin; viesim – kad atver konta lapu. */
export function initAccountSyncBackground(): void {
  if (
    /[?&]code=/.test(location.search) ||
    /access_token=|type=recovery/.test(location.hash) ||
    location.pathname.startsWith('/admin') ||
    hasStoredSupabaseSession()
  )
    void loadSupabase();
}

const KLUDAS: Record<string, string> = {
  invalid_credentials: 'Nepareizs e-pasts vai parole.',
  email_not_confirmed: 'E-pasts vēl nav apstiprināts. Atver saiti, ko nosūtījām uz tavu e-pastu.',
  user_already_exists: 'Konts ar šo e-pastu jau ir. Piesakies vai izvēlies „Aizmirsu paroli”.',
  email_exists: 'Konts ar šo e-pastu jau ir. Piesakies vai izvēlies „Aizmirsu paroli”.',
  weak_password: 'Parole ir pārāk vienkārša. Izvēlies garāku un grūtāk uzminamu.',
  same_password: 'Jaunajai parolei jāatšķiras no vecās.',
  email_address_invalid: 'Šī e-pasta adrese neder. Pārbaudi, vai tā ierakstīta pareizi.',
  validation_failed: 'Ieraksti derīgu e-pasta adresi un paroli.',
  over_request_rate_limit: 'Pārāk daudz mēģinājumu. Pagaidi dažas minūtes un mēģini vēlreiz.',
  over_email_send_rate_limit: 'Nosūtīts pārāk daudz e-pastu. Pagaidi un mēģini vēlreiz vēlāk.',
};
const kludasTeksts = (e: AuthError | null): string =>
  e ? KLUDAS[e.code ?? ''] || 'Neizdevās. Pārbaudi interneta savienojumu un mēģini vēlreiz.' : '';

export function renderAccountView(root: HTMLElement): void {
  const galva = (n: string) => `<h2 style="margin-bottom:12px">${n}</h2>`;

  if (!sb) {
    root.innerHTML = `${galva('Konts')}<div class="card"><p class="muted">Pieslēdzas konta servisam…</p></div>`;
    void loadSupabase().then((client) => {
      if (!client) {
        root.innerHTML = `${galva('Konts')}<div class="card"><p>Konts nav pieejams bez interneta vai mākoņa savienojuma.</p><p class="mt"><a href="/">Turpināt lokāli</a></p></div>`;
        return;
      }
      renderAccountView(root);
    });
    return;
  }

  if (jaunaParole) {
    root.innerHTML =
      `${galva('Jauna parole')}<form class="card glow" novalidate><p class="muted">Ievadi jaunu paroli savam kontam (vismaz 6 simboli).</p>` +
      '<label class="f">Jaunā parole<input type="password" id="jp" autocomplete="new-password" minlength="6"></label>' +
      '<button class="btn primary mt">Saglabāt jauno paroli</button><div id="zin" class="mt" role="status"></div></form>';
    $<HTMLFormElement>('form', root)!.onsubmit = async (e) => {
      e.preventDefault();
      const pw = $<HTMLInputElement>('#jp', root)!.value;
      if (pw.length < 6) {
        $<HTMLElement>('#zin', root)!.innerHTML = '<span class="no">Parolei jābūt vismaz 6 simbolus garai.</span>';
        return;
      }
      const { error } = await sb!.auth.updateUser({ password: pw });
      if (error) {
        $<HTMLElement>('#zin', root)!.innerHTML = `<span class="no">${kludasTeksts(error)}</span>`;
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
    `${galva('Konts')}<form class="card" novalidate><p class="muted">Piesakies, lai progress būtu pieejams visās ierīcēs.</p>` +
    '<label class="f">E-pasts<input type="email" id="ep" autocomplete="email"></label>' +
    '<label class="f">Parole<input type="password" id="pa" autocomplete="current-password"></label>' +
    '<div class="row mt"><button class="btn primary">Pieteikties</button><button type="button" class="btn" id="re">Reģistrēties</button><button type="button" class="btn" id="ai">Aizmirsu paroli</button></div>' +
    '<div id="zin" class="mt" role="status"></div>' +
    '<p class="muted" style="font-size:.82rem;margin-top:12px">Izveidojot kontu, tu apliecini, ka tev ir vismaz 13 gadi (vai vecāku piekrišana) un piekrīti <a href="/noteikumi">lietošanas noteikumiem</a> un <a href="/privatums">privātuma politikai</a>.</p>' +
    '<p class="mt"><a href="/">Turpināt kā viesis</a></p></form>';

  const dati = () => ({
    email: $<HTMLInputElement>('#ep', root)!.value.trim(),
    password: $<HTMLInputElement>('#pa', root)!.value,
  });
  const darit = (id: string, notikums: 'click' | 'submit', f: () => Promise<{ kluda: string; zinojums: string }>) => {
    $(id, root)!.addEventListener(notikums, async (e) => {
      e.preventDefault();
      const zin = $('#zin', root)!;
      zin.innerHTML = '<span class="muted">Brīdi…</span>';
      const { kluda, zinojums } = await f();
      zin.innerHTML = kluda ? `<span class="no">${kluda}</span>` : `<span class="ok">${zinojums}</span>`;
    });
  };

  darit('form', 'submit', async () => {
    try {
      localStorage.removeItem(AT);
    } catch {
      // ignore
    }
    const r = await sb!.auth.signInWithPassword(dati());
    if (!r.error) toast('Pieteikšanās veiksmīga!', 'good');
    return { kluda: kludasTeksts(r.error), zinojums: '' };
  });
  darit('#re', 'click', async () => {
    const d = dati();
    if (!d.email || !d.email.includes('@')) {
      $<HTMLInputElement>('#ep', root)?.focus();
      return { kluda: 'Ieraksti derīgu e-pasta adresi.', zinojums: '' };
    }
    const r = await sb!.auth.signUp({ ...d, options: { emailRedirectTo: getAuthRedirectUrl() } });
    return {
      kluda: kludasTeksts(r.error),
      zinojums: r.data?.session ? 'Konts izveidots!' : 'Pārbaudi e-pastu un apstiprini reģistrāciju.',
    };
  });
  darit('#ai', 'click', async () => {
    const email = dati().email;
    if (!email || !email.includes('@')) {
      $<HTMLInputElement>('#ep', root)?.focus();
      return { kluda: 'Vispirms ieraksti savu e-pasta adresi augstāk esošajā laukā.', zinojums: '' };
    }
    try {
      localStorage.setItem(AT, String(Date.now()));
    } catch {
      // ignore
    }
    const r = await sb!.auth.resetPasswordForEmail(email, { redirectTo: getAuthRedirectUrl(true) });
    return {
      kluda: kludasTeksts(r.error),
      zinojums: 'Saite paroles maiņai nosūtīta uz e-pastu! Pārbaudi iesūtni (arī mēstules) — tā atvērs paroles maiņas formu.',
    };
  });
}
