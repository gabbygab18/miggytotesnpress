'use client';

import { useForm, usePage } from '@/lib/inertia';
import { ClockIcon, FacebookIcon, MessengerIcon, PhoneIcon, PinIcon, StoreIcon, CheckIcon } from '@/components/Icons';

export function Field({ form, name, label, optional, as = 'input', ...input }: any) {
    const Tag = as;
    const error = form.errors[name];
    return (
        <div>
            <label htmlFor={`f-${name}`} className="label">
                {label} {optional && <span className="font-normal text-ink-soft">(optional)</span>}
            </label>
            <Tag id={`f-${name}`} value={form.data[name]} onChange={(e) => form.setData(name, e.target.value)} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `f-${name}-err` : undefined} className="field" {...input} />
            {error && <p id={`f-${name}-err`} className="error">{error}</p>}
        </div>
    );
}

export default function Contact({ subject }: any) {
    const { store, flash } = usePage().props;
    const form = useForm({ name: '', phone: '', email: '', subject: subject ?? '', message: '', company_website: '' });
    const submit = (e) => {
        e.preventDefault();
        form.post('/inquiries', { preserveScroll: true, onSuccess: () => form.reset() });
    };
    const tel = store.phone?.replace(/[^0-9+]/g, '');

    return (
        <>
            <section className="sheet-paper border-b-2 border-line">
                <div className="wrap pt-12 pb-12">
                    <h1 className="display stack-red text-[clamp(2.6rem,6vw,4.6rem)]">Let’s talk souvenirs.</h1>
                    <p className="mt-3 max-w-[56ch] text-[18px] text-ink-soft">Ask for a quote, send your design, or check on an order. Messenger is the fastest way to reach us.</p>
                </div>
            </section>

            <section className="sheet-paper py-14">
                <div className="wrap grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]">
                    <div className="space-y-4">
                        {store.messenger && (
                            <a href={store.messenger} target="_blank" rel="noopener noreferrer" className="sticker peel flex items-center gap-4 px-5 py-4" style={{ '--tilt': '-1deg' }}>
                                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-blue text-white"><MessengerIcon className="size-6" /></span>
                                <span><span className="block text-[18px] font-bold">Message us on Messenger</span><span className="text-ink-soft">Fastest replies</span></span>
                            </a>
                        )}
                        {store.phone && (
                            <a href={`tel:${tel}`} className="sticker peel flex items-center gap-4 px-5 py-4" style={{ '--tilt': '1deg' }}>
                                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-red text-white"><PhoneIcon className="size-6" /></span>
                                <span><span className="block text-[18px] font-bold">Call or text</span><span className="num text-ink-soft">{store.phone}</span></span>
                            </a>
                        )}
                        <div className="flex gap-3">
                            {store.facebook && <a href={store.facebook} target="_blank" rel="noopener noreferrer" className="btn btn-white flex-1"><FacebookIcon className="size-5 text-blue" /> Facebook</a>}
                            {store.shopee && <a href={store.shopee} target="_blank" rel="noopener noreferrer" className="btn btn-white flex-1"><StoreIcon className="size-5 text-red" /> Shopee</a>}
                        </div>
                        <div className="rounded-3xl bg-white p-5 ring-2 ring-line">
                            <ul className="space-y-3 text-[15.5px]">
                                {store.address && <li className="flex gap-3"><PinIcon className="mt-0.5 size-5 shrink-0 text-red" /><span><strong className="block">Miggy Totes N Press</strong>{store.address}</span></li>}
                                {store.hours && <li className="flex gap-3"><ClockIcon className="mt-0.5 size-5 shrink-0 text-red" />{store.hours}</li>}
                            </ul>
                            {store.mapQuery && (
                                <iframe
                                    title="Map to Miggy Totes N Press"
                                    src={`https://www.google.com/maps?q=${encodeURIComponent(store.mapQuery)}&output=embed`}
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    className="mt-4 aspect-[4/3] w-full rounded-2xl border-0"
                                />
                            )}
                        </div>
                    </div>

                    <form onSubmit={submit} noValidate className="sticker !p-6 sm:!p-8" style={{ '--tilt': '0.5deg' }}>
                        <h2 className="display stack-red text-[36px]">Send an inquiry</h2>
                        <p className="mt-1 text-ink-soft">Tell us the item, how many pieces, and when you need them.</p>
                        {flash.inquirySent && (
                            <p role="status" className="mt-5 flex items-center gap-2 rounded-2xl bg-teal px-4 py-3 font-semibold text-white">
                                <CheckIcon className="size-5" /> Sent! We’ll get back to you soon.
                            </p>
                        )}
                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2"><Field form={form} name="name" label="Your name" autoComplete="name" required /></div>
                            <Field form={form} name="phone" label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" placeholder="0917 123 4567" />
                            <Field form={form} name="email" label="Email" type="email" autoComplete="email" optional />
                            <div className="sm:col-span-2"><Field form={form} name="subject" label="About" placeholder="e.g. 200 tote bags for a seminar" optional /></div>
                            <div className="sm:col-span-2"><Field form={form} name="message" label="Message" as="textarea" rows={5} required /></div>
                        </div>
                        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.data.company_website} onChange={(e) => form.setData('company_website', e.target.value)} />
                        <button type="submit" disabled={form.processing} className="btn btn-teal btn-lg mt-6 w-full">{form.processing ? 'Sending…' : 'Send inquiry'}</button>
                    </form>
                </div>
            </section>
        </>
    );
}
