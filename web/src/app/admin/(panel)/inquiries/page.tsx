import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { db, must } from '@/lib/supabase';
import type { Search } from '@/lib/page';
import { AdminPage, listTime, Pager, pageNumber } from '@/components/admin/Page';

const PER = 30;
const limit = (s: string, n: number) => (s.length > n ? `${s.slice(0, n).trimEnd()}...` : s);

export default async function Page({ searchParams }: Search) {
    await requireAdmin();
    const page = pageNumber((await searchParams).page);
    const res = await db().from('inquiries').select('*', { count: 'exact' }).order('created_at', { ascending: false }).range((page - 1) * PER, page * PER - 1);
    const inquiries = must(res);

    return (
        <AdminPage title="Inquiries" sub="From the contact form.">
            <div className="a-card overflow-x-auto">
                <table className="a-table min-w-[640px]">
                    <thead><tr><th>From</th><th>Message</th><th>Received</th></tr></thead>
                    <tbody>
                        {inquiries.map((i) => (
                            <tr key={i.id} className={i.is_read ? '' : 'bg-mustard/15'}>
                                <td><Link href={`/admin/inquiries/${i.id}`} className="font-bold text-red underline">{i.name}</Link><span className="block text-[13px] text-ink-soft">{i.phone || i.email}</span></td>
                                <td className="text-ink-soft">{i.subject ? `${i.subject} · ` : ''}{limit(i.message, 90)}</td>
                                <td className="whitespace-nowrap text-ink-soft">{listTime(i.created_at)}</td>
                            </tr>
                        ))}
                        {inquiries.length === 0 && <tr><td colSpan={3} className="py-10 text-center text-ink-soft">No inquiries yet.</td></tr>}
                    </tbody>
                </table>
            </div>
            <Pager page={page} per={PER} total={res.count ?? 0} path="/admin/inquiries" />
        </AdminPage>
    );
}
