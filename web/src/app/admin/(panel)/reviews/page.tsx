import { requireAdmin } from '@/lib/admin';
import { db, must } from '@/lib/supabase';
import type { Search } from '@/lib/page';
import { deleteReview, toggleReview } from '@/app/admin/actions';
import { AdminPage, listTime, Pager, pageNumber } from '@/components/admin/Page';
import { AdminForm, CopyButton, SelectAllInput } from '@/components/admin/ui';

const PER = 30;

export default async function Page({ searchParams }: Search) {
    await requireAdmin();
    const page = pageNumber((await searchParams).page);
    const res = await db()
        .from('reviews')
        .select('*', { count: 'exact' })
        .order('is_approved')
        .order('created_at', { ascending: false })
        .range((page - 1) * PER, page * PER - 1);
    const reviews = must(res);

    return (
        <AdminPage title="Reviews" sub="From the Reviews page. New ones wait here until you show them on the site.">
            {/* The link to send customers: it opens the Reviews page at the rating form. */}
            <div className="a-card mb-5 flex flex-wrap items-center gap-3 p-4 text-[14px]">
                <span className="font-bold">Link to send customers:</span>
                <SelectAllInput id="review-link" defaultValue={`${process.env.NEXT_PUBLIC_SITE_URL}/reviews#rate`} className="a-input num min-w-0 flex-1" />
                <CopyButton target="review-link" label="Copy link" copied="Copied!" />
            </div>
            <div className="a-card overflow-x-auto">
                <table className="a-table min-w-[720px]">
                    <thead><tr><th>From</th><th>Rating & comment</th><th>Received</th><th></th></tr></thead>
                    <tbody>
                        {reviews.map((r) => (
                            <tr key={r.id} className={r.is_approved ? '' : 'bg-mustard/15'}>
                                <td className="font-bold">{r.name}<span className="block text-[13px] font-normal text-ink-soft">{r.is_approved ? 'On the site' : 'Waiting for approval'}</span></td>
                                <td>
                                    <span className="text-[16px] tracking-widest text-[#d99a1e]" aria-label={`${r.rating} out of 5`}>{'★'.repeat(r.rating)}<span className="text-ink-soft/40">{'★'.repeat(5 - r.rating)}</span></span>
                                    <span className="block text-ink-soft">{r.comment}</span>
                                </td>
                                <td className="whitespace-nowrap text-ink-soft">{listTime(r.created_at)}</td>
                                <td className="whitespace-nowrap text-right">
                                    <AdminForm action={toggleReview.bind(null, r.id)} className="inline">
                                        <button className={`a-btn ${r.is_approved ? 'a-btn-ghost' : 'a-btn-primary'}`}>{r.is_approved ? 'Hide' : 'Show on site'}</button>
                                    </AdminForm>
                                    <AdminForm action={deleteReview.bind(null, r.id)} confirm="Delete this review?" className="ml-2 inline">
                                        <button className="text-[13px] text-ink-soft underline hover:text-red">Delete</button>
                                    </AdminForm>
                                </td>
                            </tr>
                        ))}
                        {reviews.length === 0 && <tr><td colSpan={4} className="py-10 text-center text-ink-soft">No reviews yet.</td></tr>}
                    </tbody>
                </table>
            </div>
            <Pager page={page} per={PER} total={res.count ?? 0} path="/admin/reviews" />
        </AdminPage>
    );
}
