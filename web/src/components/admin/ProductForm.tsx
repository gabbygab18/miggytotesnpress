'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AdminForm } from './ui';
import { money } from '@/lib/format';

type Row = Record<string, any>;
type Action = (fd: FormData) => Promise<string[] | void>;

/** Rows with a stable key, so removing one doesn't shift the others' inputs. */
function useRows(initial: Row[], blank: Row) {
    const [rows, setRows] = useState<Row[]>(() => (initial.length ? initial : [blank]).map((r, i) => ({ ...r, key: String(i) })));
    return {
        rows,
        add: () => setRows((list) => [...list, { ...blank, key: String(Date.now()) }]),
        remove: (key: string) => setRows((list) => list.filter((r) => r.key !== key)),
    };
}

export default function ProductForm({ product, categories, addons, action, remove }: { product: Row | null; categories: Row[]; addons: Row[]; action: Action; remove?: Action }) {
    const p = product ?? { is_active: true, min_qty: 30, sort: 0, sizes: [], colors: [], addons: [], photos: [] };
    const sizes = useRows(p.sizes, { label: '', dimensions: '', retail: '', wholesale: '', bulk: '' });
    const colors = useRows(p.colors, { id: '', name: '', hex: '#ffffff' });

    return (
        <>
            <AdminForm action={action} className="grid items-start gap-6 xl:grid-cols-[1fr_340px]">
                <div className="space-y-6">
                    <section className="a-card grid gap-4 p-5 sm:grid-cols-2">
                        <div className="sm:col-span-2"><label htmlFor="name" className="a-label">Product name</label><input id="name" name="name" defaultValue={p.name} required className="a-input" /></div>
                        <div>
                            <label htmlFor="category_id" className="a-label">Category</label>
                            <select id="category_id" name="category_id" className="a-input" required defaultValue={p.category_id}>
                                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div><label htmlFor="material" className="a-label">Material</label><input id="material" name="material" defaultValue={p.material} placeholder="e.g. Canvas 606" className="a-input" /></div>
                        <div className="sm:col-span-2"><label htmlFor="description" className="a-label">Short description</label><textarea id="description" name="description" rows={3} defaultValue={p.description} className="a-input" /></div>
                        <div><label htmlFor="min_qty" className="a-label">Minimum order (pieces)</label><input id="min_qty" name="min_qty" type="number" min="1" defaultValue={p.min_qty ?? 30} required className="a-input num" /></div>
                        <div className="sm:col-span-2"><label htmlFor="print_note" className="a-label">Print note</label><input id="print_note" name="print_note" defaultValue={p.print_note} placeholder="e.g. Print not yet included. Add ₱20 for an A4 sublimation print." className="a-input" /></div>
                    </section>

                    <section className="a-card p-5">
                        <h2 className="text-[17px] font-bold">Sizes & prices per piece</h2>
                        <p className="mt-1 text-[13px] text-ink-soft">Retail = 30–299 pcs · Wholesale = 300–599 pcs · Bulk = 600 pcs & up. Leave Wholesale/Bulk blank to use the price before it. Only one price? Fill in Retail and leave Size blank. No sizes = “ask for a quote”.</p>
                        <div className="mt-4 overflow-x-auto">
                            <table className="a-table min-w-[640px]" id="sizes">
                                <thead><tr><th>Size</th><th>Dimensions (in)</th><th>Retail ₱</th><th>Wholesale ₱</th><th>Bulk ₱</th><th></th></tr></thead>
                                <tbody>
                                    {sizes.rows.map((s) => (
                                        <tr key={s.key}>
                                            <td><input name={`sizes[${s.key}][label]`} defaultValue={s.label} placeholder="Small" className="a-input" /></td>
                                            <td><input name={`sizes[${s.key}][dimensions]`} defaultValue={s.dimensions ?? ''} placeholder="10 × 12" className="a-input" /></td>
                                            <td><input name={`sizes[${s.key}][retail]`} defaultValue={s.retail ?? ''} inputMode="decimal" className="a-input num" /></td>
                                            <td><input name={`sizes[${s.key}][wholesale]`} defaultValue={s.wholesale ?? ''} inputMode="decimal" className="a-input num" /></td>
                                            <td><input name={`sizes[${s.key}][bulk]`} defaultValue={s.bulk ?? ''} inputMode="decimal" className="a-input num" /></td>
                                            <td><button type="button" className="a-btn a-btn-ghost !px-3" onClick={() => sizes.remove(s.key)} aria-label="Remove size">✕</button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <button type="button" className="a-btn a-btn-ghost mt-3" onClick={sizes.add}>+ Add size</button>
                    </section>

                    <section className="a-card p-5">
                        <h2 className="text-[17px] font-bold">Colors</h2>
                        <p className="mt-1 text-[13px] text-ink-soft">For plain bags that come in colors. Customers pick one before adding to their bag. Fabric and Extra ₱ are optional: e.g. “Canvas 1000”, +30 per piece. A photo of that color shows when it’s picked. Leave the name blank for no colors.</p>
                        <div className="mt-4 overflow-x-auto">
                            <table className="a-table min-w-[860px]" id="colors">
                                <thead><tr><th>Color name</th><th>Swatch</th><th>Fabric</th><th>Extra ₱</th><th>Photo (optional)</th><th></th></tr></thead>
                                <tbody>
                                    {colors.rows.map((c) => (
                                        <tr key={c.key}>
                                            <td><input type="hidden" name={`colors[${c.key}][id]`} value={c.id ?? ''} /><input name={`colors[${c.key}][name]`} defaultValue={c.name} placeholder="Red" maxLength={40} className="a-input" /></td>
                                            <td><input type="color" name={`colors[${c.key}][hex]`} defaultValue={c.hex ?? '#ffffff'} className="h-11 w-16 cursor-pointer rounded-lg ring-1 ring-line" aria-label="Swatch color" /></td>
                                            <td><input name={`colors[${c.key}][fabric]`} defaultValue={c.fabric ?? ''} placeholder="Canvas 1600" maxLength={60} className="a-input" /></td>
                                            <td><input name={`colors[${c.key}][price]`} defaultValue={Number(c.price) || ''} inputMode="decimal" placeholder="0" className="a-input num w-20" /></td>
                                            <td>
                                                <div className="flex min-h-11 items-center gap-3">
                                                    {c.thumb && (
                                                        <>
                                                            <img src={c.thumb} alt="" className="size-11 rounded-lg object-cover" />
                                                            <label className="flex items-center gap-1.5 text-[13px]"><input type="checkbox" name={`colors[${c.key}][remove_image]`} value="1" className="size-4" /> Remove</label>
                                                        </>
                                                    )}
                                                    <input type="file" name={`colors[${c.key}][image]`} data-dir="products" accept="image/jpeg,image/png,image/webp" className="block w-full max-w-[220px] text-[13px]" />
                                                </div>
                                            </td>
                                            <td><button type="button" className="a-btn a-btn-ghost !px-3" onClick={() => colors.remove(c.key)} aria-label="Remove color">✕</button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <button type="button" className="a-btn a-btn-ghost mt-3" onClick={colors.add}>+ Add color</button>
                    </section>

                    <section className="a-card p-5">
                        <h2 className="text-[17px] font-bold">Add-ons this product offers</h2>
                        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {addons.map((a) => (
                                <label key={a.id} className="flex items-center gap-2.5 rounded-xl px-3 py-2 ring-1 ring-line">
                                    <input type="checkbox" name="addons" value={a.id} defaultChecked={p.addons.includes(a.id)} className="size-4 accent-[#027361]" /> <span className="flex-1">{a.name}</span><span className="num text-ink-soft">+{money(a.price)}</span>
                                </label>
                            ))}
                            {addons.length === 0 && <p className="text-[14px] text-ink-soft">No add-ons yet. <Link href="/admin/addons/create" className="underline">Create one</Link>.</p>}
                        </div>
                    </section>
                </div>

                <aside className="space-y-4">
                    <section className="a-card space-y-3 p-5">
                        <h2 className="text-[17px] font-bold">Photo</h2>
                        {p.image && (
                            <>
                                <img src={p.image} alt="" className="aspect-square w-full rounded-xl object-cover" />
                                <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" name="remove_image" value="1" className="size-4" /> Remove photo</label>
                            </>
                        )}
                        <input type="file" name="image" data-dir="products" accept="image/jpeg,image/png,image/webp" className="block w-full text-[14px]" />
                        <p className="text-[12.5px] text-ink-soft">Square photos look best. JPG, PNG or WebP.</p>
                    </section>
                    <section className="a-card space-y-3 p-5">
                        <h2 className="text-[17px] font-bold">More photos</h2>
                        <p className="text-[12.5px] text-ink-soft">Shown under the main photo on the product page. Tick a photo to remove it.</p>
                        {p.photos.length > 0 && (
                            <div className="grid grid-cols-3 gap-2">
                                {p.photos.map((photo: Row) => (
                                    <label key={photo.path} className="block text-[12px]">
                                        <img src={photo.thumb} alt="" className="aspect-square w-full rounded-lg object-cover" />
                                        <span className="mt-1 flex items-center gap-1"><input type="checkbox" name="remove_photos" value={photo.path} className="size-3.5" /> Remove</span>
                                    </label>
                                ))}
                            </div>
                        )}
                        <input type="file" name="photos" data-dir="products" multiple accept="image/jpeg,image/png,image/webp" className="block w-full text-[14px]" />
                    </section>
                    <section className="a-card space-y-3 p-5 text-[14px]">
                        <label className="flex items-center gap-2"><input type="checkbox" name="is_active" value="1" defaultChecked={p.is_active} className="size-4 accent-[#027361]" /> Show on the website</label>
                        <label className="flex items-center gap-2"><input type="checkbox" name="is_featured" value="1" defaultChecked={p.is_featured} className="size-4 accent-[#027361]" /> Feature on the home page</label>
                        <label className="flex items-center gap-2"><input type="checkbox" name="embroidery" value="1" defaultChecked={p.embroidery} className="size-4 accent-[#027361]" /> Offer embroidery (₱100–300/pc + program fee)</label>
                        <div><label htmlFor="sort" className="a-label">Order in lists</label><input id="sort" name="sort" type="number" min="0" defaultValue={p.sort ?? 0} className="a-input num" /></div>
                        <button className="a-btn a-btn-primary w-full">{product ? 'Save product' : 'Add product'}</button>
                    </section>
                    {remove && <button form="delete-product" className="text-[13px] text-ink-soft underline hover:text-red">Delete this product</button>}
                </aside>
            </AdminForm>
            {remove && <AdminForm id="delete-product" action={remove} confirm={`Delete ${p.name}?`} />}
        </>
    );
}
