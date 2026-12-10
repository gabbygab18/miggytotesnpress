'use client';

import { Link, useForm } from '@/lib/inertia';
import { money } from '@/lib/format';

export default function MyOrder({ orders }: any) {
    const form = useForm({ reference: '', phone: '' });
    const submit = (e) => {
        e.preventDefault();
        form.post('/my-order', { preserveScroll: true });
    };
    return (
        <section className="sheet-paper min-h-[60vh] py-14">
            <div className="wrap grid max-w-[1000px] items-start gap-10 md:grid-cols-2">
                <div>
                    <h1 className="display stack-red text-[clamp(2.6rem,5vw,3.8rem)]">My order</h1>
                    <p className="mt-3 text-[17px] text-ink-soft">Find an order with its number and the mobile number you ordered with.</p>
                    <form onSubmit={submit} noValidate className="sticker mt-8 space-y-4 !p-6" style={{ '--tilt': '-0.5deg' }}>
                        <div>
                            <label htmlFor="ref" className="label">Order number</label>
                            <input
                                id="ref"
                                value={form.data.reference}
                                onChange={(e) => form.setData('reference', e.target.value)}
                                placeholder="MNP-261204-7KQ3M"
                                autoCapitalize="characters"
                                className="field num uppercase"
                                aria-invalid={form.errors.reference ? 'true' : undefined}
                                aria-describedby={form.errors.reference ? 'ref-err' : undefined}
                            />
                            {form.errors.reference && <p id="ref-err" className="error">{form.errors.reference}</p>}
                        </div>
                        <div>
                            <label htmlFor="phone" className="label">Mobile number</label>
                            <input
                                id="phone"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                value={form.data.phone}
                                onChange={(e) => form.setData('phone', e.target.value)}
                                placeholder="0917 123 4567"
                                className="field"
                                aria-invalid={form.errors.phone ? 'true' : undefined}
                                aria-describedby={form.errors.phone ? 'phone-err' : undefined}
                            />
                            {form.errors.phone && <p id="phone-err" className="error">{form.errors.phone}</p>}
                        </div>
                        <button type="submit" disabled={form.processing} className="btn btn-teal w-full">{form.processing ? 'Finding…' : 'Find my order'}</button>
                    </form>
                </div>
                <div>
                    <h2 className="text-[20px] font-bold">On this device</h2>
                    {orders.length ? (
                        <ul className="mt-4 space-y-3">
                            {orders.map((o) => (
                                <li key={o.reference}>
                                    <Link href={o.url} className="sticker peel flex items-center justify-between gap-3 px-5 py-4" style={{ '--tilt': '0.5deg' }}>
                                        <span>
                                            <span className="num block font-bold">{o.reference}</span>
                                            <span className="text-[14px] text-ink-soft">{o.placedAt} · {o.pieces} pcs · {o.label}</span>
                                        </span>
                                        <span className="num display text-[22px] text-red">{money(o.balance)}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-3 text-ink-soft">Orders you place or look up here will show on this device.</p>
                    )}
                </div>
            </div>
        </section>
    );
}
