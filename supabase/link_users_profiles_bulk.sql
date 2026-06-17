-- Run this after creating users in Supabase Auth.
-- Edit only the values block below, then run the whole file in SQL Editor.
-- Roles: super_admin, platform_admin, platform_operator, restaurant_owner, restaurant_manager, cashier, staff, kitchen, courier
-- Platform roles must keep restaurant_slug null.

do $$
declare
  candidate record;
  normalized_role text;
  target_user_id uuid;
  target_restaurant_id uuid;
begin
  create temporary table if not exists profile_links (
    email text not null,
    full_name text not null,
    role text not null,
    restaurant_slug text
  ) on commit drop;

  truncate table profile_links;

  insert into profile_links (email, full_name, role, restaurant_slug)
  values
    ('owner@example.com', 'İşletme Sahibi', 'restaurant_owner', 'lezzet-bufe'),
    ('manager@example.com', 'Restoran Yöneticisi', 'restaurant_manager', 'lezzet-bufe'),
    ('cashier@example.com', 'Kasiyer', 'cashier', 'lezzet-bufe'),
    ('staff@example.com', 'Servis Personeli', 'staff', 'lezzet-bufe'),
    ('kitchen@example.com', 'Mutfak', 'kitchen', 'lezzet-bufe'),
    ('courier@example.com', 'Kurye', 'courier', 'lezzet-bufe'),
    ('platform@example.com', 'Platform Operatörü', 'platform_operator', null);

  for candidate in select * from profile_links loop
    normalized_role := lower(trim(candidate.role));

    if normalized_role = 'operator' then
      normalized_role := 'platform_operator';
    elsif normalized_role = 'owner' then
      normalized_role := 'restaurant_owner';
    elsif normalized_role = 'admin' then
      normalized_role := 'restaurant_manager';
    end if;

    if normalized_role not in ('super_admin', 'platform_admin', 'platform_operator', 'restaurant_owner', 'restaurant_manager', 'cashier', 'staff', 'kitchen', 'courier') then
      raise exception 'Invalid role for %: %', candidate.email, candidate.role;
    end if;

    select auth.users.id
    into target_user_id
    from auth.users
    where lower(auth.users.email) = lower(candidate.email)
    limit 1;

    if target_user_id is null then
      raise exception 'Auth user not found for email: %. Create this user in Supabase Auth first.', candidate.email;
    end if;

    if normalized_role in ('super_admin', 'platform_admin', 'platform_operator') then
      target_restaurant_id := null;
    else
      if candidate.restaurant_slug is null or trim(candidate.restaurant_slug) = '' then
        raise exception 'Restaurant slug is required for % (%).', candidate.email, normalized_role;
      end if;

      select public.restaurants.id
      into target_restaurant_id
      from public.restaurants
      where public.restaurants.slug = candidate.restaurant_slug
      limit 1;

      if target_restaurant_id is null then
        raise exception 'Restaurant not found for slug: %. Check %.', candidate.restaurant_slug, candidate.email;
      end if;
    end if;

    insert into public.profiles (id, restaurant_id, full_name, role)
    values (target_user_id, target_restaurant_id, candidate.full_name, normalized_role)
    on conflict (id) do update
    set restaurant_id = excluded.restaurant_id,
        full_name = excluded.full_name,
        role = excluded.role,
        updated_at = now();
  end loop;
end $$;
