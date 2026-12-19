# Supabase setup

The existing site is a static Arab Boutique fashion affiliate site. Its original Bootstrap, Poppins/Playfair typography, warm cream palette, product cards and responsive styles remain in place. The live product features use the existing page styling.

1. Create a Supabase project, then run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor.
2. In Authentication settings, turn off public sign-ups. In Authentication > Users, create the owner's login.
3. Grant that account admin access by running `insert into public.admin_users(user_id) values ('AUTH_USER_UUID');` in SQL Editor, replacing the value with that user's Auth UUID. Never expose the SQL Editor/service credentials in the website.
4. Set `url` and `anonKey` in [`sarab/js/supabase-config.js`](sarab/js/supabase-config.js) from Project Settings > API. Use only the project URL and publishable/anon key.
5. Host the contents of `sarab/` on a static web host. Serve over HTTPS. Admin is at `/admin.html`; public pages are `index.html`, `gallery.html`, and `product.html`.

The schema creates `products`, `admin_users`, and the public-read `product-images` Storage bucket. RLS lets visitors read published products and lets only UUIDs listed in `admin_users` manage products/images. The bucket accepts JPEG, PNG, WebP and AVIF images up to 5 MB. Products store public image URLs; old images are not automatically deleted on edit because a URL might still be shared by another product. Product deletion attempts to remove its associated images after the database row is deleted.

For the animated hero, add six model photos under `sarab/img/models/` and enter their paths in [`sarab/js/model-gallery-config.js`](sarab/js/model-gallery-config.js), in the desired order. For example, set the first `src` to `img/models/model-01.jpg`. Set `central` only if you want a different opening image. Blank paths display the built-in warm editorial placeholders; replace them when your own images are ready.

Only fashion-relevant fields are included: name, category, description, prices/currency, images, sizes/colours, affiliate URL, featured/best-seller and publication flags. The site does not create visitor accounts. Without configured keys, the homepage preserves its template sample cards and the admin/details pages show setup states.

## Validation status

Database-dependent behaviors require a configured Supabase project and admin account. They have not been exercised against a live project in this workspace. Before launch, verify login/logout, CRUD, image upload/removal, publication visibility, detail links, affiliate destinations and mobile layouts against the configured deployment. The static fallback and app code were inspected locally; no database credentials were available for live integration testing.
