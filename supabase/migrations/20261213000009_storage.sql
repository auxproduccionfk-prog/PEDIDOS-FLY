-- 0009 · Storage: buckets privados y sus políticas
-- Se sirven con URLs firmadas de corta duración (10 min) desde el servidor.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', false, 2097152, array['image/webp', 'image/jpeg', 'image/png']),
  ('claims',  'claims',  false, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- avatars: ruta {user_id}/{archivo}. Cada uno maneja lo suyo; RRHH de la org y admins leen.
create policy avatars_select on storage.objects for select to authenticated
  using (bucket_id = 'avatars'
         and exists (select 1 from public.profiles p where p.id::text = (storage.foldername(name))[1]));
create policy avatars_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_update on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_delete on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- claims: ruta {claim_id}/{archivo}. Lo ve quien puede ver el reclamo (dueño o admin).
create policy claims_files_select on storage.objects for select to authenticated
  using (bucket_id = 'claims'
         and exists (select 1 from public.claims c where c.id::text = (storage.foldername(name))[1]));
create policy claims_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'claims'
              and exists (select 1 from public.claims c
                          where c.id::text = (storage.foldername(name))[1] and c.user_id = auth.uid()));
