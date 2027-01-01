import { betterAuth } from 'better-auth';
import bcrypt from 'bcryptjs';
import { PostgresDialect } from 'kysely';
import { Pool } from 'pg';
import ca from './_lib/supabase-ca.ts';

const { DATABASE_URL = '', NODE_ENV, RESEND_API_KEY, VERCEL, VERCEL_ENV, VERCEL_URL, VERCEL_BRANCH_URL } = process.env;
const PUBLISKA = (VERCEL ? VERCEL_ENV : NODE_ENV) === 'production'; // Vercel testa versijās NODE_ENV arī ir production
const ADMIN = (process.env.ADMIN_EMAIL || 'nestorsgames1337@gmail.com').toLowerCase().split(/[\s,]+/);

const db = new Pool({
  connectionString: DATABASE_URL,
  ssl: /@(localhost|127\.0\.0\.1)\b/.test(DATABASE_URL) ? false : { ca },
  max: 3,
});

const nedalit = (t: string) => t.replace(/e-past/g, 'e&#8209;past'); // vārdu nepārnes jaunā rindā pie defises
// e-pasta programmas saprot tikai tabulas un stilus pašos elementos; attēlu ņem no physixlv.com
const vestulesHtml = (temats: string, teksts: string, poga: string, saite: string) => `<!doctype html>
<html lang="lv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><title>${temats}</title></head>
<body style="margin:0;background:#ebe7ff">
<div style="display:none;max-height:0;overflow:hidden">${teksts}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ebe7ff;font-family:'Chakra Petch',Verdana,Arial,sans-serif;color:#120b33"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:18px">
<tr><td style="background:#05020f;border-radius:18px 18px 0 0;color:#fff;font-size:28px;font-weight:bold"><a href="https://physixlv.com" style="color:#fff;text-decoration:none"><img src="https://physixlv.com/assets/epasts.jpg" alt="Physix" width="560" style="display:block;width:100%;height:auto;border:0;border-radius:18px 18px 0 0"></a></td></tr>
<tr><td style="padding:36px 32px 40px">
<h1 style="margin:0 0 14px;font-size:28px;line-height:1.2">${temats}</h1>
<p style="margin:0 0 28px;font-size:16px;line-height:1.6;color:#423b66">${teksts}</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#1f48ff" style="border-radius:12px;background:#1f48ff linear-gradient(135deg,#1f48ff,#8f1eae)"><a href="${saite.replace(/&/g, '&amp;')}" style="display:inline-block;padding:16px 30px;font-size:16px;font-weight:bold;color:#fff;text-decoration:none">${poga}</a></td></tr></table>
</td></tr></table>
<p style="max-width:496px;margin:22px auto 0;font-size:13px;line-height:1.6;color:#5a527d">Ja to neprasīji tu, šo e&#8209;pastu vari neņemt vērā.<br><a href="https://physixlv.com" style="color:#3b2fb0">Physix</a>, fizika 8.–12. klasei</p>
</td></tr></table></body></html>`;

async function vestule(kam: string, temats: string, teksts: string, poga: string, saite: string): Promise<void> {
  if (!RESEND_API_KEY) {
    if (VERCEL || PUBLISKA) throw new Error('Nav RESEND_API_KEY');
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
      html: vestulesHtml(nedalit(temats), nedalit(teksts), nedalit(poga), saite),
    }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

const auth = betterAuth({
  // tikai precīzas adreses: uz tām ved e-pastu saites, tāpēc „*.vercel.app” ļautu nozagt paroles maiņas saiti
  baseURL: PUBLISKA ? 'https://physixlv.com' : VERCEL ? { allowedHosts: [VERCEL_BRANCH_URL!, VERCEL_URL!], protocol: 'https' } : 'http://localhost:3000',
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
