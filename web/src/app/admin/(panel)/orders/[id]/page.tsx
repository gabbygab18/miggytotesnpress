import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { db, must } from '@/lib/supabase';
import { FULFILMENT, manila, orderBalance, orderTotal, statusLabel, STATUS_LABELS } from '@/lib/shop';
import { orderLinkSignature } from '@/lib/access';
import { money, number } from '@/lib/format';
import type { Params } from '@/lib/page';
import { deleteOrder, updateOrder } from '@/app/admin/actions';
import { AdminPage, listTime } from '@/components/admin/Page';
import { AdminForm, CopyButton } from '@/components/admin/ui';

type Row = Record<string, any>;

export default async function Page({ params }: Params<{ id: string }>) {
    await requireAdmin();
    const { id } = await params;
    if (!/^\d+$/.test(id)) notFound();
    const order = must(await db().from('orders').select('*, items:order_items(*)').eq('id', id).maybeSingle()) as Row | null;
    if (!order) notFound();
    if (!order.is_read) must(await db().from('orders').update({ is_read: true }).eq('id', order.id));

    const items: Row[] = [...order.items].sort((a, b) => a.id - b.id);
    const total = orderTotal(order);
    const balance = orderBalance(order);
    const tel = order.phone.replace(/[^0-9+]/g, '');
    // Signed: opens the customer's order page without the phone lookup.
    const customerLink = `${process.env.NEXT_PUBLIC_SITE_URL}/orders/${order.reference}/view?signature=${orderLinkSignature(order.reference)}`;
    const message = [
        `Hi ${order.customer_name.split(' ')[0]}! This is Miggy Totes N Press.`,
        `Here's your order ${order.reference}.`,
        `Total: ${money(total)}${Number(order.shipping_fee) > 0 ? ` (incl. ${money(order.shipping_fee)} delivery)` : ''}`,
        Number(order.amount_paid) > 0 ? `Paid: ${money(order.amount_paid)}` : null,
        `Balance: ${money(balance)}`,
        '',
        'Your order, invoice and payment details:',
        customerLink,
    ]
        .filter((line) => line !== null)
        .join('\n');
    const placed = `${manila(order.created_at, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} · ${manila(order.created_at, { hour: 'numeric', minute: '2-digit' })}`;

    return (
        <AdminPage
            title={order.reference}
            sub={`${placed} · ${number(order.item_count)} pcs`}
            actions={<span className={`a-pill a-pill-${order.status} !text-[14px]`}>{statusLabel(order.status)}</span>}
        >
            <div className="grid items-start gap-6 xl:grid-cols-[1fr_360px]">
                <div className="min-w-0 space-y-6">
                    <section className="a-card overflow-x-auto">
                        <table className="a-table min-w-[620px]">
                            <thead><tr><th>Item</th><th>Tier</th><th className="text-right">Qty</th><th className="text-right">Per piece</th><th className="text-right">Total</th></tr></thead>
                            <tbody>
                                {items.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <strong>{item.name}</strong><span className="block text-[13px] text-ink-soft">{item.size}</span>
                                            {item.addons?.length > 0 && <span className="block text-[13px] text-teal">+ {item.addons.map((a: Row) => `${a.name} (${money(a.price)})`).join(', ')}</span>}
                                        </td>
                                        <td>{item.tier.charAt(0).toUpperCase() + item.tier.slice(1)}</td>
                                        <td className="num text-right text-[16px]">{number(item.quantity)}</td>
                                        <td className="num text-right">{money(item.unit_price)}</td>
                                        <td className="num text-right font-semibold">{money(item.line_total)}</td>
                                    </tr>
                                ))}
                                <tr><td colSpan={4} className="text-right">Subtotal</td><td className="num text-right">{money(order.subtotal)}</td></tr>
                                <tr><td colSpan={4} className="text-right">Delivery fee</td><td className="num text-right">{money(order.shipping_fee)}</td></tr>
                                {Number(order.discount) > 0 && <tr><td colSpan={4} className="text-right text-red">Discount</td><td className="num text-right text-red">− {money(order.discount)}</td></tr>}
                                <tr><td colSpan={4} className="text-right text-[#1b5a2c]">Paid so far</td><td className="num text-right text-[#1b5a2c]">− {money(order.amount_paid)}</td></tr>
                                <tr><td colSpan={4} className="text-right font-bold">Balance due</td><td className="num text-right text-[18px] font-bold">{money(balance)}</td></tr>
                            </tbody>
                        </table>
                    </section>

                    <section className="a-card space-y-3 p-5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h2 className="text-[17px] font-bold">Send to customer</h2>
                            <a href={customerLink} target="_blank" rel="noopener" className="text-[13px] font-semibold text-teal underline">Preview what they see</a>
                        </div>
                        <p className="text-[13px] text-ink-soft">Copy and paste in Messenger{order.facebook_name ? ` to ${order.facebook_name}` : ''}. The link opens their order page (invoice, balance, payment accounts). Save payment and delivery fee first so the numbers are current.</p>
                        {/* key: a saved payment re-renders the page with the new numbers */}
                        <textarea key={message} id="send-message" readOnly rows={8} className="a-input !text-[13.5px]" defaultValue={message} />
                        <div className="flex flex-wrap gap-2">
                            <CopyButton text={message} label="Copy message" copied="Copied ✓" />
                            {order.email && (
                                <a className="a-btn a-btn-ghost" href={`mailto:${order.email}?subject=${encodeURIComponent(`Your Miggy Totes N Press order ${order.reference}`)}&body=${encodeURIComponent(message)}`}>Email {order.email}</a>
                            )}
                        </div>
                    </section>
                </div>

                <aside className="space-y-4">
                    <div className="a-card space-y-3 p-5 text-[14px] leading-relaxed">
                        <div>
                            <div className="text-[18px] font-bold">{order.customer_name}</div>
                            {order.company && <div className="text-ink-soft">{order.company}</div>}
                            <a href={`tel:${tel}`} className="num text-[18px] font-semibold text-red">{order.phone}</a>
                            {order.facebook_name && <div>Facebook: {order.facebook_name}</div>}
                            {order.email && <div><a href={`mailto:${order.email}`} className="underline">{order.email}</a></div>}
                        </div>
                        <div className="border-t border-line pt-3">
                            <span className="a-label !mb-0">Fulfilment</span>{FULFILMENT[order.fulfilment] ?? order.fulfilment}
                            {order.address && <><br />{order.address}</>}
                        </div>
                        {order.needed_by && (
                            <div className="border-t border-line pt-3"><span className="a-label !mb-0">Needed by</span>{manila(`${order.needed_by}T12:00:00+08:00`, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</div>
                        )}
                        {order.design_link && (
                            <div className="border-t border-line pt-3"><span className="a-label !mb-0">Design file</span><a href={order.design_link} target="_blank" rel="noopener noreferrer" className="break-all text-teal underline">{order.design_link}</a></div>
                        )}
                        {order.design_file && (
                            <div className="border-t border-line pt-3"><span className="a-label !mb-0">Uploaded design (PNG)</span><a href={`/admin/orders/${order.id}/design`} className="text-teal underline">Download design</a></div>
                        )}
                        <div className="border-t border-line pt-3">
                            <span className="a-label !mb-0">Order agreement</span>
                            {order.agreement_signed_at ? (
                                <>
                                    <strong className="text-[#1b5a2c]">Signed ✓</strong> by {order.agreement_name}, {listTime(order.agreement_signed_at)}
                                    {order.no_photos && <><br /><strong className="text-red">Do not post this order.</strong></>}
                                    <br /><a href={`/orders/${order.reference}/agreement`} target="_blank" className="text-teal underline">View / download PDF</a>
                                </>
                            ) : (
                                <span className="text-ink-soft">Not signed yet</span>
                            )}
                        </div>
                        {order.notes && <div className="border-t border-line pt-3"><span className="a-label !mb-0">Customer notes</span><p className="whitespace-pre-line">{order.notes}</p></div>}
                    </div>

                    {/* key: remount after a save so the fields show what was stored */}
                    <AdminForm key={order.updated_at} action={updateOrder.bind(null, order.id)} className="a-card grid grid-cols-6 gap-3 p-5">
                        <h2 className="col-span-6 text-[17px] font-bold">Payment & status</h2>
                        <div className="col-span-6">
                            <label htmlFor="status" className="a-label">Status</label>
                            <select id="status" name="status" defaultValue={order.status} className="a-input">
                                {Object.entries(STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                            </select>
                        </div>
                        <div className="col-span-2"><label htmlFor="amount_paid" className="a-label">Paid (₱)</label><input id="amount_paid" name="amount_paid" inputMode="decimal" defaultValue={order.amount_paid} className="a-input num text-right" /></div>
                        <div className="col-span-2"><label htmlFor="shipping_fee" className="a-label">Delivery (₱)</label><input id="shipping_fee" name="shipping_fee" inputMode="decimal" defaultValue={order.shipping_fee} className="a-input num text-right" /></div>
                        <div className="col-span-2"><label htmlFor="discount" className="a-label">Discount (₱)</label><input id="discount" name="discount" inputMode="decimal" defaultValue={order.discount} className="a-input num text-right" /></div>
                        <div className="col-span-6"><label htmlFor="staff_notes" className="a-label">Staff notes <span className="font-normal text-ink-soft">(private)</span></label><textarea id="staff_notes" name="staff_notes" rows={3} defaultValue={order.staff_notes ?? ''} className="a-input" /></div>
                        <button className="a-btn a-btn-primary col-span-6">Save</button>
                    </AdminForm>

                    <AdminForm action={deleteOrder.bind(null, order.id)} confirm={`Delete ${order.reference} for good?`}>
                        <button className="text-[13px] text-ink-soft underline hover:text-red">Delete this order</button>
                    </AdminForm>
                </aside>
            </div>
        </AdminPage>
    );
}
