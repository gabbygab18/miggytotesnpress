import PriceList from '@/views/PriceList';
import { db, must } from '@/lib/supabase';
import { sizeData, tidy } from '@/lib/shop';
import { pageMeta } from '@/lib/page';

export const metadata = pageMeta('Price list', 'Per-piece prices for every tote bag, pouch and wallet size at retail, wholesale and bulk quantities, plus print and add-on charges.');

export default async function Page() {
    const [cats, prods, addons] = await Promise.all([
        db().from('categories').select('id, name, slug').order('sort'),
        db().from('products').select('*, sizes:product_sizes(*), colors:product_colors(*)').eq('is_active', true).order('sort'),
        db().from('addons').select('name, price, per_inch').order('sort').order('name'),
    ]);
    const products = (must(prods) as any[]).map(tidy);

    const categories = (must(cats) as any[])
        .map((c) => ({
            name: c.name,
            slug: c.slug,
            products: products
                .filter((p) => p.category_id === c.id)
                .map((p) => {
                    // Pricier fabrics, e.g. "Canvas 1000 +₱15".
                    const seen = new Set<string>();
                    const fabrics = p.colors
                        .filter((col: any) => Number(col.price) > 0 && !seen.has(`${col.fabric}${col.price}`) && seen.add(`${col.fabric}${col.price}`))
                        .map((col: any) => ({ fabric: col.fabric || col.name, price: Number(col.price) }));
                    return { name: p.name, url: `/products/${p.slug}`, material: p.material, printNote: p.print_note, minQty: p.min_qty, fabrics, sizes: p.sizes.map(sizeData) };
                }),
        }))
        .filter((c) => c.products.length > 0);

    return <PriceList categories={categories} addons={(must(addons) as any[]).map((a) => ({ name: a.name, price: Number(a.price), perInch: a.per_inch }))} />;
}
