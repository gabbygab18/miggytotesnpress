import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Product from '@/views/Product';
import { db, must } from '@/lib/supabase';
import { PRODUCT_CARD, PRODUCT_FULL, card, detail } from '@/lib/shop';
import { pageMeta, type Params } from '@/lib/page';

type P = Params<{ slug: string }>;

async function find(slug: string) {
    return must(await db().from('products').select(PRODUCT_FULL).eq('slug', slug).eq('is_active', true).maybeSingle()) as any;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
    const p = await find((await params).slug);
    if (!p) return {};
    const text = p.description || `${p.name} from Miggy Totes N Press.`;
    return pageMeta(p.name, text.length > 155 ? `${text.slice(0, 155)}...` : text);
}

export default async function Page({ params }: P) {
    const product = await find((await params).slug);
    if (!product) notFound();
    const related = must(
        await db().from('products').select(PRODUCT_CARD).eq('is_active', true).eq('category_id', product.category_id).neq('id', product.id).order('sort').limit(4),
    ) as any[];
    return <Product product={detail(product)} related={related.map(card)} />;
}
