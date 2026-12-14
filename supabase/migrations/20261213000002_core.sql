-- 0002 · Organizaciones, perfiles y configuración

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

create table public.organizations (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null unique,
  active                boolean not null default true,
  service_days          boolean[] not null default '{t,t,t,t,t,f,f}'
                        check (array_length(service_days, 1) = 7),   -- [lun..dom]
  has_dessert           boolean not null default true,
  diet_pathology        boolean not null default true,
  diet_gluten_free      boolean not null default true,
  cutoff_time           time not null default '12:00',
  cutoff_day            public.cutoff_day not null default 'previous',
  late_window_enabled   boolean not null default false,
  late_window_until     time,
  late_window_mode      public.late_mode not null default 'surprise',
  late_window_option    smallint check (late_window_option between 1 and 5),
  weekly_limit          integer check (weekly_limit > 0),            -- null = Sin límite
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  constraint late_window_after_cutoff check (not late_window_enabled or late_window_until > cutoff_time),
  constraint late_window_option_needed check (late_window_mode <> 'option' or late_window_option is not null)
);
create trigger organizations_updated before update on public.organizations
  for each row execute function public.set_updated_at();

create table public.profiles (
  id                    uuid primary key references auth.users (id) on delete cascade,
  organization_id       uuid references public.organizations (id),
  role                  public.user_role not null default 'user',
  full_name             text not null,
  email                 extensions.citext not null unique,
  dni                   text check (dni is null or dni ~ '^[0-9]{7,8}$'),
  diet                  public.diet_type not null default 'general',
  on_leave              boolean not null default false,
  active                boolean not null default true,
  photo_path            text,
  terms_version         text,
  terms_accepted_at     timestamptz,
  deletion_requested_at timestamptz,
  deletion_done_at      timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  constraint admin_has_no_org check ((role = 'admin') = (organization_id is null))
);
create index profiles_org_idx on public.profiles (organization_id);
create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

create table public.app_settings (
  id                 smallint primary key default 1 check (id = 1),
  whatsapp_number    text not null default '+54 9 351 000-0000',
  whatsapp_is_sample boolean not null default true,
  whatsapp_message   text not null default 'Hola, tengo una consulta sobre mi pedido.',
  whatsapp_enabled   boolean not null default true,
  terms_version      text not null default '2026-12',
  updated_at         timestamptz not null default now(),
  updated_by         uuid references public.profiles (id)
);
insert into public.app_settings default values;
create trigger app_settings_updated before update on public.app_settings
  for each row execute function public.set_updated_at();
