'use client';

import { useEffect, useMemo, useState } from 'react';
import { Link, useForm } from '@/lib/inertia';
import { ProductImage } from '@/components/ProductArt';
import QtyInput from '@/components/QtyInput';
import { BackIcon, BagIcon, TrashIcon } from '@/components/Icons';
import { lineLabel, useBag } from '@/lib/bag';
import { uploadDesign } from '@/lib/uploadDesign';
import { money, plural, pesos, readStore, writeStore } from '@/lib/format';
import { TIER_LABEL, lineTotal, tierFor, unitPrice } from '@/lib/pricing';

const SAVED = 'miggy-customer-v1';
const REMEMBER = ['customer_name', 'company', 'phone', 'email', 'facebook_name', 'fulfilment', 'address'];
const MAX_DESIGN_MB = 25;

// What happens after the order, per pick-up or delivery choice.
const FULFILMENT_HINT: Record<string, string> = {
    pickup: 'Free. We’ll message you when your order is ready.',
    delivery: 'We book a Lalamove when your order is ready. You pay the delivery fee.',
    shopee: 'We send you a Shopee checkout link for your order. Pay and ship through Shopee.',
};
const FULFILMENT_SUMMARY = { pickup: 'Free pick-up', delivery: 'Lalamove fee paid by you', shopee: 'Through Shopee' };

function Block({ step, title, children }: any) {
    return (
        <section className="rounded-3xl bg-white p-5 ring-2 ring-line sm:p-7">
            <div className="mb-5 flex items-center gap-3">
                <span className="display grid size-10 place-items-center rounded-full bg-red text-[20px] text-white">{step}</span>
                <h2 className="text-[20px] font-bold">{title}</h2>
            </div>
            {children}
        </section>
    );
}

function Field({ form, name, label, optional, hint, className = '', as = 'input', ...input }: any) {
    const Tag = as;
    const error = form.errors[name];
    const id = `f-${name}`;
    return (
        <div className={className}>
            <label htmlFor={id} className="label">
                {label} {optional && <span className="font-normal text-ink-soft">(optional)</span>}
            </label>
            <Tag
                id={id}
                name={name}
                value={form.data[name] ?? ''}
                onChange={(e) => form.setData(name, e.target.value)}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
                className="field"
                {...input}
            />
            {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-ink-soft">{hint}</p>}
            {error && <p id={`${id}-err`} className="error">{error}</p>}
        </div>
    );
}

function Line({ line, bag }: any) {
    const unit = unitPrice(line.size, line.qty, line.addons, line.color, line.embroidery);
    return (
        <li className="grid grid-cols-[56px_1fr] gap-3 py-4">
            <div className="self-start overflow-hidden rounded-xl"><ProductImage product={line.product} /></div>
            <div className="min-w-0">
                <div className="flex items-start justify-between gap-2">
                    <p className="leading-snug font-bold">{line.product.name}</p>
                    <button type="button" onClick={() => bag.remove(line.key)} className="-mt-1 grid size-8 shrink-0 place-items-center rounded-full text-ink-soft hover:text-red" aria-label={`Remove ${line.product.name}`}>
                        <TrashIcon className="size-4" />
                    </button>
                </div>
                <p className="text-[13px] text-ink-soft">{lineLabel(line)}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <QtyInput size="sm" value={line.qty} onChange={(n) => bag.setQty(line.key, n)} label={line.product.name} min={line.product.minQty} />
                    <span className="num text-right">
                        <span className="block font-bold">{money(lineTotal(line))}</span>
                        <span className="text-[12px] text-ink-soft">{TIER_LABEL[tierFor(line.qty)]} · {pesos(unit)}/pc</span>
                    </span>
                </div>
            </div>
        </li>
    );
}

export default function Checkout({ fresh, fulfilment }: any) {
    const bag = useBag();
    const [remember, setRemember] = useState(true);
    const [changed, setChanged] = useState([]);

    // Fold today's prices into the bag and say what moved.
    useEffect(() => {
        if (!fresh || !bag.ready) return;
        const moved = bag.lines
            .filter((l) => {
                const f = fresh[l.size.id];
                const c = f?.colors.find((x) => x.id === l.color?.id);
                return !f || ['retail', 'wholesale', 'bulk'].some((k) => f[k] !== l.size[k]) || (c && c.price !== (l.color.price ?? 0));
            })
            .map((l) => l.product.name);
        setChanged([...new Set(moved)]);
        bag.refresh(fresh);
    }, [fresh, bag.ready]); // eslint-disable-line react-hooks/exhaustive-deps

    const form = useForm({
        customer_name: '',
        company: '',
        phone: '',
        email: '',
        facebook_name: '',
        fulfilment: 'pickup',
        address: '',
        needed_by: '',
        design_link: '',
        design_file: null,
        notes: '',
        company_website: '',
    });

    useEffect(() => {
        const saved = readStore(SAVED, null);
        if (saved) form.setData((d) => ({ ...d, ...saved }));
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const itemErrors = useMemo(
        () => [...new Set(Object.entries(form.errors).filter(([k]) => k.startsWith('items')).map(([, v]) => v))],
        [form.errors],
    );
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

    const [uploading, setUploading] = useState(false);
    const submit = async (e) => {
        e.preventDefault();
        if (remember) writeStore(SAVED, Object.fromEntries(REMEMBER.map((k) => [k, form.data[k]])));
        // The PNG goes straight to private storage first; the order then names it.
        let design_path = null;
        if (form.data.design_file) {
            setUploading(true);
            const up = await uploadDesign(form.data.design_file);
            setUploading(false);
            if ('error' in up) {
                form.setError('design_file', up.error);
                document.getElementById('f-design_file')?.scrollIntoView({ block: 'center' });
                return;
            }
            design_path = up.path;
        }
        form.transform(({ design_file, ...d }) => ({
            ...d,
            design_path,
            items: bag.lines.map((l) => ({ size_id: l.size.id, color_id: l.color?.id ?? null, quantity: l.qty, addon_ids: l.addons.map((a) => a.id), addon_inches: Object.fromEntries(l.addons.filter((a) => a.perInch).map((a) => [a.id, a.inches])), embroidery: l.embroidery ?? null })),
        }));
        form.post('/orders', {
            preserveScroll: true,
            onSuccess: () => bag.clear(),
            onError: (errors) =>
                requestAnimationFrame(() => {
                    const first = Object.keys(errors)[0] ?? '';
                    const el = (first.startsWith('items') ? document.querySelector('[data-form-error]') : document.getElementById(`f-${first}`)) as HTMLElement | null;
                    el?.scrollIntoView({ block: 'center' });
                    if (el?.matches('input, textarea')) el.focus({ preventScroll: true });
                }),
        });
    };

    if (!bag.ready) return <section className="min-h-[60vh]" aria-busy="true" />;

    if (bag.lines.length === 0) {
        return (
            <section className="sheet-paper py-24">
                <div className="wrap flex max-w-xl flex-col items-center text-center">
                    <div className="sticker grid size-28 place-items-center" style={{ '--tilt': '-6deg' }}>
                        <BagIcon className="size-14 text-red" />
                    </div>
                    <h1 className="display mt-6 text-[44px]">Your bag is empty</h1>
                    <p className="mt-2 text-ink-soft">Add products first, then come back here to check out.</p>
                    <Link href="/products" className="btn btn-teal mt-6">Browse products</Link>
                </div>
            </section>
        );
    }

    return (
        <section className="sheet-paper pb-16">
            <div className="wrap pt-8">
                <Link href="/products" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-ink-soft hover:text-red">
                    <BackIcon className="size-5" /> Keep shopping
                </Link>
                <h1 className="display stack-red mt-3 text-[clamp(2.6rem,5vw,3.8rem)]">Checkout</h1>
                <p className="mt-2 max-w-[62ch] text-[16px] leading-relaxed text-ink-soft">
                    Nothing is charged here. Placing your order gives you an order number, where to pay (GCash, Maya, bank or Shopee), and your invoice to send on Messenger with your design.
                </p>

                <form onSubmit={submit} noValidate className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-8">
                    <div className="space-y-5">
                        {itemErrors.length > 0 && (
                            <div data-form-error role="alert" className="rounded-2xl bg-red px-4 py-3 font-semibold text-white">
                                {itemErrors.map((m) => <p key={m}>{m}</p>)}
                            </div>
                        )}
                        <Block step="1" title="Your details">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field form={form} name="customer_name" label="Full name" autoComplete="name" required className="sm:col-span-2" />
                                <Field form={form} name="company" label="Company / school / office" autoComplete="organization" optional className="sm:col-span-2" hint="For the invoice, if you’re ordering for an organization." />
                                <Field form={form} name="phone" label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" placeholder="0917 123 4567" required hint="To confirm your order and find it later." />
                                <Field form={form} name="facebook_name" label="Facebook name" autoComplete="off" optional hint="So we can match your Messenger chat." />
                                <Field form={form} name="email" label="Email" type="email" autoComplete="email" optional className="sm:col-span-2" />
                            </div>
                        </Block>

                        <Block step="2" title="Pick-up or delivery">
                            <fieldset>
                                <legend className="sr-only">Pick-up or delivery</legend>
                                <div className="grid gap-2 sm:grid-cols-3">
                                    {Object.entries(fulfilment as Record<string, string>).map(([value, title]) => (
                                        <label key={value} className={`flex cursor-pointer items-start gap-3 rounded-2xl px-4 py-3.5 ring-2 transition-colors ${form.data.fulfilment === value ? 'bg-mustard-soft ring-ink' : 'ring-line hover:ring-ink-soft'}`}>
                                            <input type="radio" name="fulfilment" value={value} checked={form.data.fulfilment === value} onChange={() => form.setData('fulfilment', value)} className="mt-1 size-4 shrink-0 accent-[#027361]" />
                                            <span>
                                                <span className="block font-semibold">{title}</span>
                                                {FULFILMENT_HINT[value] && <span className="mt-1 block text-[13px] leading-snug text-ink-soft">{FULFILMENT_HINT[value]}</span>}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </fieldset>
                            {form.data.fulfilment === 'delivery' && (
                                <Field form={form} name="address" label="Delivery address (for Lalamove)" as="textarea" rows={3} autoComplete="street-address" className="mt-4" placeholder="House no., street, barangay, city, province" />
                            )}
                            <Field form={form} name="needed_by" label="When do you need it?" type="date" min={today} optional className="mt-4 max-w-xs" hint="Your event date or deadline. We’ll confirm if we can make it." />
                        </Block>

                        <Block step="3" title="Your design">
                            <div>
                                <label htmlFor="f-design_file" className="label">
                                    Upload your design <span className="font-normal text-ink-soft">(optional)</span>
                                </label>
                                <input
                                    id="f-design_file"
                                    type="file"
                                    accept="image/png"
                                    onChange={(e) => form.setData('design_file', e.target.files[0] ?? null)}
                                    aria-invalid={form.errors.design_file ? 'true' : undefined}
                                    aria-describedby={form.errors.design_file ? 'f-design_file-err' : 'f-design_file-hint'}
                                    className="field cursor-pointer file:mr-3 file:cursor-pointer file:border-2 file:border-line file:bg-paper file:px-3 file:py-1.5 file:font-sans file:text-[12.5px] file:tracking-[0.08em] file:text-ink file:uppercase"
                                />
                                {form.errors.design_file ? (
                                    <p id="f-design_file-err" className="error">{form.errors.design_file}</p>
                                ) : (
                                    <p id="f-design_file-hint" className="mt-1.5 text-[13px] text-ink-soft">
                                        PNG format, best if high resolution with a transparent background. Up to {MAX_DESIGN_MB} MB.
                                    </p>
                                )}
                                {uploading && <p role="status" className="mt-2 text-[13px] text-ink-soft">Uploading your design…</p>}
                            </div>
                            <Field form={form} name="design_link" label="Or paste a link to your design" type="url" inputMode="url" placeholder="https://drive.google.com/…" optional className="mt-4" hint="Google Drive, Canva or Dropbox link. Or send the file on Messenger after ordering." />
                            <Field form={form} name="notes" label="Notes" as="textarea" rows={3} optional className="mt-4" placeholder="Colors, print position, names per piece, packaging…" />
                            <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.data.company_website} onChange={(e) => form.setData('company_website', e.target.value)} />
                            <label className="mt-4 flex items-center gap-2.5 text-[15px] text-ink-soft">
                                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-[#027361]" />
                                Remember my details on this device
                            </label>
                        </Block>
                    </div>

                    <div className="space-y-4 lg:sticky lg:top-[100px]">
                        <div className="sticker !p-5 sm:!p-6" style={{ '--tilt': '0deg' }}>
                            <div className="flex items-baseline justify-between border-b-2 border-line pb-3">
                                <h2 className="display text-[28px]">Your order</h2>
                                <span className="text-[14px] text-ink-soft">{plural(bag.pieces, 'pc')}</span>
                            </div>
                            {changed.length > 0 && (
                                <p role="status" className="mt-3 rounded-2xl bg-mustard-soft px-3.5 py-2.5 text-[13.5px] leading-snug">
                                    Updated since you added: {changed.join(', ')}. Your bag shows today’s prices.
                                </p>
                            )}
                            <ul className="divide-y-2 divide-line">
                                {bag.lines.map((l) => <Line key={l.key} line={l} bag={bag} />)}
                            </ul>
                            <dl className="space-y-1.5 border-t-2 border-line pt-3 text-[14.5px]">
                                <div className="flex justify-between">
                                    <dt className="text-ink-soft">Delivery</dt>
                                    <dd className="text-ink-soft">{FULFILMENT_SUMMARY[form.data.fulfilment] ?? ''}</dd>
                                </div>
                                <div className="flex items-baseline justify-between border-t-2 border-line pt-2">
                                    <dt className="font-bold">Amount to pay</dt>
                                    <dd className="num display text-[30px] leading-none text-red">{money(bag.subtotal)}</dd>
                                </div>
                            </dl>
                        </div>
                        <button type="submit" disabled={form.processing || uploading} className="btn btn-teal btn-lg w-full">
                            {uploading ? 'Uploading your design…' : form.processing ? 'Placing your order…' : 'Place order'}
                        </button>
                        <p className="text-center text-[13px] text-ink-soft">By placing your order you agree to our <Link href="/terms" target="_blank" className="font-bold text-teal underline">terms and conditions</Link>. You can cancel on the next page until you pay.</p>
                    </div>
                </form>
            </div>
        </section>
    );
}
