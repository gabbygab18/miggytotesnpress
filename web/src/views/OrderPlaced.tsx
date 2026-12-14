'use client';

import { useRef, useState } from 'react';
import { Link, usePage } from '@/lib/inertia';
import { useInertiaRouter } from '@/lib/inertia';
import type { OrderView, PaymentAccount } from '@/lib/types';
import Invoice from '@/components/Invoice';
import SignAgreement from '@/components/SignAgreement';
import { CheckIcon, CopyIcon, DownloadIcon, MessengerIcon, PrintIcon } from '@/components/Icons';
import { saveInvoicePng } from '@/lib/invoiceExport';
import { copyText, money } from '@/lib/format';

function Step({ n, title, done, children }: any) {
    return (
        <section className="rounded-3xl bg-white p-5 ring-2 ring-line sm:p-7">
            <div className="flex items-center gap-4">
                <span className={`display grid size-11 shrink-0 place-items-center rounded-full text-[22px] text-white ${done ? 'bg-teal' : 'bg-red'}`}>
                    {done ? <CheckIcon className="size-6" /> : n}
                </span>
                <h2 className="text-[19px] leading-snug font-bold">{title}</h2>
            </div>
            <div className="mt-3 text-[15.5px] leading-relaxed text-ink-soft sm:pl-15">{children}</div>
        </section>
    );
}

function CopyButton({ text, label, children, className }: any) {
    const [done, setDone] = useState(false);
    const copy = async () => {
        if (!(await copyText(text))) return;
        setDone(true);
        setTimeout(() => setDone(false), 1800);
    };
    return (
        <button type="button" onClick={copy} className={className} aria-label={label}>
            {children}
            <span className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-bold tracking-wide text-teal uppercase" aria-live="polite">
                {done ? <><CheckIcon className="size-4" /> Copied</> : <><CopyIcon className="size-4" /> Copy</>}
            </span>
        </button>
    );
}

/** One payment channel: name and number to copy, and its QR to scan or save. */
function PayAccount({ account: a }: any) {
    return (
        <li className="flex flex-col rounded-2xl bg-paper p-4 ring-2 ring-line">
            <span className="block text-[12px] font-bold tracking-widest text-ink-soft uppercase">{a.type}</span>
            <span className="block font-bold text-ink">{a.name}</span>
            <CopyButton text={a.number.replace(/[\s-]+/g, '')} label={`Copy ${a.type} number`} className="mt-1 flex w-full items-center justify-between gap-3 text-left">
                <span className="num text-[19px] text-ink">{a.number}</span>
            </CopyButton>
            {a.qr && (
                <div className="mt-3 flex items-end gap-3">
                    <img src={a.qr} alt={`${a.type} QR code for ${a.name}`} width="150" height="150" loading="lazy" className="size-[150px] rounded-xl bg-white" />
                    <a href={a.qr} download={`Miggy-N-Press-${a.type.split(' ')[0]}-QR.png`} className="btn btn-white !min-h-9 !px-3 !text-[12px]">
                        <DownloadIcon className="size-4" /> Save QR
                    </a>
                </div>
            )}
        </li>
    );
}

export default function OrderPlaced({ order, accounts }: { order: OrderView; accounts: PaymentAccount[] }) {
    const router = useInertiaRouter();
    const { store } = usePage().props;
    const pending = order.status === 'pending';
    const cancelled = order.status === 'cancelled';
    const at = order.timeline.findIndex((s) => s.key === order.status);
    const hasDesign = Boolean(order.designLink || order.designFile);

    const message = [
        `Hi Miggy Totes N Press! Here’s my payment for order ${order.reference}.`,
        `Name: ${order.name}`,
        `Amount: ${money(order.balance)}`,
        order.viaShopee ? 'Please send me the Shopee checkout link.' : `Attached: payment screenshot${hasDesign ? '' : ' and my design'}.`,
    ].join('\n');

    const invoiceRef = useRef(null);
    const [saving, setSaving] = useState(null);
    const savePng = async () => {
        setSaving('Saving…');
        try {
            await saveInvoicePng(invoiceRef.current, `Miggy-N-Press-${order.invoice}`);
            setSaving(null);
        } catch (e) {
            setSaving(e?.name === 'AbortError' ? null : 'Couldn’t save the picture. Try Print / save PDF instead.');
        }
    };

    const cancel = () => {
        if (!window.confirm(`Cancel order ${order.reference}? This can’t be undone.`)) return;
        router.post(`/orders/${order.reference}/cancel`, {}, { preserveScroll: true });
    };

    return (
        <>
            <section className={`${cancelled ? 'sheet-deep' : 'sheet-teal'} no-print border-b-2 border-line`}>
                <div className="wrap py-12 text-center">
                    <h1 className="display stack-cream text-[clamp(2.4rem,6vw,4.2rem)]">
                        {cancelled ? 'Order cancelled' : pending ? 'Order received!' : order.statusLabel}
                    </h1>
                    <p className="mx-auto mt-3 max-w-[52ch] text-[17px] text-white/90">
                        {pending
                            ? order.viaShopee
                                ? 'One more step: message us on Messenger for your Shopee checkout link.'
                                : 'One more step: pay, then send your proof of payment and design on Messenger.'
                            : cancelled
                              ? 'Nothing more to do. Message us anytime if you’d like to order again.'
                              : 'We’ll keep this page updated as your order moves along.'}
                    </p>
                    <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-3 border-2 border-line bg-paper px-5 py-2 text-ink">
                        <span className="num display text-[clamp(1.4rem,4vw,2.2rem)]">{order.reference}</span>
                        <CopyButton text={order.reference} label="Copy order number" className="flex items-center" />
                    </div>
                    {!cancelled && (
                        <p className="mt-4 text-[18px] text-white">
                            {order.amountPaid > 0 ? 'Balance' : 'Amount to pay'} <strong className="num display text-[28px] text-mustard">{money(order.balance)}</strong>
                        </p>
                    )}
                </div>
            </section>

            <section className="sheet-paper py-12">
                <div className="wrap max-w-[880px]">
                    {!pending && !cancelled && (
                        <ol className="no-print mb-10 grid gap-2 sm:grid-cols-5">
                            {order.timeline.map((s, i) => (
                                <li
                                    key={s.key}
                                    aria-current={i === at ? 'step' : undefined}
                                    className={`rounded-2xl px-4 py-3 text-[14px] font-bold ring-2 ${i < at ? 'bg-teal text-white ring-teal' : i === at ? 'bg-red text-white ring-ink' : 'bg-white text-ink-soft ring-line'}`}
                                >
                                    {s.label}
                                </li>
                            ))}
                        </ol>
                    )}

                    {!cancelled && order.balance > 0 && (
                        <div className="no-print space-y-4">
                            <Step n="1" title="Your order was sent" done>
                                We have your items, quantities and details. You can still cancel below until you pay.
                            </Step>
                            <Step n="2" title="Sign the order agreement" done={Boolean(order.signedAt)}>
                                <SignAgreement order={order} />
                            </Step>
                            {order.viaShopee ? (
                                <Step n="3" title="Pay through Shopee">
                                    We’ll send you a Shopee checkout link for {money(order.balance)} on Messenger. Pay and choose shipping there; Shopee holds your payment until you get your order.
                                    {store.shopee && (
                                        <div className="mt-4">
                                            <a href={store.shopee} target="_blank" rel="noopener noreferrer" className="btn btn-white">See our Shopee shop</a>
                                        </div>
                                    )}
                                </Step>
                            ) : (
                                <Step n="3" title="Pay by GCash, Maya or bank transfer">
                                    {store.paymentNote}
                                    {accounts.length > 0 ? (
                                        <>
                                            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                                                {accounts.map((a) => <PayAccount key={`${a.type}-${a.number}`} account={a} />)}
                                            </ul>
                                            {accounts.some((a) => a.qr) && (
                                                <p className="mt-4 text-[14px]">
                                                    On your phone: tap <strong>Save QR</strong>, open GCash, Maya or your bank app, choose <strong>Scan QR</strong>, then <strong>Upload QR</strong> and pick the saved picture.{' '}
                                                    <a href="/images/pay/payment-channels.jpg" download="Miggy-N-Press-payment-channels.jpg" className="font-bold text-teal underline">Save all payment channels</a>
                                                </p>
                                            )}
                                        </>
                                    ) : (
                                        <p className="mt-3">Message us for our payment details.</p>
                                    )}
                                </Step>
                            )}
                            <Step n="4" title="Save your invoice">
                                Save it as a picture to your phone or computer, or print it (choose “Save as PDF” to keep a PDF).
                                <div className="mt-4 flex flex-wrap gap-3">
                                    <button type="button" onClick={savePng} disabled={saving === 'Saving…'} className="btn btn-teal">
                                        <DownloadIcon className="size-5" /> Save as picture (PNG)
                                    </button>
                                    <button type="button" onClick={() => window.print()} className="btn btn-white">
                                        <PrintIcon className="size-5" /> Print / save PDF
                                    </button>
                                </div>
                                {saving && <p role="status" className="mt-2 text-[13px]">{saving}</p>}
                            </Step>
                            <Step n="5" title={order.viaShopee ? 'Message us for your Shopee link' : 'Send proof & design on Messenger'}>
                                {order.viaShopee
                                    ? `We’ll copy a message with your order number. Paste it${hasDesign ? '' : ' and attach your design file'}, and we’ll reply with your Shopee link.`
                                    : `We’ll copy a message with your order number. Paste it, then attach your payment screenshot${hasDesign ? '' : ' and your design file'}.`}
                                {store.messenger ? (
                                    <div>
                                        <a href={store.messenger} target="_blank" rel="noopener noreferrer" onClick={() => copyText(message)} className="btn btn-teal btn-lg mt-4">
                                            <MessengerIcon className="size-6" /> Open Messenger & send
                                        </a>
                                    </div>
                                ) : (
                                    <p className="mt-3">Send them to our Facebook page.</p>
                                )}
                            </Step>
                        </div>
                    )}

                    {!cancelled && order.balance <= 0 && (
                        <div className="no-print">
                            <Step n="✎" title="Order agreement" done={Boolean(order.signedAt)}>
                                <SignAgreement order={order} />
                            </Step>
                        </div>
                    )}

                    {order.cancellable && (
                        <p className="no-print mt-6 text-center text-[15px] text-ink-soft">
                            Changed your mind?{' '}
                            <button type="button" onClick={cancel} className="font-bold text-red underline">Cancel this order</button>
                        </p>
                    )}

                    <h2 className="no-print mt-12 mb-5 text-center text-[13px] font-bold tracking-[0.24em] text-ink-soft uppercase">Your invoice</h2>
                    <Invoice order={order} ref={invoiceRef} />

                    <div className="no-print mt-10 flex flex-wrap justify-center gap-4">
                        <button type="button" onClick={savePng} disabled={saving === 'Saving…'} className="btn btn-white"><DownloadIcon className="size-5" /> Save invoice (PNG)</button>
                        <Link href="/my-order" className="btn btn-white">My orders</Link>
                        <Link href="/products" className="btn btn-teal">Keep shopping</Link>
                    </div>
                </div>
            </section>
        </>
    );
}
