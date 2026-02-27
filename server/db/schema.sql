-- OPTARIA multi-tenant WhatsApp + Frames schema
-- Run in Supabase SQL editor.

create extension if not exists "pgcrypto";

create table if not exists public.clinics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  status text not null default 'active',
  timezone text,
  default_language text not null default 'es-MX',
  created_at timestamptz not null default now()
);

create table if not exists public.wa_contacts (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  wa_from text not null unique,
  display_name text,
  last_seen_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.wa_threads (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  wa_from text not null,
  state text not null default 'ONBOARDING',
  current_patient_id uuid null,
  context jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists wa_threads_lookup_idx
  on public.wa_threads (clinic_id, wa_from, updated_at desc);

alter table public.wa_threads
  drop constraint if exists wa_threads_state_check;

alter table public.wa_threads
  add constraint wa_threads_state_check check (
    state in ('ONBOARDING','INTAKE','EXAM','QUOTE','DELIVERY','FOLLOWUP')
  );

create table if not exists public.wa_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.wa_threads(id) on delete cascade,
  direction text not null,
  body text,
  payload jsonb,
  created_at timestamptz not null default now()
);

create index if not exists wa_messages_thread_created_idx
  on public.wa_messages (thread_id, created_at desc);

alter table public.wa_messages
  drop constraint if exists wa_messages_direction_check;

alter table public.wa_messages
  add constraint wa_messages_direction_check check (direction in ('in','out'));

create table if not exists public.frames (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  name text not null,
  image_url text not null,
  width_ratio numeric,
  category text,
  price numeric,
  created_at timestamptz not null default now()
);

create index if not exists frames_clinic_idx on public.frames (clinic_id);

-- App core tables (patients / appointments / orders)
create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  full_name text not null,
  phone text,
  email text,
  birth_date date,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists patients_clinic_idx on public.patients (clinic_id);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  patient_id uuid null references public.patients(id) on delete set null,
  starts_at timestamptz not null,
  duration_mins int not null default 30,
  type text,
  status text not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists appointments_clinic_starts_idx
  on public.appointments (clinic_id, starts_at);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  patient_id uuid null references public.patients(id) on delete set null,
  work_type text not null,
  status text not null default 'pending',
  total numeric,
  due_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_clinic_created_idx
  on public.orders (clinic_id, created_at desc);

-- Auth profile + membership (multi-tenant staff)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clinic_members (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'staff',
  created_at timestamptz not null default now(),
  unique (clinic_id, user_id)
);

create index if not exists clinic_members_user_idx on public.clinic_members (user_id);

-- Billing (Stripe) settings per clinic
create table if not exists public.clinic_billing (
  clinic_id uuid primary key references public.clinics(id) on delete cascade,
  stripe_account_id text,
  stripe_customer_portal_url text,
  stripe_default_price_id text,
  updated_at timestamptz not null default now()
);
