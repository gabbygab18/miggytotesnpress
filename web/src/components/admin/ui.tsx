'use client';

import { useActionState, useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { login, logout } from '@/app/admin/actions';
import { uploadImage } from '@/lib/adminUpload';
import { copyText } from '@/lib/format';

const errorBox = 'mb-5 rounded-xl bg-red/10 px-4 py-3 text-[14px] font-medium text-red-deep';

/**
 * Every admin form. Asks `confirm` first, uploads the photos picked in
 * <input type="file" data-dir="…"> (lib/adminUpload.ts) and posts their paths
 * under the same name, then shows the action's validation messages.
 */
export function AdminForm({ action, confirm, children, ...props }: Omit<React.ComponentProps<'form'>, 'action'> & { action: (fd: FormData) => Promise<string[] | void>; confirm?: string }) {
    const [errors, setErrors] = useState<string[]>([]);
    const [pending, start] = useTransition();

    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (pending || (confirm && !window.confirm(confirm))) return;
        const form = e.currentTarget;
        start(async () => {
            const fd = new FormData(form);
            try {
                for (const input of form.querySelectorAll<HTMLInputElement>('input[type=file][data-dir]')) {
                    fd.delete(input.name);
                    for (const file of input.files) fd.append(input.name, await uploadImage(file, input.dataset.dir));
                }
            } catch (err) {
                setErrors([(err as Error).message]);
                return;
            }
            setErrors((await action(fd)) || []);
        });
    };

    return (
        <>
            {errors.length > 0 && (
                <div className={errorBox} role="alert">
                    {errors.map((m) => <p key={m}>{m}</p>)}
                </div>
            )}
            <form {...props} onSubmit={submit} aria-busy={pending}>
                {children}
            </form>
        </>
    );
}

export function LoginForm() {
    const [state, action] = useActionState(login, {});
    return (
        <form action={action} className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.5)]">
            <img src="/images/brand/logo-sm.webp" alt="Miggy Totes N Press" className="mx-auto -mt-2 h-auto w-48" />
            <h1 className="mt-4 text-center text-[18px] font-bold">Admin log in</h1>
            <div className="mt-5 space-y-4">
                <div>
                    <label htmlFor="email" className="a-label">Email</label>
                    <input id="email" name="email" type="email" defaultValue={state.email} required autoFocus autoComplete="username" className="a-input" aria-invalid={state.error ? true : undefined} aria-describedby={state.error ? 'email-err' : undefined} />
                    {state.error && <p id="email-err" className="mt-1.5 text-[13px] font-medium text-red-deep">{state.error}</p>}
                </div>
                <div>
                    <label htmlFor="password" className="a-label">Password</label>
                    <input id="password" name="password" type="password" required autoComplete="current-password" className="a-input" />
                </div>
                <button className="a-btn a-btn-primary w-full">Log in</button>
            </div>
        </form>
    );
}

type NavItem = [href: string, label: string, badge: number];

export function Nav({ items }: { items: NavItem[] }) {
    const path = usePathname();
    // Phones: a menu button opens the list; it closes again on the next page.
    const [open, setOpen] = useState(false);
    useEffect(() => setOpen(false), [path]);
    const waiting = items.reduce((a, [, , badge]) => a + badge, 0);
    return (
        <>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="admin-nav" aria-label={open ? 'Close menu' : 'Open menu'}
            className="absolute top-4 right-4 grid size-11 place-items-center rounded-xl text-white ring-1 ring-white/25 hover:bg-white/10 lg:hidden">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
            {!open && waiting > 0 && <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-red px-1.5 text-[12px] font-semibold">{waiting}</span>}
        </button>
        <nav id="admin-nav" className={`${open ? 'flex' : 'hidden'} flex-col gap-1 px-3 pb-4 lg:flex`} aria-label="Admin">
            {items.map(([href, label, badge]) => {
                const active = href === '/admin' ? path === href : path.startsWith(href);
                return (
                    <Link key={href} href={href} aria-current={active ? 'page' : undefined}
                        className={`flex h-10 shrink-0 items-center justify-between gap-3 rounded-xl px-3 text-[15px] font-semibold ${active ? 'bg-mustard text-ink' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}>
                        {label}
                        {badge > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-red px-1.5 text-[12px] text-white">{badge}</span>}
                    </Link>
                );
            })}
            <a href="/" target="_blank" rel="noopener" className="flex h-10 shrink-0 items-center rounded-xl px-3 text-[15px] text-white/70 hover:bg-white/10">View site ↗</a>
            <form action={logout} className="shrink-0 lg:mt-4">
                <button className="flex h-10 w-full items-center rounded-xl px-3 text-[15px] text-white/70 hover:bg-white/10">Log out</button>
            </form>
        </nav>
        </>
    );
}

/** The flash cookie is shown once: forget it as soon as it's on screen. */
export function ClearFlash() {
    useEffect(() => {
        document.cookie = 'flash_success=; Max-Age=0; path=/admin';
        document.cookie = 'flash_error=; Max-Age=0; path=/admin';
    }, []);
    return null;
}

export function CopyButton({ text, label, copied, target }: { text?: string; target?: string; label: string; copied: string }) {
    const [done, setDone] = useState(false);
    const copy = async () => setDone(await copyText(text ?? (document.getElementById(target) as HTMLInputElement).value));
    return <button type="button" className="a-btn a-btn-primary" onClick={copy}>{done ? copied : label}</button>;
}

/** A <select> that submits its form on change (the orders status filter). */
export function AutoSelect(props: React.ComponentProps<'select'>) {
    return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}

export function SelectAllInput(props: React.ComponentProps<'input'>) {
    return <input {...props} readOnly onClick={(e) => e.currentTarget.select()} />;
}
