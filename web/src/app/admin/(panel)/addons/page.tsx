import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { db, must } from '@/lib/supabase';
import { money } from '@/lib/format';
import { deleteAddon } from '@/app/admin/actions';
import { AdminPage } from '@/components/admin/Page';
import { AdminForm } from '@/components/admin/ui';

export default async function Page() {
    await requireAdmin();
    const addons = must(await db().from('addons').select('*, products(count)').order('sort').order('name'));

    return (
        <AdminPage title="Add-ons" sub="Prints and extras customers can add per piece." actions={<Link href="/admin/addons/create" className="a-btn a-btn-primary">+ Add add-on</Link>}>
            <div className="a-card overflow-x-auto">
                <table className="a-table">
                    <thead><tr><th>Add-on</th><th className="text-right">Per piece</th><th className="text-right">Used on</th><th></th></tr></thead>
                    <tbody>
                        {addons.map((a) => (
                            <tr key={a.id}>
                                <td><Link href={`/admin/addons/${a.id}/edit`} className="font-bold text-red underline">{a.name}</Link></td>
                                <td className="num text-right">{money(a.price)}{a.per_inch ? ' / inch' : ''}</td>
                                <td className="num text-right">{a.products[0]?.count ?? 0} products</td>
                                <td className="text-right">
                                    <AdminForm action={deleteAddon.bind(null, a.id)} confirm={`Delete ${a.name}?`}>
                                        <button className="text-[13px] text-ink-soft underline hover:text-red">Delete</button>
                                    </AdminForm>
                                </td>
                            </tr>
                        ))}
                        {addons.length === 0 && <tr><td colSpan={4} className="py-10 text-center text-ink-soft">No add-ons yet.</td></tr>}
                    </tbody>
                </table>
            </div>
        </AdminPage>
    );
}
