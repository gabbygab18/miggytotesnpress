import { z } from 'zod';
import { db } from '@/lib/supabase';
import { done, invalid, tooMany, zodErrors } from '@/lib/api';
import { allow, clientIp, ownsOrder } from '@/lib/access';

const Sign = z.object({
    name: z.string({ error: 'Enter your full name.' }).trim().min(1, 'Enter your full name.').max(120),
    // Drawn on the page: a PNG data URL, at most ~300 KB.
    signature: z.string({ error: 'Please sign in the box.' }).min(1, 'Please sign in the box.').max(400000).regex(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/, 'Please sign in the box.'),
    agree: z.literal(true, { error: 'Please tick that you’ve read and agree to the agreement.' }),
    no_photos: z.boolean().optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ reference: string }> }) {
    const { reference } = await params;
    if (!(await allow('sign', 10, 60))) return tooMany();
    if (!(await ownsOrder(reference))) return new Response(null, { status: 404 });
    const { data: order } = await db().from('orders').select('id, status, agreement_signed_at').eq('reference', reference).maybeSingle();
    if (!order) return new Response(null, { status: 404 });
    if (order.agreement_signed_at || order.status === 'cancelled') return new Response(null, { status: 403 });

    const parsed = Sign.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) return invalid(zodErrors(parsed.error));

    await db()
        .from('orders')
        .update({
            agreement_name: parsed.data.name,
            agreement_signature: parsed.data.signature,
            agreement_signed_at: new Date().toISOString(),
            agreement_ip: await clientIp(),
            no_photos: parsed.data.no_photos ?? false,
            updated_at: new Date().toISOString(),
        })
        .eq('id', order.id)
        .is('agreement_signed_at', null);

    return done(`/orders/${reference}`, { notice: 'Agreement signed. Thank you!' });
}
