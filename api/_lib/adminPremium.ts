import crypto from 'node:crypto';

const DEFAULT_SUPABASE_URL = 'https://tmwfoaopkkftncurdlds.supabase.co';
const DEFAULT_ADMIN_EMAIL = 'nestorsgames1337@gmail.com';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface AdminUserRecord {
  id: string;
  email: string;
  createdAt: string | null;
  premium: boolean;
  expiresAt: string | null;
  source: string | null;
  stripeLinked: boolean;
}

export interface ApiResult {
  status: number;
  body: Record<string, unknown>;
}

interface SupabaseAdminUser {
  id: string;
  email?: string;
  created_at?: string;
  email_confirmed_at?: string | null;
  confirmed_at?: string | null;
  app_metadata?: Record<string, unknown>;
}

interface ProfiliRow {
  id: string;
  premium?: boolean;
  premium_lidz?: string | null;
  stripe_klients?: string | null;
}

function cleanEnv(raw: string | undefined): string {
  return (raw || '').trim().replace(/^['"]+|['"]+$/g, '').trim();
}

function normalizeSupabaseUrl(raw: string | undefined): string {
  const cleaned = cleanEnv(raw).replace(/\/+$/, '');
  if (!cleaned) return DEFAULT_SUPABASE_URL;
  const withScheme = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  try {
    const parsed = new URL(withScheme);
    if (!parsed.hostname || parsed.hostname === 'supabase.com') {
      return DEFAULT_SUPABASE_URL;
    }
    return parsed.origin;
  } catch {
    return DEFAULT_SUPABASE_URL;
  }
}

function getConfig() {
  const rawUrl = cleanEnv(process.env.SUPABASE_URL) || cleanEnv(process.env.VITE_SUPABASE_URL);
  const supabaseUrl = normalizeSupabaseUrl(rawUrl);
  const serviceKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY).replace(/[\r\n]+/g, '');
  const adminEmails = (cleanEnv(process.env.ADMIN_EMAIL) || DEFAULT_ADMIN_EMAIL)
    .split(',')
    .map((s: string) => s.trim().toLowerCase())
    .filter(Boolean);
  const adminSecret = cleanEnv(process.env.ADMIN_SECRET);
  return { supabaseUrl, serviceKey, adminEmails, adminSecret };
}

function constantTimeMatch(provided: string, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = crypto.createHash('sha256').update(provided).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) return null;
  return email;
}

export function addMonthsUtc(from: Date, months: number): Date {
  const d = new Date(from.getTime());
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + months);
  if (d.getUTCDate() < day) {
    d.setUTCDate(0);
  }
  return d;
}

function adminHeaders(serviceKey: string, extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: serviceKey,
    'Content-Type': 'application/json',
    'User-Agent': 'physix-server/1.0',
    ...extra,
  };
  // Legacy service_role keys are JWTs (eyJ...); modern sb_secret_ keys are not JWTs and must use apikey only.
  if (serviceKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }
  return headers;
}

function describeFetchError(err: unknown): string {
  if (!(err instanceof Error)) return 'tīkla kļūda';
  const cause = (err as Error & { cause?: { code?: string; message?: string } }).cause;
  return cause?.code || cause?.message || err.message || 'tīkla kļūda';
}

export async function verifyAdminRequest(headers: {
  authorization?: string | string[];
  'x-admin-secret'?: string | string[];
}): Promise<{ ok: true; actor: string; supabaseUrl: string; serviceKey: string } | { ok: false; status: number; error: string }> {
  const { supabaseUrl: configuredUrl, serviceKey, adminEmails, adminSecret } = getConfig();
  if (!serviceKey) {
    return {
      ok: false,
      status: 503,
      error: 'Serverī nav iestatīts SUPABASE_SERVICE_ROLE_KEY. Pievieno to vides mainīgajos (Secrets / Vercel Env).',
    };
  }

  const secretHeader = Array.isArray(headers['x-admin-secret']) ? headers['x-admin-secret'][0] : headers['x-admin-secret'];
  if (adminSecret && secretHeader && constantTimeMatch(secretHeader.trim(), adminSecret)) {
    return { ok: true, actor: 'admin-secret', supabaseUrl: configuredUrl, serviceKey };
  }

  const authHeader = Array.isArray(headers.authorization) ? headers.authorization[0] : headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Nepieciešama administratora autorizācija.' };
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return { ok: false, status: 401, error: 'Trūkst autorizācijas pilnvaras.' };
  }

  if (adminSecret && constantTimeMatch(token, adminSecret)) {
    return { ok: true, actor: 'admin-secret', supabaseUrl: configuredUrl, serviceKey };
  }

  let supabaseUrl = configuredUrl;
  let res: Response;
  try {
    res = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${token}`,
        'User-Agent': 'physix-server/1.0',
      },
    });
  } catch (err) {
    if (supabaseUrl !== DEFAULT_SUPABASE_URL) {
      try {
        res = await fetch(`${DEFAULT_SUPABASE_URL}/auth/v1/user`, {
          method: 'GET',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${token}`,
            'User-Agent': 'physix-server/1.0',
          },
        });
        supabaseUrl = DEFAULT_SUPABASE_URL;
      } catch (retryErr) {
        return {
          ok: false,
          status: 502,
          error: `Neizdevās sazināties ar Supabase autentifikāciju (${describeFetchError(retryErr)}).`,
        };
      }
    } else {
      return {
        ok: false,
        status: 502,
        error: `Neizdevās sazināties ar Supabase autentifikāciju (${describeFetchError(err)}).`,
      };
    }
  }

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { message?: string; msg?: string; error_code?: string };
    const detail = `${errBody.message || ''} ${errBody.msg || ''}`.toLowerCase();
    if (detail.includes('invalid api key') || detail.includes('forbidden use of secret')) {
      return {
        ok: false,
        status: 503,
        error: 'Serverī iestatītā SUPABASE_SERVICE_ROLE_KEY ir nederīga šim Supabase projektam.',
      };
    }
    const host = (() => {
      try {
        return new URL(supabaseUrl).hostname;
      } catch {
        return supabaseUrl;
      }
    })();
    const codeTag = errBody.error_code || String(res.status);
    return {
      ok: false,
      status: 401,
      error: `Nederīga vai novecojusi sesija (${codeTag}, serveris: ${host}). Pieteicies vēlreiz.`,
    };
  }

  const user = (await res.json()) as SupabaseAdminUser;
  const email = (user.email || '').trim().toLowerCase();
  const confirmed = !!(user.email_confirmed_at || user.confirmed_at);
  if (!email || !confirmed || !adminEmails.includes(email)) {
    return { ok: false, status: 403, error: 'Piekļuve liegta: šim kontam nav administratora tiesību.' };
  }

  return { ok: true, actor: email, supabaseUrl, serviceKey };
}

async function listAllSupabaseUsers(supabaseUrl: string, serviceKey: string): Promise<SupabaseAdminUser[]> {
  const users: SupabaseAdminUser[] = [];
  const perPage = 200;
  for (let page = 1; page <= 25; page++) {
    const res = await fetch(`${supabaseUrl}/auth/v1/admin/users?page=${page}&per_page=${perPage}`, {
      method: 'GET',
      headers: adminHeaders(serviceKey),
    });
    if (!res.ok) {
      throw new Error(`Supabase user list failed (${res.status})`);
    }
    const payload = (await res.json()) as { users?: SupabaseAdminUser[] } | SupabaseAdminUser[];
    const batch = Array.isArray(payload) ? payload : payload.users || [];
    users.push(...batch);
    if (batch.length < perPage) break;
  }
  return users;
}

async function findUserByEmail(
  supabaseUrl: string,
  serviceKey: string,
  targetEmail: string
): Promise<SupabaseAdminUser | null> {
  const users = await listAllSupabaseUsers(supabaseUrl, serviceKey);
  return users.find((u) => (u.email || '').trim().toLowerCase() === targetEmail) || null;
}

async function fetchProfiliMap(
  supabaseUrl: string,
  serviceKey: string
): Promise<{ map: Map<string, ProfiliRow>; hasExpiryColumn: boolean }> {
  let hasExpiryColumn = true;
  let res = await fetch(`${supabaseUrl}/rest/v1/profili?select=id,premium,premium_lidz,stripe_klients`, {
    method: 'GET',
    headers: adminHeaders(serviceKey),
  });

  if (!res.ok) {
    hasExpiryColumn = false;
    res = await fetch(`${supabaseUrl}/rest/v1/profili?select=id,premium,stripe_klients`, {
      method: 'GET',
      headers: adminHeaders(serviceKey),
    });
  }

  const map = new Map<string, ProfiliRow>();
  if (res.ok) {
    const rows = (await res.json()) as ProfiliRow[];
    for (const r of rows) {
      map.set(r.id, r);
    }
  }
  return { map, hasExpiryColumn };
}

async function fetchSingleProfils(
  supabaseUrl: string,
  serviceKey: string,
  userId: string
): Promise<ProfiliRow | null> {
  const encodedId = encodeURIComponent(userId);
  let res = await fetch(
    `${supabaseUrl}/rest/v1/profili?select=id,premium,premium_lidz,stripe_klients&id=eq.${encodedId}`,
    { method: 'GET', headers: adminHeaders(serviceKey) }
  );
  if (!res.ok) {
    res = await fetch(
      `${supabaseUrl}/rest/v1/profili?select=id,premium,stripe_klients&id=eq.${encodedId}`,
      { method: 'GET', headers: adminHeaders(serviceKey) }
    );
  }
  if (!res.ok) return null;
  const rows = (await res.json()) as ProfiliRow[];
  return rows[0] || null;
}

async function upsertProfils(
  supabaseUrl: string,
  serviceKey: string,
  row: { id: string; premium: boolean; premium_lidz?: string | null }
): Promise<{ schemaHasExpiryColumn: boolean }> {
  const res = await fetch(`${supabaseUrl}/rest/v1/profili?on_conflict=id`, {
    method: 'POST',
    headers: adminHeaders(serviceKey, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
    body: JSON.stringify(row),
  });
  if (res.ok) {
    return { schemaHasExpiryColumn: true };
  }

  const errText = await res.text();
  if (errText.includes('premium_lidz')) {
    const fallbackRes = await fetch(`${supabaseUrl}/rest/v1/profili?on_conflict=id`, {
      method: 'POST',
      headers: adminHeaders(serviceKey, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify({ id: row.id, premium: row.premium }),
    });
    if (!fallbackRes.ok) {
      throw new Error(`Neizdevās atjaunināt profili tabulu (${fallbackRes.status})`);
    }
    return { schemaHasExpiryColumn: false };
  }

  throw new Error(`Neizdevās atjaunināt profili tabulu (${res.status})`);
}

async function updateUserAppMetadata(
  supabaseUrl: string,
  serviceKey: string,
  userId: string,
  appMetadata: Record<string, unknown>
): Promise<void> {
  const res = await fetch(`${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    headers: adminHeaders(serviceKey),
    body: JSON.stringify({ app_metadata: appMetadata }),
  });
  if (!res.ok) {
    throw new Error(`Neizdevās saglabāt lietotāja metadatus (${res.status})`);
  }
}

export async function handleGrantPremium(
  headers: { authorization?: string | string[]; 'x-admin-secret'?: string | string[] },
  body: { email?: unknown; months?: unknown }
): Promise<ApiResult> {
  const auth = await verifyAdminRequest(headers);
  if (!auth.ok) return { status: auth.status, body: { error: auth.error } };

  const email = normalizeEmail(body.email);
  if (!email) {
    return { status: 400, body: { error: 'Ievadi derīgu e-pasta adresi.' } };
  }

  const rawMonths = body.months === undefined ? 1 : Number(body.months);
  const months = Number.isInteger(rawMonths) && rawMonths >= 1 && rawMonths <= 24 ? rawMonths : null;
  if (months === null) {
    return { status: 400, body: { error: 'Mēnešu skaitam jābūt veselam skaitlim no 1 līdz 24.' } };
  }

  try {
    const user = await findUserByEmail(auth.supabaseUrl, auth.serviceKey, email);
    if (!user) {
      return {
        status: 404,
        body: {
          error: `Lietotājs ar e-pastu ${email} vēl nav reģistrējies. Vispirms jāizveido konts sadaļā Konts.`,
        },
      };
    }

    const existingProfils = await fetchSingleProfils(auth.supabaseUrl, auth.serviceKey, user.id);
    const existingMeta = user.app_metadata || {};
    const now = new Date();
    const currentUntilRaw = existingProfils?.premium_lidz || (existingMeta.premium_until as string | undefined);
    const currentUntilMs = currentUntilRaw ? Date.parse(currentUntilRaw) : NaN;
    const baseDate =
      existingProfils?.premium && !Number.isNaN(currentUntilMs) && currentUntilMs > now.getTime()
        ? new Date(currentUntilMs)
        : now;

    const expiresAt = addMonthsUtc(baseDate, months).toISOString();

    await updateUserAppMetadata(auth.supabaseUrl, auth.serviceKey, user.id, {
      ...existingMeta,
      premium_until: expiresAt,
      premium_source: 'admin_grant',
      premium_granted_by: auth.actor,
      premium_granted_at: now.toISOString(),
    });

    const { schemaHasExpiryColumn } = await upsertProfils(auth.supabaseUrl, auth.serviceKey, {
      id: user.id,
      premium: true,
      premium_lidz: expiresAt,
    });

    return {
      status: 200,
      body: {
        ok: true,
        email,
        userId: user.id,
        premium: true,
        months,
        expiresAt,
        schemaHasExpiryColumn,
      },
    };
  } catch (err) {
    return {
      status: 500,
      body: { error: err instanceof Error ? err.message : 'Neizdevās piešķirt Pro piekļuvi.' },
    };
  }
}

export async function handleRevokePremium(
  headers: { authorization?: string | string[]; 'x-admin-secret'?: string | string[] },
  body: { email?: unknown }
): Promise<ApiResult> {
  const auth = await verifyAdminRequest(headers);
  if (!auth.ok) return { status: auth.status, body: { error: auth.error } };

  const email = normalizeEmail(body.email);
  if (!email) {
    return { status: 400, body: { error: 'Ievadi derīgu e-pasta adresi.' } };
  }

  try {
    const user = await findUserByEmail(auth.supabaseUrl, auth.serviceKey, email);
    if (!user) {
      return { status: 404, body: { error: `Lietotājs ar e-pastu ${email} netika atrasts.` } };
    }

    const existingMeta = user.app_metadata || {};
    await updateUserAppMetadata(auth.supabaseUrl, auth.serviceKey, user.id, {
      ...existingMeta,
      premium_until: null,
      premium_source: null,
      premium_revoked_by: auth.actor,
      premium_revoked_at: new Date().toISOString(),
    });

    await upsertProfils(auth.supabaseUrl, auth.serviceKey, {
      id: user.id,
      premium: false,
      premium_lidz: null,
    });

    return {
      status: 200,
      body: { ok: true, email, userId: user.id, premium: false },
    };
  } catch (err) {
    return {
      status: 500,
      body: { error: err instanceof Error ? err.message : 'Neizdevās atcelt Pro piekļuvi.' },
    };
  }
}

export async function handleListUsers(headers: {
  authorization?: string | string[];
  'x-admin-secret'?: string | string[];
}): Promise<ApiResult> {
  const auth = await verifyAdminRequest(headers);
  if (!auth.ok) return { status: auth.status, body: { error: auth.error } };

  try {
    const [users, profiliInfo] = await Promise.all([
      listAllSupabaseUsers(auth.supabaseUrl, auth.serviceKey),
      fetchProfiliMap(auth.supabaseUrl, auth.serviceKey),
    ]);

    const nowMs = Date.now();
    const list: AdminUserRecord[] = users
      .filter((u) => !!u.email)
      .map((u) => {
        const prof = profiliInfo.map.get(u.id);
        const meta = u.app_metadata || {};
        const expiresAt =
          (prof?.premium_lidz as string | null | undefined) ||
          (typeof meta.premium_until === 'string' ? meta.premium_until : null);
        const stripeLinked = !!prof?.stripe_klients;
        const dbPremium = !!prof?.premium;
        const expMs = expiresAt ? Date.parse(expiresAt) : NaN;
        const active = dbPremium && (stripeLinked || Number.isNaN(expMs) || expMs > nowMs);

        return {
          id: u.id,
          email: (u.email || '').toLowerCase(),
          createdAt: u.created_at || null,
          premium: active,
          expiresAt: expiresAt || null,
          source: stripeLinked ? 'stripe' : typeof meta.premium_source === 'string' ? meta.premium_source : null,
          stripeLinked,
        };
      })
      .sort((a, b) => Number(b.premium) - Number(a.premium) || a.email.localeCompare(b.email));

    return {
      status: 200,
      body: {
        ok: true,
        configured: true,
        schemaHasExpiryColumn: profiliInfo.hasExpiryColumn,
        users: list,
      },
    };
  } catch (err) {
    return {
      status: 500,
      body: { error: err instanceof Error ? err.message : 'Neizdevās ielādēt lietotājus.' },
    };
  }
}

export async function handleGetMyPremium(headers: {
  authorization?: string | string[];
}): Promise<ApiResult> {
  const { supabaseUrl: configuredUrl, serviceKey } = getConfig();
  if (!serviceKey) {
    return { status: 503, body: { error: 'Serveris nav konfigurēts.' } };
  }

  const authHeader = Array.isArray(headers.authorization) ? headers.authorization[0] : headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { status: 401, body: { error: 'Trūkst autorizācijas.' } };
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    return { status: 401, body: { error: 'Trūkst autorizācijas pilnvaras.' } };
  }

  let supabaseUrl = configuredUrl;
  let res: Response;
  try {
    res = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${token}`,
        'User-Agent': 'physix-server/1.0',
      },
    });
  } catch {
    if (supabaseUrl !== DEFAULT_SUPABASE_URL) {
      try {
        res = await fetch(`${DEFAULT_SUPABASE_URL}/auth/v1/user`, {
          method: 'GET',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${token}`,
            'User-Agent': 'physix-server/1.0',
          },
        });
        supabaseUrl = DEFAULT_SUPABASE_URL;
      } catch {
        return { status: 502, body: { error: 'Neizdevās sazināties ar Supabase.' } };
      }
    } else {
      return { status: 502, body: { error: 'Neizdevās sazināties ar Supabase.' } };
    }
  }

  if (!res.ok) {
    return { status: 401, body: { error: 'Nederīga sesija.' } };
  }

  try {
    const user = (await res.json()) as SupabaseAdminUser;
    const prof = await fetchSingleProfils(supabaseUrl, serviceKey, user.id);
    const meta = user.app_metadata || {};
    const metaUntil = typeof meta.premium_until === 'string' ? meta.premium_until : null;
    const stripeLinked = !!prof?.stripe_klients;

    if (prof) {
      const expiresAt = (prof.premium_lidz as string | null | undefined) || metaUntil;
      const expMs = expiresAt ? Date.parse(expiresAt) : NaN;
      const active = !!prof.premium && (stripeLinked || !expiresAt || Number.isNaN(expMs) || expMs > Date.now());
      return {
        status: 200,
        body: { ok: true, premium: active, expiresAt: active ? expiresAt || null : null },
      };
    }

    if (metaUntil) {
      const expMs = Date.parse(metaUntil);
      if (!Number.isNaN(expMs) && expMs > Date.now()) {
        return { status: 200, body: { ok: true, premium: true, expiresAt: metaUntil } };
      }
    }

    return { status: 200, body: { ok: true, premium: false, expiresAt: null } };
  } catch {
    return { status: 500, body: { error: 'Neizdevās pārbaudīt abonementa statusu.' } };
  }
}
