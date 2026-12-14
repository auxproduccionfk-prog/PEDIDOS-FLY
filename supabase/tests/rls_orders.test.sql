-- Pedidos, eventos, calificaciones y reclamos: RLS
begin;
-- Fragmento común (se pega al principio de cada test; Supabase CLI no soporta includes).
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

select plan(35);

-- orders: lectura
select public.t_as('00000000-0000-0000-0000-0000000000a4');
select is((select count(*)::int from public.orders), 1, 'Usuario: ve solo su pedido');
select is((select count(*)::int from public.orders where id = '20000000-0000-0000-0000-0000000000b4'), 0, 'Usuario A: no ve pedidos de la organización B');
select public.t_as('00000000-0000-0000-0000-0000000000a3');
select is((select count(*)::int from public.orders), 2, 'RRHH A: ve los 2 pedidos de su organización');
select is((select count(*)::int from public.orders where organization_id = 'b0000000-0000-0000-0000-00000000000b'), 0, 'RRHH A: no ve pedidos de B');
select public.t_as('00000000-0000-0000-0000-0000000000b3');
select is((select count(*)::int from public.orders), 1, 'RRHH B: ve solo el pedido de su organización');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select is((select count(*)::int from public.orders), 3, 'Admin: ve todos los pedidos');
select public.t_anon();
select throws_ok($$select count(*) from public.orders$$, '42501', null, 'anon: sin acceso a pedidos');

-- orders: nadie escribe directo (solo por RPC)
select public.t_as('00000000-0000-0000-0000-0000000000a4');
select throws_ok($$insert into public.orders (organization_id, user_id, service_date, main_choice, main_name, created_by) values ('a0000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000000a4', public.today_ar() + 9, 'surprise', 'x', '00000000-0000-0000-0000-0000000000a4')$$, '42501', null, 'Usuario: no inserta pedidos directo');
select throws_ok($$update public.orders set main_name = 'hack' where id = '20000000-0000-0000-0000-0000000000a4'$$, '42501', null, 'Usuario: no modifica pedidos directo');
select throws_ok($$delete from public.orders where id = '20000000-0000-0000-0000-0000000000a4'$$, '42501', null, 'Usuario: no borra pedidos directo');
select public.t_as('00000000-0000-0000-0000-0000000000a3');
select throws_ok($$update public.orders set main_name = 'hack' where id = '20000000-0000-0000-0000-0000000000a4'$$, '42501', null, 'RRHH: no modifica pedidos directo');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select throws_ok($$delete from public.orders where id = '20000000-0000-0000-0000-0000000000a4'$$, '42501', null, 'Admin: tampoco borra directo (usa la función)');

-- order_events
select public.t_as('00000000-0000-0000-0000-0000000000a4');
select is((select count(*)::int from public.order_events), 1, 'Usuario: ve los eventos de su pedido');
select public.t_as('00000000-0000-0000-0000-0000000000a3');
select is((select count(*)::int from public.order_events), 1, 'RRHH A: ve los eventos de su organización');
select public.t_as('00000000-0000-0000-0000-0000000000b3');
select is((select count(*)::int from public.order_events where order_id = '20000000-0000-0000-0000-0000000000a4'), 0, 'RRHH B: no ve eventos de A');

-- ratings
select public.t_as('00000000-0000-0000-0000-0000000000a4');
select lives_ok($$insert into public.ratings (order_id, user_id, stars, comment) values ('20000000-0000-0000-0000-0000000000a4', '00000000-0000-0000-0000-0000000000a4', 5, 'Rico')$$, 'Usuario: califica su pedido servido');
select throws_ok($$insert into public.ratings (order_id, user_id, stars) values ('20000000-0000-0000-0000-0000000000a4', '00000000-0000-0000-0000-0000000000a4', 4)$$, '23505', null, 'Una sola calificación por pedido');
select throws_ok($$insert into public.ratings (order_id, user_id, stars) values ('20000000-0000-0000-0000-0000000000b4', '00000000-0000-0000-0000-0000000000a4', 4)$$, '42501', null, 'Usuario: no califica el pedido de otro');
select throws_ok($$insert into public.ratings (order_id, user_id, stars) values ('20000000-0000-0000-0000-0000000000a4', '00000000-0000-0000-0000-0000000000a5', 4)$$, '42501', null, 'Usuario: no califica en nombre de otro');
select public.t_as('00000000-0000-0000-0000-0000000000a5');
select throws_ok($$insert into public.ratings (order_id, user_id, stars) values ('20000000-0000-0000-0000-0000000000a5', '00000000-0000-0000-0000-0000000000a5', 4)$$, '42501', null, 'No se califica un pedido que todavía no se sirvió');
select public.t_as('00000000-0000-0000-0000-0000000000a4');
select throws_ok($$insert into public.ratings (order_id, user_id, stars) values ('20000000-0000-0000-0000-0000000000a4', '00000000-0000-0000-0000-0000000000a4', 6)$$, null, null, 'Las estrellas van de 1 a 5');
select is((select count(*)::int from public.ratings), 1, 'Usuario: ve su calificación');
select public.t_as('00000000-0000-0000-0000-0000000000a3');
select is((select count(*)::int from public.ratings), 1, 'RRHH A: ve las calificaciones de su organización');
select public.t_as('00000000-0000-0000-0000-0000000000b3');
select is((select count(*)::int from public.ratings), 0, 'RRHH B: no ve calificaciones de A');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select is((select count(*)::int from public.ratings), 1, 'Admin: ve todas las calificaciones');
select public.t_as('00000000-0000-0000-0000-0000000000a4');
select throws_ok($$update public.ratings set stars = 1$$, '42501', null, 'Las calificaciones no se editan');

-- claims
select lives_ok($$insert into public.claims (order_id, user_id, organization_id, reason, description) values ('20000000-0000-0000-0000-0000000000a4', '00000000-0000-0000-0000-0000000000a4', 'a0000000-0000-0000-0000-00000000000a', 'late', 'Llegó tarde')$$, 'Usuario: reporta un problema de su pedido servido');
select throws_ok($$insert into public.claims (order_id, user_id, organization_id, reason) values ('20000000-0000-0000-0000-0000000000a4', '00000000-0000-0000-0000-0000000000a4', 'a0000000-0000-0000-0000-00000000000a', 'other')$$, '23505', null, 'Un reclamo por pedido');
select throws_ok($$insert into public.claims (order_id, user_id, organization_id, reason) values ('20000000-0000-0000-0000-0000000000b4', '00000000-0000-0000-0000-0000000000a4', 'a0000000-0000-0000-0000-00000000000a', 'other')$$, '42501', null, 'No se reclama el pedido de otro');
select throws_ok($$insert into public.claims (order_id, user_id, organization_id, reason, status) values ('20000000-0000-0000-0000-0000000000a4', '00000000-0000-0000-0000-0000000000a4', 'a0000000-0000-0000-0000-00000000000a', 'other', 'resolved')$$, null, null, 'El reclamo nace abierto (y solo uno por pedido)');
select is((select count(*)::int from public.claims), 1, 'Usuario: ve su reclamo');
select is(public.t_rows($$update public.claims set status = 'resolved'$$), 0, 'Usuario: no resuelve reclamos');
select public.t_as('00000000-0000-0000-0000-0000000000a3');
select is((select count(*)::int from public.claims), 0, 'RRHH: no ve los reclamos');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select is((select count(*)::int from public.claims), 1, 'Admin: ve los reclamos');
select is(public.t_rows($$update public.claims set status = 'in_progress', taken_by = '00000000-0000-0000-0000-0000000000a1', taken_at = now()$$), 1, 'Admin: toma un reclamo');

select * from finish();
rollback;
