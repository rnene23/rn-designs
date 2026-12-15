# RN Creative: setting up the admin portal

The site runs without any setup and shows placeholder projects. To manage real projects, images and messages at `/admin`, connect a free Supabase project once. It takes about 10 minutes.

## 1. Create a Supabase project
1. Sign up at [supabase.com](https://supabase.com), then click **New project**.
2. Pick a name (for example `rn-designs`) and a region close to you.
3. Save the database password in your password manager.

## 2. Create the database
1. In your project, open **SQL Editor → New query**.
2. Paste the whole of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
3. *(Optional)* Run [`supabase/seed.sql`](supabase/seed.sql) the same way. It loads the Finora, Velle and Lume placeholder projects, so the site isn't empty while you add your own.

## 3. Create your admin login
1. Go to **Authentication → Users → Add user → Create new user**. Enter your email and a strong password, and tick "Auto confirm".
2. Back in the **SQL Editor**, run this line with your own email:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com' on conflict do nothing;
   ```
3. Go to **Authentication → Sign In / Providers** and turn off **Allow new users to sign up**. Only accounts you create yourself can exist after that.

## 4. Add your keys
1. Open **Project Settings → API** (or the **Connect** button). Copy the **Project URL** and the **publishable / anon** key. Never copy the `service_role` or secret key: it must never go in this project.
2. In this folder, copy `.env.example` to `.env` and paste the two values:
   ```
   PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   PUBLIC_SUPABASE_ANON_KEY=...
   ```
3. Restart the dev server:
   ```powershell
   npm run dev
   ```
4. Open http://localhost:4321/admin and sign in.

## What you can do in `/admin`
- **Overview:** counts of published projects, drafts, new messages and images, plus recent activity.
- **Projects:** create, edit, publish or unpublish, feature on Home, set the display order, and delete.
- **Images:** drag and drop uploads (up to 10 MB each), drag to reorder, pick the cover, add alt text, delete.
- **Inbox:** "Start a project" and "Request my resume" messages from the site. You can reply by email, archive, mark unread or delete.

Published changes appear on the live site within about a minute, because pages are cached for 60 seconds.

## Security notes
- Security rules on each database table (Supabase calls these row-level security policies) control access:
  - Visitors can only *read published* projects and *send* messages.
  - Only accounts in the `admins` table can change anything or read messages.
- The publishable/anon key is meant to be public. It's safe in the browser because of those rules.

## Deploying (step 3)
The project is set up for Vercel (`@astrojs/vercel`):
1. Push the project to GitHub.
2. Import the repository in Vercel.
3. Add the same two environment variables there.
