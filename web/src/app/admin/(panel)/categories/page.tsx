import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { db, must } from '@/lib/supabase';
import { deleteCategory } from '@/app/admin/actions';
import { AdminPage } from '@/components/admin/Page';
import { AdminForm } from '@/components/admin/ui';

export default async function Page() {
    await requireAdmin();
    const categories = must(await db().from('categories').select('*, products(count)').order('sort'));

    return (
        <AdminPage title="Categories" actions={<Link href="/admin/categories/create" className="a-btn a-btn-primary">+ Add category</Link>}>
            <div className="a-card overflow-x-auto">
                <table className="a-table">
                    <thead><tr><th>Category</th><th className="text-right">Products</th><th className="text-right">Order</th><th></th></tr></thead>
                    <tbody>
                        {categories.map((c) => (
                            <tr key={c.id}>
                                <td><Link href={`/admin/categories/${c.id}/edit`} className="font-bold text-red underline">{c.name}</Link><span className="block text-[13px] text-ink-soft">{c.description}</span></td>
                                <td className="num text-right">{c.products[0]?.count ?? 0}</td>
                                <td className="num text-right">{c.sort}</td>
                                <td className="text-right">
                                    <AdminForm action={deleteCategory.bind(null, c.id)} confirm={`Delete ${c.name}?`}>
                                        <button className="text-[13px] text-ink-soft underline hover:text-red">Delete</button>
                                    </AdminForm>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminPage>
    );
}
