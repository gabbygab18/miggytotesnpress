import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { db, must } from '@/lib/supabase';
import { manila } from '@/lib/shop';
import type { Params } from '@/lib/page';
import { deleteInquiry } from '@/app/admin/actions';
import { AdminPage } from '@/components/admin/Page';
import { AdminForm } from '@/components/admin/ui';

export default async function Page({ params }: Params<{ id: string }>) {
    await requireAdmin();
    const { id } = await params;
    if (!/^\d+$/.test(id)) notFound();
    const inquiry = must(await db().from('inquiries').select('*').eq('id', id).maybeSingle());
    if (!inquiry) notFound();
    if (!inquiry.is_read) must(await db().from('inquiries').update({ is_read: true, updated_at: new Date().toISOString() }).eq('id', inquiry.id));
    const at = inquiry.created_at;

    return (
        <AdminPage
            title="Inquiry"
            heading={inquiry.name}
            sub={`${manila(at, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} · ${manila(at, { hour: 'numeric', minute: '2-digit' })}`}
        >
            <div className="a-card max-w-2xl space-y-4 p-5 text-[15px] leading-relaxed">
                <div className="flex flex-wrap gap-2">
                    {inquiry.phone && <a href={`tel:${inquiry.phone.replace(/[^0-9+]/g, '')}`} className="a-btn a-btn-primary">Call {inquiry.phone}</a>}
                    {inquiry.email && <a href={`mailto:${inquiry.email}?subject=${encodeURIComponent(`Re: ${inquiry.subject || 'Your inquiry'}`)}`} className="a-btn a-btn-ghost">Reply to {inquiry.email}</a>}
                </div>
                {inquiry.subject && <p><strong>{inquiry.subject}</strong></p>}
                <p className="whitespace-pre-line">{inquiry.message}</p>
                <AdminForm action={deleteInquiry.bind(null, inquiry.id)} confirm="Delete this inquiry?">
                    <button className="text-[13px] text-ink-soft underline hover:text-red">Delete</button>
                </AdminForm>
            </div>
        </AdminPage>
    );
}
