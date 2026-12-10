import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { db } from './supabase';

// The orders this browser placed or unlocked on My order: a signed cookie
// (customers have no accounts). Only those orders open for this browser.
const COOKIE = 'placed_orders';

const sign = (value: string) => createHmac('sha256', process.env.APP_SECRET!).update(value).digest('base64url');

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function seenOrders(): Promise<string[]> {
    const raw = (await cookies()).get(COOKIE)?.value;
    if (!raw) return [];
    const [body, mac] = raw.split('.');
    if (!body || !mac || !same(mac, sign(body))) return [];
    try {
        return JSON.parse(Buffer.from(body, 'base64url').toString());
    } catch {
        return [];
    }
}

/** Route handlers only: cookies can't be set while rendering a page. */
export async function rememberOrder(reference: string) {
    const seen = await seenOrders();
    if (seen.includes(reference)) return;
    const body = Buffer.from(JSON.stringify([reference, ...seen].slice(0, 20))).toString('base64url');
    (await cookies()).set(COOKIE, `${body}.${sign(body)}`, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 365 });
}

export const ownsOrder = async (reference: string) => (await seenOrders()).includes(reference);

/** The link staff send in Messenger: signed, so it opens the order without the lookup. */
export const orderLinkSignature = (reference: string) => sign(`order:${reference}`);
export const validOrderLink = (reference: string, signature: string | null) => !!signature && same(signature, orderLinkSignature(reference));

export async function clientIp(): Promise<string> {
    const h = await headers();
    return (h.get('x-forwarded-for')?.split(',')[0] ?? h.get('x-real-ip') ?? '0.0.0.0').trim();
}

/** False once this visitor went over `max` tries in `seconds`. */
export async function allow(bucket: string, max: number, seconds: number): Promise<boolean> {
    const { data, error } = await db().rpc('hit', { p_key: `${bucket}:${await clientIp()}`, p_max: max, p_seconds: seconds });
    return error ? true : Boolean(data); // the limiter failing must not block real customers
}
