import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { db, mediaUrl, must } from '@/lib/supabase';
import { deleteService } from '@/app/admin/actions';
import { AdminPage } from '@/components/admin/Page';
import { AdminForm } from '@/components/admin/ui';

export default async function Page() {
    await requireAdmin();
    const services = must(await db().from('services').select('*').order('sort'));

    return (
        <AdminPage title="Services" actions={<Link href="/admin/services/create" className="a-btn a-btn-primary">+ Add service</Link>}>
            <div className="a-card overflow-x-auto">
                <table className="a-table">
                    <thead><tr><th className="w-16"></th><th>Service</th><th>Price note</th><th>Shown</th><th></th></tr></thead>
                    <tbody>
                        {services.map((s) => (
                            <tr key={s.id}>
                                <td>{s.image && <img src={mediaUrl(s.image)} alt="" className="size-12 rounded-lg object-cover" />}</td>
                                <td><Link href={`/admin/services/${s.id}/edit`} className="font-bold text-red underline">{s.name}</Link></td>
                                <td className="text-ink-soft">{s.price_note}</td>
                                <td>{s.is_active ? <span className="a-pill a-pill-completed">Live</span> : <span className="a-pill a-pill-cancelled">Hidden</span>}</td>
                                <td className="text-right">
                                    <AdminForm action={deleteService.bind(null, s.id)} confirm={`Delete ${s.name}?`}>
                                        <button className="text-[13px] text-ink-soft underline hover:text-red">Delete</button>
                                    </AdminForm>
                                </td>
                            </tr>
                        ))}
                        {services.length === 0 && <tr><td colSpan={5} className="py-10 text-center text-ink-soft">No services yet.</td></tr>}
                    </tbody>
                </table>
            </div>
        </AdminPage>
    );
}
