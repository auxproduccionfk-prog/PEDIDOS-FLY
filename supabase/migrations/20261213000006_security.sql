-- 0006 · Registro de actividad inmutable e intentos de ingreso

create table public.audit_log (
  id              bigint generated always as identity primary key,
  at              timestamptz not null default now(),
  actor_id        uuid,                       -- sin FK: debe sobrevivir a cualquier borrado
  actor_name      text not null,
  actor_role      public.user_role,
  organization_id uuid,                       -- organización del actor
  kind            public.audit_kind not null,
  action          text not null,              -- frase legible
  entity          text,
  entity_id       text,
  details         jsonb,                      -- antes / después
  ip              inet
);
create index audit_log_at_idx on public.audit_log (at desc);
create index audit_log_org_idx on public.audit_log (organization_id, at desc);

create function public.audit_log_immutable() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'El registro de actividad no se puede editar ni borrar.' using errcode = 'insufficient_privilege';
end $$;
create trigger audit_log_no_update before update or delete on public.audit_log
  for each row execute function public.audit_log_immutable();
create trigger audit_log_no_truncate before truncate on public.audit_log
  for each statement execute function public.audit_log_immutable();

create table public.login_attempts (
  id         bigint generated always as identity primary key,
  email_hash text not null,                   -- sha256(lower(email))
  ip         inet,
  success    boolean not null,
  at         timestamptz not null default now()
);
create index login_attempts_email_idx on public.login_attempts (email_hash, at desc);
create index login_attempts_ip_idx on public.login_attempts (ip, at desc);
