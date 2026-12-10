import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { db, mediaUrl, must } from '@/lib/supabase';
import type { Params } from '@/lib/page';
import { saveService } from '@/app/admin/actions';
import { AdminPage } from '@/components/admin/Page';
import { AdminForm } from '@/components/admin/ui';

/** Edit, or add when there's no id (services/create). */
export default async function Page({ params }: Params<{ id?: string }>) {
    await requireAdmin();
    const { id } = await params;
    if (id !== undefined && !/^\d+$/.test(id)) notFound();
    const service = id ? must(await db().from('services').select('*').eq('id', id).maybeSingle()) : { is_active: true };
    if (!service) notFound();

    return (
        <AdminPage title={service.id ? service.name : 'Add service'}>
            <AdminForm action={saveService.bind(null, service.id ?? null)} className="a-card max-w-2xl space-y-4 p-5">
                <div><label htmlFor="name" className="a-label">Name</label><input id="name" name="name" defaultValue={service.name} required className="a-input" /></div>
                <div><label htmlFor="description" className="a-label">Description</label><textarea id="description" name="description" rows={4} defaultValue={service.description ?? ''} className="a-input" /></div>
                <div><label htmlFor="price_note" className="a-label">Price note</label><input id="price_note" name="price_note" defaultValue={service.price_note ?? ''} placeholder="e.g. + ₱60 per A4 print" className="a-input" /></div>
                <div>
                    <label className="a-label">Sample photo</label>
                    {service.image && (
                        <>
                            <img src={mediaUrl(service.image)} alt="" className="mb-2 h-32 rounded-xl object-cover" />
                            <label className="mb-2 flex items-center gap-2 text-[14px]"><input type="checkbox" name="remove_image" value="1" /> Remove photo</label>
                        </>
                    )}
                    <input type="file" name="image" data-dir="services" accept="image/jpeg,image/png,image/webp" className="block text-[14px]" />
                </div>
                <div className="flex flex-wrap items-center gap-6">
                    <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" name="is_active" value="1" defaultChecked={service.is_active} className="size-4 accent-[#027361]" /> Show on the website</label>
                    <div className="flex items-center gap-2"><label htmlFor="sort" className="a-label !mb-0">Order</label><input id="sort" name="sort" type="number" min="0" defaultValue={service.sort ?? 0} className="a-input num w-24" /></div>
                </div>
                <button className="a-btn a-btn-primary">Save</button>
            </AdminForm>
        </AdminPage>
    );
}
