import { betterAuth } from 'better-auth';
import bcrypt from 'bcryptjs';
import { PostgresDialect } from 'kysely';
import { Pool } from 'pg';
import ca from './_lib/supabase-ca.ts';

const { DATABASE_URL = '', RESEND_API_KEY, VERCEL, VERCEL_ENV, VERCEL_URL, VERCEL_BRANCH_URL } = process.env;
const ADMIN = (process.env.ADMIN_EMAIL || 'nestorsgames1337@gmail.com').toLowerCase().split(/[\s,]+/);

const db = new Pool({
  connectionString: DATABASE_URL,
  ssl: /@(localhost|127\.0\.0\.1)\b/.test(DATABASE_URL) ? false : { ca },
  max: 3,
});

async function vestule(kam: string, temats: string, teksts: string, poga: string, saite: string): Promise<void> {
  if (!RESEND_API_KEY) {
    if (VERCEL) throw new Error('Nav RESEND_API_KEY');
    console.log(`E-pasts ${kam}: ${temats}\n${saite}`);
    return;
  }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Physix <konts@physixlv.com>',
      to: kam,
      subject: temats,
      text: `${teksts}\n\n${saite}\n\nJa to neprasīji tu, šo e-pastu vari neņemt vērā.\nPhysix, physixlv.com`,
      html:
        '<div style="background:#f3f5fb;padding:32px 16px;font-family:Arial,sans-serif;color:#141a2e"><div style="max-width:440px;margin:auto;background:#fff;border-radius:16px;padding:32px;text-align:center">' +
        `<p style="margin:0;font-size:20px;font-weight:bold;color:#1f48ff">Physix</p><h1 style="font-size:22px;margin:20px 0 10px">${temats}</h1><p style="line-height:1.5;margin:0 0 24px">${teksts}</p>` +
        `<a href="${saite.replace(/&/g, '&amp;')}" style="display:inline-block;background:#1f48ff;color:#fff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:10px">${poga}</a>` +
        '<p style="font-size:13px;color:#5b6480;margin:24px 0 0">Ja to neprasīji tu, šo e-pastu vari neņemt vērā.</p></div></div>',
    }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

const auth = betterAuth({
  // tikai precīzas adreses: uz tām ved e-pastu saites, tāpēc „*.vercel.app” ļautu nozagt paroles maiņas saiti
  baseURL: VERCEL_ENV === 'production' ? 'https://physixlv.com' : VERCEL ? { allowedHosts: [VERCEL_BRANCH_URL!, VERCEL_URL!], protocol: 'https' } : 'http://localhost:3000',
  database: { dialect: new PostgresDialect({ pool: db }), type: 'postgres', schemaName: 'konti' },
  advanced: { database: { generateId: 'uuid' } },
  user: { modelName: 'lietotaji' },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    maxPasswordLength: 72, // tik daudz ņem vērā bcrypt
    // bcrypt, lai no Supabase pārceltās paroles derētu
    password: { hash: (p) => bcrypt.hash(p, 10), verify: ({ hash, password }) => bcrypt.compare(password, hash) },
    sendResetPassword: ({ user, url }) =>
      vestule(user.email, 'Nomaini paroli', 'Nospied pogu un izvēlies jaunu paroli. Saite der vienu stundu.', 'Izvēlēties jaunu paroli', url),
    onExistingUserSignUp: ({ user }) =>
      vestule(user.email, 'Tev jau ir Physix konts', 'Kāds mēģināja reģistrēties ar šo e-pastu, bet konts tev jau ir. Piesakies ar savu paroli vai izvēlies „Aizmirsu paroli”.', 'Pieteikties', 'https://physixlv.com/konts'),
  },
  emailVerification: {
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: ({ user, url }) =>
      vestule(user.email, 'Apstiprini savu e-pastu', 'Vēl viens solis, un tavs Physix konts ir gatavs. Saite der vienu stundu.', 'Apstiprināt e-pastu', url),
  },
  session: { expiresIn: 60 * 60 * 24 * 60 },
  rateLimit: {
    storage: 'database',
    // visai klasei skolā ir viena IP adrese, tāpēc noklusētie 3 mēģinājumi ir par maz
    customRules: { '/sign-in/email': { window: 60, max: 30 }, '/sign-up/email': { window: 60, max: 30 } },
  },
});

const atbilde = (dati: unknown, status = 200) => Response.json(dati, { status, headers: { 'Cache-Control': 'no-store' } });
const IR_PRO = '(premium and (stripe_klients is not null or premium_lidz is null or premium_lidz > now()))';

async function apstradat(req: Request): Promise<Response> {
  const cels = `${req.method} ${new URL(req.url).pathname}`;
  if (/ \/api\/auth\//.test(cels)) return auth.handler(req);

  const lietotajs = (await auth.api.getSession({ headers: req.headers }))?.user;
  const admin = !!lietotajs?.emailVerified && ADMIN.includes(lietotajs.email);

  if (cels === 'GET /api/konts') {
    if (!lietotajs) return atbilde(null);
    const { rows } = await db.query(
      `select l.email, p.dati, coalesce(${IR_PRO}, false) as pro, case when stripe_klients is null then premium_lidz end as "proLidz"
       from konti.lietotaji l left join konti.progress p on p.lietotajs_id = l.id left join konti.profili f on f.id = l.id where l.id = $1`,
      [lietotajs.id],
    );
    return atbilde({ ...rows[0], admin });
  }
  if (!lietotajs) return atbilde({ error: 'Piesakies vēlreiz.' }, 401);

  const teksts = req.method === 'GET' ? '' : await req.text();
  if (teksts.length > 1e6) return atbilde({ error: 'Pārāk daudz datu.' }, 413);
  let dati: any;
  try {
    dati = JSON.parse(teksts || '{}');
  } catch {
    // paliek undefined
  }
  if (!dati || typeof dati !== 'object' || Array.isArray(dati)) return atbilde({ error: 'Nederīgi dati.' }, 400);

  if (cels === 'PUT /api/konts') {
    await db.query(
      'insert into konti.progress values ($1, $2, now()) on conflict (lietotajs_id) do update set dati = excluded.dati, atjaunots = now()',
      [lietotajs.id, dati],
    );
    return atbilde({});
  }

  if (!admin) return atbilde({ error: 'Piekļuve liegta: šim kontam nav administratora tiesību.' }, 403);
  if (cels === 'GET /api/admin') {
    const { rows } = await db.query(
      `select email, coalesce(${IR_PRO}, false) as pro, premium_lidz as "proLidz", stripe_klients is not null as stripe
       from konti.lietotaji left join konti.profili using (id) order by pro desc, email`,
    );
    return atbilde(rows);
  }
  if (cels === 'POST /api/admin') {
    const { epasts, menesi } = dati; // 0 mēnešu noņem Pro
    if (typeof epasts !== 'string' || !Number.isInteger(menesi) || menesi < 0 || menesi > 24) return atbilde({ error: 'Nederīgs e-pasts vai mēnešu skaits.' }, 400);
    const { rows } = await db.query(
      `insert into konti.profili as f (id, premium, premium_lidz)
       select id, $2 > 0, case when $2 > 0 then now() + make_interval(months => $2) end from konti.lietotaji where email = lower(trim($1))
       on conflict (id) do update set premium = excluded.premium,
         premium_lidz = case when $2 > 0 then greatest(case when f.premium then f.premium_lidz end, now()) + make_interval(months => $2) end
       returning premium_lidz as "proLidz"`,
      [epasts, menesi],
    );
    return rows[0] ? atbilde(rows[0]) : atbilde({ error: 'Lietotājs ar šādu e-pastu vēl nav reģistrējies.' }, 404);
  }
  return atbilde({ error: 'Nav atrasts.' }, 404);
}

export default {
  fetch: (req: Request) =>
    apstradat(req).catch((e) => {
      console.error(e);
      return atbilde({ error: 'Servera kļūda. Mēģini vēlreiz vēlāk.' }, 500);
    }),
};
