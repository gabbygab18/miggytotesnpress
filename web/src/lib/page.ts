import type { Metadata } from 'next';
import { meta } from './shop';

/** A page's <title> and description, as the Laravel version rendered them. */
export function pageMeta(title: string | null, description: string): Metadata {
    const m = meta(title, description);
    return { title: { absolute: m.title }, description: m.description, openGraph: { title: m.title, description: m.description } };
}

export type Params<T> = { params: Promise<T> };
export type Search = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
