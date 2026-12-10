import MyOrder from '@/views/MyOrder';
import { db, must } from '@/lib/supabase';
import { orderBalance, orderTotal, shortDate, statusLabel } from '@/lib/shop';
import { seenOrders } from '@/lib/access';
import { pageMeta } from '@/lib/page';

export const metadata = { ...pageMeta('My order', 'Find your order with its number and your mobile number.'), robots: { index: false } };

export default async function Page() {
    const seen = await seenOrders();
    const orders = seen.length ? (must(await db().from('orders').select('*').in('reference', seen).order('created_at', { ascending: false }).limit(20)) as any[]) : [];
    return (
        <MyOrder
            orders={orders.map((o) => ({
                reference: o.reference,
                label: statusLabel(o.status),
                status: o.status,
                total: orderTotal(o),
                balance: orderBalance(o),
                pieces: o.item_count,
                placedAt: shortDate(o.created_at),
                url: `/orders/${o.reference}`,
            }))}
        />
    );
}
