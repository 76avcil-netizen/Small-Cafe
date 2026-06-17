create extension if not exists pgcrypto;
create schema if not exists app_private;

create table if not exists public.consumable_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  category text,
  quantity numeric(10,2) not null default 0 check (quantity >= 0),
  unit text not null default 'adet',
  unit_cost numeric(10,2) check (unit_cost is null or unit_cost >= 0),
  purchase_date date not null default current_date,
  expiry_date date,
  storage_location text,
  usage_type text not null default 'sarf' check (usage_type in ('ikram', 'sarf', 'mutfak', 'paketleme')),
  note text,
  is_active boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.order_items
  add column if not exists consumable_item_id uuid,
  add column if not exists is_complimentary boolean not null default false;

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists update_consumable_items_updated_at on public.consumable_items;
create trigger update_consumable_items_updated_at
before update on public.consumable_items
for each row execute function public.update_updated_at_column();

create index if not exists consumable_items_restaurant_id_idx on public.consumable_items(restaurant_id);
create index if not exists consumable_items_expiry_date_idx on public.consumable_items(expiry_date);
create index if not exists order_items_consumable_item_id_idx on public.order_items(consumable_item_id);

alter table public.order_items
  drop constraint if exists order_items_consumable_item_id_fkey,
  add constraint order_items_consumable_item_id_fkey
  foreign key (consumable_item_id) references public.consumable_items(id) on delete set null;

create or replace function app_private.current_profile_restaurant_id()
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select restaurant_id
  from public.profiles
  where id = (select auth.uid())
$$;

revoke all on schema app_private from public;
revoke all on function app_private.current_profile_restaurant_id() from public;
grant usage on schema app_private to authenticated;
grant execute on function app_private.current_profile_restaurant_id() to authenticated;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.consumable_items to authenticated;

alter table public.consumable_items enable row level security;

drop policy if exists "Tenant select consumable items" on public.consumable_items;
create policy "Tenant select consumable items"
on public.consumable_items for select
to authenticated
using (restaurant_id = app_private.current_profile_restaurant_id());

drop policy if exists "Tenant insert consumable items" on public.consumable_items;
create policy "Tenant insert consumable items"
on public.consumable_items for insert
to authenticated
with check (restaurant_id = app_private.current_profile_restaurant_id());

drop policy if exists "Tenant update consumable items" on public.consumable_items;
create policy "Tenant update consumable items"
on public.consumable_items for update
to authenticated
using (restaurant_id = app_private.current_profile_restaurant_id())
with check (restaurant_id = app_private.current_profile_restaurant_id());

drop policy if exists "Tenant delete consumable items" on public.consumable_items;
create policy "Tenant delete consumable items"
on public.consumable_items for delete
to authenticated
using (restaurant_id = app_private.current_profile_restaurant_id());

notify pgrst, 'reload schema';
