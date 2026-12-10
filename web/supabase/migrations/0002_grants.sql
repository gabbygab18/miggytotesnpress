-- Newer Supabase projects no longer grant table access to the API roles
-- automatically: give it explicitly. RLS still limits what anon can see.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on function hit(text, int, int), reset_sequences() to service_role;
grant select on categories, products, product_sizes, product_colors, addons, addon_product, services, reviews to anon, authenticated;
