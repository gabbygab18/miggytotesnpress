'use client';

import { money, number } from '@/lib/format';

/** The invoice card: printed (or saved as PDF) from the print dialog, or saved as a PNG via `ref`. */
export default function Invoice({ order, ref }: any) {
    return (
        <article ref={ref} className="mx-auto max-w-[760px] border-2 border-line bg-white p-6 text-[14px] sm:p-8 print:border-0 print:p-0">
            <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-line pb-5">
                <img src="/images/brand/logo-sm.webp" alt="Miggy Totes N Press" className="h-auto w-40" />
                <div className="text-right">
                    <p className="display text-[26px] text-red">Invoice</p>
                    <p className="num font-bold">{order.invoice}</p>
                    <p className="text-ink-soft">Order {order.reference} · {order.placedAt}</p>
                </div>
            </header>
            <div className="grid gap-4 py-5 sm:grid-cols-2">
                <div>
                    <p className="text-[12px] font-bold tracking-wide text-ink-soft uppercase">Bill to</p>
                    <p className="font-bold">{order.name}</p>
                    {order.company && <p>{order.company}</p>}
                    <p className="num">{order.phone}</p>
                    {order.email && <p>{order.email}</p>}
                </div>
                <div className="sm:text-right">
                    <p className="text-[12px] font-bold tracking-wide text-ink-soft uppercase">Fulfilment</p>
                    <p>{order.fulfilment}</p>
                    {order.address && <p>{order.address}</p>}
                    {order.neededBy && <p>Needed by {order.neededBy}</p>}
                </div>
            </div>
            <table className="num w-full">
                <thead>
                    <tr className="border-y-2 border-line text-left text-[12px] tracking-wide text-ink-soft uppercase">
                        <th className="py-2 pr-2 font-bold">Item</th>
                        <th className="px-2 py-2 text-right font-bold">Qty</th>
                        <th className="px-2 py-2 text-right font-bold">Per pc</th>
                        <th className="py-2 pl-2 text-right font-bold">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {order.items.map((i) => (
                        <tr key={i.id} className="border-b border-line align-top">
                            <td className="py-2.5 pr-2">
                                <span className="font-semibold">{i.name}</span>
                                <span className="block text-[12.5px] text-ink-soft">
                                    {i.size} · {i.tier}
                                    {i.addons.length > 0 && ` · + ${i.addons.map((a) => a.name).join(', ')}`}
                                </span>
                            </td>
                            <td className="px-2 py-2.5 text-right">{number(i.quantity)}</td>
                            <td className="px-2 py-2.5 text-right">{money(i.unitPrice)}</td>
                            <td className="py-2.5 pl-2 text-right font-semibold">{money(i.lineTotal)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <dl className="num mt-3 ml-auto max-w-[300px] space-y-1">
                <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
                {order.shippingFee > 0 && <div className="flex justify-between"><dt>Delivery</dt><dd>{money(order.shippingFee)}</dd></div>}
                {order.discount > 0 && <div className="flex justify-between text-red"><dt>Discount</dt><dd>−{money(order.discount)}</dd></div>}
                <div className="flex justify-between border-t-2 border-ink pt-1 font-bold"><dt>Total</dt><dd>{money(order.total)}</dd></div>
                {order.amountPaid > 0 && <div className="flex justify-between text-teal"><dt>Paid</dt><dd>−{money(order.amountPaid)}</dd></div>}
                <div className="flex justify-between text-[17px] font-bold"><dt>Balance</dt><dd>{money(order.balance)}</dd></div>
            </dl>
            <p className="mt-6 border-t border-line pt-4 text-[12.5px] text-ink-soft">Miggy N’ Press · BIR · DTI · PhilGEPS registered</p>
        </article>
    );
}
