import Form from 'next/form';
import { requireAdmin } from '@/lib/admin';
import { db, must } from '@/lib/supabase';
import { STATUS_LABELS } from '@/lib/shop';
import { one, type Search } from '@/lib/page';
import { AdminPage, OrdersTable, Pager, pageNumber } from '@/components/admin/Page';
import { AutoSelect } from '@/components/admin/ui';

const PER = 25;

export default async function Page({ searchParams }: Search) {
    await requireAdmin();
    const sp = await searchParams;
    const status = one(sp.status);
    const q = one(sp.q).trim();
    const page = pageNumber(sp.page);

    let query = db().from('orders').select('*', { count: 'exact' });
    if (status === 'in_production') query = query.in('status', ['confirmed', 'in_production']);
    else if (status) query = query.eq('status', status);
    if (q) {
        const like = `"%${q.replace(/["\\]/g, '\\$&')}%"`; // quoted: commas and parens in q can't break the filter
        query = query.or(['reference', 'customer_name', 'phone', 'company'].map((c) => `${c}.ilike.${like}`).join(','));
    }
    const res = await query.order('created_at', { ascending: false }).range((page - 1) * PER, page * PER - 1);
    const orders = must(res);

    return (
        <AdminPage title="Orders">
            <Form action="/admin/orders" className="mb-4 flex flex-wrap gap-2">
                <input name="q" defaultValue={q} placeholder="Search number, name, phone, company" className="a-input max-w-xs" />
                <AutoSelect name="status" defaultValue={status} className="a-input w-auto">
                    <option value="">All statuses</option>
                    {Object.entries(STATUS_LABELS)
                        .filter(([key]) => key !== 'confirmed')
                        .map(([key, label]) => <option key={key} value={key}>{key === 'in_production' ? 'Paid / in production' : label}</option>)}
                </AutoSelect>
                <button className="a-btn a-btn-ghost">Search</button>
            </Form>
            <OrdersTable orders={orders} />
            <Pager page={page} per={PER} total={res.count ?? 0} path="/admin/orders" query={{ q, status }} />
        </AdminPage>
    );
}
