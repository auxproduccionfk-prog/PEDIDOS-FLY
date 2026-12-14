-- 0008 · Permisos (GRANT) y políticas RLS. Todas las tablas con RLS activado.
-- Roles de la base: anon (sin acceso a nada), authenticated (usuarios logueados; el perfil
-- Usuario/RRHH/Admin se resuelve con current_role_app()), service_role (servidor).

alter table public.organizations  enable row level security;
alter table public.profiles       enable row level security;
alter table public.app_settings   enable row level security;
alter table public.dishes         enable row level security;
alter table public.menu_weeks     enable row level security;
alter table public.menu_days      enable row level security;
alter table public.menu_items     enable row level security;
alter table public.orders         enable row level security;
alter table public.order_events   enable row level security;
alter table public.ratings        enable row level security;
alter table public.claims         enable row level security;
alter table public.access_reviews enable row level security;
alter table public.audit_log      enable row level security;
alter table public.login_attempts enable row level security;

-- service_role: todo, salvo modificar el registro de actividad.
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
revoke update, delete, truncate on public.audit_log from service_role;

-- Funciones: nadie ejecuta nada por defecto (ver 0001); se habilita lo necesario.
grant execute on function public.current_role_app(), public.current_org(), public.is_admin(), public.today_ar()
  to authenticated, service_role;
grant execute on function public.is_served(public.orders) to authenticated, service_role;
grant execute on function public.log_action(public.audit_kind, text, text, text, jsonb, inet) to authenticated, service_role;
grant execute on function public.log_system_action(uuid, text, public.user_role, uuid, public.audit_kind, text, text, text, jsonb, inet) to service_role;
grant execute on function public.admin_session_count(uuid), public.admin_close_sessions(uuid), public.anonymize_profile(uuid)
  to authenticated, service_role;

-- organizations ----------------------------------------------------------------
grant select, insert, update on public.organizations to authenticated;
create policy organizations_select on public.organizations for select to authenticated
  using (public.is_admin() or id = public.current_org());
create policy organizations_insert on public.organizations for insert to authenticated
  with check (public.is_admin());
create policy organizations_update on public.organizations for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- profiles -----------------------------------------------------------------------
grant select, insert on public.profiles to authenticated;
grant update (organization_id, role, full_name, email, dni, diet, on_leave, active, photo_path,
              terms_version, terms_accepted_at, deletion_requested_at, deletion_done_at)
  on public.profiles to authenticated;
create policy profiles_select on public.profiles for select to authenticated
  using (
    (id = auth.uid() and active)
    or public.is_admin()
    or (public.current_role_app() = 'hr' and organization_id = public.current_org())
  );
create policy profiles_insert on public.profiles for insert to authenticated
  with check (public.is_admin());
create policy profiles_update on public.profiles for update to authenticated
  using (
    (id = auth.uid() and active)
    or public.is_admin()
    or (public.current_role_app() = 'hr' and organization_id = public.current_org())
  )
  with check (
    id = auth.uid()
    or public.is_admin()
    or (public.current_role_app() = 'hr' and organization_id = public.current_org())
  );
-- (qué columnas puede tocar cada perfil lo controla el trigger profiles_guard)

-- app_settings -------------------------------------------------------------------
grant select, update on public.app_settings to authenticated;
create policy app_settings_select on public.app_settings for select to authenticated
  using (public.current_role_app() is not null);
create policy app_settings_update on public.app_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- dishes (biblioteca: solo admin) -----------------------------------------------------
grant select, insert on public.dishes to authenticated;
create policy dishes_select on public.dishes for select to authenticated using (public.is_admin());
create policy dishes_insert on public.dishes for insert to authenticated with check (public.is_admin());

-- menús: usuarios y RRHH ven los de su organización una vez publicados -------------------
grant select, insert, update, delete on public.menu_weeks, public.menu_days, public.menu_items to authenticated;

create policy menu_weeks_select on public.menu_weeks for select to authenticated
  using (
    public.is_admin()
    or (organization_id = public.current_org() and publish_at is not null and publish_at <= now())
  );
create policy menu_weeks_admin_write on public.menu_weeks for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy menu_days_select on public.menu_days for select to authenticated
  using (exists (select 1 from public.menu_weeks w where w.id = menu_week_id));   -- hereda la visibilidad de la semana
create policy menu_days_admin_write on public.menu_days for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy menu_items_select on public.menu_items for select to authenticated
  using (exists (select 1 from public.menu_days d where d.id = menu_day_id));
create policy menu_items_admin_write on public.menu_items for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- orders y order_events: solo lectura; se escribe por RPC (fase 4) ---------------------------
grant select on public.orders, public.order_events to authenticated;
create policy orders_select on public.orders for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_admin()
    or (public.current_role_app() = 'hr' and organization_id = public.current_org())
  );
create policy order_events_select on public.order_events for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));   -- hereda la visibilidad del pedido

-- ratings -----------------------------------------------------------------------------
grant select, insert on public.ratings to authenticated;
create policy ratings_select on public.ratings for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_admin()
    or (public.current_role_app() = 'hr'
        and exists (select 1 from public.orders o where o.id = order_id and o.organization_id = public.current_org()))
  );
create policy ratings_insert on public.ratings for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.orders o
                where o.id = order_id and o.user_id = auth.uid() and public.is_served(o))
  );

-- claims --------------------------------------------------------------------------------
grant select, insert, update on public.claims to authenticated;
create policy claims_select on public.claims for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy claims_insert on public.claims for insert to authenticated
  with check (
    user_id = auth.uid()
    and organization_id = public.current_org()
    and status = 'open'
    and exists (select 1 from public.orders o
                where o.id = order_id and o.user_id = auth.uid() and public.is_served(o))
  );
create policy claims_update on public.claims for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- access_reviews ---------------------------------------------------------------------------
grant select, insert on public.access_reviews to authenticated;
create policy access_reviews_all on public.access_reviews for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- audit_log: solo lectura (se escribe con log_action / log_system_action) --------------------
grant select on public.audit_log to authenticated;
create policy audit_log_select on public.audit_log for select to authenticated
  using (
    public.is_admin()
    or (public.current_role_app() = 'hr' and actor_role = 'hr' and organization_id = public.current_org())
  );
revoke update, delete, truncate on public.audit_log from authenticated, anon, service_role;

-- login_attempts: RLS activo y sin políticas; solo service_role (que saltea RLS) la usa.
