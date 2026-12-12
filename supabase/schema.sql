-- ============================================================
-- VICTOR FASHION EMPIRE — COMPLETE SUPABASE DATABASE SCHEMA
-- Run this script in the Supabase Dashboard -> SQL Editor.
-- ============================================================

-- 1. Extensions
create extension if not exists "pgcrypto";

-- 2. Tables

-- A. profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- B. collections
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null,
  image_url text,
  price text,
  category text not null,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- C. gallery
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text not null,
  category text not null,
  created_at timestamptz not null default now()
);

-- D. orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_reference text not null unique,
  customer_name text not null,
  phone text not null,
  email text,
  outfit_category text not null,
  description text not null,
  fabric text,
  measurements text,
  completion_date date,
  reference_image_url text,
  status text not null default 'New' check (status in ('New', 'Pending', 'In Progress', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- E. website_settings
create table if not exists public.website_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value text not null,
  updated_at timestamptz not null default now()
);

-- 3. Indexes
create index if not exists idx_collections_active_order on public.collections (is_active, display_order);
create index if not exists idx_collections_category on public.collections (category);
create index if not exists idx_gallery_category on public.gallery (category);
create index if not exists idx_orders_status_created on public.orders (status, created_at desc);
create index if not exists idx_orders_reference on public.orders (order_reference);

-- 4. Updated-at Trigger
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_collections_updated_at on public.collections;
create trigger trg_collections_updated_at
  before update on public.collections
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_website_settings_updated_at on public.website_settings;
create trigger trg_website_settings_updated_at
  before update on public.website_settings
  for each row execute function public.handle_updated_at();

-- 5. Helper function for Admin Role Check (avoids recursive RLS lookups)
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 6. Automatically create a customer profile when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, coalesce(new.email, ''), 'customer')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 7. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.collections enable row level security;
alter table public.gallery enable row level security;
alter table public.orders enable row level security;
alter table public.website_settings enable row level security;

-- Profiles Policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "Admins can manage profiles" on public.profiles;
create policy "Admins can manage profiles"
  on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Collections Policies
drop policy if exists "Public can read active collections" on public.collections;
create policy "Public can read active collections"
  on public.collections for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can manage collections" on public.collections;
create policy "Admins can manage collections"
  on public.collections for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Gallery Policies
drop policy if exists "Public can read gallery" on public.gallery;
create policy "Public can read gallery"
  on public.gallery for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage gallery" on public.gallery;
create policy "Admins can manage gallery"
  on public.gallery for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Orders Policies
drop policy if exists "Public can submit new orders" on public.orders;
create policy "Public can submit new orders"
  on public.orders for insert
  to anon, authenticated
  with check (
    status = 'New'
    and char_length(trim(customer_name)) > 1
    and char_length(trim(phone)) >= 6
    and char_length(trim(outfit_category)) > 1
    and char_length(trim(description)) > 3
    and char_length(trim(order_reference)) >= 6
  );

drop policy if exists "Admins can read orders" on public.orders;
create policy "Admins can read orders"
  on public.orders for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete orders" on public.orders;
create policy "Admins can delete orders"
  on public.orders for delete
  to authenticated
  using (public.is_admin());

-- Website Settings Policies
drop policy if exists "Public can read website settings" on public.website_settings;
create policy "Public can read website settings"
  on public.website_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage website settings" on public.website_settings;
create policy "Admins can manage website settings"
  on public.website_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 8. Storage Buckets & Storage Policies
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('fashion-media', 'fashion-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('order-references', 'order-references', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read fashion-media" on storage.objects;
create policy "Public read fashion-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'fashion-media');

drop policy if exists "Admins manage fashion-media" on storage.objects;
create policy "Admins manage fashion-media"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'fashion-media' and public.is_admin())
  with check (bucket_id = 'fashion-media' and public.is_admin());

drop policy if exists "Public upload order-references" on storage.objects;
create policy "Public upload order-references"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'order-references');

drop policy if exists "Admins read and delete order-references" on storage.objects;
create policy "Admins read and delete order-references"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'order-references' and public.is_admin());

drop policy if exists "Admins delete order-references" on storage.objects;
create policy "Admins delete order-references"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'order-references' and public.is_admin());

-- 9. Default Website Settings Seed
insert into public.website_settings (setting_key, setting_value)
values
  ('hero_heading', 'STYLE THAT SPEAKS. ELEGANCE THAT LASTS.'),
  ('hero_description', 'Discover exceptional African fashion and beautifully tailored outfits designed to make every moment memorable.'),
  ('home_intro_heading', 'Welcome to Victor Fashion Empire'),
  ('home_intro_text', 'At Victor Fashion Empire, we believe every outfit tells a story. We specialize in creating stylish native wears and men''s clothing that combine traditional craftsmanship with contemporary fashion. From everyday elegance to special occasions, we bring your fashion ideas to life.'),
  ('about_intro', 'Victor Fashion Empire is a fashion and tailoring brand dedicated to creating stylish native wears and men''s clothing. We combine traditional Nigerian fashion with modern design ideas to create outfits that reflect confidence, personality and elegance.'),
  ('about_who_we_are', 'Victor Fashion Empire is a Nigerian fashion and tailoring brand specializing in traditional native wears and modern men''s clothing. Every piece is crafted to express confidence, cultural pride, and timeless style.'),
  ('about_what_we_do', 'We design and tailor bespoke Senator wears, royal Agbada sets, Kaftans, Isi Agu traditional attire, Native Two-Piece sets, Wedding Outfits, and sharp Corporate Wear tailored to individual measurements.'),
  ('about_approach', 'We combine traditional African craftsmanship with contemporary silhouettes, clean finishing, and thoughtfully selected fabrics so every client steps out in comfort and poise.'),
  ('about_commitment', 'From initial fabric selection to final pressing, our tailoring process emphasizes precision stitching, balanced proportions, and reliable fitting for every occasion.'),
  ('business_phone', '+234 916 138 7064'),
  ('business_whatsapp', '+234 916 138 7064'),
  ('business_email', 'Richervictor862@gmail.com'),
  ('business_address', 'No. 15 Chizzy Plaza, Tempsite, Along UNIZIK Junction.'),
  ('logo_url', '/assets/aistudio/width_447_b8f70dc7.png')
on conflict (setting_key) do nothing;

-- 10. Initial Collections Seed
insert into public.collections (name, slug, description, image_url, price, category, is_featured, is_active, display_order)
values
  ('Senator Wears', 'senator-wears', 'Sharp, tailored two-piece Senator outfits crafted with clean plackets, crisp collars, and refined cuff detailing.', '/src/assets/images/collection_senator_classic_1797029359055.jpg', null, 'Senator Wears', true, true, 1),
  ('Agbada', 'agbada', 'Grand three-piece ceremonial robes featuring rich embroidery and dignified drape for landmark occasions.', '/src/assets/images/collection_agbada_luxury_1797029359219.jpg', null, 'Agbada', true, true, 2),
  ('Kaftan', 'kaftan', 'Breathable, tailored Kaftans combining intricate neckline embroidery with effortless modern comfort.', '/src/assets/images/collection_kaftan_ivory_1797029360773.jpg', null, 'Kaftan', true, true, 3),
  ('Isi Agu', 'isi-agu', 'Authentic Igbo traditional velvet and woven attire tailored for chieftaincy titles, cultural ceremonies, and weddings.', '/src/assets/images/collection_isi_agu_heritage_1797029359806.jpg', null, 'Isi Agu', true, true, 4),
  ('Native Two-Piece', 'native-two-piece', 'Versatile everyday native trousers and tunics tailored for clean lines and relaxed sophistication.', '/src/assets/images/hero_senator_royal_1797029358544.jpg', null, 'Native Two-Piece', true, true, 5),
  ('Corporate Wear', 'corporate-wear', 'Structured double-breasted and single-breasted suits, trousers, and dress shirts tailored to your posture.', '/src/assets/images/collection_corporate_bespoke_1797029360120.jpg', null, 'Corporate Wear', true, true, 6),
  ('Men''s Traditional Wear', 'mens-traditional-wear', 'Classic Nigerian traditional ensembles designed with cultural authenticity and balanced tailoring.', '/assets/aistudio/J_suis_dans_mes_d_lires_12fbd9a5.jpeg', null, 'Men''s Traditional Wear', true, true, 7),
  ('Wedding Outfits', 'wedding-outfits', 'Bespoke groom and groomsmen attire crafted to make wedding celebrations unforgettable.', null, null, 'Wedding Outfits', false, true, 8),
  ('Custom-Made Designs', 'custom-made-designs', 'One-of-a-kind outfits brought to life from your personal inspiration, fabric choice, and exact measurements.', '/assets/aistudio/981714418792160817_9f9b9ade.jpeg', null, 'Custom-Made Designs', true, true, 9)
on conflict (slug) do nothing;

-- ============================================================
-- ADMIN PROMOTION STEP:
-- 1. Create your admin user in Supabase Dashboard -> Authentication -> Users -> Add User.
-- 2. Run the SQL below replacing with your exact admin email:
--    update public.profiles set role = 'admin' where email = 'your-admin@email.com';
-- ============================================================
