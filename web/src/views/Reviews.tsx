'use client';

import { useForm, usePage } from '@/lib/inertia';
import { CheckIcon } from '@/components/Icons';
import { Field } from '@/views/Contact';

const Star = ({ on, className = 'size-5' }: any) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className} ${on ? 'text-mustard' : 'text-ink/15'}`}>
        <path fill="currentColor" stroke="#0d3b34" strokeWidth="1.2" strokeLinejoin="round" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
    </svg>
);

const Stars = ({ rating, className }: any) => (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => <Star key={n} on={n <= Math.round(rating)} className={className} />)}
    </span>
);

const WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

/** Testimonials: approved reviews, and a form to leave one (shown after the shop approves it). */
export default function Reviews({ reviews, average, count }: any) {
    const { flash } = usePage().props;
    const form = useForm({ name: '', rating: 0, comment: '', company_website: '' });
    const submit = (e) => {
        e.preventDefault();
        form.post('/reviews', { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <>
            <section className="sheet-paper border-b-2 border-line">
                <div className="wrap pt-12 pb-12">
                    <h1 className="display stack-red text-[clamp(2.6rem,6vw,4.6rem)]">Reviews</h1>
                    <p className="mt-3 max-w-[56ch] text-[18px] text-ink-soft">What our customers say about our totes, printing and service.</p>
                    {count > 0 && (
                        <p className="mt-6 flex flex-wrap items-center gap-3">
                            <span className="num display text-[44px] leading-none">{average.toFixed(1)}</span>
                            <Stars rating={average} className="size-7" />
                            <span className="text-[15px] text-ink-soft">from {count} {count === 1 ? 'review' : 'reviews'}</span>
                        </p>
                    )}
                </div>
            </section>

            <section className="py-12">
                <div className="wrap grid items-start gap-10 lg:grid-cols-[1.4fr_1fr]">
                    <div>
                        {reviews.length > 0 ? (
                            <ul className="grid gap-5 sm:grid-cols-2">
                                {reviews.map((r) => (
                                    <li key={r.id} className="flex flex-col border-2 border-line bg-white p-5">
                                        <Stars rating={r.rating} />
                                        <p className="mt-3 flex-1 text-[16px] leading-relaxed whitespace-pre-line">“{r.comment}”</p>
                                        <p className="mt-4 text-[14px]"><strong>{r.name}</strong> <span className="text-ink-soft">· {r.date}</span></p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="border-2 border-dashed border-line px-6 py-12 text-center text-[16px] text-ink-soft">No reviews yet. Ordered from us? Be the first to leave one.</p>
                        )}
                    </div>

                    <form id="rate" onSubmit={submit} noValidate className="sticker scroll-mt-24 !p-6 sm:!p-8 lg:sticky lg:top-24" style={{ '--tilt': '0.5deg' }}>
                        <h2 className="display stack-red text-[32px]">Rate our service</h2>
                        <p className="mt-1 text-ink-soft">How was your order? Your review shows here once we’ve checked it.</p>
                        {flash.reviewSent && (
                            <p role="status" className="mt-5 flex items-center gap-2 rounded-2xl bg-teal px-4 py-3 font-semibold text-white">
                                <CheckIcon className="size-5" /> Thank you! We’ll post your review soon.
                            </p>
                        )}
                        <fieldset className="mt-6">
                            <legend className="label">Your rating</legend>
                            <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <label key={n} className="cursor-pointer rounded-md p-0.5 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-blue">
                                        <input type="radio" name="rating" value={n} checked={form.data.rating === n} onChange={() => form.setData('rating', n)} className="sr-only" />
                                        <Star on={n <= form.data.rating} className="size-10" />
                                        <span className="sr-only">{n} {n === 1 ? 'star' : 'stars'}, {WORDS[n]}</span>
                                    </label>
                                ))}
                                <span className="ml-2 text-[15px] font-semibold text-ink-soft" aria-hidden="true">{WORDS[form.data.rating]}</span>
                            </div>
                            {form.errors.rating && <p className="error">{form.errors.rating}</p>}
                        </fieldset>
                        <div className="mt-4 grid gap-4">
                            <Field form={form} name="name" label="Your name or company" autoComplete="name" required />
                            <Field form={form} name="comment" label="Your review" as="textarea" rows={5} required placeholder="e.g. 200 totes for our seminar, neat stitching and delivered on time." />
                        </div>
                        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.data.company_website} onChange={(e) => form.setData('company_website', e.target.value)} />
                        <button type="submit" disabled={form.processing} className="btn btn-teal btn-lg mt-6 w-full">{form.processing ? 'Sending…' : 'Send review'}</button>
                    </form>
                </div>
            </section>
        </>
    );
}
