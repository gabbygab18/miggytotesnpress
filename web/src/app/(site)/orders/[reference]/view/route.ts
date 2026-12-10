import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/supabase';
import { rememberOrder, validOrderLink } from '@/lib/access';

/** The link staff send in Messenger: signed, so it opens the order without the lookup. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ reference: string }> }) {
    const { reference } = await params;
    if (!validOrderLink(reference, request.nextUrl.searchParams.get('signature'))) return new NextResponse('Invalid link.', { status: 403 });
    const { data } = await db().from('orders').select('id').eq('reference', reference).maybeSingle();
    if (!data) return new NextResponse('Not found.', { status: 404 });
    await rememberOrder(reference);
    return NextResponse.redirect(new URL(`/orders/${reference}`, request.url));
}
