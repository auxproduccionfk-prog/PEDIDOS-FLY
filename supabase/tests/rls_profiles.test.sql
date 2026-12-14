-- Perfiles: quién ve y modifica qué (RLS + guardas)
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

select public.t_as('00000000-0000-0000-0000-0000000000a4');
select is((select count(*)::int from public.profiles), 1, 'Usuario: solo ve su propio perfil');
select is((select count(*)::int from public.profiles where id = '00000000-0000-0000-0000-0000000000a5'), 0, 'Usuario: no ve a su compañero');
select public.t_as('00000000-0000-0000-0000-0000000000a3');
select is((select count(*)::int from public.profiles where email like '%@t'), 3, 'RRHH A: ve a las 3 personas de su organización');
select is((select count(*)::int from public.profiles where organization_id = 'b0000000-0000-0000-0000-00000000000b'), 0, 'RRHH A: no ve nada de la organización B');
select is((select count(*)::int from public.profiles where role = 'admin'), 0, 'RRHH: no ve a los admins');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select is((select count(*)::int from public.profiles where email like '%@t'), 7, 'Admin: ve a todos los perfiles');
select public.t_as('00000000-0000-0000-0000-0000000000c0');
select is((select count(*)::int from public.profiles), 0, 'Usuario sin perfil: no ve nada');
select public.t_anon();
select throws_ok($$select count(*) from public.profiles$$, '42501', null, 'anon: sin acceso a perfiles');

select public.t_as('00000000-0000-0000-0000-0000000000a4');
select lives_ok($$update public.profiles set photo_path = 'x/y.webp' where id = '00000000-0000-0000-0000-0000000000a4'$$, 'Usuario: puede cambiar su foto');
select lives_ok($$update public.profiles set terms_version = '2026-12', terms_accepted_at = now() where id = '00000000-0000-0000-0000-0000000000a4'$$, 'Usuario: puede aceptar los términos');
select lives_ok($$update public.profiles set deletion_requested_at = now() where id = '00000000-0000-0000-0000-0000000000a4'$$, 'Usuario: puede pedir el borrado de sus datos');
select throws_ok($$update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000a4'$$, '42501', null, 'Usuario: no puede cambiarse el rol');
select throws_ok($$update public.profiles set diet = 'pathology' where id = '00000000-0000-0000-0000-0000000000a4'$$, '42501', null, 'Usuario: no puede autorizarse una dieta');
select throws_ok($$update public.profiles set organization_id = 'b0000000-0000-0000-0000-00000000000b' where id = '00000000-0000-0000-0000-0000000000a4'$$, '42501', null, 'Usuario: no puede cambiarse de organización');
select throws_ok($$update public.profiles set active = false where id = '00000000-0000-0000-0000-0000000000a4'$$, '42501', null, 'Usuario: no puede darse de baja solo');
select is(public.t_rows($$update public.profiles set photo_path = 'z' where id = '00000000-0000-0000-0000-0000000000a5'$$), 0, 'Usuario: no puede tocar el perfil de otro');
select throws_ok($$insert into public.profiles (id, role, full_name, email) values ('00000000-0000-0000-0000-0000000000c0', 'admin', 'Hacker', 'h@t')$$, '42501', null, 'Usuario: no puede crear perfiles');

select public.t_as('00000000-0000-0000-0000-0000000000a3');
select lives_ok($$update public.profiles set on_leave = true where id = '00000000-0000-0000-0000-0000000000a4'$$, 'RRHH: puede marcar licencia a su empleado');
select lives_ok($$update public.profiles set diet = 'gluten_free' where id = '00000000-0000-0000-0000-0000000000a4'$$, 'RRHH: puede autorizar dieta a su empleado');
select lives_ok($$update public.profiles set active = false where id = '00000000-0000-0000-0000-0000000000a5'$$, 'RRHH: puede dar de baja a su empleado');
select throws_ok($$update public.profiles set active = true where id = '00000000-0000-0000-0000-0000000000a5'$$, '42501', null, 'RRHH: no puede dar de alta (reactivar)');
select throws_ok($$update public.profiles set role = 'hr' where id = '00000000-0000-0000-0000-0000000000a4'$$, '42501', null, 'RRHH: no puede cambiar el rol');
select throws_ok($$update public.profiles set full_name = 'Otro nombre' where id = '00000000-0000-0000-0000-0000000000a4'$$, '42501', null, 'RRHH: no puede cambiar el nombre');
select is(public.t_rows($$update public.profiles set on_leave = true where id = '00000000-0000-0000-0000-0000000000b4'$$), 0, 'RRHH A: no puede tocar empleados de la organización B');
select throws_ok($$insert into public.profiles (id, organization_id, role, full_name, email) values ('00000000-0000-0000-0000-0000000000c0', 'a0000000-0000-0000-0000-00000000000a', 'user', 'Nuevo', 'n@t')$$, '42501', null, 'RRHH: no puede crear usuarios');
select is(public.t_rows($$update public.profiles set active = false where id = '00000000-0000-0000-0000-0000000000a1'$$), 0, 'RRHH: no puede tocar a un admin');

select public.t_as('00000000-0000-0000-0000-0000000000a1');
select lives_ok($$update public.profiles set role = 'hr' where id = '00000000-0000-0000-0000-0000000000a4'$$, 'Admin: puede cambiar el rol de un usuario');
select lives_ok($$insert into public.profiles (id, organization_id, role, full_name, email) values ('00000000-0000-0000-0000-0000000000c0', 'a0000000-0000-0000-0000-00000000000a', 'user', 'Nuevo', 'nuevo@t')$$, 'Admin: puede dar de alta');
select lives_ok($$update public.profiles set active = false where id = '00000000-0000-0000-0000-0000000000a2'$$, 'Admin: puede dar de baja a otro admin si queda uno activo');
select throws_ok($$update public.profiles set active = false where id = '00000000-0000-0000-0000-0000000000a1'$$, '23514', null, 'No se puede dar de baja al último admin activo');
select throws_ok($$update public.profiles set role = 'user', organization_id = 'a0000000-0000-0000-0000-00000000000a' where id = '00000000-0000-0000-0000-0000000000a1'$$, '23514', null, 'No se puede cambiar de perfil al último admin activo');
select throws_ok($$update public.profiles set role = 'user' where id = '00000000-0000-0000-0000-0000000000a4' and false or id = '00000000-0000-0000-0000-0000000000a1'$$, '23514', null, 'Un admin no puede quedar como usuario sin organización');
select throws_ok($$update public.profiles set dni = '123' where id = '00000000-0000-0000-0000-0000000000a4'$$, '23514', null, 'El DNI debe tener 7 u 8 dígitos');

select public.t_service();
update public.profiles set active = false where id = '00000000-0000-0000-0000-0000000000a4';
select public.t_as('00000000-0000-0000-0000-0000000000a4');
select is((select count(*)::int from public.profiles), 0, 'Un usuario dado de baja no ve nada');
select is(public.current_role_app()::text, null, 'current_role_app() es null para un usuario dado de baja');

select * from finish();
rollback;
