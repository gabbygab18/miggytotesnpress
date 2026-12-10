# Miggy Totes N Press — Next.js + Supabase

The shop site (catalog, bag, checkout, order page with payment and e-signed agreement, reviews) and its admin, on Next.js (App Router, TypeScript) and Supabase (Postgres, Auth, Storage).

## First run

1. Make a Supabase project. Copy `.env.example` to `.env.local` (already done locally) and fill in the Supabase URL, anon key, service-role key and database connection string.
2. Set it up:

   ```sh
   npm install
   node --env-file=.env.local scripts/setup.mjs schema   # tables, security rules, storage buckets
   node --env-file=.env.local scripts/setup.mjs admin    # the admin login (ADMIN_EMAIL / ADMIN_PASSWORD)
   ```

   Products, prices and photos are then added in the admin.

3. `npm run dev` → http://localhost:3000, admin at /admin.

## Where things are

- `src/app/(site)` public pages (server components that read Supabase) → `src/views` (the page UI, client components).
- `src/app/api` form posts: orders (prices are recomputed on the server), lookup, cancel, agreement signing, reviews, inquiries, design upload slots.
- `src/app/(print)/orders/[reference]/agreement` the printable order agreement; terms in `src/lib/terms.json` (also shown on /terms).
- `src/app/admin` the admin panel (Supabase Auth; allowed emails are in the `admins` table).
- `src/lib/pricing.ts` tier, add-on, fabric and embroidery pricing, shared by the browser and the server.
- `supabase/migrations` schema + row-level security (the public key can only read the catalog and approved reviews; every write goes through the server).

## Deploying (Vercel)

Add the same environment variables (not `SUPABASE_DB_URL`) and set `NEXT_PUBLIC_SITE_URL` to the live address. Uploads go straight from the browser to Supabase Storage, so Vercel's 4.5 MB request limit doesn't apply to design files or product photos.
