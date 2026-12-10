import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { db, must } from '@/lib/supabase';
import type { Params } from '@/lib/page';
import { saveCategory } from '@/app/admin/actions';
import { AdminPage } from '@/components/admin/Page';
import { AdminForm } from '@/components/admin/ui';

/** Edit, or add when there's no id (categories/create). */
export default async function Page({ params }: Params<{ id?: string }>) {
    await requireAdmin();
    const { id } = await params;
    if (id !== undefined && !/^\d+$/.test(id)) notFound();
    const category = id ? must(await db().from('categories').select('*').eq('id', id).maybeSingle()) : {};
    if (!category) notFound();
    const title = category.id ? category.name : 'Add category';

    return (
        <AdminPage title={title}>
            <AdminForm action={saveCategory.bind(null, category.id ?? null)} className="a-card max-w-xl space-y-4 p-5">
                <div><label htmlFor="name" className="a-label">Name</label><input id="name" name="name" defaultValue={category.name} required className="a-input" /></div>
                <div><label htmlFor="description" className="a-label">Short description</label><input id="description" name="description" defaultValue={category.description ?? ''} className="a-input" /></div>
                <div><label htmlFor="sort" className="a-label">Order</label><input id="sort" name="sort" type="number" min="0" defaultValue={category.sort ?? 0} className="a-input num w-32" /></div>
                <button className="a-btn a-btn-primary">Save</button>
            </AdminForm>
        </AdminPage>
    );
}
