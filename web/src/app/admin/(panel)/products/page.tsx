import Link from 'next/link';
import Form from 'next/form';
import { requireAdmin } from '@/lib/admin';
import { db, must, thumbUrl } from '@/lib/supabase';
import { card, PRODUCT_CARD, tidy } from '@/lib/shop';
import { money } from '@/lib/format';
import { one, type Search } from '@/lib/page';
import { AdminPage, Pager, pageNumber } from '@/components/admin/Page';

const PER = 30;

export default async function Page({ searchParams }: Search) {
    await requireAdmin();
    const sp = await searchParams;
    const q = one(sp.q).trim();
    const page = pageNumber(sp.page);

    let query = db().from('products').select(PRODUCT_CARD, { count: 'exact' });
    if (q) query = query.ilike('name', `%${q}%`);
    const res = await query.order('category_id').order('sort').range((page - 1) * PER, page * PER - 1);
    const products = must(res).map(tidy);

    return (
        <AdminPage title="Products & prices" actions={<Link href="/admin/products/create" className="a-btn a-btn-primary">+ Add product</Link>}>
            <Form action="/admin/products" className="mb-4 flex gap-2">
                <input name="q" defaultValue={q} placeholder="Search products" className="a-input max-w-xs" />
                <button className="a-btn a-btn-ghost">Search</button>
            </Form>
            <div className="a-card overflow-x-auto">
                <table className="a-table min-w-[720px]">
                    <thead><tr><th className="w-16"></th><th>Product</th><th>Category</th><th>Sizes</th><th className="text-right">From</th><th>Shown</th></tr></thead>
                    <tbody>
                        {products.map((p) => {
                            const from = card(p).fromPrice;
                            return (
                                <tr key={p.id}>
                                    <td>{p.image ? <img src={thumbUrl(p.image)} alt="" className="size-12 rounded-lg object-cover" /> : <span className="grid size-12 place-items-center rounded-lg bg-paper text-[11px] text-ink-soft">No photo</span>}</td>
                                    <td>
                                        <Link href={`/admin/products/${p.id}/edit`} className="font-bold text-red underline">{p.name}</Link>
                                        {p.is_featured && <span className="a-pill ml-2 bg-mustard">Featured</span>}
                                        <span className="block text-[13px] text-ink-soft">{p.material}</span>
                                    </td>
                                    <td>{p.category?.name}</td>
                                    <td className="text-ink-soft">{p.sizes.map((s) => s.label).join(', ') || 'Quote only'}</td>
                                    <td className="num text-right">{from !== null ? money(from) : '—'}</td>
                                    <td>{p.is_active ? <span className="a-pill a-pill-completed">Live</span> : <span className="a-pill a-pill-cancelled">Hidden</span>}</td>
                                </tr>
                            );
                        })}
                        {products.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-ink-soft">No products yet.</td></tr>}
                    </tbody>
                </table>
            </div>
            <Pager page={page} per={PER} total={res.count ?? 0} path="/admin/products" query={{ q }} />
        </AdminPage>
    );
}
