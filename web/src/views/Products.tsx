'use client';

import { useEffect, useState } from 'react';
import { Link} from '@/lib/inertia';
import { useInertiaRouter } from '@/lib/inertia';
import { ProductGrid } from '@/components/ProductCard';
import { SearchIcon } from '@/components/Icons';
import { plural } from '@/lib/format';

const SORTS = [
    ['featured', 'Featured'],
    ['price_asc', 'Price: low to high'],
    ['price_desc', 'Price: high to low'],
    ['name', 'Name: A to Z'],
];

export default function Products({ products, categories, filters }: any) {
    const router = useInertiaRouter();
    const [q, setQ] = useState(filters.q ?? '');
    const current = categories.find((c) => c.slug === filters.category);
    // The full list, unsearched and unsorted, reads best one category at a time.
    const grouped = !current && !filters.q && filters.sort === 'featured';

    const go = (changes) =>
        router.get('/products', Object.fromEntries(Object.entries({ ...filters, ...changes }).filter(([k, v]) => v && !(k === 'sort' && v === 'featured'))), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });

    // Search as you type, after a short pause.
    useEffect(() => {
        if ((filters.q ?? '') === q) return;
        const t = setTimeout(() => go({ q: q.trim() || null }), 300);
        return () => clearTimeout(t);
    }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <>
            <section className="border-b-2 border-line">
                <div className="px-4 pt-10 pb-6">
                    <h1 className="display stack-red text-[clamp(2.6rem,6vw,5.2rem)]">{current?.name ?? 'Products & souvenirs'}</h1>
                    <p className="mt-3 max-w-[60ch] text-[13.5px] leading-relaxed">Every price is per piece, from 30 pieces. Pick one to see sizes, prints and your tier price.</p>
                    <nav aria-label="Categories" className="no-scrollbar mt-6 flex gap-2 overflow-x-auto">
                        <Link href="/products" className="chip" aria-current={!current ? 'true' : undefined} preserveScroll>All</Link>
                        {categories.map((c) => (
                            <Link key={c.slug} href={`/products?category=${c.slug}`} className="chip" aria-current={current?.slug === c.slug ? 'true' : undefined} preserveScroll>
                                {c.name} <span className="num opacity-60">{c.count}</span>
                            </Link>
                        ))}
                    </nav>
                </div>
            </section>

            <section className="min-h-[50vh]">
                <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-line px-4 py-3">
                        <label className="relative block w-full max-w-sm">
                            <span className="sr-only">Search products</span>
                            <SearchIcon className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-soft" />
                            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search totes, pouches, canvas…" className="field !pl-12" />
                        </label>
                        <div className="flex items-center gap-3">
                            <span className="text-[13px]" aria-live="polite">{plural(products.length, 'product')}</span>
                            <label className="sr-only" htmlFor="sort">Sort by</label>
                            <select id="sort" value={filters.sort} onChange={(e) => go({ sort: e.target.value })} className="field !w-auto !py-2">
                                {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                            </select>
                        </div>
                    </div>

                    {products.length && grouped ? (
                        categories.map((c) => {
                            const items = products.filter((p) => p.kind === c.slug);
                            if (!items.length) return null;
                            return (
                                <section key={c.slug} aria-labelledby={`cat-${c.slug}`}>
                                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b-2 border-line bg-teal-deep px-4 py-4 text-paper">
                                        <h2 id={`cat-${c.slug}`} className="mega text-[clamp(1.6rem,3.2vw,2.6rem)] text-mustard">{c.name}</h2>
                                        <span className="text-[12.5px] tracking-[0.12em] uppercase">{plural(items.length, 'product')}</span>
                                    </div>
                                    <ProductGrid products={items} />
                                </section>
                            );
                        })
                    ) : products.length ? (
                        <ProductGrid products={products} />
                    ) : (
                        <div className="mx-auto max-w-md px-4 py-16 text-center">
                            <p className="display text-[32px]">Nothing matches “{filters.q}”.</p>
                            <p className="mt-2 text-ink-soft">Try another word, or ask us: we make custom items too.</p>
                            <div className="mt-6 flex justify-center gap-3">
                                <button type="button" onClick={() => setQ('')} className="btn btn-white">Clear search</button>
                                <Link href="/contact" className="btn btn-teal">Ask for a quote</Link>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </>
    );
}
