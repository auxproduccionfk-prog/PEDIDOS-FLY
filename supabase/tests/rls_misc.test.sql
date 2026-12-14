-- Organizaciones, configuración, menús, actividad inmutable y funciones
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

select plan(54);

-- organizations
select public.t_as('00000000-0000-0000-0000-0000000000a4');
select is((select count(*)::int from public.organizations), 1, 'Usuario: ve solo su organización');
select is(public.t_rows($$update public.organizations set name = 'X'$$), 0, 'Usuario: no edita organizaciones');
select public.t_as('00000000-0000-0000-0000-0000000000a3');
select is((select count(*)::int from public.organizations), 1, 'RRHH: ve solo su organización');
select is(public.t_rows($$update public.organizations set cutoff_time = '09:00'$$), 0, 'RRHH: no cambia el horario límite');
select throws_ok($$insert into public.organizations (name) values ('Nueva')$$, '42501', null, 'RRHH: no crea organizaciones');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select is((select count(*)::int from public.organizations), 2, 'Admin: ve todas las organizaciones');
select lives_ok($$update public.organizations set cutoff_time = '11:00' where id = 'a0000000-0000-0000-0000-00000000000a'$$, 'Admin: cambia el horario límite de una organización');
select is((select cutoff_time::text from public.organizations where id = 'b0000000-0000-0000-0000-00000000000b'), '12:00:00', 'El cambio no toca a las otras organizaciones');
select throws_ok($$update public.organizations set late_window_enabled = true, late_window_until = '10:00' where id = 'a0000000-0000-0000-0000-00000000000a'$$, '23514', null, 'El tramo único no puede terminar antes del horario límite');
select throws_ok($$update public.organizations set late_window_enabled = true, late_window_until = '15:00', late_window_mode = 'option', late_window_option = null where id = 'a0000000-0000-0000-0000-00000000000a'$$, '23514', null, 'Tramo por opción exige elegir la opción');

-- app_settings
select public.t_as('00000000-0000-0000-0000-0000000000a4');
select is((select count(*)::int from public.app_settings), 1, 'Usuario: lee la configuración (WhatsApp)');
select is(public.t_rows($$update public.app_settings set whatsapp_number = '+54 9 351 111-1111'$$), 0, 'Usuario: no cambia la configuración');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select is(public.t_rows($$update public.app_settings set whatsapp_number = '+54 9 351 111-1111', whatsapp_is_sample = false$$), 1, 'Admin: cambia el WhatsApp');

-- dishes
select public.t_as('00000000-0000-0000-0000-0000000000a4');
select is((select count(*)::int from public.dishes), 0, 'Usuario: no ve la biblioteca de platos');
select throws_ok($$insert into public.dishes (name) values ('Hack')$$, '42501', null, 'Usuario: no agrega platos');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select lives_ok($$insert into public.dishes (name) values ('Plato nuevo')$$, 'Admin: agrega platos');
select throws_ok($$insert into public.dishes (name) values ('plato NUEVO')$$, '23505', null, 'La biblioteca no repite platos (sin importar mayúsculas)');

-- menús
select public.t_as('00000000-0000-0000-0000-0000000000a4');
select is((select count(*)::int from public.menu_weeks), 1, 'Usuario A: ve la semana publicada de su organización');
select is((select count(*)::int from public.menu_items), 1, 'Usuario A: ve los platos de su semana publicada');
select throws_ok($$insert into public.menu_weeks (organization_id, week_start) values ('a0000000-0000-0000-0000-00000000000a', date_trunc('week', now())::date + 7)$$, '42501', null, 'Usuario: no crea menús');
select public.t_as('00000000-0000-0000-0000-0000000000b3');
select is((select count(*)::int from public.menu_weeks), 0, 'RRHH B: no ve su semana hasta que se publique');
select is((select count(*)::int from public.menu_items), 0, 'RRHH B: tampoco ve los platos');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select is((select count(*)::int from public.menu_weeks), 2, 'Admin: ve las semanas programadas');
select lives_ok($$update public.menu_weeks set publish_at = now() - interval '1 minute' where organization_id = 'b0000000-0000-0000-0000-00000000000b'$$, 'Admin: publica la semana de B');
select public.t_as('00000000-0000-0000-0000-0000000000b3');
select is((select count(*)::int from public.menu_weeks), 1, 'Al llegar la hora de publicación, RRHH B ya la ve');
select is((select name from public.menu_items limit 1), 'Plato de prueba', 'Los platos tienen su nombre propio (no dependen de la biblioteca)');
select throws_ok($$insert into public.menu_items (menu_day_id, kind, position, dish_id) values ('f0000000-0000-0000-0000-00000000000b', 'main', 6, 'd0000000-0000-0000-0000-000000000001')$$, '42501', null, 'RRHH no edita menús');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select throws_ok($$insert into public.menu_items (menu_day_id, kind, position, dish_id) values ('f0000000-0000-0000-0000-00000000000b', 'main', 6, 'd0000000-0000-0000-0000-000000000001')$$, '23514', null, 'Los principales van de 1 a 5');
select throws_ok($$insert into public.menu_weeks (organization_id, week_start) values ('a0000000-0000-0000-0000-00000000000a', '2026-12-15')$$, '23514', null, 'La semana siempre empieza un lunes');

-- audit_log
select public.t_as('00000000-0000-0000-0000-0000000000a3');
select lives_ok($$select public.log_action('change', 'marcó de licencia a un empleado', 'profiles')$$, 'RRHH: registra una acción');
select public.t_as('00000000-0000-0000-0000-0000000000a4');
select throws_ok($$select public.log_action('change', 'algo', 'x')$$, '42501', null, 'Usuario: no escribe en la actividad');
select is((select count(*)::int from public.audit_log), 0, 'Usuario: no ve la actividad');
select public.t_as('00000000-0000-0000-0000-0000000000a3');
select is((select count(*)::int from public.audit_log), 1, 'RRHH: ve las acciones de RRHH de su organización');
select public.t_as('00000000-0000-0000-0000-0000000000b3');
select is((select count(*)::int from public.audit_log), 0, 'RRHH B: no ve acciones de A');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select lives_ok($$select public.log_action('change', 'cambió el horario límite', 'organizations')$$, 'Admin: registra una acción');
select ok((select count(*) from public.audit_log) >= 2, 'Admin: ve toda la actividad');
select throws_ok($$update public.audit_log set action = 'borrado'$$, '42501', null, 'Nadie edita la actividad (permiso)');
select throws_ok($$delete from public.audit_log$$, '42501', null, 'Nadie borra la actividad (permiso)');
select public.t_service();
select throws_ok($$delete from public.audit_log$$, '42501', null, 'Ni el servidor (service_role) borra la actividad');
select throws_ok($$update public.audit_log set action = 'x'$$, '42501', null, 'Ni el servidor edita la actividad');
select public.t_service();
select lives_ok($$select public.log_system_action(null, 'Sistema', null, null, 'login', 'ingreso de prueba')$$, 'service_role: registra un ingreso');
reset role;
select throws_ok($$delete from public.audit_log$$, '42501', null, 'Ni el dueño de la base borra la actividad (trigger)') ;
select throws_ok($$update public.audit_log set action = 'x'$$, '42501', null, 'Ni el dueño de la base edita la actividad (trigger)');
select throws_ok($$truncate public.audit_log$$, '42501', null, 'Ni el dueño vacía la actividad (trigger)');

-- login_attempts y access_reviews
select public.t_service();
select lives_ok($$insert into public.login_attempts (email_hash, success) values ('abc', false)$$, 'service_role: registra intentos de ingreso');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select throws_ok($$select count(*) from public.login_attempts$$, '42501', null, 'Ni un admin lee los intentos de ingreso desde el cliente');
select lives_ok($$insert into public.access_reviews (done_by, notes) values ('00000000-0000-0000-0000-0000000000a1', 'ok')$$, 'Admin: registra una revisión de accesos');
select public.t_as('00000000-0000-0000-0000-0000000000a3');
select is((select count(*)::int from public.access_reviews), 0, 'RRHH: no ve revisiones de accesos');

-- funciones de sesión y privacidad
select public.t_as('00000000-0000-0000-0000-0000000000a3');
select throws_ok($$select public.admin_close_sessions('00000000-0000-0000-0000-0000000000a4')$$, '42501', null, 'RRHH: no cierra sesiones de otros');
select throws_ok($$select public.anonymize_profile('00000000-0000-0000-0000-0000000000a4')$$, '42501', null, 'RRHH: no anonimiza perfiles');
select public.t_anon();
select throws_ok($$select public.current_org()$$, '42501', null, 'anon: no ejecuta funciones internas');
select public.t_as('00000000-0000-0000-0000-0000000000a1');
select lives_ok($$select public.anonymize_profile('00000000-0000-0000-0000-0000000000a5')$$, 'Admin: anonimiza un perfil');
select is((select full_name from public.profiles where id = '00000000-0000-0000-0000-0000000000a5'), 'Usuario eliminado', 'El perfil anonimizado pierde el nombre');
select ok((select dni is null and not active from public.profiles where id = '00000000-0000-0000-0000-0000000000a5'), 'El perfil anonimizado queda sin DNI y dado de baja');

select * from finish();
rollback;
