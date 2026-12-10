'use client';

import { useRef, useState } from 'react';
import { Link, usePage } from '@/lib/inertia';
import ProductCard from '@/components/ProductCard';
import ProductArt, { ProductImage } from '@/components/ProductArt';
import Marquee from '@/components/Marquee';
import { ArrowIcon, BackIcon } from '@/components/Icons';
import { pesos } from '@/lib/format';

/** One product at a time: picture left, details right, arrows to step through. */
function FeaturedProduct({ products }: any) {
    const [i, setI] = useState(0);
    const p = products[i];
    const step = (d) => setI((n) => (n + d + products.length) % products.length);
    return (
        <section aria-roledescription="carousel" aria-label="Featured products" className="grid border-b-2 border-line lg:grid-cols-2">
            <div className="border-b-2 border-line lg:border-r-2 lg:border-b-0">
                <div className="relative border-b-2 border-line">
                    <Link href={p.url} tabIndex={-1} aria-hidden="true">
                        <ProductImage product={p} eager />
                    </Link>
                    {products.length > 1 && (
                        <>
                            <button type="button" onClick={() => step(-1)} className="icon-btn absolute top-1/2 left-3 -translate-y-1/2" aria-label="Previous product"><BackIcon className="size-5" /></button>
                            <button type="button" onClick={() => step(1)} className="icon-btn absolute top-1/2 right-3 -translate-y-1/2" aria-label="Next product"><ArrowIcon className="size-5" /></button>
                        </>
                    )}
                </div>
                <div className="flex justify-center gap-3 py-4">
                    {products.map((x, n) => (
                        <button key={x.id} type="button" onClick={() => setI(n)} aria-label={`Show ${x.name}`} aria-current={n === i || undefined} className="size-2.5 rounded-full bg-paper-deep aria-[current]:bg-ink" />
                    ))}
                </div>
            </div>
            <div className="flex flex-col justify-center px-4 py-10" aria-live="polite">
                <h2 className="text-[clamp(1.6rem,2.2vw,2rem)] leading-tight">{p.name}</h2>
                <p className="num mt-3 text-[clamp(1.3rem,1.8vw,1.6rem)]">{p.fromPrice != null ? <>from {pesos(p.fromPrice)} / pc</> : 'Price on request'}</p>
                <Link href={p.url} className="btn btn-teal mt-6 w-full">{p.fromPrice != null ? 'Choose size & quantity' : 'Ask for a quote'}</Link>
                <p className="mt-4 flex items-center gap-2 text-[13px]">
                    <span className="size-3 rounded-full border-2 border-line bg-ink" aria-hidden="true" /> {p.minQty > 1 ? `Min. ${p.minQty} pcs` : 'Order from 1 pc'}{p.tiered && ' · retail, wholesale & bulk prices'}
                </p>
                <div className="mt-4"><Link href="/price-list" className="btn btn-white">See price list</Link></div>
            </div>
        </section>
    );
}

/** A sideways row of product cards, three to a screen on desktop. */
function ProductRow({ products }: any) {
    const ref = useRef(null);
    const scroll = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth, behavior: 'smooth' });
    return (
        <section aria-label="More products" className="relative overflow-hidden">
            <div ref={ref} className="no-scrollbar -mr-[2px] flex snap-x snap-mandatory overflow-x-auto">
                {products.map((p) => <ProductCard key={p.id} product={p} className="w-[78%] shrink-0 snap-start sm:w-1/2 lg:w-1/3" />)}
            </div>
            <button type="button" onClick={() => scroll(-1)} className="icon-btn absolute top-[33%] left-3 hidden -translate-y-1/2 sm:grid" aria-label="Scroll products back"><BackIcon className="size-5" /></button>
            <button type="button" onClick={() => scroll(1)} className="icon-btn absolute top-[33%] right-3 hidden -translate-y-1/2 sm:grid" aria-label="Scroll more products"><ArrowIcon className="size-5" /></button>
        </section>
    );
}

// Retail, wholesale, bulk: cream, mustard, red, straight from the logo.
const TIER_TONES = ['bg-paper text-teal-deep', 'bg-mustard text-teal-deep', 'bg-red text-white'];

/** The three price tiers, ruled like the rest of the page, priced from a real row of the price list. */
function Tiers({ example }: any) {
    const { pricing } = usePage().props;
    const tiers = [...pricing.tiers].reverse();
    return (
        <section aria-labelledby="tiers-title" className="border-b-2 border-line">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-line px-4 py-8">
                <div>
                    <h2 id="tiers-title" className="text-[clamp(1.6rem,2.6vw,2.4rem)] leading-tight">One price sheet. Three ways to buy.</h2>
                    <p className="mt-2 max-w-[60ch] text-[13px] leading-relaxed">The more pieces you order, the less each one costs. Your price changes the moment your quantity crosses a tier.</p>
                </div>
                <Link href="/price-list" className="btn btn-white">See every price</Link>
            </div>
            <ol className="grid md:grid-cols-3">
                {tiers.map((t, i) => (
                    <li key={t.key} className={`px-4 py-8 ${i < 2 ? 'border-b-2 border-line md:border-r-2 md:border-b-0' : ''} ${TIER_TONES[i]}`}>
                        <h3 className="mega text-[clamp(2.4rem,4vw,3.6rem)]">{t.label}</h3>
                        <p className="mt-2 text-[12.5px] tracking-[0.14em] uppercase">{t.range}</p>
                        {example?.[t.key] != null && (
                            <p className="mt-6 text-[13px] leading-relaxed">
                                <span className="num block text-[28px]">{pesos(example[t.key])} / pc</span>
                                {example.product}, {example.size}
                            </p>
                        )}
                    </li>
                ))}
            </ol>
            <p className="border-t-2 border-line px-4 py-3 text-[12.5px]">Prints and extras (zippers, pockets, lining) are added per piece.</p>
        </section>
    );
}

function ImageWithText({ product, title, body, cta }: any) {
    return (
        <section className="grid border-b-2 border-line lg:grid-cols-2">
            <Link href={product.url} tabIndex={-1} aria-hidden="true" className="overflow-hidden border-b-2 border-line lg:border-r-2 lg:border-b-0">
                <ProductImage product={product} />
            </Link>
            <div className="flex flex-col justify-center px-4 py-10">
                <h2 className="text-[clamp(1.6rem,2.2vw,2rem)] leading-tight">{title}</h2>
                <p className="mt-3 max-w-[52ch] text-[13px] leading-relaxed">{body}</p>
                <div className="mt-5"><Link href={product.url} className="btn btn-teal">{cta}</Link></div>
            </div>
        </section>
    );
}

function Categories({ categories, covers }: any) {
    return (
        <section aria-label="Shop by category" className="overflow-hidden">
            <div className="-mr-[2px] grid sm:grid-cols-2 lg:grid-cols-4">
                {categories.map((c, i) => (
                    <Link key={c.slug} href={`/products?category=${c.slug}`} className="group block border-r-2 border-b-2 border-line">
                        <div className="aspect-[4/3] overflow-hidden border-b-2 border-line">
                            {covers?.[c.slug] ? (
                                <img src={covers[c.slug]} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                            ) : (
                                <ProductArt kind={c.slug} name={c.name} seed={i + 2} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]" />
                            )}
                        </div>
                        <div className="flex items-baseline justify-between gap-4 px-4 py-4">
                            <h2 className="text-[clamp(1.2rem,1.6vw,1.5rem)] leading-tight">{c.name}</h2>
                            <span className="shrink-0 text-[12px] tracking-[0.12em] uppercase group-hover:underline">Shop →</span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}

/** The greeting at the top of the home page. */
function Welcome() {
    return (
        <section className="border-b-2 border-line px-4 py-12 text-center sm:py-16">
            <p className="text-[13px] font-semibold tracking-[0.22em] text-teal uppercase">Hello, and welcome to</p>
            <h1 className="mega stack-red mx-auto mt-3 max-w-[16ch] text-[clamp(2.6rem,7vw,5.6rem)]">Miggy Totes N’ Press</h1>
            <p className="mt-5 font-head text-[clamp(1.25rem,2.4vw,1.75rem)] font-bold text-teal-deep">Let’s make memories in our crafts!</p>
            <p className="mx-auto mt-3 max-w-[58ch] text-[15px] leading-relaxed">
                Custom tote bags, pouches, mugs and printed souvenirs, made in our own shop for your events, brands and celebrations. Pick a category below, choose your size and add-ons, and order from 30 pieces.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link href="/products" className="btn btn-teal">Shop all products</Link>
                <Link href="/price-list" className="btn btn-white">See price list</Link>
            </div>
        </section>
    );
}

export default function Home({ featured, mug, covers, example }: any) {
    const { store, navCategories } = usePage().props;
    // Totes lead; the mug comes last.
    const lead = [...featured.filter((p) => p.id !== mug?.id).slice(0, 5), mug].filter(Boolean);
    const twoTone = featured.find((p) => p.name.toLowerCase().includes('two-toned'));
    return (
        <>
            <Welcome />
            <Marquee items={['*Printed your way, from 30 pieces.', '(Totes & Souvenirs)', '*Printed your way, from 30 pieces.', '(Retail · Wholesale · Bulk)']} speed="80s" />

            <FeaturedProduct products={lead} />
            <ProductRow products={featured} />
            <Tiers example={example} />

            {twoTone && (
                <ImageWithText
                    product={twoTone}
                    title="Two-toned market tote"
                    body="Natural canvas with a colored base and handles, in two sizes. Add a zipper, pocket or lining, then print your logo in full color."
                    cta="Build your tote"
                />
            )}
            {mug && (
                <ImageWithText
                    product={mug}
                    title="Personalized photo mugs"
                    body="White mugs printed with your celebrant’s photo and name, boxed with a ribbon and a thank-you tag. ₱100 each; magic mugs ₱130."
                    cta="Order photo mugs"
                />
            )}

            <Marquee items={['• (Press) • Totes • _Pouches • Mugs • Souvenirs • _']} speed="50s" className="-mt-[2px] bg-paper stack-teal" />
            {store.announcement && (
                <p className="flex items-center gap-2 bg-ink px-4 py-2 text-[12.5px] tracking-[0.12em] text-paper uppercase">
                    {store.announcement} <span className="size-3 shrink-0 rounded-full bg-red" aria-hidden="true" />
                </p>
            )}
            <Marquee items={['• (Priced) • Retail • Wholesale • Bulk_']} face="head" speed="50s" className="bg-paper text-teal" />

            <Categories categories={navCategories} covers={covers} />

            <section className="px-4 py-16 sm:py-24">
                <h2 className="mega stack-red max-w-[14ch] text-[clamp(3rem,8vw,7.5rem)]">Print it. Pack it. Give it away.</h2>
            </section>
        </>
    );
}
