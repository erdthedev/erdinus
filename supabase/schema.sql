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
('ERDIXO','erdixo','Kumpulan alat digital praktis untuk pekerjaan kreatif sehari-hari.','Digital tools','https://erdixo.pages.dev',true,1),
('MONTRA','montra','Web pencatatan keuangan pribadi agar keputusan soal uang sehari-hari lebih jelas.','Finance','https://www.montra.my.id/',true,2)
on conflict (slug) do nothing;

-- Remove projects that are no longer part of the public portfolio.
delete from public.projects where slug in ('lo-sales', 'lo-facility');

-- ===== Profil, pengalaman, pendidikan, skill, sertifikasi =====
create table if not exists public.profile (
  id integer primary key default 1 check (id = 1),
  name text not null default '',
  headline text not null default '',
  intro text not null default '',
  about text not null default '',
  location text not null default '',
  email text not null default '',
  github text not null default '',
  linkedin text not null default '',
  photo_url text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('experience','education','skill','certification')),
  title text not null,
  subtitle text,
  period text,
  description text not null default '',
  url text,
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profile enable row level security;
alter table public.entries enable row level security;

drop policy if exists "Public can read profile" on public.profile;
create policy "Public can read profile" on public.profile for select to anon, authenticated using (true);
drop policy if exists "Admins manage profile" on public.profile;
create policy "Admins manage profile" on public.profile for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read published entries" on public.entries;
create policy "Public can read published entries" on public.entries for select to anon, authenticated using (published = true or public.is_admin());
drop policy if exists "Admins manage entries" on public.entries;
create policy "Admins manage entries" on public.entries for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into public.profile (id, name, headline, intro, about, location, email, github, linkedin, photo_url) values (1, 'Erdinus', 'Informatics Graduate · IT & Finance Administration', 'Saya tertarik pada pengembangan web, produk digital, dan bagaimana teknologi bisa membantu pekerjaan sehari-hari menjadi lebih sederhana.', 'Saya lulusan Informatika dari Universitas Mercu Buana Yogyakarta. Saat ini saya bekerja sebagai Finance Administrator di Lingkar Organik, dengan pengalaman di administrasi keuangan, operasional bisnis, dan pengembangan web.

Di luar pekerjaan, saya senang mengembangkan website dan aplikasi kecil, serta mendokumentasikan hal-hal yang sedang saya pelajari.', 'Sleman, Yogyakarta', 'erdinus19@gmail.com', 'https://github.com/erdthedev', 'https://www.linkedin.com/in/erdinus-6b4a312a4/', '')
on conflict (id) do nothing;

insert into public.entries (section, sort_order, title, subtitle, period, description, published)
select v.*, true from (values
('experience',1,'Lingkar Organik','Finance Administrator','Mar 2021 — Sekarang','Mengelola administrasi penjualan (sales order, dokumen pengiriman, ongkos kirim, invoice, verifikasi uang muka), pencatatan di Mekari Jurnal, laporan penjualan dan validasi data keuangan, membantu administrasi pajak termasuk faktur PPN keluaran, serta mendukung operasional lewat pengelolaan data dan alat digital.'),
('experience',2,'LKP Teknosmart Computer Course','Teknisi Komputer','Jul 2019','Instal ulang sistem operasi, memasang dan mengonfigurasi aplikasi, serta membantu perawatan dan troubleshooting komputer.'),
('experience',3,'Primekom','Teknisi Komputer','Apr 2018','Perawatan komputer, instalasi sistem operasi dan aplikasi, serta diagnosis masalah perangkat keras dan lunak.'),
('education',1,'Universitas Mercu Buana Yogyakarta','S1 Informatika · S.Kom.','Sep 2021 — Agu 2025',''),
('education',2,'SMK GKPI 1 Pematangsiantar','Teknik Komputer dan Jaringan','Jun 2018 — Apr 2020',''),
('skill',1,'Web Development','','','PHP, Laravel, MySQL, PostgreSQL, HTML & CSS, JavaScript'),
('skill',2,'Tools & Produktivitas','','','Git & GitHub, Supabase, Cloudflare, Microsoft Excel'),
('skill',3,'Keuangan & Operasional','','','Mekari Jurnal, Administrasi Keuangan, Rekapitulasi Data, Pelaporan'),
('certification',1,'PHP dan MySQL','','',''),
('certification',2,'Laravel Framework','','',''),
('certification',3,'Membangun Aplikasi Gen AI dengan Microsoft Azure','','',''),
('certification',4,'Belajar Penerapan Data Science dengan Microsoft Fabric','','',''),
('certification',5,'Gemini di Gmail','','','')
) as v
where not exists (select 1 from public.entries);

-- After creating your account in Supabase Authentication > Users,
-- copy its UUID and run:
-- insert into public.admin_users (user_id) values ('PASTE-AUTH-USER-UUID-HERE');