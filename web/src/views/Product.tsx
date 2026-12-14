'use client';

import { useMemo, useState } from 'react';
import { Link, usePage } from '@/lib/inertia';
import { ProductImage } from '@/components/ProductArt';
import { ProductGrid } from '@/components/ProductCard';
import QtyInput from '@/components/QtyInput';
import { BackIcon, BagIcon, CheckIcon, MessengerIcon, MinusIcon, PlusIcon } from '@/components/Icons';
import { useBag } from '@/lib/bag';
import { money, pesos } from '@/lib/format';
import { EMBROIDERY_PRICES, TIER_LABEL, embroideryFee, oneTier, priceFor, tierFor, unitPrice } from '@/lib/pricing';

// Mirrors App\Models\Addon::MAX_INCHES.
const MAX_INCHES = 24;

export default function Product({ product, related }: any) {
    const { store, pricing } = usePage().props;
    const bag = useBag();
    const [sizeId, setSizeId] = useState(product.sizes[0]?.id ?? null);
    const [colorId, setColorId] = useState(product.colors[0]?.id ?? null);
    const color = product.colors.find((c) => c.id === colorId) ?? null;
    // A gallery photo, once picked, shows until the next color pick.
    const [shown, setShown] = useState(null);
    const photos = product.photos ?? [];
    const image = photos[shown]?.image ?? color?.image ?? product.image;
    const minQty = product.minQty;
    const [qty, setQty] = useState(minQty);
    const [addonIds, setAddonIds] = useState([]);
    const size = product.sizes.find((s) => s.id === sizeId);
    const [inches, setInches] = useState({});
    const addons = product.addons.filter((a) => addonIds.includes(a.id)).map((a) => (a.perInch ? { ...a, inches: inches[a.id] ?? 1 } : a));
    const [embroidery, setEmbroidery] = useState(null);
    const fee = embroidery ? embroideryFee(qty) : 0;
    const tier = tierFor(qty);
    const unit = size ? unitPrice(size, qty, addons, color, embroidery) : 0;
    const quoteOnly = product.sizes.length === 0;
    const tiered = size && !oneTier(size);
    // Colors grouped by fabric ("Canvas 1000 · +₱30"), in the order they were listed.
    const fabrics = useMemo(() => {
        const groups = [];
        for (const c of product.colors) {
            const g = groups.find((x) => x.fabric === (c.fabric ?? null) && x.price === c.price);
            g ? g.colors.push(c) : groups.push({ fabric: c.fabric ?? null, price: c.price, colors: [c] });
        }
        return groups;
    }, [product.colors]);

    // How many more pieces to reach the next, cheaper tier.
    const next = useMemo(() => {
        if (!size) return null;
        const up = pricing.tiers.filter((t) => t.from > qty).sort((a, b) => a.from - b.from)[0];
        if (!up) return null;
        const save = priceFor(size, qty) - priceFor(size, up.from);
        return save > 0 ? { ...up, more: up.from - qty, save } : null;
    }, [size, qty, pricing.tiers]);

    const setInch = (id, n) => setInches((m) => ({ ...m, [id]: Math.max(1, Math.min(MAX_INCHES, n)) }));
    // Per-inch add-ons: + from 0 ticks it, − down to 0 unticks it.
    const stepInch = (id, n) => {
        if (n > 0) setInch(id, n);
        setAddonIds((ids) => (n > 0 ? (ids.includes(id) ? ids : [...ids, id]) : ids.filter((x) => x !== id)));
    };
    const toggle = (id) => setAddonIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

    const add = () =>
        bag.add({
            product: { id: product.id, name: product.name, url: product.url, image: color?.thumb ?? product.image, kind: product.kind, minQty },
            color: color && { id: color.id, name: color.name, hex: color.hex, fabric: color.fabric, price: color.price, image: color.thumb },
            size: { id: size.id, label: size.label, dimensions: size.dimensions, retail: size.retail, wholesale: size.wholesale, bulk: size.bulk },
            addons,
            embroidery,
            qty,
        });

    const ask = `Hi Miggy Totes N Press! I'd like to ask about ${product.name}.`;

    return (
        <>
            <div className="border-b-2 border-line px-4 py-3">
                <Link href={product.kind ? `/products?category=${product.kind}` : '/products'} className="inline-flex items-center gap-1.5 text-[12.5px] tracking-[0.1em] uppercase hover:text-red hover:underline">
                    <BackIcon className="size-4" /> {product.category ?? 'Products'}
                </Link>
            </div>
            <div>
                <div className="grid items-start lg:grid-cols-2">
                    <div className="border-b-2 border-line lg:sticky lg:top-[74px] lg:border-r-2 lg:border-b-0">
                        <ProductImage product={{ ...product, image }} eager />
                        {photos.length > 1 && (
                            <div className="no-scrollbar flex gap-2 overflow-x-auto border-t-2 border-line p-3" role="group" aria-label="More photos">
                                {photos.map((ph, i) => (
                                    <button
                                        key={ph.image}
                                        type="button"
                                        onClick={() => setShown(i)}
                                        aria-label={`Photo ${i + 1} of ${photos.length}`}
                                        aria-pressed={image === ph.image}
                                        className="size-16 shrink-0 overflow-hidden border-2 border-line opacity-70 transition-opacity hover:opacity-100 aria-pressed:border-red aria-pressed:opacity-100 sm:size-20"
                                    >
                                        <img src={ph.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="px-4 pt-8 pb-16 lg:px-8">
                        {product.material && <p className="text-[14px] font-bold tracking-wide text-teal uppercase">{product.material}</p>}
                        <h1 className="mt-1 text-[clamp(1.9rem,3vw,2.6rem)] leading-tight">{product.name}</h1>
                        {product.description && <p className="mt-5 max-w-[58ch] text-[17px] leading-relaxed text-ink-soft">{product.description}</p>}

                        {quoteOnly ? (
                            <div className="mt-8 rounded-3xl bg-white p-6 ring-2 ring-line">
                                <p className="text-[18px] font-bold">Priced per order</p>
                                <p className="mt-1 text-ink-soft">Tell us your quantity, design and date, and we’ll send you a quote.</p>
                                <div className="mt-5 flex flex-wrap gap-3">
                                    {store.messenger && <a href={store.messenger} target="_blank" rel="noopener noreferrer" className="btn btn-teal"><MessengerIcon className="size-5" /> Message us</a>}
                                    <Link href={`/contact?subject=${encodeURIComponent(product.name)}`} className="btn btn-white">Send an inquiry</Link>
                                </div>
                            </div>
                        ) : (
                            <div className="mt-8 space-y-7">
                                {product.colors.length > 0 && (
                                    <fieldset>
                                        <legend className="label">
                                            {fabrics.some((g) => g.fabric) ? 'Fabric & color' : 'Color'}: <span className="text-teal">{color?.name}{color?.fabric && ` · ${color.fabric}`}</span>
                                        </legend>
                                        {fabrics.map((g) => (
                                            <div key={`${g.fabric}-${g.price}`} className="mt-1 mb-4 last:mb-0">
                                                {g.fabric && (
                                                    <p className="mb-2 text-[13.5px] font-bold">
                                                        {g.fabric} <span className="num font-semibold text-ink-soft">{g.price > 0 ? `+${pesos(g.price)}/pc` : 'base price'}</span>
                                                    </p>
                                                )}
                                                <div className="flex flex-wrap gap-2.5">
                                                    {g.colors.map((c) => (
                                                        <label key={c.id} className="chip cursor-pointer !h-auto !gap-2.5 !py-1.5 !pr-3.5 !pl-1.5 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-blue">
                                                            <input type="radio" name="color" value={c.id} checked={c.id === colorId} onChange={() => { setColorId(c.id); setShown(null); }} className="sr-only" />
                                                            <span className="size-9 shrink-0 border-2 border-line bg-cover bg-center" style={{ backgroundColor: c.hex, backgroundImage: c.thumb ? `url(${c.thumb})` : undefined }} aria-hidden="true" />
                                                            {c.name}
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </fieldset>
                                )}

                                <fieldset>
                                    <legend className="label">Size {product.sizes.some((s) => s.dimensions) && <span className="font-normal text-ink-soft">(inches)</span>}</legend>
                                    <div className="mt-1 flex flex-wrap gap-2.5">
                                        {product.sizes.map((s) => (
                                            <label key={s.id} className="chip cursor-pointer !h-auto !py-2 flex-col !items-start !gap-0 !rounded-2xl">
                                                <input type="radio" name="size" value={s.id} checked={s.id === sizeId} onChange={() => setSizeId(s.id)} className="sr-only" />
                                                <span className="text-[15px] font-bold">{s.label}</span>
                                                {s.dimensions && <span className="num text-[12.5px] font-medium opacity-75">{s.dimensions}</span>}
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>

                                <div>
                                    <label htmlFor="qty" className="label">How many pieces?</label>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <QtyInput id="qty" value={qty} onChange={setQty} label={product.name} min={minQty} />
                                        {tiered && (
                                            <div className="flex gap-2">
                                                {[minQty, 100, 300, 600].filter((n, i, a) => n >= minQty && a.indexOf(n) === i).map((n) => (
                                                    <button key={n} type="button" onClick={() => setQty(n)} aria-pressed={qty === n} className="chip !h-9 !px-3 num">{n}</button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <p className="mt-2 text-[13.5px] text-ink-soft">{minQty > 1 ? `Minimum ${minQty} pieces.` : 'Order as few as 1 piece.'}</p>
                                </div>

                                {tiered && (
                                    <div className="overflow-hidden rounded-3xl bg-white ring-2 ring-line">
                                        <table className="w-full text-center">
                                            <caption className="sr-only">Price per piece for {size.label}</caption>
                                            <thead>
                                                <tr>
                                                    {[...pricing.tiers].reverse().map((t) => (
                                                        <th key={t.key} scope="col" className={`px-2 pt-3 pb-1 text-[13px] font-bold uppercase ${t.key === tier ? 'bg-teal text-white' : 'text-ink-soft'}`}>
                                                            {t.label}
                                                            <span className="block text-[11.5px] font-semibold normal-case opacity-80">{t.range}</span>
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    {['retail', 'wholesale', 'bulk'].map((k) => (
                                                        <td key={k} className={`num display px-2 pt-1 pb-3 text-[26px] ${k === tier ? 'bg-teal text-white' : 'text-ink'}`} aria-current={k === tier ? 'true' : undefined}>
                                                            {pesos(priceFor(size, { retail: minQty, wholesale: 300, bulk: 600 }[k]) + (color?.price ?? 0))}
                                                        </td>
                                                    ))}
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {product.addons.length > 0 && (
                                    <fieldset>
                                        <legend className="label">Add-ons <span className="text-ink-soft">(optional · per piece)</span></legend>
                                        <p className="mb-2 text-[13px] text-ink-soft">Pick what you want. None? Skip this.</p>
                                        <div className="grid gap-2 sm:grid-cols-2">
                                            {/* Per-inch add-ons first, side by side, so the rows stay even. */}
                                            {[...product.addons].sort((x, y) => y.perInch - x.perInch).map((a) => {
                                                const on = addonIds.includes(a.id);
                                                const n = on ? inches[a.id] ?? 1 : 0;
                                                return (
                                                    <div key={a.id} className={`flex flex-col border-2 transition-colors ${on ? 'border-ink bg-mustard-soft' : 'border-line bg-white hover:bg-paper'}`}>
                                                        <label className="flex flex-1 cursor-pointer items-center gap-3 px-3.5 py-3 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-blue">
                                                            <input type="checkbox" checked={on} onChange={() => toggle(a.id)} className="sr-only" />
                                                            <span className={`grid size-6 shrink-0 place-items-center border-2 ${on ? 'border-teal bg-teal text-white' : 'border-line bg-white'}`}>{on && <CheckIcon className="size-4" />}</span>
                                                            <span className="flex-1 text-[14px] leading-snug">{a.name}</span>
                                                            <span className="num shrink-0 text-[13px] text-ink-soft">+{pesos(a.price)}{a.perInch && '/in'}</span>
                                                        </label>
                                                        {a.perInch && (
                                                            <div className="flex items-center justify-between gap-3 border-t-2 border-line px-3.5 py-2">
                                                                <span className="text-[13px]">How many inches?</span>
                                                                <span className="flex items-center">
                                                                    <button type="button" onClick={() => stepInch(a.id, n - 1)} disabled={n <= 0} className="grid size-8 place-items-center border-2 border-line bg-white disabled:opacity-40" aria-label={`Fewer inches of ${a.name}`}><MinusIcon className="size-4" /></button>
                                                                    <span className="num w-14 text-center text-[14px]" aria-live="polite">{n} in</span>
                                                                    <button type="button" onClick={() => stepInch(a.id, n + 1)} disabled={n >= MAX_INCHES} className="grid size-8 place-items-center border-2 border-line bg-white disabled:opacity-40" aria-label={`More inches of ${a.name}`}><PlusIcon className="size-4" /></button>
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </fieldset>
                                )}

                                {product.embroidery && (
                                    <fieldset>
                                        <legend className="label">Embroidery <span className="text-ink-soft">(optional)</span></legend>
                                        <p className="mb-2 text-[13px] text-ink-soft">
                                            <strong className="text-ink">Ask for the seller’s quote first</strong>, then pick the amount per piece we quoted.
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {[null, ...EMBROIDERY_PRICES].map((p) => (
                                                <label key={p ?? 'none'} className={`cursor-pointer border-2 px-4 py-2.5 text-[14px] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-blue ${embroidery === p ? 'border-ink bg-teal text-white' : 'border-line bg-white hover:bg-paper'}`}>
                                                    <input type="radio" name="embroidery" checked={embroidery === p} onChange={() => setEmbroidery(p)} className="sr-only" />
                                                    {p ? <span className="num">{pesos(p)}/pc</span> : 'None'}
                                                </label>
                                            ))}
                                        </div>
                                        {/* The fee follows the quantity: ₱500 from 300 pieces. Picking ₱500 tops the quantity up to 300. */}
                                        <p className="mt-4 mb-2 text-[13px] font-semibold">Program fee <span className="font-normal text-ink-soft">(one-time, added to your total)</span></p>
                                        <div className="flex flex-wrap gap-2">
                                            {[[1500, 'below 300 pcs'], [500, '300 pcs & up']].map(([f, note]) => {
                                                const picked = embroidery && embroideryFee(qty) === f;
                                                const off = !embroidery || (f === 1500 && qty >= 300);
                                                return (
                                                    <label key={f} className={`border-2 px-4 py-2 text-[14px] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-blue ${picked ? 'border-ink bg-teal text-white' : 'border-line bg-white'} ${off ? 'opacity-45' : 'cursor-pointer hover:bg-paper'}`}>
                                                        <input type="radio" name="embroidery-fee" checked={Boolean(picked)} disabled={off} onChange={() => f === 500 && setQty((n) => Math.max(n, 300))} className="sr-only" />
                                                        <span className="num font-semibold">{pesos(Number(f))}</span> <span className="text-[12.5px] opacity-80">· {note}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                        {!embroidery && <p className="mt-1.5 text-[12.5px] text-ink-soft">Pick an amount per piece first.</p>}
                                    </fieldset>
                                )}

                                {product.printNote && <p className="rounded-2xl bg-white/70 px-4 py-3 text-[14px] text-ink-soft ring-1 ring-line">{product.printNote}</p>}

                                <div className="sticker !p-0" style={{ '--tilt': '0deg' }}>
                                    <div className="flex flex-wrap items-end justify-between gap-3 px-6 pt-5">
                                        <div>
                                            <p className="text-[14px] font-semibold text-ink-soft">
                                                {tiered ? `${TIER_LABEL[tier]} price` : 'Price'} · <span className="num">{pesos(unit)}</span> / pc
                                            </p>
                                            <p className="num display text-[40px] leading-tight" aria-live="polite">{money(unit * qty + fee)}</p>
                                            {fee > 0 && <p className="num text-[13px] text-ink-soft">{pesos(unit)} × {qty} pcs + {pesos(fee)} embroidery program fee</p>}
                                        </div>
                                        {next && (
                                            <p className="mb-2 bg-mustard px-3 py-1 text-[12.5px]">
                                                Add {next.more} more for {next.label}: save {pesos(next.save)}/pc
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-3 px-6 pt-4 pb-6">
                                        <button type="button" onClick={add} className="btn btn-teal btn-lg flex-1">
                                            <BagIcon className="size-6" /> Add to bag
                                        </button>
                                        {store.messenger && (
                                            <a href={store.messenger} target="_blank" rel="noopener noreferrer" className="btn btn-white btn-lg" title={ask}>
                                                <MessengerIcon className="size-6 text-blue" /> Ask
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {related.length > 0 && (
                <section className="border-t-2 border-line">
                    <h2 className="border-b-2 border-line px-4 py-4 text-[clamp(1.5rem,2.4vw,2rem)]">More in {product.category}</h2>
                    <ProductGrid products={related} />
                </section>
            )}
        </>
    );
}
