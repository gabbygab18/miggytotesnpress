import { cache } from 'react';
import { redirect } from 'next/navigation';
import { authClient, db } from './supabase';

/** The signed-in Supabase Auth user, if they're on the admins list. Once per request: the admin layout and page both ask. */
export const adminUser = cache(async () => {
    const { data } = await (await authClient()).auth.getUser();
    const email = data.user?.email?.toLowerCase();
    if (!email) return null;
    const { data: row } = await db().from('admins').select('email').eq('email', email).maybeSingle();
    return row ? data.user : null;
});

export const isAdmin = async () => (await adminUser()) !== null;

/** Every admin page and admin action starts with this. */
export async function requireAdmin() {
    const user = await adminUser();
    if (!user) redirect('/admin/login');
    return user;
}

/** Admin → Settings: key → [label, max length, format]. */
export const SETTING_FIELDS: Record<string, [string, number, ('email' | 'url')?]> = {
    email: ['Email for order & inquiry notifications', 190, 'email'],
    phone: ['Contact number', 60],
    address: ['Business address', 255],
    map_query: ['Google Maps search text (blank = address)', 255],
    hours: ['Business hours', 160],
    messenger_url: ['Messenger link (m.me/…)', 255, 'url'],
    facebook_url: ['Facebook page link', 255, 'url'],
    shopee_url: ['Shopee shop link', 255, 'url'],
    announcement: ['Announcement bar text (blank = hidden)', 160],
    payment_accounts: ['Payment accounts, one per line: Type | Name | Number', 3000],
    payment_note: ['Payment note on the order page', 255],
};
