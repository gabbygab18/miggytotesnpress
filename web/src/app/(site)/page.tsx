import Home from '@/views/Home';
import { db, must } from '@/lib/supabase';
import { PRODUCT_CARD, card, sizeFullLabel, tidy } from '@/lib/shop';
import { pageMeta } from '@/lib/page';

export const metadata = pageMeta(null, 'Custom tote bags, pouches, mugs and printed souvenirs from a wholesale direct manufacturer. Retail, wholesale and bulk prices from 30 pieces.');

export default async function Page() {
    const all = (must(await db().from('products').select(PRODUCT_CARD).eq('is_active', true)) as any[]).map(tidy);

    // Featured first, in category order: totes (the main product) lead, souvenirs come last.
    const products = [...all]
        .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || (a.category?.sort ?? 0) - (b.category?.sort ?? 0) || a.sort - b.sort)
        .slice(0, 8);
    const withImage = all.filter((p) => p.image).sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.sort - b.sort);

    // A real row from the price list, to show how the tiers work.
    const first = products.find((p) => p.sizes.length > 0);
    const size = first?.sizes[0];

    // One photo per category for the "shop by category" tiles.
    const covers: Record<string, string | null> = {};
    for (const p of withImage) if (p.category && !(p.category.slug in covers)) covers[p.category.slug] = card(p).image;

    const mug = withImage.find((p) => p.category?.slug === 'mugs-drinkware');

    return (
        <Home
            featured={products.map(card)}
            example={size ? { product: first.name, size: sizeFullLabel(size), retail: Number(size.retail), wholesale: size.wholesale !== null ? Number(size.wholesale) : null, bulk: size.bulk !== null ? Number(size.bulk) : null } : null}
            mug={mug ? card(mug) : null}
            covers={covers}
        />
    );
}
