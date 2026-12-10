import { z } from 'zod';
import { db } from '@/lib/supabase';
import { done, invalid, tooMany, zodErrors } from '@/lib/api';
import { allow } from '@/lib/access';

const Review = z.object({
    name: z.string({ error: 'Enter your name (or your company’s).' }).trim().min(1, 'Enter your name (or your company’s).').max(120),
    rating: z.number({ error: 'Tap the stars to rate us.' }).int().min(1, 'Tap the stars to rate us.').max(5),
    comment: z.string({ error: 'Tell us how your order went.' }).trim().min(1, 'Tell us how your order went.').min(5, 'Tell us a little more.').max(2000),
});

/** Saved as pending: it shows on the site once the shop approves it in Admin. */
export async function POST(request: Request) {
    const body = await request.json().catch(() => ({}));
    // Bots fill every field; people never see this one.
    if (body.company_website) return done(null, { reviewSent: true });
    if (!(await allow('forms', 10, 60))) return tooMany();
    const parsed = Review.safeParse(body);
    if (!parsed.success) return invalid(zodErrors(parsed.error));
    const { error } = await db().from('reviews').insert(parsed.data);
    if (error) throw new Error(error.message);
    return done(null, { reviewSent: true });
}
