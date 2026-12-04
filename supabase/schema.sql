-- ERDINUS CMS schema
-- Run this file in Supabase SQL Editor for a fresh, dedicated project.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  category text,
  url text,
  cover_image text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  content text not null default '',
  category text,
  url text,
  cover_image text,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lab_entries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  content text not null default '',
  category text,
  url text,
  cover_image text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

alter table public.admin_users enable row level security;
alter table public.projects enable row level security;
alter table public.posts enable row level security;
alter table public.lab_entries enable row level security;

drop policy if exists "Admins can view admin list" on public.admin_users;
create policy "Admins can view admin list" on public.admin_users
for select to authenticated using (public.is_admin());

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects" on public.projects
for select to anon, authenticated using (published = true or public.is_admin());
drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects" on public.projects
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts" on public.posts
for select to anon, authenticated using (published = true or public.is_admin());
drop policy if exists "Admins manage posts" on public.posts;
create policy "Admins manage posts" on public.posts
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read published lab" on public.lab_entries;
create policy "Public can read published lab" on public.lab_entries
for select to anon, authenticated using (published = true or public.is_admin());
drop policy if exists "Admins manage lab" on public.lab_entries;
create policy "Admins manage lab" on public.lab_entries
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Public media bucket. Upload/update/delete are restricted to admins.
insert into storage.buckets (id, name, public)
values ('erdinus-media', 'erdinus-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view ERDINUS media" on storage.objects;
create policy "Public can view ERDINUS media" on storage.objects
for select using (bucket_id = 'erdinus-media');

drop policy if exists "Admins upload ERDINUS media" on storage.objects;
create policy "Admins upload ERDINUS media" on storage.objects
for insert to authenticated with check (bucket_id = 'erdinus-media' and public.is_admin());

drop policy if exists "Admins update ERDINUS media" on storage.objects;
create policy "Admins update ERDINUS media" on storage.objects
for update to authenticated using (bucket_id = 'erdinus-media' and public.is_admin())
with check (bucket_id = 'erdinus-media' and public.is_admin());

drop policy if exists "Admins delete ERDINUS media" on storage.objects;
create policy "Admins delete ERDINUS media" on storage.objects
for delete to authenticated using (bucket_id = 'erdinus-media' and public.is_admin());

-- Seed initial portfolio projects. Existing slugs are not overwritten.
insert into public.projects (title, slug, description, category, url, published, sort_order) values
('ERDIXO','erdixo','A collection of practical digital tools for everyday creative work.','Digital tools','https://erdixo.pages.dev',true,1),
('MONTRA','montra','A personal finance tracker built to make everyday money decisions clearer.','Finance','https://montra.my.id',true,2),
('LO SALES','lo-sales','An internal sales-document workflow for Lingkar Organik.','Business system',null,true,3),
('LO FACILITY','lo-facility','A lightweight facility and operations management system.','Operations','https://lo-facility.vercel.app',true,4)
on conflict (slug) do nothing;

-- After creating your account in Supabase Authentication > Users,
-- copy its UUID and run:
-- insert into public.admin_users (user_id) values ('PASTE-AUTH-USER-UUID-HERE');