import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL!;

let service: SupabaseClient | null = null;

/** Server only: full access with the service-role key. Every write goes through here, after its own checks. */
export function db(): SupabaseClient {
    service ??= createClient(url(), process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
    return service;
}

/** The signed-in admin's Supabase Auth session, kept in cookies. */
export async function authClient() {
    const store = await cookies();
    return createServerClient(url(), process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
        cookies: {
            getAll: () => store.getAll(),
            setAll: (list) => {
                try {
                    list.forEach(({ name, value, options }) => store.set(name, value, options));
                } catch {
                    /* called from a Server Component: the proxy refreshes the session instead */
                }
            },
        },
    });
}

/** Public URL of a file in the "media" bucket (product photos, color photos). */
export const mediaUrl = (path: string | null | undefined) => (path ? `${url()}/storage/v1/object/public/media/${path.split('/').map(encodeURIComponent).join('/')}` : null);

/** uploads/…/name.webp -> name.thumb.webp; null for anything else. */
export const thumbPath = (path: string | null | undefined) =>
    path && path.startsWith('uploads/') && path.endsWith('.webp') && !path.endsWith('.thumb.webp') ? `${path.slice(0, -5)}.thumb.webp` : null;

/** Thumbnail URL, falling back to the full photo. */
export const thumbUrl = (path: string | null | undefined) => mediaUrl(thumbPath(path) ?? path);

/** Throws on a Supabase error so a failed query never renders as "nothing found". */
export function must<T>(res: { data: T; error: { message: string } | null }): T {
    if (res.error) throw new Error(res.error.message);
    return res.data;
}
