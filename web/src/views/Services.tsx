'use client';

import { Link, usePage } from '@/lib/inertia';
import ProductArt from '@/components/ProductArt';
import { ArrowIcon, MessengerIcon } from '@/components/Icons';

const KINDS = ['tote-bags', 'wallets-pouches', 'drawstring-bags-pouches', 'tote-bags', 'mugs-giveaways'];
const SHEETS = ['sheet-paper', 'sheet-mustard'];

export default function Services({ services }: any) {
    const { store } = usePage().props;
    return (
        <>
            <section className="sheet-paper border-b-2 border-line">
                <div className="wrap pt-12 pb-12">
                    <h1 className="display stack-red text-[clamp(2.6rem,6vw,4.6rem)]">Printing services</h1>
                    <p className="mt-3 max-w-[56ch] text-[18px] text-ink-soft">Sublimation, DTF and embroidery on our own bags, plus custom bag making and personalized souvenirs.</p>
                </div>
            </section>
            {services.map((s, i) => (
                <section key={s.id} className={`${SHEETS[i % 2]} border-b-2 border-line py-16`}>
                    <div className={`wrap grid items-center gap-10 md:grid-cols-[0.8fr_1fr] ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}>
                        <div className="sticker mx-auto w-full max-w-[380px]" style={{ '--tilt': i % 2 ? '2deg' : '-2deg' }}>
                            {s.image ? (
                                <img src={s.image} alt={`${s.name} sample`} loading="lazy" className="aspect-square w-full object-cover" />
                            ) : (
                                <ProductArt kind={KINDS[i % KINDS.length]} name={s.name} seed={i} className="aspect-square w-full" />
                            )}
                        </div>
                        <div>
                            <h2 className="display stack-red text-[clamp(2rem,4vw,3.2rem)]">{s.name}</h2>
                            {s.description && <p className="mt-4 max-w-[54ch] text-[18px] leading-relaxed text-ink-soft">{s.description}</p>}
                            {s.priceNote && <p className="mt-6 inline-block border-2 border-line bg-paper px-4 py-2.5 text-[13.5px]">{s.priceNote}</p>}
                        </div>
                    </div>
                </section>
            ))}
            <section className="sheet-teal py-16 text-center">
                <div className="wrap">
                    <h2 className="display stack-cream text-[clamp(2.2rem,5vw,3.6rem)]">Got a design in mind?</h2>
                    <div className="mt-8 flex flex-wrap justify-center gap-4">
                        <Link href="/products" className="btn btn-mustard btn-lg">Choose your items <ArrowIcon className="size-5" /></Link>
                        {store.messenger && <a href={store.messenger} target="_blank" rel="noopener noreferrer" className="btn btn-white btn-lg"><MessengerIcon className="size-6 text-blue" /> Send it on Messenger</a>}
                    </div>
                </div>
            </section>
        </>
    );
}
