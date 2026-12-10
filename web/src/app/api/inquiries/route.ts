import { z } from 'zod';
import { db } from '@/lib/supabase';
import { done, invalid, tooMany, zodErrors } from '@/lib/api';
import { allow } from '@/lib/access';

const blank = (v: unknown) => (v === '' || v === undefined ? null : v);

const Inquiry = z
    .object({
        name: z.string({ error: 'Enter your name so we know who to reply to.' }).trim().min(1, 'Enter your name so we know who to reply to.').max(120),
        phone: z.preprocess(blank, z.string().trim().max(30).regex(/^[0-9+()\-\s]{7,}$/, 'Enter a mobile number, e.g. 0917 123 4567.').nullable()),
        email: z.preprocess(blank, z.email('That email doesn’t look right.').max(190).nullable()),
        subject: z.preprocess(blank, z.string().trim().max(160).nullable()),
        message: z.string({ error: 'Tell us what you need: item, quantity, and when.' }).trim().min(1, 'Tell us what you need: item, quantity, and when.').max(3000),
    })
    .refine((d) => d.phone || d.email, { path: ['phone'], message: 'Enter a mobile number or an email so we can reply.' });

export async function POST(request: Request) {
    const body = await request.json().catch(() => ({}));
    if (body.company_website) return done(null, { inquirySent: true });
    if (!(await allow('forms', 10, 60))) return tooMany();
    const parsed = Inquiry.safeParse(body);
    if (!parsed.success) return invalid(zodErrors(parsed.error));
    const { error } = await db().from('inquiries').insert(parsed.data);
    if (error) throw new Error(error.message);
    return done(null, { inquirySent: true });
}
