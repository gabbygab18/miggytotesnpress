'use client';

import { useMemo, useState } from 'react';
import { Link, usePage } from '@/lib/inertia';
import { PrintIcon, SearchIcon } from '@/components/Icons';
import { pesos } from '@/lib/format';
import { oneTier } from '@/lib/pricing';

/** The price list: every size, every tier, searchable, printable. */
export default function PriceList({ categories, addons }: any) {
    const { pricing } = usePage().props;
    const [q, setQ] = useState('');
    const tiers = [...pricing.tiers].reverse();

    const shown = useMemo(() => {
        const words = q.toLowerCase().split(/\s+/).filter(Boolean);
        if (!words.length) return categories;
        const hit = (text) => words.every((w) => text.toLowerCase().includes(w));
        return categories
            .map((c) => ({ ...c, products: c.products.filter((p) => hit(`${c.name} ${p.name} ${p.material ?? ''}`)) }))
            .filter((c) => c.products.length);
    }, [q, categories]);

    const shownAddons = q ? addons.filter((a) => a.name.toLowerCase().includes(q.toLowerCase())) : addons;

    return (
        <>
            <section className="sheet-paper border-b-2 border-line">
                <div className="wrap pt-12 pb-10">
                    <h1 className="display stack-red text-[clamp(2.6rem,6vw,4.6rem)]">Price list</h1>
                    <p className="mt-3 max-w-[60ch] text-[18px]">Per piece, in pesos. Print is not included unless stated: add it from “Prints & extras”.</p>
                    <div className="no-print mt-8 flex flex-wrap items-center gap-3">
                        <label className="relative block w-full max-w-md">
                            <span className="sr-only">Search the price list</span>
                            <SearchIcon className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-soft" />
                            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search e.g. cream tote, pouch, DTF" className="field !pl-12" />
                        </label>
                        <button type="button" onClick={() => window.print()} className="btn btn-white"><PrintIcon className="size-5" /> Print / save PDF</button>
                    </div>
                    <dl className="mt-6 flex flex-wrap gap-2">
                        {tiers.map((t) => (
                            <div key={t.key} className="border-2 border-line bg-paper px-3 py-1.5 text-[13px]">
                                <dt className="inline font-bold">{t.label}</dt> <dd className="inline text-ink-soft">{t.range}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <section className="sheet-paper py-12">
                <div className="wrap space-y-14">
                    {shown.length === 0 && shownAddons.length === 0 && (
                        <div className="py-10 text-center">
                            <p className="display text-[30px]">No prices match “{q}”.</p>
                            <button type="button" onClick={() => setQ('')} className="btn btn-white mt-5">Clear search</button>
                        </div>
                    )}

                    {shown.map((c) => (
                        <div key={c.slug}>
                            <h2 className="display stack-teal text-[clamp(1.9rem,3.6vw,2.8rem)]">{c.name}</h2>
                            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                                {c.products.map((p) => (
                                    <article key={p.name} className="overflow-hidden rounded-3xl bg-white ring-2 ring-line break-inside-avoid">
                                        <header className="flex flex-wrap items-baseline justify-between gap-2 bg-teal-deep px-5 py-3 text-white">
                                            <h3 className="text-[17px] font-bold"><Link href={p.url} className="hover:underline">{p.name}</Link></h3>
                                            {p.material && <span className="text-[13px] font-semibold text-mustard uppercase">{p.material}</span>}
                                        </header>
                                        {p.sizes.length > 0 && p.sizes.every(oneTier) ? (
                                            <table className="num w-full text-[15px]">
                                                <caption className="sr-only">{p.name} prices</caption>
                                                <tbody>
                                                    {p.sizes.map((s) => (
                                                        <tr key={s.label} className="border-b border-line last:border-0">
                                                            <th scope="row" className="px-5 py-2.5 text-left font-semibold">{s.label} <span className="font-normal text-ink-soft">{s.dimensions}</span></th>
                                                            <td className="px-5 py-2.5 text-right font-bold text-red">{pesos(s.retail)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        ) : p.sizes.length ? (
                                            <div className="overflow-x-auto">
                                                <table className="num w-full min-w-[420px] text-[15px]">
                                                    <thead>
                                                        <tr className="border-b-2 border-line text-left text-[12px] tracking-wide text-ink-soft uppercase">
                                                            <th scope="col" className="px-5 py-2.5 font-bold">Size</th>
                                                            {tiers.map((t) => (
                                                                <th key={t.key} scope="col" className="px-3 py-2.5 text-right font-bold">{t.label}<span className="block font-semibold normal-case">{t.range}</span></th>
                                                            ))}
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {p.sizes.map((s) => (
                                                            <tr key={s.label} className="border-b border-line last:border-0">
                                                                <th scope="row" className="px-5 py-2.5 text-left font-semibold">{s.label} <span className="font-normal text-ink-soft">{s.dimensions}</span></th>
                                                                <td className="px-3 py-2.5 text-right font-bold">{pesos(s.retail)}</td>
                                                                <td className="px-3 py-2.5 text-right">{pesos(s.wholesale ?? s.retail)}</td>
                                                                <td className="px-3 py-2.5 text-right text-red">{pesos(s.bulk ?? s.wholesale ?? s.retail)}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <p className="px-5 py-4 text-ink-soft">Priced per order. <Link href="/contact" className="font-bold text-red underline">Ask for a quote</Link></p>
                                        )}
                                        {p.fabrics.length > 0 && (
                                            <p className="border-t border-line px-5 py-2.5 text-[13.5px]">
                                                <span className="font-bold">Thicker fabric:</span> {p.fabrics.map((f) => `${f.fabric} +${pesos(f.price)}`).join(' · ')} per piece
                                            </p>
                                        )}
                                        {p.sizes.length > 0 && p.minQty !== 30 && <p className="border-t border-line px-5 py-2.5 text-[13.5px] text-ink-soft">{p.minQty > 1 ? `Minimum ${p.minQty} pieces.` : 'Order as few as 1.'}</p>}
                                        {p.printNote && <p className="border-t border-line bg-paper px-5 py-2.5 text-[13.5px] text-ink-soft">{p.printNote}</p>}
                                    </article>
                                ))}
                            </div>
                        </div>
                    ))}

                    {shownAddons.length > 0 && (
                        <div>
                            <h2 className="display stack-teal text-[clamp(1.9rem,3.6vw,2.8rem)]">Prints & extras</h2>
                            <p className="mt-2 text-ink-soft">Added per piece, on the products that offer them.</p>
                            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {shownAddons.map((a) => (
                                    <li key={a.name} className="flex items-center justify-between rounded-2xl bg-white px-5 py-3.5 ring-2 ring-line">
                                        <span className="font-semibold">{a.name}</span>
                                        <span className="num display text-[22px] text-red">+{pesos(a.price)}{a.perInch && <span className="text-[15px]">/in</span>}</span>
                                    </li>
                                ))}
                            </ul>
                            <p className="mt-5 text-[15px] text-ink-soft">Embroidery on two-toned totes: ₱100–₱300 per piece (ask for a quote), plus a ₱1,500 program fee (₱500 from 300 pieces).</p>
                        </div>
                    )}
                </div>
            </section>
        </>
    );
}
