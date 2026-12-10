'use client';

// A small stand-in for the Inertia helpers the pages were written with
// (usePage, useForm, router, Link), on top of the Next.js App Router.
// Forms post JSON to /api/...; the reply is { errors } or { redirect, flash }.

import NextLink from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import type { Flash, NavCategory, Store } from './types';
import { MIN_QTY, TIERS } from './pricing';

const PRICING = { minQty: MIN_QTY, tiers: TIERS };

type Shared = { store: Store; navCategories: NavCategory[] };
type SiteValue = Shared & { flash: Flash; setFlash: (f: Flash) => void };

const SiteContext = createContext<SiteValue | null>(null);

export function SiteProvider({ store, navCategories, children }: Shared & { children: ReactNode }) {
    const [flash, setFlash] = useState<Flash>({});
    const pathname = usePathname();
    // A flash belongs to the page it was set for: clear it when the visitor moves on.
    const at = useRef(pathname);
    useEffect(() => {
        if (at.current !== pathname) setFlash({});
        at.current = pathname;
    }, [pathname]);
    const value = useMemo(() => ({ store, navCategories, flash, setFlash }), [store, navCategories, flash]);
    return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

function useSite() {
    const site = useContext(SiteContext);
    if (!site) throw new Error('SiteProvider missing');
    return site;
}

export function usePage() {
    const { store, navCategories, flash } = useSite();
    const pathname = usePathname();
    const search = useSearchParams()?.toString();
    return { props: { store, navCategories, flash, pricing: PRICING }, url: search ? `${pathname}?${search}` : pathname };
}

type Visit = { preserveScroll?: boolean; preserveState?: boolean; replace?: boolean; onSuccess?: () => void; onError?: (errors: Record<string, string>) => void };
type Reply = { errors?: Record<string, string>; redirect?: string | null; flash?: Flash };

/** POST to the API twin of a page URL; shared by router.post and useForm.post. */
async function send(url: string, body: unknown): Promise<Reply> {
    try {
        const res = await fetch(`/api${url}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body ?? {}) });
        const json = await res.json().catch(() => ({}));
        if (res.ok) return json;
        if (json.errors) return json;
        return { errors: { form: res.status === 404 ? 'We couldn’t find that. Reload the page and try again.' : 'Something went wrong. Please try again.' } };
    } catch {
        return { errors: { form: 'No connection. Check your internet and try again.' } };
    }
}

export function useRouterShim() {
    const next = useRouter();
    const pathname = usePathname();
    const { setFlash } = useSite();

    const land = useCallback(
        (reply: Reply, opts: Visit) => {
            setFlash(reply.flash ?? {});
            const to = reply.redirect;
            if (to && to !== pathname) next.push(to, { scroll: !opts.preserveScroll });
            else next.refresh();
            opts.onSuccess?.();
        },
        [next, pathname, setFlash],
    );

    return useMemo(
        () => ({
            visit: (url: string, opts: Visit = {}) => next.push(url, { scroll: !opts.preserveScroll }),
            get: (url: string, data: Record<string, unknown> = {}, opts: Visit = {}) => {
                const q = new URLSearchParams(Object.entries(data).map(([k, v]) => [k, String(v)])).toString();
                const to = q ? `${url}?${q}` : url;
                if (opts.replace) next.replace(to, { scroll: !opts.preserveScroll });
                else next.push(to, { scroll: !opts.preserveScroll });
            },
            post: async (url: string, data: unknown = {}, opts: Visit = {}) => {
                const reply = await send(url, data);
                if (reply.errors) {
                    const message = Object.values(reply.errors)[0];
                    if (message) setFlash({ notice: message });
                    opts.onError?.(reply.errors);
                    return;
                }
                land(reply, opts);
            },
            land,
            notice: (message: string) => setFlash({ notice: message }),
        }),
        [next, land, setFlash],
    );
}

/** Inertia's `router`, as a hook (the App Router's navigation lives in React context). */
export const useInertiaRouter = useRouterShim;

type Data = Record<string, any>;

export function useForm<T extends Data>(initial: T) {
    const [data, setDataState] = useState<T>(initial);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const start = useRef(initial);
    const transformer = useRef<(d: T) => Data>((d) => d);
    const router = useRouterShim();

    const setData = useCallback((key: keyof T | ((d: T) => T) | Partial<T>, value?: unknown) => {
        if (typeof key === 'function') setDataState(key);
        else if (typeof key === 'object') setDataState((d) => ({ ...d, ...key }));
        else setDataState((d) => ({ ...d, [key]: value }));
    }, []);

    const post = useCallback(
        async (url: string, opts: Visit = {}) => {
            setProcessing(true);
            const reply = await send(url, transformer.current(data));
            setProcessing(false);
            if (reply.errors) {
                setErrors(reply.errors);
                // Not about one field (too many tries, no connection): say it out loud.
                const general = reply.errors.form ?? reply.errors.order;
                if (general) router.notice(general);
                opts.onError?.(reply.errors);
                return;
            }
            setErrors({});
            router.land(reply, opts);
        },
        [data, router],
    );

    return {
        data,
        setData,
        errors,
        processing,
        progress: null as { percentage: number } | null,
        post,
        setError: (key: string, message: string) => setErrors((e) => ({ ...e, [key]: message })),
        clearErrors: () => setErrors({}),
        transform: (fn: (d: T) => Data) => {
            transformer.current = fn;
        },
        reset: (...keys: (keyof T)[]) =>
            setDataState((d) => (keys.length ? { ...d, ...Object.fromEntries(keys.map((k) => [k, start.current[k]])) } : start.current)),
    };
}

/** next/link, accepting (and ignoring) Inertia's visit options. */
export function Link({ preserveScroll, preserveState, ...props }: ComponentProps<typeof NextLink> & { preserveScroll?: boolean; preserveState?: boolean }) {
    return <NextLink scroll={!preserveScroll} {...props} />;
}
