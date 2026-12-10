import { z } from 'zod';
import { db } from '@/lib/supabase';
import { done, invalid, tooMany, zodErrors } from '@/lib/api';
import { allow, rememberOrder } from '@/lib/access';
import { phoneKey } from '@/lib/shop';

const Lookup = z.object({
    reference: z.string({ error: 'Enter your order number, e.g. MNP-261204-7KQ3M.' }).trim().min(1, 'Enter your order number, e.g. MNP-261204-7KQ3M.').max(32),
    phone: z.string({ error: 'Enter the mobile number you ordered with.' }).trim().min(1, 'Enter the mobile number you ordered with.').max(30),
});

export async function POST(request: Request) {
    if (!(await allow('lookup', 10, 60))) return tooMany();
    const parsed = Lookup.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) return invalid(zodErrors(parsed.error));

    const { data: order } = await db().from('orders').select('reference, phone').eq('reference', parsed.data.reference.toUpperCase()).maybeSingle();
    // One message for both misses, so the form can't probe order numbers.
    if (!order || phoneKey(order.phone) !== phoneKey(parsed.data.phone)) {
        return invalid({ reference: 'We couldn’t find that order with that number. Check both and try again.' });
    }
    await rememberOrder(order.reference);
    return done(`/orders/${order.reference}`);
}
