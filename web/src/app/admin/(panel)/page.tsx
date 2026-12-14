import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { db, must } from '@/lib/supabase';
import { manila, orderBalance, orderTotal, statusLabel } from '@/lib/shop';
import { AdminPage } from '@/components/admin/Page';
import Dashboard, { type DashboardData } from '@/components/admin/Dashboard';

type Row = Record<string, any>;

const OPEN = ['pending', 'confirmed', 'in_production', 'ready'];
const DAY = 864e5;
/** 2026-12-14, in Manila time. */
const dayKey = (d: string | Date | number) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date(d));
const count = async (query: PromiseLike<{ count: number | null }>) => (await query).count ?? 0;

export default async function Page() {
    await requireAdmin();
    const now = Date.now();
    const since = new Date(now - 183 * DAY).toISOString();
    const head = { count: 'exact', head: true } as const;
    // ponytail: six months of orders summed here, not in SQL; a SQL view if this grows past a few thousand orders.
    const [orders, open, items, recent, inquiries] = await Promise.all([
        db().from('orders').select('created_at, status, subtotal, shipping_fee, discount, item_count').gte('created_at', since).neq('status', 'cancelled').then(must),
        db().from('orders').select('id, reference, customer_name, status, needed_by, subtotal, shipping_fee, discount, amount_paid, agreement_signed_at, is_read, created_at').in('status', OPEN).then(must),
        db().from('order_items').select('product_id, name, quantity, order_id, orders!inner(created_at, status)').gte('orders.created_at', since).neq('orders.status', 'cancelled').then(must),
        db().from('orders').select('*').order('created_at', { ascending: false }).limit(8).then(must),
        count(db().from('inquiries').select('id', head).eq('is_read', false)),
    ]);

    const today = dayKey(now);
    const thisMonth = today.slice(0, 7);

    // Last 14 days, oldest first.
    const days = Array.from({ length: 14 }, (_, i) => dayKey(now - (13 - i) * DAY));
    const perDay = new Map(days.map((d) => [d, { orders: 0, pieces: 0 }]));
    // Last 6 months, oldest first.
    const months = Array.from({ length: 6 }, (_, i) => {
        const d = new Date(`${thisMonth}-15T00:00:00+08:00`);
        d.setMonth(d.getMonth() - (5 - i));
        return dayKey(d).slice(0, 7);
    });
    const perMonth = new Map(months.map((m) => [m, { sales: 0, orders: 0 }]));
    for (const o of orders as Row[]) {
        const d = dayKey(o.created_at);
        const day = perDay.get(d);
        if (day) (day.orders++, (day.pieces += o.item_count));
        const month = perMonth.get(d.slice(0, 7));
        if (month) (month.orders++, (month.sales += orderTotal(o)));
    }
    const week = days.slice(7).reduce((a, d) => ({ orders: a.orders + perDay.get(d).orders, pieces: a.pieces + perDay.get(d).pieces }), { orders: 0, pieces: 0 });
    const weekBefore = days.slice(0, 7).reduce((a, d) => a + perDay.get(d).orders, 0);
    const monthPieces = (orders as Row[]).filter((o) => dayKey(o.created_at).startsWith(thisMonth)).reduce((a, o) => a + o.item_count, 0);

    // Top products per period, by pieces ordered.
    const cut = { week: dayKey(now - 6 * DAY), month: dayKey(now - 29 * DAY), half: '' };
    const top = Object.fromEntries(
        Object.entries(cut).map(([period, from]) => {
            const by = new Map<string, { name: string; href: string | null; pieces: number; orders: Set<number> }>();
            for (const it of items as Row[]) {
                if (dayKey(it.orders.created_at) < from) continue;
                const key = it.product_id ? `p${it.product_id}` : it.name;
                const row = by.get(key) ?? { name: it.name, href: it.product_id ? `/admin/products/${it.product_id}/edit` : null, pieces: 0, orders: new Set<number>() };
                row.pieces += it.quantity;
                row.orders.add(it.order_id);
                by.set(key, row);
            }
            const list = [...by.values()].sort((a, b) => b.pieces - a.pieces).slice(0, 8).map((r) => ({ ...r, orders: r.orders.size }));
            return [period, list];
        }),
    ) as DashboardData['top'];

    // Open orders that need a hand, soonest deadline first.
    const attention = (open as Row[])
        .map((o) => {
            const days = o.needed_by ? Math.round((new Date(`${o.needed_by}T00:00:00+08:00`).getTime() - new Date(`${today}T00:00:00+08:00`).getTime()) / DAY) : null;
            const flags: { label: string; tone: 'red' | 'mustard' | 'teal' | 'blue' }[] = [];
            if (days !== null && days < 0) flags.push({ label: 'Overdue', tone: 'red' });
            else if (days !== null && days <= 3) flags.push({ label: days === 0 ? 'Due today' : `Due in ${days}d`, tone: 'red' });
            if (o.status === 'pending' && Number(o.amount_paid) <= 0) flags.push({ label: 'Unpaid', tone: 'mustard' });
            if (!o.agreement_signed_at) flags.push({ label: 'Not signed', tone: 'mustard' });
            if (o.status === 'ready') flags.push({ label: 'Ready', tone: 'blue' });
            if (!o.is_read) flags.push({ label: 'New', tone: 'teal' });
            return { id: o.id, reference: o.reference, customer: o.customer_name, due: o.needed_by ? manila(`${o.needed_by}T00:00:00+08:00`, { month: 'short', day: 'numeric' }) : null, days, flags };
        })
        .filter((o) => o.flags.length)
        .sort((a, b) => (a.days ?? 1e9) - (b.days ?? 1e9));

    const data: DashboardData = {
        recent: (recent as Row[]).map((o) => ({
            id: o.id,
            reference: o.reference,
            customer: o.customer_name,
            status: o.status,
            statusLabel: statusLabel(o.status),
            when: manila(o.created_at, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
            pieces: o.item_count,
            total: orderTotal(o),
            balance: o.status === 'cancelled' ? 0 : orderBalance(o),
            unread: !o.is_read,
        })),
        attention,
        top,
        monthPieces,
        week,
        weekChange: weekBefore ? Math.round(((week.orders - weekBefore) / weekBefore) * 100) : null,
        daily: days.map((d, i) => ({ label: i === days.length - 1 ? 'Today' : manila(`${d}T12:00:00+08:00`, { month: 'short', day: 'numeric' }), ...perDay.get(d) })),
        inquiries,
        sales: perMonth.get(thisMonth).sales,
        toCollect: (open as Row[]).reduce((a, o) => a + orderBalance(o), 0),
        tiles: {
            pending: (open as Row[]).filter((o) => o.status === 'pending').length,
            production: (open as Row[]).filter((o) => o.status === 'confirmed' || o.status === 'in_production').length,
            ready: (open as Row[]).filter((o) => o.status === 'ready').length,
        },
        monthly: months.map((m) => ({ label: manila(`${m}-15T12:00:00+08:00`, { month: 'short' }), ...perMonth.get(m) })),
    };

    return (
        <AdminPage
            title="Dashboard"
            sub={manila(new Date(), { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            actions={<Link href="/admin/products/create" className="a-btn a-btn-primary">+ Add product</Link>}
        >
            <Dashboard data={data} />
            <details className="a-card mt-4 p-5 text-[14px] leading-relaxed">
                <summary className="cursor-pointer text-[16px] font-bold">Quick guide</summary>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink-soft">
                    <li><strong className="text-ink">Products & prices</strong>: add a product, its sizes and the Retail / Wholesale / Bulk price per piece. Leave Wholesale or Bulk blank to use the price before it.</li>
                    <li><strong className="text-ink">Add-ons</strong>: prints and extras (zipper, pocket…). Tick which ones each product offers.</li>
                    <li><strong className="text-ink">Orders</strong>: when a customer pays, enter the amount in “Paid so far” and move the status along. Copy the message to send them their order link.</li>
                    <li><strong className="text-ink">Settings</strong>: your contact details, map, payment accounts and notification email.</li>
                </ol>
            </details>
        </AdminPage>
    );
}
