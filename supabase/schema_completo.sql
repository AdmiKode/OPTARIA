-- ============================================================
-- OPTARIA — SCHEMA COMPLETO
-- Pega esto en el SQL Editor de Supabase y ejecuta.
-- Incluye: clinics, clinic_members, profiles, patients,
--          appointments, orders, frames, consultas,
--          graduaciones, clinic_billing
-- ============================================================

-- Extensiones
create extension if not exists "pgcrypto";

-- ============================================================
-- 1. CLINICS
-- ============================================================
create table if not exists public.clinics (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  code             text not null unique,
  status           text not null default 'active',
  timezone         text,
  default_language text not null default 'es-MX',
  created_at       timestamptz not null default now()
);

-- ============================================================
-- 2. PROFILES  (espejo de auth.users)
-- ============================================================
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  full_name  text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 3. CLINIC_MEMBERS  (multi-tenant: usuario <-> clínica)
-- ============================================================
create table if not exists public.clinic_members (
  id         uuid primary key default gen_random_uuid(),
  clinic_id  uuid not null references public.clinics(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  role       text not null default 'staff',
  created_at timestamptz not null default now(),
  unique (clinic_id, user_id)
);

create index if not exists clinic_members_user_idx on public.clinic_members (user_id);

-- ============================================================
-- 4. PATIENTS
-- ============================================================
create table if not exists public.patients (
  id          uuid primary key default gen_random_uuid(),
  clinic_id   uuid not null references public.clinics(id) on delete cascade,
  full_name   text not null,
  phone       text,
  email       text,
  birth_date  date,
  status      text not null default 'active',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists patients_clinic_idx on public.patients (clinic_id);

-- ============================================================
-- 5. APPOINTMENTS
-- ============================================================
create table if not exists public.appointments (
  id            uuid primary key default gen_random_uuid(),
  clinic_id     uuid not null references public.clinics(id) on delete cascade,
  patient_id    uuid references public.patients(id) on delete set null,
  starts_at     timestamptz not null,
  duration_mins int not null default 30,
  type          text,
  status        text not null default 'pending',
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists appointments_clinic_starts_idx
  on public.appointments (clinic_id, starts_at);

-- ============================================================
-- 6. ORDERS
-- ============================================================
create table if not exists public.orders (
  id          uuid primary key default gen_random_uuid(),
  clinic_id   uuid not null references public.clinics(id) on delete cascade,
  patient_id  uuid references public.patients(id) on delete set null,
  work_type   text not null,
  status      text not null default 'pending',
  total       numeric,
  due_date    date,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists orders_clinic_created_idx
  on public.orders (clinic_id, created_at desc);

-- ============================================================
-- 7. FRAMES  (catálogo de armazones)
-- ============================================================
create table if not exists public.frames (
  id          uuid primary key default gen_random_uuid(),
  clinic_id   uuid not null references public.clinics(id) on delete cascade,
  name        text not null,
  image_url   text not null,
  width_ratio numeric,
  category    text,
  price       numeric,
  created_at  timestamptz not null default now()
);

create index if not exists frames_clinic_idx on public.frames (clinic_id);

-- ============================================================
-- 8. CONSULTAS  (historia clínica optométrica)
-- ============================================================
create table if not exists public.consultas (
  id               uuid primary key default gen_random_uuid(),
  clinic_id        uuid not null references public.clinics(id) on delete cascade,
  patient_id       uuid not null references public.patients(id) on delete cascade,
  fecha            date not null default current_date,
  motivo           text,
  antecedentes     text,
  diagnostico      text,
  recomendaciones  text,
  observaciones    text,
  -- historial médico
  hx_presion_alta  boolean default false,
  hx_presion_baja  boolean default false,
  hx_colesterol    boolean default false,
  hx_diabetes      boolean default false,
  hx_embarazo      boolean default false,
  hx_notas         text,
  -- IA
  stt_transcript         text,
  ia_struct_json         jsonb,
  expediente_consumido   boolean default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists consultas_clinic_patient_idx
  on public.consultas (clinic_id, patient_id);
create index if not exists consultas_clinic_fecha_idx
  on public.consultas (clinic_id, fecha desc);

-- ============================================================
-- 9. GRADUACIONES  (refracción por consulta)
-- ============================================================
create table if not exists public.graduaciones (
  id           uuid primary key default gen_random_uuid(),
  consulta_id  uuid not null references public.consultas(id) on delete cascade,
  clinic_id    uuid not null references public.clinics(id) on delete cascade,
  patient_id   uuid not null references public.patients(id) on delete cascade,
  -- Ojo Derecho
  od_sph       numeric,
  od_cyl       numeric,
  od_eje       int,
  od_add       numeric,
  od_di        numeric,
  -- Ojo Izquierdo
  oi_sph       numeric,
  oi_cyl       numeric,
  oi_eje       int,
  oi_add       numeric,
  oi_di        numeric,
  notas        text,
  created_at   timestamptz not null default now()
);

create index if not exists graduaciones_consulta_idx
  on public.graduaciones (consulta_id);
create index if not exists graduaciones_patient_idx
  on public.graduaciones (patient_id, created_at desc);

-- ============================================================
-- 10. CLINIC_BILLING  (Stripe)
-- ============================================================
create table if not exists public.clinic_billing (
  clinic_id                    uuid primary key references public.clinics(id) on delete cascade,
  stripe_account_id            text,
  stripe_customer_portal_url   text,
  stripe_default_price_id      text,
  updated_at                   timestamptz not null default now()
);

-- ============================================================
-- RLS — Row Level Security
-- ============================================================

alter table public.clinics         enable row level security;
alter table public.profiles        enable row level security;
alter table public.clinic_members  enable row level security;
alter table public.patients        enable row level security;
alter table public.appointments    enable row level security;
alter table public.orders          enable row level security;
alter table public.frames          enable row level security;
alter table public.consultas       enable row level security;
alter table public.graduaciones    enable row level security;
alter table public.clinic_billing  enable row level security;

-- Helper: ¿el usuario autenticado es miembro de clinic_id?
create or replace function public.is_clinic_member(cid uuid)
returns boolean
language sql stable
as $$
  select exists (
    select 1 from public.clinic_members
    where clinic_id = cid and user_id = auth.uid()
  );
$$;

-- CLINICS: miembros pueden leer su clínica
create policy "clinics_select" on public.clinics
  for select using (public.is_clinic_member(id));

-- PROFILES: cada usuario ve y edita su propio perfil
create policy "profiles_own" on public.profiles
  for all using (id = auth.uid());

-- CLINIC_MEMBERS: cada usuario ve sus membresías
create policy "clinic_members_select" on public.clinic_members
  for select using (user_id = auth.uid());

-- PATIENTS
create policy "patients_all" on public.patients
  for all using (public.is_clinic_member(clinic_id));

-- APPOINTMENTS
create policy "appointments_all" on public.appointments
  for all using (public.is_clinic_member(clinic_id));

-- ORDERS
create policy "orders_all" on public.orders
  for all using (public.is_clinic_member(clinic_id));

-- FRAMES
create policy "frames_all" on public.frames
  for all using (public.is_clinic_member(clinic_id));

-- CONSULTAS
create policy "consultas_all" on public.consultas
  for all using (public.is_clinic_member(clinic_id));

-- GRADUACIONES
create policy "graduaciones_all" on public.graduaciones
  for all using (public.is_clinic_member(clinic_id));

-- CLINIC_BILLING: solo owner
create policy "billing_own_clinic" on public.clinic_billing
  for all using (public.is_clinic_member(clinic_id));

-- ============================================================
-- FUNCIÓN: crear clínica + miembro owner en una sola llamada
-- Uso desde el frontend: supabase.rpc('bootstrap_clinic', { p_name: '...', p_user_id: '...' })
-- ============================================================
create or replace function public.bootstrap_clinic(p_name text, p_user_id uuid)
returns json
language plpgsql security definer
as $$
declare
  v_clinic_id uuid;
  v_code      text;
begin
  -- Código único OPT-XXXX
  v_code := 'OPT-' || upper(substring(gen_random_uuid()::text, 1, 6));

  -- Crear clínica
  insert into public.clinics (name, code)
  values (p_name, v_code)
  returning id into v_clinic_id;

  -- Agregar dueño
  insert into public.clinic_members (clinic_id, user_id, role)
  values (v_clinic_id, p_user_id, 'owner');

  return json_build_object(
    'clinic_id', v_clinic_id,
    'code', v_code,
    'name', p_name
  );
end;
$$;
