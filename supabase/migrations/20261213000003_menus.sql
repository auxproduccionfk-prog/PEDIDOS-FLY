-- 0003 · Menús (por organización y semana)

create table public.dishes (
  id         uuid primary key default gen_random_uuid(),
  name       extensions.citext not null unique,
  created_at timestamptz not null default now()
);

create table public.menu_weeks (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id),
  week_start      date not null check (extract(isodow from week_start) = 1),
  status          public.week_status not null default 'draft',
  publish_at      timestamptz,        -- desde cuándo se ve el menú
  orders_open_at  timestamptz,        -- desde cuándo se puede pedir
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (organization_id, week_start)
);
create trigger menu_weeks_updated before update on public.menu_weeks
  for each row execute function public.set_updated_at();

create table public.menu_days (
  id           uuid primary key default gen_random_uuid(),
  menu_week_id uuid not null references public.menu_weeks (id) on delete cascade,
  date         date not null,
  has_service  boolean not null default true,
  is_holiday   boolean not null default false,
  holiday_name text,
  unique (menu_week_id, date)
);

-- `name` es una copia del nombre del plato: así los usuarios no necesitan leer la biblioteca
-- (`dishes`, solo admin) y editar la biblioteca no cambia menús ya publicados.
create table public.menu_items (
  id          uuid primary key default gen_random_uuid(),
  menu_day_id uuid not null references public.menu_days (id) on delete cascade,
  kind        public.item_kind not null,
  position    smallint not null,
  dish_id     uuid not null references public.dishes (id),
  name        text not null,
  unique (menu_day_id, kind, position),
  check ((kind = 'main' and position between 1 and 5) or (kind = 'dessert' and position between 1 and 2))
);

create function public.menu_items_fill_name() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.name is null or new.name = '' then
    select d.name::text into new.name from public.dishes d where d.id = new.dish_id;
  end if;
  return new;
end $$;
create trigger menu_items_fill_name before insert on public.menu_items
  for each row execute function public.menu_items_fill_name();
