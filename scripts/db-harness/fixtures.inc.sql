-- Fragmento común que está pegado al principio de cada supabase/tests/*.test.sql (la CLI no soporta includes).
-- Si lo cambiás, actualizalo en los tres tests.
-- Organizaciones A y B, 2 admins, RRHH y usuarios de cada una, menús, pedidos.
create extension if not exists pgtap with schema extensions;
grant execute on all functions in schema extensions to anon, authenticated, service_role;

-- Aislar el test de los datos del seed (todo se deshace con el rollback final).
truncate public.organizations, public.profiles, public.dishes, public.access_reviews, public.app_settings cascade;
insert into public.app_settings default values;
delete from auth.users;

create function public.t_as(u uuid) returns void language plpgsql as $$
begin
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  set local role authenticated;
end $$;
create function public.t_anon() returns void language plpgsql as $$
begin
  reset role;
  perform set_config('request.jwt.claims', '', true);
  set local role anon;
end $$;
create function public.t_service() returns void language plpgsql as $$
begin
  reset role;
  perform set_config('request.jwt.claims', '', true);
  set local role service_role;
end $$;
-- Cuenta las filas que realmente afecta un insert/update/delete (sin `returning`).
create function public.t_rows(q text) returns integer language plpgsql as $$
declare n integer;
begin
  execute 'with u as (' || q || ' returning 1) select count(*) from u' into n;
  return n;
end $$;
grant execute on function public.t_as(uuid), public.t_anon(), public.t_service(), public.t_rows(text) to anon, authenticated, service_role;

insert into public.organizations (id, name) values
  ('a0000000-0000-0000-0000-00000000000a', 'Org A'),
  ('b0000000-0000-0000-0000-00000000000b', 'Org B');

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin1@t'), ('00000000-0000-0000-0000-0000000000a2', 'admin2@t'),
  ('00000000-0000-0000-0000-0000000000a3', 'hr_a@t'),   ('00000000-0000-0000-0000-0000000000a4', 'user_a1@t'),
  ('00000000-0000-0000-0000-0000000000a5', 'user_a2@t'),('00000000-0000-0000-0000-0000000000b3', 'hr_b@t'),
  ('00000000-0000-0000-0000-0000000000b4', 'user_b1@t'),('00000000-0000-0000-0000-0000000000c0', 'huerfano@t');

insert into public.profiles (id, organization_id, role, full_name, email) values
  ('00000000-0000-0000-0000-0000000000a1', null, 'admin', 'Admin Uno', 'admin1@t'),
  ('00000000-0000-0000-0000-0000000000a2', null, 'admin', 'Admin Dos', 'admin2@t'),
  ('00000000-0000-0000-0000-0000000000a3', 'a0000000-0000-0000-0000-00000000000a', 'hr', 'RRHH A', 'hr_a@t'),
  ('00000000-0000-0000-0000-0000000000a4', 'a0000000-0000-0000-0000-00000000000a', 'user', 'Usuario A1', 'user_a1@t'),
  ('00000000-0000-0000-0000-0000000000a5', 'a0000000-0000-0000-0000-00000000000a', 'user', 'Usuario A2', 'user_a2@t'),
  ('00000000-0000-0000-0000-0000000000b3', 'b0000000-0000-0000-0000-00000000000b', 'hr', 'RRHH B', 'hr_b@t'),
  ('00000000-0000-0000-0000-0000000000b4', 'b0000000-0000-0000-0000-00000000000b', 'user', 'Usuario B1', 'user_b1@t');
-- (el usuario "huerfano" tiene login pero no perfil)

insert into public.dishes (id, name) values ('d0000000-0000-0000-0000-000000000001', 'Plato de prueba');
-- Semana de A publicada; la de B programada para el futuro (no visible todavía).
insert into public.menu_weeks (id, organization_id, week_start, status, publish_at, orders_open_at) values
  ('e0000000-0000-0000-0000-00000000000a', 'a0000000-0000-0000-0000-00000000000a', date_trunc('week', now())::date, 'published', now() - interval '1 day', now() - interval '1 day'),
  ('e0000000-0000-0000-0000-00000000000b', 'b0000000-0000-0000-0000-00000000000b', date_trunc('week', now())::date, 'scheduled', now() + interval '2 days', now() + interval '2 days');
insert into public.menu_days (id, menu_week_id, date) values
  ('f0000000-0000-0000-0000-00000000000a', 'e0000000-0000-0000-0000-00000000000a', date_trunc('week', now())::date),
  ('f0000000-0000-0000-0000-00000000000b', 'e0000000-0000-0000-0000-00000000000b', date_trunc('week', now())::date);
insert into public.menu_items (id, menu_day_id, kind, position, dish_id, name) values
  ('10000000-0000-0000-0000-00000000000a', 'f0000000-0000-0000-0000-00000000000a', 'main', 1, 'd0000000-0000-0000-0000-000000000001', 'Plato de prueba'),
  ('10000000-0000-0000-0000-00000000000b', 'f0000000-0000-0000-0000-00000000000b', 'main', 1, 'd0000000-0000-0000-0000-000000000001', 'Plato de prueba');

-- Pedidos: a4 (A) servido ayer; a5 (A) futuro; b4 (B) servido ayer.
insert into public.orders (id, organization_id, user_id, service_date, main_choice, main_item_id, main_position, main_name, created_by) values
  ('20000000-0000-0000-0000-0000000000a4', 'a0000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000000a4', public.today_ar() - 1, 'option', '10000000-0000-0000-0000-00000000000a', 1, 'Plato de prueba', '00000000-0000-0000-0000-0000000000a4'),
  ('20000000-0000-0000-0000-0000000000a5', 'a0000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000000a5', public.today_ar() + 5, 'surprise', null, null, 'Menú sorpresa', '00000000-0000-0000-0000-0000000000a5'),
  ('20000000-0000-0000-0000-0000000000b4', 'b0000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-0000000000b4', public.today_ar() - 1, 'option', '10000000-0000-0000-0000-00000000000b', 1, 'Plato de prueba', '00000000-0000-0000-0000-0000000000b4');
insert into public.order_events (order_id, event, actor_id) values
  ('20000000-0000-0000-0000-0000000000a4', 'created', '00000000-0000-0000-0000-0000000000a4'),
  ('20000000-0000-0000-0000-0000000000b4', 'created', '00000000-0000-0000-0000-0000000000b4');
