-- Run once after deploying the app version that uses platform_operator.
-- This keeps the /operator route but renames the role value to avoid confusion with restaurant staff.

create extension if not exists pgcrypto;
create schema if not exists app_private;

create or replace function app_private.current_profile_role()
returns text
language sql
security definer
set search_path = public
stable
as $$
  select role
  from public.profiles
  where id = (select auth.uid())
$$;

revoke all on schema app_private from public;
revoke all on function app_private.current_profile_role() from public;
grant usage on schema app_private to authenticated;
grant execute on function app_private.current_profile_role() to authenticated;

alter table public.profiles
  drop constraint if exists profiles_role_check;

update public.profiles
set role = case
      when role = 'operator' then 'platform_operator'
      when role = 'owner' then 'restaurant_owner'
      when role = 'admin' then 'restaurant_manager'
      else role
    end,
    restaurant_id = case when role = 'operator' then null else restaurant_id end,
    updated_at = now()
where role in ('operator', 'owner', 'admin');

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('super_admin', 'platform_admin', 'platform_operator', 'restaurant_owner', 'restaurant_manager', 'cashier', 'staff', 'kitchen', 'courier'));

grant select on public.profiles to authenticated;
revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;

create table if not exists public.platform_support_notes (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references public.restaurants(id) on delete set null,
  author_profile_id uuid references public.profiles(id) on delete set null,
  note text not null,
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved')),
  created_at timestamptz default now()
);

create table if not exists public.webhook_retry_queue (
  id uuid primary key default gen_random_uuid(),
  integration_event_id uuid references public.integration_events(id) on delete cascade,
  requested_by_profile_id uuid references public.profiles(id) on delete set null,
  status text not null default 'queued' check (status in ('queued', 'processing', 'done', 'failed')),
  created_at timestamptz default now(),
  processed_at timestamptz
);

create table if not exists public.platform_error_logs (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references public.restaurants(id) on delete set null,
  source text not null,
  severity text not null default 'info' check (severity in ('info', 'warning', 'error')),
  message text not null,
  metadata jsonb,
  created_at timestamptz default now()
);

create index if not exists platform_support_notes_restaurant_id_idx on public.platform_support_notes(restaurant_id);
create index if not exists webhook_retry_queue_event_id_idx on public.webhook_retry_queue(integration_event_id);
create index if not exists platform_error_logs_restaurant_id_idx on public.platform_error_logs(restaurant_id);

grant select, insert, update on public.platform_support_notes to authenticated;
grant select, insert, update on public.webhook_retry_queue to authenticated;
grant select, insert on public.platform_error_logs to authenticated;

alter table public.platform_support_notes enable row level security;
alter table public.webhook_retry_queue enable row level security;
alter table public.platform_error_logs enable row level security;

drop policy if exists "Operators can read restaurants" on public.restaurants;
drop policy if exists "Platform operators can read restaurants" on public.restaurants;
create policy "Platform operators can read restaurants"
on public.restaurants for select
to authenticated
using (app_private.current_profile_role() in ('super_admin', 'platform_admin', 'platform_operator'));

drop policy if exists "Operators can read profiles" on public.profiles;
drop policy if exists "Platform operators can read profiles" on public.profiles;
create policy "Platform operators can read profiles"
on public.profiles for select
to authenticated
using (app_private.current_profile_role() in ('super_admin', 'platform_admin', 'platform_operator'));

drop policy if exists "Operators can manage integration accounts" on public.integration_accounts;
drop policy if exists "Platform operators can manage integration accounts" on public.integration_accounts;
drop policy if exists "Platform operators can read integration accounts" on public.integration_accounts;
create policy "Platform operators can read integration accounts"
on public.integration_accounts for select
to authenticated
using (app_private.current_profile_role() in ('super_admin', 'platform_admin', 'platform_operator'));

drop policy if exists "Platform admins can manage integration accounts" on public.integration_accounts;
create policy "Platform admins can manage integration accounts"
on public.integration_accounts for all
to authenticated
using (app_private.current_profile_role() in ('super_admin', 'platform_admin'))
with check (app_private.current_profile_role() in ('super_admin', 'platform_admin'));

drop policy if exists "Operators can manage integration events" on public.integration_events;
drop policy if exists "Platform operators can manage integration events" on public.integration_events;
drop policy if exists "Platform operators can read integration events" on public.integration_events;
create policy "Platform operators can read integration events"
on public.integration_events for select
to authenticated
using (app_private.current_profile_role() in ('super_admin', 'platform_admin', 'platform_operator'));

drop policy if exists "Platform admins can manage integration events" on public.integration_events;
create policy "Platform admins can manage integration events"
on public.integration_events for all
to authenticated
using (app_private.current_profile_role() in ('super_admin', 'platform_admin'))
with check (app_private.current_profile_role() in ('super_admin', 'platform_admin'));

drop policy if exists "Operators can read audit logs" on public.operator_audit_logs;
drop policy if exists "Platform operators can read audit logs" on public.operator_audit_logs;
create policy "Platform operators can read audit logs"
on public.operator_audit_logs for select
to authenticated
using (app_private.current_profile_role() in ('super_admin', 'platform_admin', 'platform_operator'));

drop policy if exists "Operators can insert audit logs" on public.operator_audit_logs;
drop policy if exists "Platform operators can insert audit logs" on public.operator_audit_logs;
create policy "Platform operators can insert audit logs"
on public.operator_audit_logs for insert
to authenticated
with check (app_private.current_profile_role() in ('super_admin', 'platform_admin', 'platform_operator'));

drop policy if exists "Platform operators can manage support notes" on public.platform_support_notes;
create policy "Platform operators can manage support notes"
on public.platform_support_notes for all
to authenticated
using (app_private.current_profile_role() in ('super_admin', 'platform_admin', 'platform_operator'))
with check (app_private.current_profile_role() in ('super_admin', 'platform_admin', 'platform_operator'));

drop policy if exists "Platform operators can manage webhook retry queue" on public.webhook_retry_queue;
create policy "Platform operators can manage webhook retry queue"
on public.webhook_retry_queue for all
to authenticated
using (app_private.current_profile_role() in ('super_admin', 'platform_admin', 'platform_operator'))
with check (app_private.current_profile_role() in ('super_admin', 'platform_admin', 'platform_operator'));

drop policy if exists "Platform operators can read error logs" on public.platform_error_logs;
create policy "Platform operators can read error logs"
on public.platform_error_logs for select
to authenticated
using (app_private.current_profile_role() in ('super_admin', 'platform_admin', 'platform_operator'));

notify pgrst, 'reload schema';
