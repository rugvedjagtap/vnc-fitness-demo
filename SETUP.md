# VNC Fitness: setup guide (Stage 2)

## 1. Install the tools (one time)
- Node.js 20 or newer: https://nodejs.org (choose "LTS"). Check with `node -v`.
- A free Supabase account: https://supabase.com

## 2. Create the Supabase project
1. New project -> name it `vnc-fitness`, choose the region closest to Mumbai (Mumbai or Singapore), set a database password and save it somewhere safe.
2. SQL Editor -> New query -> paste all of `supabase/schema.sql` -> Run. It should finish with "Success".
3. Authentication -> URL Configuration:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: add `http://localhost:3000/auth/callback`
4. Authentication -> Providers -> Email: keep "Confirm email" ON for production. For quick local testing you may turn it OFF.

## 3. Connect the app to Supabase
In the project folder:

    npm install
    cp .env.example .env.local     (Windows: copy .env.example .env.local)

Open `.env.local` and fill in values from Supabase -> Project Settings -> API:
- NEXT_PUBLIC_SUPABASE_URL = Project URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY = `anon` / publishable key
- SUPABASE_SERVICE_ROLE_KEY = `service_role` / secret key (never share or commit it)

## 4. Run
    npm run dev
Open http://localhost:3000. Run `npm run typecheck` any time to catch TypeScript errors.

## 5. Create the first admin
1. Go to /register and create your own account (confirm the email if required).
2. Supabase -> SQL Editor, run (use your email):

       update profiles set role = 'admin' where email = 'you@example.com';

3. Log out and log in again. You should land on /admin.

Reception staff: register them normally, then set `role = 'reception'` the same way. (Stage 5 adds a screen for this.)

## 6. Test checklist
- Logged out, open /admin -> sent to /login.
- Register a second account -> lands on /member; opening /admin sends it back to /member.
- Admin can open /admin and /reception.
- Set a profile's `is_active = false` -> that user is signed out and cannot log in.

## Deploying later (Vercel)
Add the same four variables in Vercel -> Project -> Settings -> Environment Variables, set `NEXT_PUBLIC_SITE_URL` to your live address, and add that address plus `/auth/callback` in Supabase URL Configuration.
