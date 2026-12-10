import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { db } from '@/lib/supabase';

/** The customer's uploaded PNG, from the private "designs" bucket, through a one-minute download link. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
    await requireAdmin();
    const { id } = await params;
    const { data: o } = await db().from('orders').select('reference, design_file').eq('id', id).maybeSingle();
    if (!o?.design_file) return new Response('Not found.', { status: 404 });
    const { data, error } = await db().storage.from('designs').createSignedUrl(o.design_file.replace(/^designs\//, ''), 60, { download: `${o.reference}-design.png` });
    if (error) return new Response('Not found.', { status: 404 });
    redirect(data.signedUrl);
}
