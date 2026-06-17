-- Change the email below, then run in Supabase SQL Editor.
-- Shows the Auth user id, profile role, and restaurant connection for one login email.

with target_email as (
  select lower('CHANGE_ME@example.com') as email
)
select
  auth.users.id as auth_user_id,
  auth.users.email,
  public.profiles.role,
  public.profiles.restaurant_id,
  public.restaurants.name as restaurant_name,
  public.restaurants.slug as restaurant_slug
from auth.users
left join public.profiles on public.profiles.id = auth.users.id
left join public.restaurants on public.restaurants.id = public.profiles.restaurant_id
where lower(auth.users.email) = (select email from target_email)
limit 1;
