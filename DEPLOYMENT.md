# Victor Fashion Empire — Setup & Deployment Guide

## 1. Create Your Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor** in your Supabase dashboard, paste the entire contents of `supabase/schema.sql`, and click **Run**.
   - This creates the `profiles`, `collections`, `gallery`, `orders`, and `website_settings` tables.
   - It enables Row Level Security (RLS) on every table.
   - It configures the `fashion-media` and `order-references` storage buckets with 5 MB image limits.
   - It seeds your initial collections and website content.

## 2. Create Your Admin Account
1. In your Supabase Dashboard, go to **Authentication → Users** and click **Add User → Create New User**.
2. Enter the business owner's email and a strong password.
3. Make sure your `ADMIN_INITIAL_EMAIL` environment variable matches that exact email, OR run this command in the **SQL Editor**:
   ```sql
   update public.profiles set role = 'admin' where email = 'your-admin-email@example.com';
   ```
4. Disable public admin signups: public registration is intentionally disabled in the app and RLS blocks non-admin profiles from updating their own `role`.

## 3. Configure Environment Variables
Add these variables in your hosting environment (or `.env` for local runs):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key
ADMIN_INITIAL_EMAIL=your-admin-email@example.com
```

**Security Note:** Never place `SUPABASE_SERVICE_ROLE_KEY` in a `VITE_` variable. It stays strictly on the Express server.

## 4. Build and Run
```bash
npm install
npm run build
npm start
```

For local development:
```bash
npm run dev
```
