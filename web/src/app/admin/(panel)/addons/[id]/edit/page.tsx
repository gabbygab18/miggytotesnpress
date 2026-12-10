import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { db, must } from '@/lib/supabase';
import type { Params } from '@/lib/page';
import { saveAddon } from '@/app/admin/actions';
import { AdminPage } from '@/components/admin/Page';
import { AdminForm } from '@/components/admin/ui';

/** Edit, or add when there's no id (addons/create). */
export default async function Page({ params }: Params<{ id?: string }>) {
    await requireAdmin();
    const { id } = await params;
    if (id !== undefined && !/^\d+$/.test(id)) notFound();
    const addon = id ? must(await db().from('addons').select('*').eq('id', id).maybeSingle()) : {};
    if (!addon) notFound();

    return (
        <AdminPage title={addon.id ? addon.name : 'Add add-on'}>
            <AdminForm action={saveAddon.bind(null, addon.id ?? null)} className="a-card max-w-xl space-y-4 p-5">
                <div><label htmlFor="name" className="a-label">Name</label><input id="name" name="name" defaultValue={addon.name} required placeholder="e.g. A4 DTF print" className="a-input" /></div>
                <div><label htmlFor="price" className="a-label">Price per piece (₱)</label><input id="price" name="price" inputMode="decimal" defaultValue={addon.price} required className="a-input num w-40" /></div>
                <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" name="per_inch" value="1" defaultChecked={addon.per_inch} className="size-4 accent-[#027361]" /> Priced per inch (customer picks how many inches, e.g. expandable base)</label>
                <div><label htmlFor="sort" className="a-label">Order</label><input id="sort" name="sort" type="number" min="0" defaultValue={addon.sort ?? 0} className="a-input num w-32" /></div>
                <button className="a-btn a-btn-primary">Save</button>
            </AdminForm>
        </AdminPage>
    );
}
