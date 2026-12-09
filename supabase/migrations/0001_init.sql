-- Impresos de Puerto Rico — initial schema
-- Run in the Supabase SQL editor (or `supabase db push`).
-- All access goes through the Next.js server: the service-role key is used
-- ONLY server-side and only after validation / staff authorization.
-- RLS is enabled with no anon/authenticated policies, so the public anon key
-- cannot read or write any of these tables directly.

create extension if not exists pgcrypto;

-- Editable site content (business settings, services, portfolio) as JSON documents
create table if not exists public.site_content (
  key text primary key check (key in ('settings', 'services', 'portfolio')),
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Staff allowed into /admin. Add a row per authorized user (see README).
create table if not exists public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

-- Quote requests and contact messages
create table if not exists public.requests (
  id uuid primary key,
  reference text not null unique,
  kind text not null check (kind in ('quote', 'contact')),
  status text not null default 'new'
    check (status in ('new','reviewing','quoted','approved','in_production','ready','completed','archived')),
  locale text not null check (locale in ('es', 'en')),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null default '',
  data jsonb not null default '{}'::jsonb,
  files jsonb not null default '[]'::jsonb,
  email_status text not null default 'not_configured' check (email_status in ('sent','failed','not_configured'))
);
create index if not exists requests_created_at_idx on public.requests (created_at desc);
create index if not exists requests_status_idx on public.requests (status);

create table if not exists public.request_notes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests (id) on delete cascade,
  author text not null,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists request_notes_request_idx on public.request_notes (request_id);

alter table public.site_content enable row level security;
alter table public.staff enable row level security;
alter table public.requests enable row level security;
alter table public.request_notes enable row level security;
-- (No policies on purpose: deny all to anon/authenticated roles.)

-- Storage: PRIVATE bucket for customer artwork (type + size enforced here too)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('artwork', 'artwork', false, 26214400, array['application/pdf', 'image/png', 'image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Storage: PUBLIC bucket for portfolio images the owner publishes
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- No storage.objects policies for anon/authenticated on 'artwork':
-- uploads use one-time signed upload URLs issued by the server after validation,
-- and staff downloads use 60-second signed URLs issued after authorization.
