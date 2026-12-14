import Checkout from '@/views/Checkout';
import { db, mediaUrl, must } from '@/lib/supabase';
import { FULFILMENT, addonData, colorData, tidy } from '@/lib/shop';
import { one, pageMeta, type Search } from '@/lib/page';

export const metadata = { ...pageMeta('Checkout', "Send your order to Miggy Totes N Press."), robots: { index: false } };

/** The bag link carries the size ids, so checkout shows today's prices rather than whatever was saved in the browser. */
export default async function Page({ searchParams }: Search) {
    const ids = [...new Set(one((await searchParams).sizes).split(',').map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 100);

    let fresh: Record<number, unknown> | null = null;
    if (ids.length) {
        const sizes = must(
            await db().from('product_sizes').select('*, product:products(*, category:categories(slug), colors:product_colors(*), addons(*))').in('id', ids),
        ) as any[];
        fresh = {};
        for (const s of sizes) {
            const p = s.product && tidy(s.product);
            if (!p?.is_active) continue;
            fresh[s.id] = {
                productId: p.id,
                name: p.name,
                url: `/products/${p.slug}`,
                image: mediaUrl(p.image),
                kind: p.category?.slug ?? null,
                minQty: p.min_qty,
                embroidery: p.embroidery,
                size: s.label,
                dimensions: s.dimensions,
                retail: Number(s.retail),
                wholesale: s.wholesale !== null ? Number(s.wholesale) : null,
                bulk: s.bulk !== null ? Number(s.bulk) : null,
                addons: p.addons.map(addonData),
                colors: p.colors.map(colorData),
            };
        }
    }

    return <Checkout fresh={fresh} fulfilment={FULFILMENT} />;
}
