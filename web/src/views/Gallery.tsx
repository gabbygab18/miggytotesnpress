'use client';

import { Link, usePage } from '@/lib/inertia';
import { ArrowIcon, MessengerIcon } from '@/components/Icons';

/** Two rows of client logos sliding opposite ways, each card glinting in turn. */
function LogoMarquee({ items }: any) {
    const rows = [items.filter((_, i) => i % 2 === 0), items.filter((_, i) => i % 2 === 1)];
    return (
        <div className="space-y-5">
            {rows.map((row, r) => (
                <div key={r} className="marquee-pause overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)]">
                    <div className={`marquee ${r ? 'marquee-rev' : ''}`} style={{ '--speed': `${row.length * 4}s` }}>
                        {[false, true].map((copy) => (
                            <ul key={String(copy)} className="flex shrink-0 gap-5 pr-5" aria-hidden={copy || undefined}>
                                {row.map((it, i) => (
                                    <li key={it.image} className="grid h-24 w-48 shrink-0 place-items-center sm:h-28 sm:w-56">
                                        <span className="relative block">
                                            <img src={it.image} alt={copy ? '' : it.name} title={it.name} loading="lazy" className="block max-h-16 max-w-44 object-contain sm:max-h-20 sm:max-w-52" />
                                            {/* The glint is masked to the logo itself, so it only shines on the logo. */}
                                            <span className="glint" style={{ '--d': `${(i * 0.9 + r * 0.45) % 5}s`, maskImage: `url("${it.image}")`, WebkitMaskImage: `url("${it.image}")` }} aria-hidden="true" />
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

/** Clients: a header, then the client logo marquee (or a grid of captioned photos). */
export default function Gallery({ title, intro, items, logos }: any) {
    const { store } = usePage().props;
    return (
        <>
            <section className="sheet-paper border-b-2 border-line">
                <div className="wrap pt-12 pb-12">
                    <h1 className="display stack-red text-[clamp(2.6rem,6vw,4.6rem)]">{title}</h1>
                    <p className="mt-3 max-w-[56ch] text-[18px] text-ink-soft">{intro}</p>
                </div>
            </section>
            <section className="border-b-2 border-line py-12">
                {logos && items.length > 0 && (
                    <>
                        <LogoMarquee items={items} />
                        <p className="wrap mt-8 text-center text-[15px] text-ink-soft">…and many more. Thank you for trusting Miggy Totes N Press.</p>
                    </>
                )}
                <div className="wrap">
                    {logos && items.length > 0 ? null : items.length > 0 ? (
                        <ul className={`grid gap-6 ${items.length > 1 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'mx-auto max-w-[1100px]'}`}>
                            {items.map((it) => (
                                <li key={it.image} className="sticker !p-0" style={{ '--tilt': '0deg' }}>
                                    <a href={it.image} target="_blank" rel="noopener noreferrer" className="block bg-white">
                                        <img src={it.image} alt={it.name} loading="lazy" className={`w-full object-contain ${items.length > 1 ? 'aspect-[4/3]' : ''}`} />
                                    </a>
                                    <p className="border-t-2 border-line px-4 py-3 text-[15px] font-semibold">{it.name}</p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="py-10 text-center text-[16px] text-ink-soft">Photos coming soon.</p>
                    )}
                </div>
            </section>
            <section className="sheet-teal py-16 text-center">
                <div className="wrap">
                    <h2 className="display stack-cream text-[clamp(2.2rem,5vw,3.6rem)]">Your event next?</h2>
                    <div className="mt-8 flex flex-wrap justify-center gap-4">
                        <Link href="/products" className="btn btn-mustard btn-lg">Choose your items <ArrowIcon className="size-5" /></Link>
                        {store.messenger && <a href={store.messenger} target="_blank" rel="noopener noreferrer" className="btn btn-white btn-lg"><MessengerIcon className="size-6 text-blue" /> Message us</a>}
                    </div>
                </div>
            </section>
        </>
    );
}
