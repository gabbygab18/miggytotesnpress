'use client';

import { useState } from 'react';
import Link from 'next/link';
import { money, number, pesos } from '@/lib/format';

type Period = 'week' | 'month' | 'half';
type Top = { name: string; href: string | null; pieces: number; orders: number };
type Tone = 'red' | 'mustard' | 'teal' | 'blue';

export type DashboardData = {
    recent: { id: number; reference: string; customer: string; status: string; statusLabel: string; when: string; pieces: number; total: number; balance: number; unread: boolean }[];
    attention: { id: number; reference: string; customer: string; due: string | null; days: number | null; flags: { label: string; tone: Tone }[] }[];
    top: Record<Period, Top[]>;
    monthPieces: number;
    week: { orders: number; pieces: number };
    weekChange: number | null;
    daily: { label: string; orders: number; pieces: number }[];
    inquiries: number;
    sales: number;
    toCollect: number;
    tiles: { pending: number; production: number; ready: number };
    monthly: { label: string; sales: number; orders: number }[];
};

const PERIODS: [string, Period, string][] = [['Week', 'week', 'last 7 days'], ['Month', 'month', 'last 30 days'], ['6 months', 'half', 'last 6 months']];
const TONE: Record<Tone, string> = { red: 'bg-red text-white', mustard: 'bg-mustard text-ink', teal: 'bg-teal text-white', blue: 'bg-[#038bcd] text-white' };
const short = (n: number) => (n >= 10000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : number(n));

function Card({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={`rounded-3xl bg-white p-5 ring-1 ring-line ${className}`} {...props} />;
}

function Title({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
    return (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="border-l-[3px] border-red pl-2.5 text-[16px] font-bold">{children}</h2>
            {action}
        </div>
    );
}

const ViewAll = ({ href }: { href: string }) => (
    <Link href={href} className="rounded-full px-3 py-1 text-[12px] font-semibold ring-1 ring-line transition-colors hover:bg-paper">View all</Link>
);

function Tabs<T extends string>({ label, options, value, onChange }: { label: string; options: [string, T][]; value: T; onChange: (v: T) => void }) {
    return (
        <div role="group" aria-label={label} className="flex rounded-full bg-paper p-1 ring-1 ring-line">
            {options.map(([text, v]) => (
                <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={`rounded-full px-3 py-1 text-[12px] font-semibold whitespace-nowrap transition-colors ${value === v ? 'bg-teal-deep text-white' : 'text-ink-soft hover:text-ink'}`}>
                    {text}
                </button>
            ))}
        </div>
    );
}

export default function Dashboard({ data }: { data: DashboardData }) {
    const [period, setPeriod] = useState<Period>('month');
    const [series, setSeries] = useState<'sales' | 'orders'>('sales');
    const top = data.top[period];
    const topMax = Math.max(1, ...top.map((t) => t.pieces));
    const dayMax = Math.max(1, ...data.daily.map((d) => d.orders));
    const monthMax = Math.max(1, ...data.monthly.map((m) => m[series]));
    const weekMax = Math.max(1, data.week.orders, data.week.pieces, data.inquiries);

    const tiles = [
        { label: 'Awaiting payment', value: data.tiles.pending, href: '/admin/orders?status=pending', cls: 'from-mustard to-[#e9a23a] text-ink' },
        { label: 'In production', value: data.tiles.production, href: '/admin/orders?status=in_production', cls: 'from-teal to-teal-deep text-white' },
        { label: 'Ready', value: data.tiles.ready, href: '/admin/orders?status=ready', cls: 'from-[#38a9e0] to-[#038bcd] text-white' },
        { label: 'New inquiries', value: data.inquiries, href: '/admin/inquiries', cls: 'from-[#e23b3c] to-red text-white' },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Recent orders fills the height Needs attention sets. */}
            <div className="flex min-w-0 flex-col xl:col-span-7 xl:min-h-[26rem]">
                <Card className="flex grow flex-col xl:min-h-0 xl:basis-0">
                    <Title action={<ViewAll href="/admin/orders" />}>Recent orders</Title>
                    <ul className="max-h-[30rem] divide-y divide-line overflow-hidden [mask-image:linear-gradient(to_bottom,black_88%,transparent)] xl:max-h-none xl:min-h-0 xl:grow xl:basis-0">
                        {data.recent.length === 0 && <li className="py-6 text-center text-[14px] text-ink-soft">No orders yet. They’ll show here as soon as a customer checks out.</li>}
                        {data.recent.map((o) => (
                            <li key={o.id}>
                                <Link href={`/admin/orders/${o.id}`} className={`-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-paper ${o.unread ? 'bg-mustard/15' : ''}`}>
                                    <span className={`a-pill a-pill-${o.status} hidden w-28 shrink-0 justify-center !text-[11px] sm:inline-flex`}>{o.statusLabel.replace(' for pick-up / delivery', '')}</span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-[14px] font-semibold">{o.customer}</span>
                                        <span className="num block truncate text-[12px] text-ink-soft"><span className="font-semibold sm:hidden">{o.statusLabel.replace(' for pick-up / delivery', '')} · </span>{o.reference} · {o.when} · {number(o.pieces)} pcs</span>
                                    </span>
                                    <span className="num shrink-0 text-right">
                                        <span className="block text-[14px] font-semibold">{money(o.total)}</span>
                                        <span className={`block text-[12px] ${o.balance > 0 ? 'text-red' : 'text-ink-soft'}`}>{o.balance > 0 ? `${money(o.balance)} due` : 'Paid'}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>

            <div className="min-w-0 xl:col-span-5">
                <Card>
                    <Title action={<ViewAll href="/admin/orders" />}>Needs attention{data.attention.length > 0 && ` · ${data.attention.length}`}</Title>
                    {data.attention.length === 0 ? (
                        <p className="py-6 text-center text-[14px] text-ink-soft">All caught up. No open order needs anything right now.</p>
                    ) : (
                        <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 xl:grid-cols-1">
                            {data.attention.slice(0, 8).map((o) => (
                                <li key={o.id} className="border-b border-line">
                                    <Link href={`/admin/orders/${o.id}`} className="-mx-2 flex flex-col items-start gap-1.5 rounded-xl px-2 py-2.5 hover:bg-paper min-[420px]:flex-row min-[420px]:items-center min-[420px]:gap-3">
                                        <span className="w-full min-w-0 flex-1">
                                            <span className="block truncate text-[14px] font-semibold">{o.customer}</span>
                                            <span className="num block truncate text-[12px] text-ink-soft">{o.reference}{o.due && ` · needed ${o.due}`}</span>
                                        </span>
                                        <span className="flex flex-wrap justify-end gap-1">
                                            {o.flags.map((f) => <span key={f.label} className={`a-pill !text-[11px] ${TONE[f.tone]}`}>{f.label}</span>)}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>

            <div className="min-w-0 xl:col-span-12">
                <Card>
                    <Title action={<Tabs<Period> label="Period" options={PERIODS.map(([t, v]): [string, Period] => [t, v])} value={period} onChange={setPeriod} />}>Top products</Title>
                    <p className="-mt-2 mb-3 text-[12px] text-ink-soft">Most pieces ordered, {PERIODS.find(([, v]) => v === period)[2]}</p>
                    <ol className="gap-x-10 sm:columns-2">
                        {top.length === 0 && <li className="py-6 text-center text-[14px] text-ink-soft">No orders in this period.</li>}
                        {top.map((t, i) => {
                            const body = (
                                <>
                                    <span className={`num grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-bold ${i < 3 ? 'bg-red text-white' : 'bg-paper text-ink-soft ring-1 ring-line'}`}>{i + 1}</span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-baseline justify-between gap-2 text-[14px]">
                                            <span className="truncate font-semibold group-hover:text-red">{t.name}</span>
                                            <span className="num shrink-0 font-semibold">{number(t.pieces)} <span className="text-[12px] font-normal text-ink-soft">pcs</span></span>
                                        </span>
                                        <span className="block text-[11px] text-ink-soft">{t.orders} {t.orders === 1 ? 'order' : 'orders'}</span>
                                        <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-paper">
                                            <span className="block h-full rounded-full bg-teal transition-[width] duration-700" style={{ width: `${(t.pieces / topMax) * 100}%` }} />
                                        </span>
                                    </span>
                                </>
                            );
                            return (
                                <li key={t.name} className="mb-3 break-inside-avoid">
                                    {t.href ? <Link href={t.href} className="group flex items-center gap-3">{body}</Link> : <span className="flex items-center gap-3">{body}</span>}
                                </li>
                            );
                        })}
                    </ol>
                </Card>
            </div>

            <div className="flex min-w-0 flex-col gap-4 xl:col-span-7">
                <Card className="grid gap-5 md:grid-cols-[1fr_auto_1.3fr]">
                    <div className="flex flex-col">
                        <Title>Pieces ordered</Title>
                        <p className="num mt-auto font-display text-[52px] leading-none text-teal-deep">{number(data.monthPieces)}</p>
                        <p className="mt-2 text-[13px] text-ink-soft">this month, cancelled orders left out</p>
                    </div>

                    <div className="flex min-w-44 flex-col rounded-2xl bg-teal-deep p-4 text-paper shadow-xl md:-my-2">
                        <span className="text-[13px] leading-tight">Orders<br />this week</span>
                        <span className="num mt-4 font-display text-[36px] leading-none text-mustard">{number(data.week.orders)}</span>
                        <p className={`mt-auto pt-3 text-[12px] ${data.weekChange !== null && data.weekChange < 0 ? 'text-[#ff9b9b]' : 'text-[#9be3c8]'}`}>
                            {data.weekChange === null ? 'No orders the week before' : `${data.weekChange >= 0 ? '▲' : '▼'} ${Math.abs(data.weekChange)}% vs last week`}
                        </p>
                    </div>

                    <div className="flex flex-col">
                        <Title action={<ViewAll href="/admin/orders" />}>Daily orders</Title>
                        <p className="text-[12px] text-ink-soft">{short(data.week.pieces)} pieces in the last 7 days</p>
                        <ul className="mt-3 flex h-24 items-end gap-1.5" aria-label="Orders per day, last 14 days">
                            {data.daily.map((d, i) => (
                                <li key={d.label} className="flex flex-1 justify-center" title={`${d.label}: ${d.orders} ${d.orders === 1 ? 'order' : 'orders'}, ${number(d.pieces)} pcs`}>
                                    <span className={`block w-2 rounded-full ${i === data.daily.length - 1 ? 'bg-red' : 'bg-line'}`} style={{ height: Math.max(6, (d.orders / dayMax) * 96) }} />
                                </li>
                            ))}
                        </ul>
                        <div className="mt-1 flex justify-between text-[10px] text-ink-soft">
                            <span>{data.daily[0].label}</span>
                            <span>Today</span>
                        </div>
                    </div>
                </Card>

                <Card className="grow">
                    <Title>This week</Title>
                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { label: 'Orders', value: data.week.orders, bar: 'from-mustard to-[#e9a23a]' },
                            { label: 'Pieces', value: data.week.pieces, bar: 'from-teal to-teal-deep' },
                            { label: 'Inquiries', value: data.inquiries, bar: 'from-[#e23b3c] to-red', hint: ' unread' },
                        ].map((s) => (
                            <div key={s.label}>
                                <p className="text-[12px] text-ink-soft">{s.label}</p>
                                <p className="num font-semibold">{number(s.value)}{s.hint && <span className="text-[12px] font-normal text-ink-soft">{s.hint}</span>}</p>
                                <div className="mt-2 h-12 overflow-hidden rounded-xl bg-paper">
                                    <div className={`h-full rounded-xl bg-gradient-to-r ${s.bar}`} style={{ width: `${Math.max(8, (s.value / weekMax) * 100)}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            <div className="flex min-w-0 flex-col gap-4 xl:col-span-5">
                <Link href="/admin/orders" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-red to-red-deep p-5 text-white transition hover:brightness-105">
                    <p className="num font-display text-[40px] leading-none [text-shadow:3px_3px_0_var(--color-teal-deep)]">{pesos(Math.round(data.sales))}</p>
                    <p className="mt-2 text-[14px] text-white/85">Sales this month · {money(data.toCollect)} still to collect</p>
                    <img src="/images/brand/monogram.webp" alt="" className="absolute top-3 right-4 h-16 w-auto opacity-25" />
                </Link>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {tiles.map((t) => (
                        <Link key={t.label} href={t.href} className={`relative flex min-h-32 flex-col overflow-hidden rounded-2xl bg-gradient-to-b p-3 text-center transition hover:-translate-y-0.5 ${t.cls}`}>
                            <span className="num font-display text-[28px] leading-tight">{number(t.value)}</span>
                            <span className="text-[12px] leading-tight font-semibold opacity-90">{t.label}</span>
                            <span className="absolute inset-x-2 -bottom-6 h-14 rounded-t-full bg-white/25" />
                        </Link>
                    ))}
                </div>
            </div>

            <Card className="flex flex-col xl:col-span-12">
                <Title action={<Tabs<'sales' | 'orders'> label="Chart" options={[['Sales', 'sales'], ['Orders', 'orders']] as [string, 'sales' | 'orders'][]} value={series} onChange={setSeries} />}>Monthly</Title>
                <p className="text-[13px] text-ink-soft">
                    {series === 'sales' ? 'Sales' : 'Orders'}, last 6 months: <strong className="num text-ink">{series === 'sales' ? pesos(Math.round(data.monthly.reduce((a, m) => a + m.sales, 0))) : number(data.monthly.reduce((a, m) => a + m.orders, 0))}</strong>
                </p>
                <div className="mt-4 flex min-h-64 flex-1 items-end gap-2 sm:gap-4">
                    {data.monthly.map((m, i) => {
                        const current = i === data.monthly.length - 1;
                        return (
                            <div key={m.label} className="flex h-64 flex-1 flex-col justify-end">
                                <div
                                    className={`flex min-h-16 flex-col items-center rounded-2xl pt-3 text-[12px] font-semibold transition-[height] duration-700 ${current ? 'bg-gradient-to-b from-red to-red-deep text-white shadow-lg shadow-red/30' : 'bg-paper text-ink ring-1 ring-line'}`}
                                    style={{ height: `${Math.max(14, (m[series] / monthMax) * 100)}%` }}
                                >
                                    {m.label}
                                    <span className={`num mt-1 text-[11px] font-normal ${current ? 'text-white/85' : 'text-ink-soft'}`}>{series === 'sales' ? `₱${short(Math.round(m.sales))}` : number(m.orders)}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Card>
        </div>
    );
}
