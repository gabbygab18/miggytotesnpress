import type { Metadata } from 'next';
import Products from '@/views/Products';
import { db, must } from '@/lib/supabase';
import { PRODUCT_CARD, card, featuredOrder } from '@/lib/shop';
import { one, pageMeta, type Search } from '@/lib/page';

async function current(slug: string) {
    return slug ? ((must(await db().from('categories').select('*').eq('slug', slug).maybeSingle()) as any) ?? null) : null;
}

export async function generateMetadata({ searchParams }: Search): Promise<Metadata> {
    const c = await current(one((await searchParams).category));
    return pageMeta(c?.name ?? 'Products & souvenirs', c?.description ?? 'Canvas tote bags, drawstring bags, pouches, wallets and personalized souvenirs, priced per piece.');
}

export default async function Page({ searchParams }: Search) {
    const sp = await searchParams;
    const category = one(sp.category);
    const q = one(sp.q).trim();
    const sort = one(sp.sort) || 'featured';

    const [rows, categories] = await Promise.all([
        db().from('products').select(PRODUCT_CARD).eq('is_active', true),
        db().from('categories').select('id, name, slug').order('sort'),
    ]);

    const active = must(rows) as any[];
    const needle = q.toLowerCase();
    let products = active
        .filter((p) => !category || p.category?.slug === category)
        .filter((p) => !needle || [p.name, p.material, p.description].some((v) => v?.toLowerCase().includes(needle)))
        .sort(sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : featuredOrder)
        .map(card);
    // Price sorts need the computed "from" price.
    if (sort === 'price_asc' || sort === 'price_desc') {
        const dir = sort === 'price_desc' ? -1 : 1;
        products = products.sort((a, b) => dir * ((a.fromPrice ?? Number.MAX_SAFE_INTEGER) - (b.fromPrice ?? Number.MAX_SAFE_INTEGER)));
    }

    return (
        <Products
            products={products}
            categories={(must(categories) as any[]).map((c) => ({ name: c.name, slug: c.slug, count: active.filter((p) => p.category_id === c.id).length }))}
            filters={{ category: category || null, q: q || null, sort }}
        />
    );
}
