import Reviews from '@/views/Reviews';
import { db, must } from '@/lib/supabase';
import { manila } from '@/lib/shop';
import { pageMeta } from '@/lib/page';

export const metadata = pageMeta('Reviews', 'What our customers say about Miggy Totes N Press: ratings and comments on our tote bags, printing and service.');

export default async function Page() {
    const all = must(await db().from('reviews').select('id, name, rating, comment, created_at').eq('is_approved', true).order('created_at', { ascending: false })) as any[];
    const average = all.length ? Math.round((all.reduce((n, r) => n + r.rating, 0) / all.length) * 10) / 10 : 0;
    return (
        <Reviews
            reviews={all.slice(0, 60).map((r) => ({ id: r.id, name: r.name, rating: r.rating, comment: r.comment, date: manila(r.created_at, { month: 'short', year: 'numeric' }) }))}
            average={average}
            count={all.length}
        />
    );
}
