'use client';

import { Link } from '@/lib/inertia';
import ProductArt from '@/components/ProductArt';
import Marquee from '@/components/Marquee';
import { Sparkle } from '@/components/Icons';

// The shop's own About Us text (Dec 2026).
const STORY = [
    'As a direct manufacturer, we handle our own production process, from fabric cutting and sewing to printing and quality inspection. With our in-house sublimation and DTF printing services, we transform ordinary canvas products into personalized and meaningful items that reflect every customer’s unique ideas and requirements.',
    'Our product line includes canvas tote bags, pouches, drawstring bags, string bags, and other customized canvas products. We also offer personalized souvenirs, promotional giveaways, mugs, notebooks, stickers, and various printing services.',
    'At Miggy Totes N Press, we believe that every order deserves attention to detail. We take pride in using quality materials, maintaining careful production standards, and ensuring that every product is properly inspected and packed before delivery.',
    'We are committed to providing affordable prices without compromising quality. Whether you need a few customized pieces or thousands of items for your business or special event, we are ready to accommodate your needs.',
    'We also welcome resellers, wholesalers, corporate clients, and bulk orders as we continue to build long-term partnerships through quality products and dependable service.',
];

const FACTS = [
    ['2024', 'the year we started'],
    ['In-house', 'sewing and printing'],
    ['3 tiers', 'retail, wholesale, bulk'],
];

export default function About() {
    return (
        <>
            <section className="sheet-paper relative overflow-hidden border-b-2 border-line">
                <div className="wrap grid items-center gap-10 pt-12 pb-16 lg:grid-cols-[1.2fr_1fr]">
                    <div>
                        <p className="text-[13px] font-semibold tracking-[0.22em] text-teal uppercase">About us</p>
                        <h1 className="display stack-red mt-3 text-[clamp(2.6rem,6vw,4.6rem)]">Miggy Totes N Press</h1>
                        <p className="mt-4 font-head text-[clamp(1.2rem,2.2vw,1.6rem)] font-bold text-teal-deep">Quality Products. Creative Printing. Reliable Service.</p>
                        <p className="mt-6 max-w-[56ch] text-[18px] leading-relaxed text-ink-soft">
                            Miggy Totes N Press is a proudly established Filipino-owned manufacturing and printing business based in Valenzuela City, Philippines, since 2024. We specialize in manufacturing high-quality canvas tote bags and customized products designed to meet the needs of businesses, organizations, resellers, and individuals.
                        </p>
                    </div>
                    <img src="/images/brand/monogram.webp" alt="" className="mx-auto w-full max-w-[380px] rotate-3 drop-shadow-[0_20px_24px_rgb(0_0_0/0.35)]" loading="lazy" />
                </div>
                <Sparkle className="absolute top-8 right-6 size-12" />
            </section>

            <Marquee items={['BIR registered', 'DTI registered', 'PhilGEPS registered', 'Since 2024']} />

            <section className="sheet-paper py-16">
                <div className="wrap">
                    <div className="max-w-[64ch] space-y-5 text-[18px] leading-relaxed text-ink-soft">
                        {STORY.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
                    </div>
                    <blockquote className="mt-12 border-l-4 border-red pl-5">
                        <p className="font-head text-[clamp(1.3rem,2.6vw,1.9rem)] font-bold text-teal-deep">Our commitment is simple: To deliver quality, value, and satisfaction in every order.</p>
                        <p className="mt-3 text-[16px] text-ink-soft">Thank you for choosing Miggy Totes N Press — your trusted partner for customized canvas products and printing services.</p>
                    </blockquote>

                    <ul className="mt-16 grid gap-6 sm:grid-cols-3">
                        {FACTS.map(([big, small], i) => (
                            <li key={big} className="sticker px-6 py-7 text-center" style={{ '--tilt': ['-2deg', '1deg', '-1deg'][i] }}>
                                <span className="display stack-red block text-[56px]">{big}</span>
                                <span className="mt-2 block text-[16px] font-semibold text-ink-soft">{small}</span>
                            </li>
                        ))}
                    </ul>

                    {/* Placeholders until the shop sends workshop photos. */}
                    <h2 className="display stack-teal mt-20 text-[clamp(2rem,4vw,3rem)]">Inside the workshop</h2>
                    <p className="mt-2 text-ink-soft">Workshop photos coming soon.</p>
                    <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3">
                        {['tote-bags', 'wallets-pouches', 'drawstring-bags-pouches'].map((kind, i) => (
                            <div key={kind} className={`sticker ${i === 2 ? 'hidden md:block' : ''}`} style={{ '--tilt': ['1.5deg', '-2deg', '2deg'][i] }}>
                                <ProductArt kind={kind} name="Workshop photo placeholder" seed={i + 1} className="aspect-square w-full" />
                            </div>
                        ))}
                    </div>

                    <div className="mt-16 flex flex-wrap gap-4">
                        <Link href="/products" className="btn btn-teal btn-lg">See what we make</Link>
                        <Link href="/contact" className="btn btn-white btn-lg">Get in touch</Link>
                    </div>
                </div>
            </section>
        </>
    );
}
