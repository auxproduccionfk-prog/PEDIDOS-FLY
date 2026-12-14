-- 0004 · Pedidos (los clientes no escriben directo: todo pasa por funciones RPC, fase 4)

create table public.orders (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id),
  user_id          uuid not null references public.profiles (id),
  service_date     date not null,
  main_choice      public.main_choice not null,
  main_item_id     uuid references public.menu_items (id),
  main_position    smallint check (main_position between 1 and 5),
  main_name        text not null,                       -- copia del nombre al pedir
  dessert_item_id  uuid references public.menu_items (id),
  dessert_position smallint check (dessert_position between 1 and 2),
  dessert_name     text,
  cancelled_at     timestamptz,
  cancelled_by     uuid references public.profiles (id),
  created_by       uuid not null references public.profiles (id),
  updated_by       uuid references public.profiles (id),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint main_item_matches_choice check ((main_choice = 'option') = (main_item_id is not null))
);
create unique index orders_one_per_day on public.orders (user_id, service_date) where cancelled_at is null;
create index orders_org_date_idx on public.orders (organization_id, service_date);
create trigger orders_updated before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_events (
  id         bigint generated always as identity primary key,
  order_id   uuid not null references public.orders (id) on delete cascade,
  event      public.order_event not null,
  actor_id   uuid references public.profiles (id),
  detail     text,
  created_at timestamptz not null default now()
);
create index order_events_order_idx on public.order_events (order_id);
