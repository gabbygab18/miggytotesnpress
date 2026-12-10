import { Link } from '@/lib/inertia';
import { Sparkle } from '@/components/Icons';
import TERMS from '@/lib/terms.json';

// The shop's own terms (Dec 2026). The order agreement prints the same text.
export default function Terms() {
    return (
        <>
            <section className="sheet-paper relative overflow-hidden border-b-2 border-line">
                <div className="wrap pt-12 pb-14">
                    <p className="text-[13px] font-semibold tracking-[0.22em] text-teal uppercase">Before you order</p>
                    <h1 className="display stack-red mt-3 text-[clamp(2.6rem,6vw,4.6rem)]">Terms and conditions</h1>
                    <p className="mt-6 max-w-[60ch] text-[18px] leading-relaxed text-ink-soft">{TERMS.intro}</p>
                </div>
                <Sparkle className="absolute top-8 right-6 size-12" />
            </section>

            <section className="sheet-paper py-14">
                <div className="wrap">
                <div className="max-w-[72ch] space-y-10">
                    {TERMS.sections.map((s, i) => (
                        <div key={s.title}>
                            <h2 className="font-head text-[clamp(1.3rem,2.4vw,1.7rem)] font-bold text-teal-deep">
                                <span className="text-red">{i + 1}.</span> {s.title}
                            </h2>
                            {s.items && (
                                <ul className="mt-3 list-disc space-y-2 pl-5 text-[17px] leading-relaxed text-ink-soft marker:text-teal">
                                    {s.items.map((t) => <li key={t}>{t}</li>)}
                                </ul>
                            )}
                            {s.text?.map((t) => <p key={t} className="mt-3 text-[17px] leading-relaxed text-ink-soft">{t}</p>)}
                        </div>
                    ))}
                    <p className="border-l-4 border-red pl-5 font-head text-[clamp(1.2rem,2.2vw,1.5rem)] font-bold text-teal-deep">{TERMS.closing}</p>
                    <div className="flex flex-wrap gap-4">
                        <Link href="/products" className="btn btn-teal btn-lg">Start an order</Link>
                        <Link href="/contact" className="btn btn-white btn-lg">Ask a question</Link>
                    </div>
                </div>
                </div>
            </section>
        </>
    );
}
