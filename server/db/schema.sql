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

