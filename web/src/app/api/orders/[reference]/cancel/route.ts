import { db } from '@/lib/supabase';
import { done, invalid, tooMany } from '@/lib/api';
import { allow, ownsOrder } from '@/lib/access';
import { isCancellable } from '@/lib/shop';

export async function POST(_: Request, { params }: { params: Promise<{ reference: string }> }) {
    const { reference } = await params;
    if (!(await allow('cancel', 10, 60))) return tooMany();
    if (!(await ownsOrder(reference))) return new Response(null, { status: 404 });
    const { data: order } = await db().from('orders').select('*').eq('reference', reference).maybeSingle();
    if (!order) return new Response(null, { status: 404 });
    if (!isCancellable(order)) return invalid({ order: 'This order already has a payment on it. Message us to change it.' });
    await db().from('orders').update({ status: 'cancelled', updated_at: new Date().toISOString() }).eq('id', order.id);
    return done(`/orders/${reference}`, { notice: 'Order cancelled.' });
}
