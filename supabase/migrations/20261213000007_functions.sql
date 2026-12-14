-- 0007 · Funciones auxiliares (security definer, search_path vacío)

-- Rol del usuario logueado. Devuelve null si no tiene perfil o está dado de baja:
-- sin perfil activo no se puede entrar a nada.
create function public.current_role_app() returns public.user_role
language sql stable security definer set search_path = '' as $$
  select p.role from public.profiles p where p.id = auth.uid() and p.active
$$;

create function public.current_org() returns uuid
language sql stable security definer set search_path = '' as $$
  select p.organization_id from public.profiles p where p.id = auth.uid() and p.active
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.current_role_app() = 'admin', false)
$$;

-- Hoy en la zona horaria de la app.
create function public.today_ar() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'America/Argentina/Cordoba')::date
$$;

-- "Servido": la fecha de servicio es hoy o ya pasó y el pedido no está cancelado.
-- Solo habilita calificar y reclamar; no se muestra como estado.
create function public.is_served(o public.orders) returns boolean
language sql stable set search_path = '' as $$
  select o.cancelled_at is null and o.service_date <= public.today_ar()
$$;

-- Registro de actividad -------------------------------------------------------
-- Para RRHH y Admin logueados: completa actor, rol y organización.
create function public.log_action(
  p_kind public.audit_kind, p_action text, p_entity text default null,
  p_entity_id text default null, p_details jsonb default null, p_ip inet default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me public.profiles;
begin
  select * into me from public.profiles where id = auth.uid() and active;
  if me.id is null or me.role not in ('hr', 'admin') then
    raise exception 'No tenés permiso para registrar actividad.' using errcode = 'insufficient_privilege';
  end if;
  insert into public.audit_log (actor_id, actor_name, actor_role, organization_id, kind, action, entity, entity_id, details, ip)
  values (me.id, me.full_name, me.role, me.organization_id, p_kind, p_action, p_entity, p_entity_id, p_details, p_ip);
end $$;

-- Para el servidor (service_role): ingresos, privacidad, tareas programadas.
create function public.log_system_action(
  p_actor_id uuid, p_actor_name text, p_actor_role public.user_role, p_organization_id uuid,
  p_kind public.audit_kind, p_action text, p_entity text default null,
  p_entity_id text default null, p_details jsonb default null, p_ip inet default null
) returns void
language sql security definer set search_path = '' as $$
  insert into public.audit_log (actor_id, actor_name, actor_role, organization_id, kind, action, entity, entity_id, details, ip)
  values (p_actor_id, p_actor_name, p_actor_role, p_organization_id, p_kind, p_action, p_entity, p_entity_id, p_details, p_ip)
$$;

-- Sesiones (solo admins) ------------------------------------------------------
create function public.admin_session_count(p_user uuid) returns integer
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Solo un admin puede ver las sesiones.' using errcode = 'insufficient_privilege';
  end if;
  return (select count(*)::integer from auth.sessions s where s.user_id = p_user);
end $$;

create function public.admin_close_sessions(p_user uuid) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  n integer;
begin
  if not public.is_admin() then
    raise exception 'Solo un admin puede cerrar sesiones.' using errcode = 'insufficient_privilege';
  end if;
  delete from auth.sessions where user_id = p_user;
  get diagnostics n = row_count;
  return n;
end $$;

-- Privacidad ---------------------------------------------------------------------
-- Anonimiza un perfil (pedido de borrado de datos). La cuenta de login la borra el servidor.
create function public.anonymize_profile(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Solo un admin puede anonimizar un perfil.' using errcode = 'insufficient_privilege';
  end if;
  update public.profiles
     set full_name = 'Usuario eliminado',
         email = 'eliminado-' || id::text || '@eliminado.invalid',
         dni = null, photo_path = null, active = false,
         deletion_done_at = now()
   where id = p_user;
  update public.ratings set comment = null where user_id = p_user;
end $$;

-- Guardas ------------------------------------------------------------------------
-- Siempre debe quedar al menos un admin activo.
create function public.keep_one_admin() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.role = 'admin' and old.active
     and (tg_op = 'DELETE' or new.role <> 'admin' or not new.active)
     and not exists (select 1 from public.profiles p where p.role = 'admin' and p.active and p.id <> old.id)
  then
    raise exception 'Siempre tiene que quedar al menos un admin activo.' using errcode = 'check_violation';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create trigger profiles_keep_one_admin before update or delete on public.profiles
  for each row execute function public.keep_one_admin();

-- Quién puede cambiar qué columna de un perfil (las columnas son las mismas para todos los
-- usuarios de la base, por eso se controla acá y no solo con GRANT).
create function public.profiles_guard() returns trigger
language plpgsql set search_path = '' as $$
declare
  me_role public.user_role;
  me_org  uuid;
  self_cols text[] := array['photo_path', 'terms_version', 'terms_accepted_at', 'deletion_requested_at'];
  hr_cols   text[] := array['diet', 'on_leave', 'active'];
begin
  -- Sin sesión de usuario = servidor con service_role: sin restricciones de columnas.
  if auth.uid() is null then
    return new;
  end if;
  me_role := public.current_role_app();
  me_org  := public.current_org();

  if me_role = 'admin' then
    return new;
  end if;

  if new.id = auth.uid() then
    if (to_jsonb(new) - 'updated_at' - self_cols) is distinct from (to_jsonb(old) - 'updated_at' - self_cols) then
      raise exception 'Solo podés cambiar tu foto, los términos y tu pedido de borrado de datos.' using errcode = 'insufficient_privilege';
    end if;
    return new;
  end if;

  if me_role = 'hr' and old.organization_id = me_org and old.role = 'user' then
    if (to_jsonb(new) - 'updated_at' - hr_cols) is distinct from (to_jsonb(old) - 'updated_at' - hr_cols) then
      raise exception 'RRHH solo puede cambiar la dieta, la licencia y la baja de sus empleados.' using errcode = 'insufficient_privilege';
    end if;
    if new.active and not old.active then
      raise exception 'Las altas las hace Fly Kitchen.' using errcode = 'insufficient_privilege';
    end if;
    return new;
  end if;

  raise exception 'No tenés permiso para modificar este perfil.' using errcode = 'insufficient_privilege';
end $$;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.profiles_guard();
