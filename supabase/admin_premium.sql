-- Complete Supabase setup for Physix (idempotent — safe to run in SQL Editor)

-- 1) User learning progress table
create table if not exists public.progress (
  lietotajs_id uuid primary key references auth.users(id) on delete cascade,
  dati jsonb not null default '{}'::jsonb,
  atjaunots timestamptz not null default now()
);

alter table public.progress enable row level security;

drop policy if exists "Users manage own progress" on public.progress;
create policy "Users manage own progress"
  on public.progress
  for all
  to authenticated
  using (auth.uid() = lietotajs_id)
  with check (auth.uid() = lietotajs_id);

-- 2) User profiles & Physix Pro status table
create table if not exists public.profili (
  id uuid primary key references auth.users(id) on delete cascade,
  premium boolean not null default false,
  premium_lidz timestamptz,
  stripe_klients text
);

alter table public.profili
  add column if not exists premium_lidz timestamptz;

alter table public.profili enable row level security;

drop policy if exists "Users read own profile" on public.profili;
create policy "Users read own profile"
  on public.profili
  for select
  to authenticated
  using (auth.uid() = id);

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.progress to authenticated, service_role;
grant select on public.profili to authenticated;
grant all on public.profili to service_role;

-- 3) Authoritative admin check based on confirmed auth.users record
create or replace function public.is_physix_admin()
returns boolean
language sql
security definer
stable
set search_path = public, auth
as $$
  select exists (
    select 1
    from auth.users u
    where u.id = auth.uid()
      and lower(u.email) = 'nestorsgames1337@gmail.com'
      and u.email_confirmed_at is not null
  );
$$;

revoke all on function public.is_physix_admin() from public;
grant execute on function public.is_physix_admin() to authenticated, service_role;

-- 4) Service-role / SQL-Editor helpers
create or replace function public.grant_premium_by_email(target_email text, months integer default 1)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid;
  v_current_until timestamptz;
  v_is_premium boolean;
  v_new_until timestamptz;
begin
  if months is null or months < 1 or months > 24 then
    raise exception 'months must be between 1 and 24';
  end if;

  select id into v_user_id
  from auth.users
  where lower(email) = lower(trim(target_email))
  limit 1;

  if v_user_id is null then
    raise exception 'Lietotājs ar e-pastu % vēl nav reģistrējies.', target_email;
  end if;

  select premium, premium_lidz into v_is_premium, v_current_until
  from public.profili
  where id = v_user_id;

  if coalesce(v_is_premium, false) and v_current_until is not null and v_current_until > now() then
    v_new_until := v_current_until + make_interval(months => months);
  else
    v_new_until := now() + make_interval(months => months);
  end if;

  insert into public.profili (id, premium, premium_lidz)
  values (v_user_id, true, v_new_until)
  on conflict (id) do update
    set premium = true,
        premium_lidz = v_new_until;

  return jsonb_build_object(
    'ok', true,
    'userId', v_user_id,
    'email', lower(trim(target_email)),
    'premium', true,
    'expiresAt', v_new_until
  );
end;
$$;

revoke all on function public.grant_premium_by_email(text, integer) from public;
grant execute on function public.grant_premium_by_email(text, integer) to service_role;

create or replace function public.revoke_premium_by_email(target_email text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid;
begin
  select id into v_user_id
  from auth.users
  where lower(email) = lower(trim(target_email))
  limit 1;

  if v_user_id is null then
    raise exception 'Lietotājs ar e-pastu % netika atrasts.', target_email;
  end if;

  insert into public.profili (id, premium, premium_lidz)
  values (v_user_id, false, null)
  on conflict (id) do update
    set premium = false,
        premium_lidz = null;

  return jsonb_build_object(
    'ok', true,
    'userId', v_user_id,
    'email', lower(trim(target_email)),
    'premium', false
  );
end;
$$;

revoke all on function public.revoke_premium_by_email(text) from public;
grant execute on function public.revoke_premium_by_email(text) to service_role;

-- 5) Authenticated Admin RPCs (allows #/admin to work securely via Supabase JWT too)
create or replace function public.admin_list_users()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_physix_admin() then
    raise exception 'Piekļuve liegta: nepieciešamas administratora tiesības.';
  end if;

  return coalesce((
    select jsonb_agg(row_obj order by is_active desc, user_email asc)
    from (
      select
        coalesce(p.premium, false) and (p.stripe_klients is not null or p.premium_lidz is null or p.premium_lidz > now()) as is_active,
        lower(u.email) as user_email,
        jsonb_build_object(
          'id', u.id,
          'email', lower(u.email),
          'createdAt', u.created_at,
          'premium', coalesce(p.premium, false) and (p.stripe_klients is not null or p.premium_lidz is null or p.premium_lidz > now()),
          'expiresAt', p.premium_lidz,
          'source', case when p.stripe_klients is not null then 'stripe' else null end,
          'stripeLinked', p.stripe_klients is not null
        ) as row_obj
      from auth.users u
      left join public.profili p on p.id = u.id
      where u.email is not null
    ) t
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.admin_list_users() from public;
grant execute on function public.admin_list_users() to authenticated, service_role;

create or replace function public.admin_grant_premium(target_email text, months integer default 1)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_physix_admin() then
    raise exception 'Piekļuve liegta: nepieciešamas administratora tiesības.';
  end if;
  return public.grant_premium_by_email(target_email, months);
end;
$$;

revoke all on function public.admin_grant_premium(text, integer) from public;
grant execute on function public.admin_grant_premium(text, integer) to authenticated, service_role;

create or replace function public.admin_revoke_premium(target_email text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_physix_admin() then
    raise exception 'Piekļuve liegta: nepieciešamas administratora tiesības.';
  end if;
  return public.revoke_premium_by_email(target_email);
end;
$$;

revoke all on function public.admin_revoke_premium(text) from public;
grant execute on function public.admin_revoke_premium(text) to authenticated, service_role;

create or replace function public.get_my_premium_status()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  v_prof public.profili%rowtype;
  v_active boolean := false;
begin
  if v_uid is null then
    return jsonb_build_object('premium', false, 'expiresAt', null);
  end if;

  select * into v_prof
  from public.profili
  where id = v_uid;

  if not found then
    return jsonb_build_object('premium', false, 'expiresAt', null);
  end if;

  v_active := coalesce(v_prof.premium, false)
    and (v_prof.stripe_klients is not null or v_prof.premium_lidz is null or v_prof.premium_lidz > now());

  return jsonb_build_object(
    'premium', v_active,
    'expiresAt', case when v_active then v_prof.premium_lidz else null end
  );
end;
$$;

revoke all on function public.get_my_premium_status() from public;
grant execute on function public.get_my_premium_status() to authenticated, service_role;
