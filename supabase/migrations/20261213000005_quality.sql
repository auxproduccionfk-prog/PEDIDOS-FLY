-- 0005 · Calificaciones, reclamos y revisión de accesos

create table public.ratings (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null unique references public.orders (id),
  user_id    uuid not null references public.profiles (id),
  stars      smallint not null check (stars between 1 and 5),
  comment    text check (length(comment) <= 500),
  created_at timestamptz not null default now()
);

create table public.claims (
  id              uuid primary key default gen_random_uuid(),
  order_id        uuid not null unique references public.orders (id),
  user_id         uuid not null references public.profiles (id),
  organization_id uuid not null references public.organizations (id),
  reason          public.claim_reason not null,
  description     text check (length(description) <= 1000),
  photo_path      text,
  status          public.claim_status not null default 'open',
  taken_by        uuid references public.profiles (id),
  taken_at        timestamptz,
  response        text,
  resolved_by     uuid references public.profiles (id),
  resolved_at     timestamptz,
  created_at      timestamptz not null default now()
);
create index claims_status_idx on public.claims (status);

create table public.access_reviews (
  id      uuid primary key default gen_random_uuid(),
  done_by uuid not null references public.profiles (id),
  done_at timestamptz not null default now(),
  notes   text
);
