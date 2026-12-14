-- 0001 · Extensiones, tipos y permisos por defecto
create extension if not exists citext with schema extensions;
create extension if not exists pgcrypto with schema extensions;

create type public.user_role    as enum ('user', 'hr', 'admin');
create type public.diet_type    as enum ('general', 'pathology', 'gluten_free');
create type public.cutoff_day   as enum ('previous', 'same');
create type public.late_mode    as enum ('surprise', 'option');
create type public.main_choice  as enum ('option', 'pathology', 'gluten_free', 'surprise');
create type public.order_event  as enum ('created', 'modified', 'cancelled');
create type public.week_status  as enum ('draft', 'scheduled', 'published');
create type public.item_kind    as enum ('main', 'dessert');
create type public.claim_status as enum ('open', 'in_progress', 'resolved');
create type public.claim_reason as enum ('late', 'missing', 'wrong', 'bad_condition', 'other');
create type public.audit_kind   as enum ('change', 'login', 'export', 'permission', 'privacy');

-- Nada se expone por defecto: cada tabla y función otorga explícitamente lo que corresponde.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
-- (PUBLIC tiene EXECUTE por defecto en todo el servidor: se quita sin alcance de esquema.)
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
revoke all on all tables in schema public from anon, authenticated;
