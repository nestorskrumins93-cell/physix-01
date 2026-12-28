-- Pārkopē Supabase kontus uz shēmu „konti”: tie paši ID, paroles, progress un Pro. Vecās tabulas nemaina.
-- Var palaist atkārtoti, kamēr vietne vēl lieto veco pieteikšanos: kopiju izveido no jauna.
begin;

do $$ begin
  if exists (select from konti.lietotaji where id not in (select id from auth.users)) then
    raise exception 'Shēmā „konti” ir jauni konti, ko šī kopēšana izdzēstu.';
  end if;
end $$;

truncate konti.lietotaji cascade;

insert into konti.lietotaji (id, name, email, "emailVerified", "createdAt", "updatedAt")
select id, '', lower(email), email_confirmed_at is not null, created_at, now() from auth.users where email is not null;

insert into konti.account ("accountId", "providerId", "userId", password, "createdAt", "updatedAt")
select u.id, 'credential', u.id, u.encrypted_password, u.created_at, now()
from auth.users u join konti.lietotaji l using (id) where u.encrypted_password <> '';

insert into konti.progress select lietotajs_id, dati, atjaunots from public.progress;
insert into konti.profili select id, premium, premium_lidz, stripe_klients from public.profili;

commit;
