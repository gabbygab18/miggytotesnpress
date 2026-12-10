import { NextResponse } from 'next/server';
import type { ZodError } from 'zod';
import type { Flash } from './types';

// What a form post gets back; the browser side is useForm() in lib/inertia.tsx.

/** Field errors, keyed like the form's fields: { phone: 'Enter a mobile…' }. */
export const invalid = (errors: Record<string, string>) => NextResponse.json({ errors }, { status: 422 });

export function zodErrors(e: ZodError): Record<string, string> {
    const out: Record<string, string> = {};
    for (const issue of e.issues) {
        const key = issue.path[0] === 'items' ? 'items' : issue.path.join('.');
        out[key] ??= issue.message;
    }
    return out;
}

/** Done: go here (or stay, when null) and show this flash. */
export const done = (redirect: string | null, flash: Flash = {}) => NextResponse.json({ redirect, flash });

export const tooMany = () => invalid({ form: 'Too many tries. Wait a minute and try again.' });
