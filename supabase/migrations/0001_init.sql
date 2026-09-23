-- Mi Canvas de Productividad Personal — esquema inicial
-- Ejecutar completo en Supabase SQL Editor (Project > SQL Editor > New query).
-- Seguro de re-ejecutar de forma limpia en un proyecto nuevo.

-- ---------------------------------------------------------------------------
-- 1. TABLAS
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  commitment text not null default '',
  target_date date not null default '2026-09-29',
  tracking_start date,
  created_at timestamptz not null default now()
);

create table if not exists public.canvases (
  owner_id uuid primary key references auth.users (id) on delete cascade,
  commitment text not null default '',
  task_organization text not null default '',
  priorities text not null default '',
  reminders text not null default '',
  focus_spaces text not null default '',
  tracking text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.days (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  commitment text not null default '',
  tasks jsonb not null default '[]'::jsonb,
  priority text check (priority in ('alta', 'media', 'baja')),
  reminder_time time,
  focus_start time,
  focus_end time,
  focus_objective text not null default '',
  compliance text check (compliance in ('yes', 'no')),
  reflection text not null default '',
  updated_at timestamptz not null default now(),
  unique (owner_id, date)
);

create table if not exists public.evidences (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  day_date date not null,
  storage_path text not null,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.share_links (
  token uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists days_owner_date_idx on public.days (owner_id, date);
create index if not exists evidences_owner_date_idx on public.evidences (owner_id, day_date);
create index if not exists share_links_owner_active_idx on public.share_links (owner_id, active);

-- ---------------------------------------------------------------------------
-- 2. AUTO-CREAR PERFIL Y CANVAS AL REGISTRARSE
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id)
  on conflict (id) do nothing;

  insert into public.canvases (owner_id) values (new.id)
  on conflict (owner_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------------
-- Solo el propietario autenticado (auth.uid()) puede leer/escribir sus filas.
-- No se otorgan permisos a "anon": la vista pública /progreso/[token] nunca
-- consulta estas tablas directamente, siempre pasa por la función serverless
-- /api/progress que usa la service_role key (con privilegios totales) y solo
-- expone datos de solo lectura ya filtrados y agregados.

alter table public.profiles enable row level security;
alter table public.canvases enable row level security;
alter table public.days enable row level security;
alter table public.evidences enable row level security;
alter table public.share_links enable row level security;

drop policy if exists "profiles_owner_all" on public.profiles;
create policy "profiles_owner_all" on public.profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "canvases_owner_all" on public.canvases;
create policy "canvases_owner_all" on public.canvases
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "days_owner_all" on public.days;
create policy "days_owner_all" on public.days
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "evidences_owner_all" on public.evidences;
create policy "evidences_owner_all" on public.evidences
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "share_links_owner_all" on public.share_links;
create policy "share_links_owner_all" on public.share_links
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- ---------------------------------------------------------------------------
-- 4. STORAGE: bucket privado para evidencias
-- ---------------------------------------------------------------------------
-- El bucket NO es público. El propietario autenticado puede subir/leer/borrar
-- únicamente dentro de su propia carpeta `evidence/{owner_id}/...`.
-- La vista pública nunca toca Storage directamente: /api/progress genera
-- URLs firmadas y temporales usando la service_role key.

insert into storage.buckets (id, name, public)
values ('evidence', 'evidence', false)
on conflict (id) do nothing;

drop policy if exists "evidence_owner_select" on storage.objects;
create policy "evidence_owner_select" on storage.objects
  for select
  using (
    bucket_id = 'evidence'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "evidence_owner_insert" on storage.objects;
create policy "evidence_owner_insert" on storage.objects
  for insert
  with check (
    bucket_id = 'evidence'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "evidence_owner_delete" on storage.objects;
create policy "evidence_owner_delete" on storage.objects
  for delete
  using (
    bucket_id = 'evidence'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
