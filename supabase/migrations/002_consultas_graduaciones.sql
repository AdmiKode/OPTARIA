-- OPTARIA: tablas consultas y graduaciones
-- Correr en Supabase SQL Editor

-- Tabla principal de consultas / historia clínica
create table if not exists public.consultas (
  id             uuid primary key default gen_random_uuid(),
  clinic_id      uuid not null references public.clinics(id) on delete cascade,
  patient_id     uuid not null references public.patients(id) on delete cascade,
  fecha          date not null default current_date,
  motivo         text,
  antecedentes   text,
  diagnostico    text,
  recomendaciones text,
  observaciones  text,
  -- historial médico (toggles)
  hx_presion_alta    boolean default false,
  hx_presion_baja    boolean default false,
  hx_colesterol      boolean default false,
  hx_diabetes        boolean default false,
  hx_embarazo        boolean default false,
  hx_notas           text,
  -- transcripción IA
  stt_transcript     text,
  ia_struct_json     jsonb,
  expediente_consumido boolean default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists consultas_clinic_patient_idx on public.consultas (clinic_id, patient_id);
create index if not exists consultas_clinic_fecha_idx   on public.consultas (clinic_id, fecha desc);

-- Tabla de graduaciones ligada a una consulta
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
  -- notas
  notas        text,
  created_at   timestamptz not null default now()
);

create index if not exists graduaciones_consulta_idx on public.graduaciones (consulta_id);
create index if not exists graduaciones_patient_idx  on public.graduaciones (patient_id, created_at desc);

-- RLS básico (ajustar según políticas existentes)
alter table public.consultas   enable row level security;
alter table public.graduaciones enable row level security;

-- Política: miembros de la clínica pueden hacer todo sobre sus datos
create policy "clinic_members_consultas" on public.consultas
  for all using (
    clinic_id in (
      select clinic_id from public.clinic_members where user_id = auth.uid()
    )
  );

create policy "clinic_members_graduaciones" on public.graduaciones
  for all using (
    clinic_id in (
      select clinic_id from public.clinic_members where user_id = auth.uid()
    )
  );
