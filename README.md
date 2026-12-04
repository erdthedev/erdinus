# ERDINUS — Personal Website

Editorial × Swiss × minimalist technology personal website and lightweight CMS.

## Stack
- React + TypeScript + Vite
- Supabase Auth, Postgres, Row Level Security, Storage
- Cloudflare Pages
- Lucide icons

## Local development
```bash
npm install
cp .env.example .env.local
npm run dev
```
Fill `.env.local` with your Supabase Project URL and publishable/anon key. Never use a `service_role` key in the browser or commit secrets.

Without Supabase environment variables, the public site shows the two default projects; Blog and Lab stay hidden until they have published entries. The admin route requires Supabase.

## Supabase setup
1. Create a **new Supabase project dedicated to ERDINUS**.
2. Open SQL Editor and run all of `supabase/schema.sql`.
3. In Authentication > Users, create your own user with email and password.
4. Copy that user's UUID. Run:
   ```sql
   insert into public.admin_users (user_id)
   values ('YOUR-AUTH-USER-UUID');
   ```
5. Copy Project URL and publishable key (or legacy anon key) into `.env.local`.

The SQL enables RLS. Public visitors can only read published content. Only user IDs listed in `admin_users` can create, update, publish, and delete content. Do not expose a service-role key.

## Admin
Open `/admin` and sign in with the user created in Supabase Auth.
The CMS currently manages Projects, Journal entries, and Lab entries. Use the form to create, edit, publish/unpublish, and delete records.

## Cloudflare Pages
- Framework preset: **Vite**
- Build command: `npm run build`
- Build output directory: `dist`
- Add environment variables:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
- Add `public/_redirects` is already included for SPA routing.
- Deploy from the `main` branch.

## GitHub
Upload the contents of this folder to the root of `erdthedev/erdinus` (not the enclosing folder). Include `.github`, `public`, `src`, and `supabase`.
GitHub Actions runs a production build on pushes and pull requests.

## Notes
- This project is independent from Montra and other existing Supabase projects.
- Do not commit `.env.local`.
- Contact links currently point to GitHub and LinkedIn; no placeholder email is used.
