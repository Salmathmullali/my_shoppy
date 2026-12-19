create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on table public.admin_users from anon, authenticated;

create or replace function public.is_shop_admin()
returns boolean language sql stable security definer
set search_path = '' as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_shop_admin() from public;
grant execute on function public.is_shop_admin() to authenticated, anon;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  description text not null default '',
  price numeric(12,2) not null check (price >= 0),
  original_price numeric(12,2) check (original_price is null or original_price >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  image_url text not null,
  gallery_urls text[] not null default '{}',
  sizes text[] not null default '{}',
  colours text[] not null default '{}',
  affiliate_url text not null,
  featured boolean not null default false,
  best_seller boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.products enable row level security;
create policy "Visitors read published products" on public.products for select to anon, authenticated using (published or (select public.is_shop_admin()));
create policy "Admins insert products" on public.products for insert to authenticated with check ((select public.is_shop_admin()));
create policy "Admins update products" on public.products for update to authenticated using ((select public.is_shop_admin())) with check ((select public.is_shop_admin()));
create policy "Admins delete products" on public.products for delete to authenticated using ((select public.is_shop_admin()));

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public=true, file_size_limit=5242880, allowed_mime_types=excluded.allowed_mime_types;
create policy "Public reads product images" on storage.objects for select to anon, authenticated using (bucket_id='product-images');
create policy "Admins upload product images" on storage.objects for insert to authenticated with check (bucket_id='product-images' and (select public.is_shop_admin()));
create policy "Admins update product images" on storage.objects for update to authenticated using (bucket_id='product-images' and (select public.is_shop_admin())) with check (bucket_id='product-images' and (select public.is_shop_admin()));
create policy "Admins delete product images" on storage.objects for delete to authenticated using (bucket_id='product-images' and (select public.is_shop_admin()));
