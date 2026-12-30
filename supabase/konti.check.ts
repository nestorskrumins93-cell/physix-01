// Kontu pārcelšana, pieteikšanās un Pro uz tukšas datubāzes; dzēš tajā esošos datus, tāpēc tikai localhost.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import bcrypt from 'bcryptjs';
import { Client } from 'pg';

const adrese = process.env.DATABASE_URL ?? '';
if (!/@(localhost|127\.0\.0\.1)\b/.test(adrese)) {
  console.log('konti izlaisti: vajag DATABASE_URL uz localhost');
  process.exit();
}
const { default: api } = await import('../api/index.ts');
const db = new Client(adrese);
await db.connect();
const fails = (f: string) => db.query(readFileSync(`supabase/${f}`, 'utf8'));
const parole = await bcrypt.hash('vecā1', 4);
await db.query(`drop schema if exists konti, auth cascade; drop table if exists progress, profili; create schema auth;
  create table auth.users (id uuid default gen_random_uuid(), email text, encrypted_password text, email_confirmed_at timestamptz, created_at timestamptz default now());
  create table progress (lietotajs_id uuid, dati jsonb, atjaunots timestamptz);
  create table profili (id uuid, premium boolean, premium_lidz timestamptz, stripe_klients text);
  insert into auth.users (email, encrypted_password, email_confirmed_at) values ('Nestorsgames1337@gmail.com', '${parole}', now()), ('anna@test.lv', '${parole}', now()), ('neapst@test.lv', '${parole}', null);
  insert into progress select id, '{"xp":5}', now() from auth.users where email = 'anna@test.lv';
  insert into profili select id, true, '2099-01-31T00:00Z', null from auth.users where email = 'anna@test.lv';`);
await fails('konti.sql');
await fails('konti-parcelsana.sql');
await fails('konti-parcelsana.sql');

const prasit = async (cels: string, sikdatne = '', dati?: unknown, method = dati ? 'POST' : 'GET') => {
  const r = await api.fetch(new Request(`http://localhost:3000/api/${cels}`, {
    method, headers: { cookie: sikdatne, origin: 'http://localhost:3000', 'content-type': 'application/json' }, body: dati ? JSON.stringify(dati) : undefined,
  }));
  return { statuss: r.status, dati: await r.json(), sikdatne: r.headers.get('set-cookie')?.split(';')[0] ?? '' };
};
const pieteikties = (email: string, password = 'vecā1') => prasit('auth/sign-in/email', '', { email, password });

assert.equal((await prasit('konts')).dati, null);
assert.equal((await pieteikties('anna@test.lv', 'cita')).statuss, 401);
assert.equal((await pieteikties('neapst@test.lv')).statuss, 403);
const anna = (await pieteikties('anna@test.lv')).sikdatne;
const admin = (await pieteikties('nestorsgames1337@gmail.com')).sikdatne;
assert.deepEqual((await prasit('konts', anna)).dati, { email: 'anna@test.lv', dati: { xp: 5 }, pro: true, proLidz: new Date('2099-01-31').toISOString(), admin: false });
assert.equal((await prasit('konts', '', { xp: 6 }, 'PUT')).statuss, 401);
assert.equal((await prasit('konts', anna, { xp: 6 }, 'PUT')).statuss, 200);
assert.equal((await prasit('konts', anna)).dati.dati.xp, 6);
assert.equal((await prasit('admin', anna)).statuss, 403);
assert.equal((await prasit('admin', anna, { epasts: 'anna@test.lv', menesi: 1 })).statuss, 403);
assert.match((await prasit('admin', admin, { epasts: 'anna@test.lv', menesi: 1 })).dati.proLidz, /^2099-02-2[78]/); // pagarina no esošā termiņa
await prasit('admin', admin, { epasts: 'anna@test.lv', menesi: 0 });
assert.equal((await prasit('konts', anna)).dati.pro, false);
assert.equal((await prasit('admin', admin, { epasts: 'nav@test.lv', menesi: 1 })).statuss, 404);
await prasit('auth/sign-up/email', '', { email: 'jauns@test.lv', password: 'jauna1234', name: '' });
await assert.rejects(fails('konti-parcelsana.sql'), /jauni konti/); // pēc pārejas kopēšana nedrīkst izdzēst jaunos kontus
console.log('konti ok');
process.exit();
