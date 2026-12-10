import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { db, must } from '@/lib/supabase';
import { manila } from '@/lib/shop';
import { number } from '@/lib/format';
import { AdminPage, OrdersTable } from '@/components/admin/Page';

const count = async (query: PromiseLike<{ count: number | null }>) => (await query).count ?? 0;

export default async function Page() {
    await requireAdmin();
    const head = { count: 'exact', head: true } as const;
    const [pending, production, inquiries, products, orders] = await Promise.all([
        count(db().from('orders').select('id', head).eq('status', 'pending')),
        count(db().from('orders').select('id', head).in('status', ['confirmed', 'in_production'])),
        count(db().from('inquiries').select('id', head).eq('is_read', false)),
        count(db().from('products').select('id', head).eq('is_active', true)),
        db().from('orders').select('*').order('created_at', { ascending: false }).limit(8).then(must),
    ]);
    const counts: [string, number, string][] = [
        ['Awaiting payment', pending, '/admin/orders?status=pending'],
        ['In production', production, '/admin/orders?status=in_production'],
        ['New inquiries', inquiries, '/admin/inquiries'],
        ['Products live', products, '/admin/products'],
    ];

    return (
        <AdminPage
            title="Dashboard"
            sub={manila(new Date(), { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            actions={<Link href="/admin/products/create" className="a-btn a-btn-primary">+ Add product</Link>}
        >
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {counts.map(([label, n, url]) => (
                    <Link key={label} href={url} className="a-card p-5 hover:ring-teal">
                        <span className="num font-display text-[40px] leading-none text-teal">{number(n)}</span>
                        <span className="mt-2 block text-[14px] font-semibold text-ink-soft">{label}</span>
                    </Link>
                ))}
            </div>
            <h2 className="mt-8 mb-3 text-[18px] font-bold">Latest orders</h2>
            <OrdersTable orders={orders} />
            <div className="a-card mt-8 p-5 text-[14px] leading-relaxed">
                <h2 className="text-[16px] font-bold">Quick guide</h2>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink-soft">
                    <li><strong className="text-ink">Products & prices</strong>: add a product, its sizes and the Retail / Wholesale / Bulk price per piece. Leave Wholesale or Bulk blank to use the price before it.</li>
                    <li><strong className="text-ink">Add-ons</strong>: prints and extras (zipper, pocket…). Tick which ones each product offers.</li>
                    <li><strong className="text-ink">Orders</strong>: when a customer pays, enter the amount in “Paid so far” and move the status along. Copy the message to send them their order link.</li>
                    <li><strong className="text-ink">Settings</strong>: your contact details, map, payment accounts and notification email.</li>
                </ol>
            </div>
        </AdminPage>
    );
}
