-- ============================================================
--  Reuniones internas de coordinadores
--  Ejecutar una vez en Supabase → SQL Editor.
--  El público anónimo no tiene permiso sobre esta tabla; solo
--  admin, editor y coordinador autenticados pueden leerla.
-- ============================================================

create table if not exists public.internal_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  starts_at timestamp without time zone not null,
  ends_at timestamp without time zone,
  location text default '',
  reminder boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists internal_events_starts_idx on public.internal_events (starts_at);

drop trigger if exists internal_events_touch on public.internal_events;
create trigger internal_events_touch before update on public.internal_events
  for each row execute function public.touch_updated_at();

alter table public.internal_events enable row level security;

-- Sin acceso anónimo, aunque alguien conozca la URL de la API.
revoke all on table public.internal_events from anon;
grant select, insert, update, delete on table public.internal_events to authenticated;

drop policy if exists "internas lectura coordinadores" on public.internal_events;
create policy "internas lectura coordinadores" on public.internal_events
  for select to authenticated
  using (public.is_editor());

drop policy if exists "internas alta coordinadores" on public.internal_events;
create policy "internas alta coordinadores" on public.internal_events
  for insert to authenticated
  with check (public.is_editor());

drop policy if exists "internas cambio coordinadores" on public.internal_events;
create policy "internas cambio coordinadores" on public.internal_events
  for update to authenticated
  using (public.is_editor())
  with check (public.is_editor());

drop policy if exists "internas borrado coordinadores" on public.internal_events;
create policy "internas borrado coordinadores" on public.internal_events
  for delete to authenticated
  using (public.is_editor());
