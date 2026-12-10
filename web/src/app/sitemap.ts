import type { MetadataRoute } from 'next';
import { db } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
    const { data } = await db().from('products').select('slug').eq('is_active', true);
    return [
        ...['', '/products', '/clients', '/reviews', '/price-list', '/about', '/contact', '/terms'].map((p) => ({ url: `${base}${p}` })),
        ...(data ?? []).map((p) => ({ url: `${base}/products/${p.slug}` })),
    ];
}
