-- Physix kontu tabulas. Shēma „konti” nav pieejama no pārlūka, to lasa tikai api/index.ts.
-- Pirmās piecas tabulas nosaka Better Auth.
create schema konti;

create table konti.lietotaji (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  "emailVerified" boolean not null,
  image text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table konti.session (
  id uuid primary key default gen_random_uuid(),
  "expiresAt" timestamptz not null,
  token text not null unique,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null,
  "ipAddress" text,
  "userAgent" text,
  "userId" uuid not null references konti.lietotaji on delete cascade
);
create index on konti.session ("userId");

create table konti.account (
  id uuid primary key default gen_random_uuid(),
  "accountId" text not null,
  "providerId" text not null,
  "userId" uuid not null references konti.lietotaji on delete cascade,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  scope text,
  password text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null
);
create index on konti.account ("userId");

create table konti.verification (
  id uuid primary key default gen_random_uuid(),
  identifier text not null,
  value text not null,
  "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);
create index on konti.verification (identifier);

create table konti."rateLimit" (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  count integer not null,
  "lastRequest" bigint not null
);

create table konti.progress (
  lietotajs_id uuid primary key references konti.lietotaji on delete cascade,
  dati jsonb not null default '{}',
  atjaunots timestamptz not null default now()
);

create table konti.profili (
  id uuid primary key references konti.lietotaji on delete cascade,
  premium boolean not null default false,
  premium_lidz timestamptz,
  stripe_klients text
);
