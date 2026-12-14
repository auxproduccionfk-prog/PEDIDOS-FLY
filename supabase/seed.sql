-- Datos de prueba basados en la maqueta. SOLO local y staging: NUNCA correr en producción.
-- Todas las cuentas tienen la contraseña demo1234.
-- Las semanas se calculan a partir de hoy (anterior, actual y siguiente).

do $seed$
declare
  monday      date := date_trunc('week', public.today_ar())::date;
  pw          text := extensions.crypt('demo1234', extensions.gen_salt('bf'));
  org_names   text[] := array['DEMO - Versión de prueba', 'PACKING S.A. - Córdoba', 'CORTEVA AGRISCIENCE - Córdoba', 'ANJOR S.A. - Córdoba'];
  org_slugs   text[] := array['demo', 'packing', 'corteva', 'anjor'];
  org_ids     uuid[];
  names       text[][] := array[
    array['Laura Gómez','Martín Ríos','Sofía Pereyra','Diego Funes','Carla Medina','Julián Ortiz','Valeria Sosa','Pablo Acosta'],
    array['Lucía Bravo','Andrés Molina','Paula Herrera','Marcos Díaz','Rocío Luna','Gabriel Torres',null,null],
    array['Ramiro Paz','Tomás Gil','Florencia Ruiz','Nicolás Vera','Agustina Rey','Federico Sanz','Camila Ibarra',null],
    array['Inés Correa','Nora Vega','Bruno Castro','Lorena Páez',null,null,null,null]];
  -- Menú de la maqueta: [día][0 = principales, 1 = postres] separados por |
  main_menu   text[] := array[
    'Bifes a la mediterránea con arroz y perejil|Pollo al curry con arroz|Cerdo al horno con salsa criolla y vegetales asados|Salteado de vegetales y fideos|Ensalada de arroz, zanahoria, choclo, pimientos, aceitunas y queso',
    'Carne asada con vegetales y puré de calabaza|Strudel de espinaca',
    'Pata muslo a la provenzal con vegetales doré|Pastel de calabacín y pollo|Sándwich de milanesa|Tarta caprese con ensalada|Ensalada de tomate, hojas verdes, huevo, queso y arvejas',
    'Carne al horno con salsa criollita y papas|Cazuela de pollo con papas|Tarta criolla|Bomba de papa con vegetales cocidos|Ensalada de arroz con semillas, choclo, huevo y queso',
    'Albóndigas al tomate con arroz parmesano|Hamburguesa de pollo con vegetales salteados|Milanesa de cerdo a la napolitana con puré de batata|Budín de zapallitos con arroz y hierbas|Ensalada de pasta, rúcula, queso, tomate y huevo',
    'Costeleta de cerdo a la riojana con papas rústicas|Milhojas de papa y queso',
    'Pollo al horno con papas y batatas|Ravioles de verdura con salsa bolognesa|Ensalada completa con huevo y queso'];
  dessert_menu text[] := array[
    'Bizcochuelo glaseado de limón|Fruta de estación', 'Pionono con dulce de leche|Fruta de estación',
    'Tres leches de café|Fruta de estación', 'Cheesecake de Oreo|Fruta de estación',
    'Queso y dulce|Fruta de estación', 'Lemon pie|Fruta de estación', 'Flan casero|Fruta de estación'];
  o int; i int; d int; w int; k int := 0;
  uid uuid; oid uuid; wid uuid; did uuid; mid uuid;
  nm text; mails text; role_ public.user_role; diet_ public.diet_type;
  n_main int; n_dessert int; pos int; dpos int; dname text; mname text;
  base int; item_ids uuid[];
  ord_id uuid; the_date date; svc boolean; ndays int;
  admin_id uuid;
begin
  -- Organizaciones ---------------------------------------------------------------------
  insert into public.organizations (name, cutoff_time, service_days, has_dessert, diet_pathology, diet_gluten_free,
                                    late_window_enabled, late_window_until, late_window_mode, weekly_limit)
  values
    (org_names[1], '12:00', '{t,t,t,t,t,t,t}', true,  true,  true,  true,  '15:00', 'surprise', null),
    (org_names[2], '11:00', '{t,t,t,t,t,f,f}', true,  true,  true,  false, null,    'surprise', 400),
    (org_names[3], '12:00', '{t,t,t,t,t,t,t}', true,  false, true,  false, null,    'surprise', null),
    (org_names[4], '10:00', '{t,t,t,t,t,t,f}', false, true,  false, false, null,    'surprise', 250);
  select array_agg(id order by array_position(org_names, name)) into org_ids from public.organizations;

  -- Biblioteca de platos ------------------------------------------------------------------
  insert into public.dishes (name)
  select distinct trim(x) from (
    select unnest(string_to_array(m, '|')) x from unnest(main_menu) m
    union all select unnest(string_to_array(m, '|')) from unnest(dessert_menu) m
    union all select unnest(array['Wok de carne y vegetales', 'Lasaña de verduras', 'Pollo grillado con ensalada', 'Ensalada de frutas'])
  ) s;

  -- Usuarios (auth + perfil) -----------------------------------------------------------------
  for o in 1..4 loop
    for i in 1..8 loop
      nm := names[o][i];
      continue when nm is null;
      k := k + 1;
      uid := md5('user:' || k)::uuid;
      mails := lower(translate(replace(nm, ' ', '.'), 'áéíóúüñÁÉÍÓÚÑ', 'aeiouunAEIOUN')) || '@' || org_slugs[o] || '.com.ar';
      role_ := case when i = 2 then 'hr' else 'user' end;
      diet_ := case when i = 4 then 'gluten_free' when i = 6 and o = 3 then 'pathology' else 'general' end;
      insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                              raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                              confirmation_token, recovery_token, email_change_token_new, email_change)
      values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', mails, pw, now(),
              '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
      insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values (uid::text, uid, jsonb_build_object('sub', uid::text, 'email', mails), 'email', now(), now(), now());
      insert into public.profiles (id, organization_id, role, full_name, email, dni, diet, on_leave, terms_version, terms_accepted_at)
      values (uid, org_ids[o], role_, nm, mails,
              lpad((28000000 + (k * 137911) % 9000000)::text, 8, '0'), diet_,
              (o = 1 and i = 8),
              case when o = 1 and i = 1 then null else '2026-12' end,
              case when o = 1 and i = 1 then null else now() - interval '20 days' end);
    end loop;
  end loop;

  -- Admins ---------------------------------------------------------------------------------
  for i in 1..3 loop
    nm := (array['Equipo Flykitchen', 'Ana Ruiz', 'Diego Paz'])[i];
    uid := md5('admin:' || i)::uuid;
    mails := (array['equipo', 'ana', 'diego'])[i] || '@flykitchen.com.ar';
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                            raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                            confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', mails, pw, now(),
            '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
    insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (uid::text, uid, jsonb_build_object('sub', uid::text, 'email', mails), 'email', now(), now(), now());
    insert into public.profiles (id, organization_id, role, full_name, email, terms_version, terms_accepted_at)
    values (uid, null, 'admin', nm, mails, '2026-12', now() - interval '60 days');
    insert into auth.sessions (user_id) select uid from generate_series(1, 2);
  end loop;
  admin_id := md5('admin:1')::uuid;

  -- Menús: semana anterior, actual y siguiente, publicados --------------------------------------
  for o in 1..4 loop
    for w in -1..1 loop
      insert into public.menu_weeks (organization_id, week_start, status, publish_at, orders_open_at)
      values (org_ids[o], monday + w * 7, 'published', now() - interval '30 days', now() - interval '30 days')
      returning id into wid;
      for d in 0..6 loop
        svc := not (o = 2 and d = 1);            -- PACKING: sin servicio el martes (como la maqueta)
        insert into public.menu_days (menu_week_id, date, has_service, is_holiday, holiday_name)
        values (wid, monday + w * 7 + d, svc, d = 1, case when d = 1 then 'Día de prueba' end)
        returning id into mid;
        -- principales (en CORTEVA el jueves cambia la tercera opción)
        n_main := array_length(string_to_array(main_menu[d + 1], '|'), 1);
        for pos in 1..n_main loop
          dname := (string_to_array(main_menu[d + 1], '|'))[pos];
          if o = 3 and d = 4 and pos = 3 then dname := 'Wok de carne y vegetales'; end if;
          insert into public.menu_items (menu_day_id, kind, position, dish_id, name)
          select mid, 'main', pos, id, name::text from public.dishes where name = dname;
        end loop;
        if o <> 4 then
          for pos in 1..2 loop
            dname := (string_to_array(dessert_menu[d + 1], '|'))[pos];
            insert into public.menu_items (menu_day_id, kind, position, dish_id, name)
            select mid, 'dessert', pos, id, name::text from public.dishes where name = dname;
          end loop;
        end if;
      end loop;
    end loop;
  end loop;

  -- Pedidos (semana anterior y actual) -------------------------------------------------------------
  k := 0;
  for uid, o in
    select p.id, array_position(org_ids, p.organization_id)
      from public.profiles p where p.role <> 'admin' and not p.on_leave order by p.email
  loop
    k := k + 1;
    for w in -1..0 loop
      for d in 0..6 loop
        the_date := monday + w * 7 + d;
        continue when (k + d) % 4 = 0 or (d = 6 and k % 2 = 1);
        select md.id, md.has_service into mid, svc
          from public.menu_days md join public.menu_weeks mw on mw.id = md.menu_week_id
         where mw.organization_id = org_ids[o] and md.date = the_date;
        continue when mid is null or not svc;
        select count(*) into n_main from public.menu_items where menu_day_id = mid and kind = 'main';
        continue when n_main = 0;
        pos := (k + d) % n_main + 1;
        dpos := k % 2 + 1;
        insert into public.orders (organization_id, user_id, service_date, main_choice, main_item_id, main_position,
                                   main_name, dessert_item_id, dessert_position, dessert_name, created_by, created_at)
        select org_ids[o], uid, the_date, 'option', m.id, pos, m.name,
               de.id, case when de.id is null then null else dpos end, de.name, uid,
               (the_date - 2)::timestamptz + interval '10 hours'
          from public.menu_items m
          left join public.menu_items de on de.menu_day_id = mid and de.kind = 'dessert' and de.position = dpos
         where m.menu_day_id = mid and m.kind = 'main' and m.position = pos
        returning id into ord_id;
        insert into public.order_events (order_id, event, actor_id, detail, created_at)
        values (ord_id, 'created', uid, 'Pedido', (the_date - 2)::timestamptz + interval '10 hours');
        if (k + d) % 7 = 3 then
          insert into public.order_events (order_id, event, actor_id, detail, created_at)
          values (ord_id, 'modified', uid, 'Cambió el plato', (the_date - 1)::timestamptz + interval '9 hours');
        end if;
      end loop;
    end loop;
  end loop;

  -- Calificaciones (pedidos ya servidos) ---------------------------------------------------------------
  insert into public.ratings (order_id, user_id, stars, comment)
  select o2.id, o2.user_id, (array[5, 3, 5, 4, 4])[(row_number() over (order by o2.created_at, o2.id) - 1) % 5 + 1],
         (array['Muy rica y llegó caliente.', 'Le faltó sal y la porción fue chica.', 'El mejor de la semana.', 'Buena, la masa un poco seca.', null])[(row_number() over (order by o2.created_at, o2.id) - 1) % 5 + 1]
    from public.orders o2
   where o2.service_date < public.today_ar() and o2.cancelled_at is null and o2.service_date >= monday - 7
   order by o2.created_at, o2.id
   limit 10;

  -- Reclamos ------------------------------------------------------------------------------------------
  insert into public.claims (order_id, user_id, organization_id, reason, description, status, taken_by, taken_at, response, resolved_by, resolved_at, created_at)
  select x.id, x.user_id, x.organization_id, r.reason::public.claim_reason, r.descr, r.st::public.claim_status,
         case when r.st <> 'open' then admin_id end, case when r.st <> 'open' then now() - interval '1 day' end,
         r.resp, case when r.st = 'resolved' then admin_id end, case when r.st = 'resolved' then now() - interval '12 hours' end,
         now() - (r.n || ' days')::interval
    from (
      select o3.*, row_number() over (order by o3.created_at, o3.id) rn
        from public.orders o3 where o3.service_date <= public.today_ar() and o3.cancelled_at is null
          and o3.id not in (select order_id from public.ratings)
    ) x
    join (values
      (1, 'bad_condition', 'La vianda llegó fría y el puré estaba aguado.', 'in_progress', null, 0),
      (2, 'missing', 'No vino el postre.', 'open', null, 1),
      (3, 'late', 'Llegó 13:20.', 'resolved', 'Pedimos disculpas: hubo un corte en la ruta. Ya ajustamos el recorrido.', 3)
    ) r(n, reason, descr, st, resp, days) on r.n = x.rn;

  -- Revisión de accesos y actividad ---------------------------------------------------------------------
  insert into public.access_reviews (done_by, done_at, notes) values (admin_id, '2026-10-01 10:00-03', 'Revisión trimestral');
  perform public.log_system_action(admin_id, 'Equipo Flykitchen', 'admin', null, 'login', 'ingresó');
  perform public.log_system_action(admin_id, 'Equipo Flykitchen', 'admin', null, 'change', 'cambió el horario límite de PACKING S.A. a las 11:00', 'organizations');
  perform public.log_system_action(md5('user:2')::uuid, 'Martín Ríos', 'hr', org_ids[1], 'change', 'cargó 14 pedidos desde Excel', 'orders');
  perform public.log_system_action(md5('user:9')::uuid, 'Andrés Molina', 'hr', org_ids[2], 'export', 'descargó el Excel de la semana', 'orders');
end
$seed$;
