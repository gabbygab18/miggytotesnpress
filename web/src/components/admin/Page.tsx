import Link from 'next/link';
import { cookies } from 'next/headers';
import { ClearFlash } from './ui';
import { manila, orderBalance, orderTotal, statusLabel } from '@/lib/shop';
import { db, mediaUrl, must, thumbUrl } from '@/lib/supabase';
import { money, number } from '@/lib/format';

type Row = Record<string, any>;

/** The page part of the Blade admin layout: title, heading, actions, flash messages. */
export async function AdminPage({ title, heading, sub, actions, children }: { title: string; heading?: string; sub?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode }) {
    const jar = await cookies();
    const success = jar.get('flash_success')?.value;
    const error = jar.get('flash_error')?.value;
    return (
        <>
            <title>{`${title} · Miggy Totes N Press`}</title>
            <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-4 pt-6 pb-4 sm:px-8">
                <div>
                    <h1 className="font-display text-[32px] leading-none text-red">{heading ?? title}</h1>
                    {sub && <p className="mt-1.5 text-[14px] text-ink-soft">{sub}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">{actions}</div>
            </header>
            <main className="px-4 py-6 sm:px-8">
                {success && <div className="mb-5 rounded-xl bg-[#d5f0dc] px-4 py-3 text-[14px] font-medium text-[#1b5a2c]" role="status">{success}</div>}
                {error && <div className="mb-5 rounded-xl bg-red/10 px-4 py-3 text-[14px] font-medium text-red-deep" role="alert">{error}</div>}
                {(success || error) && <ClearFlash />}
                {children}
            </main>
        </>
    );
}

/** ?page=N, from 1. */
export const pageNumber = (v: string | string[] | undefined) => Math.max(1, Number.parseInt(String(v ?? 1), 10) || 1);

/** Laravel's ->links(): previous / next, keeping the other query values. */
export function Pager({ page, per, total, path, query = {} }: { page: number; per: number; total: number; path: string; query?: Record<string, string> }) {
    if (total <= per) return null;
    const last = Math.ceil(total / per);
    const href = (p: number) => `${path}?${new URLSearchParams(Object.entries({ ...query, page: String(p) }).filter(([, v]) => v))}`;
    return (
        <nav className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[14px]" aria-label="Pagination">
            <p className="text-ink-soft">Showing {number((page - 1) * per + 1)} to {number(Math.min(page * per, total))} of {number(total)} results</p>
            <div className="flex gap-2">
                {page > 1 && <Link href={href(page - 1)} className="a-btn a-btn-ghost">« Previous</Link>}
                {page < last && <Link href={href(page + 1)} className="a-btn a-btn-ghost">Next »</Link>}
            </div>
        </nav>
    );
}

export const listTime = (iso: string) => manila(iso, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export function OrdersTable({ orders }: { orders: Row[] }) {
    return (
        <div className="a-card overflow-x-auto">
            <table className="a-table min-w-[720px]">
                <thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Status</th><th className="text-right">Pieces</th><th className="text-right">Total</th><th className="text-right">Balance</th></tr></thead>
                <tbody>
                    {orders.map((o) => (
                        <tr key={o.id} className={o.is_read ? '' : 'bg-mustard/15'}>
                            <td><Link href={`/admin/orders/${o.id}`} className="num font-bold text-red underline">{o.reference}</Link></td>
                            <td>{o.customer_name}{o.company && <span className="block text-[12.5px] text-ink-soft">{o.company}</span>}</td>
                            <td className="whitespace-nowrap text-ink-soft">{listTime(o.created_at)}</td>
                            <td><span className={`a-pill a-pill-${o.status}`}>{statusLabel(o.status)}</span></td>
                            <td className="num text-right">{number(o.item_count)}</td>
                            <td className="num text-right whitespace-nowrap">{money(orderTotal(o))}</td>
                            <td className="num text-right whitespace-nowrap font-semibold">{money(orderBalance(o))}</td>
                        </tr>
                    ))}
                    {orders.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-ink-soft">No orders yet. They’ll show here as soon as a customer checks out.</td></tr>}
                </tbody>
            </table>
        </div>
    );
}

/** What <ProductForm> needs: the lists to pick from, and the product with its photo URLs. */
export async function productFormProps(p?: Row) {
    const [categories, addons] = await Promise.all([
        db().from('categories').select('id, name').order('sort').then(must),
        db().from('addons').select('id, name, price').order('sort').order('name').then(must),
    ]);
    const product = p && {
        ...p,
        image: mediaUrl(p.image),
        photos: (p.photos ?? []).map((path: string) => ({ path, thumb: thumbUrl(path) })),
        colors: p.colors.map((c: Row) => ({ ...c, thumb: c.image ? thumbUrl(c.image) : null })),
        addons: p.addons.map((a: Row) => a.id),
    };
    return { categories, addons, product };
}
