import { requireAdmin } from '@/lib/admin';
import { db } from '@/lib/supabase';
import Link from 'next/link';
import { Nav } from '@/components/admin/ui';

const count = async (table: string, column: string, value: string | boolean) =>
    (await db().from(table).select('id', { count: 'exact', head: true }).eq(column, value)).count ?? 0;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
    await requireAdmin();
    const [pending, unread, newReviews] = await Promise.all([count('orders', 'status', 'pending'), count('inquiries', 'is_read', false), count('reviews', 'is_approved', false)]);

    return (
        <div className="min-h-dvh lg:grid lg:grid-cols-[240px_1fr]">
            <aside className="relative bg-teal-deep text-white lg:sticky lg:top-0 lg:h-dvh">
                <Link href="/admin" className="flex items-center gap-3 px-4 py-4 pr-18 lg:pr-4">
                    <img src="/images/brand/monogram.webp" alt="" className="h-11 w-auto" />
                    <span className="leading-none"><span className="block font-display text-[20px] text-balance">Miggy Totes N Press</span><span className="mt-1 block text-[11px] font-semibold tracking-[0.25em] text-mustard uppercase">Admin</span></span>
                </Link>
                <Nav
                    items={[
                        ['/admin', 'Dashboard', 0],
                        ['/admin/orders', 'Orders', pending],
                        ['/admin/inquiries', 'Inquiries', unread],
                        ['/admin/reviews', 'Reviews', newReviews],
                        ['/admin/products', 'Products & prices', 0],
                        ['/admin/categories', 'Categories', 0],
                        ['/admin/addons', 'Add-ons', 0],
                        ['/admin/services', 'Services', 0],
                        ['/admin/settings', 'Settings', 0],
                    ]}
                />
            </aside>
            <div className="min-w-0">{children}</div>
        </div>
    );
}
