'use client';

import { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@/lib/inertia';
import { useInertiaRouter } from '@/lib/inertia';
import { lineLabel, useBag } from '@/lib/bag';
import { lockScroll } from '@/lib/scroll';
import { money, plural, pesos } from '@/lib/format';
import { TIER_LABEL, lineTotal, tierFor, unitPrice } from '@/lib/pricing';
import { ProductImage } from './ProductArt';
import QtyInput from './QtyInput';
import { BagIcon, CloseIcon, FacebookIcon, MenuIcon, MessengerIcon, PhoneIcon, PinIcon, ClockIcon, StoreIcon, TrashIcon, UserIcon } from './Icons';

const NAV = [
    ['/products', 'Products'],
    ['/clients', 'Clients'],
    ['/reviews', 'Reviews'],
    ['/price-list', 'Price list'],
    ['/about', 'About'],
    ['/contact', 'Contact'],
];

/** A native <dialog> driven by state: Esc, focus trap and backdrop for free. It slides in and out in CSS (.drawer). */
function Sheet({ open, onClose, className, label, children }: any) {
    const ref = useRef(null);
    useEffect(() => {
        const d = ref.current;
        if (open && !d.open) d.showModal();
        if (!open && d.open) d.close();
        lockScroll(open);
    }, [open]);
    return (
        <dialog ref={ref} aria-label={label} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} className={className}>
            {children}
        </dialog>
    );
}

/** Simmer-style chrome: a red rail on wide screens, a ruled header everywhere. */
function Rail({ onMenu }: any) {
    return (
        <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-20 flex-col items-center justify-between border-r-2 border-line bg-red py-4 lg:flex">
            <Link href="/contact" className="icon-btn" aria-label="Find us and contact us">
                <PinIcon className="size-5" />
            </Link>
            <button type="button" onClick={onMenu} className="icon-btn" aria-label="Open menu">
                <MenuIcon className="size-6" />
            </button>
            <Link href="/my-order" className="icon-btn" aria-label="My order">
                <UserIcon className="size-5" />
            </Link>
        </aside>
    );
}

function BagButton() {
    const bag = useBag();
    return (
        <button type="button" onClick={() => bag.setOpen(true)} className="icon-btn relative" aria-label={`Open bag, ${plural(bag.lines.length, 'item')}`}>
            <BagIcon className="size-5" />
            {bag.lines.length > 0 && <span className="num absolute -top-1 -right-1 grid size-[21px] place-items-center rounded-full bg-ink text-[11px] text-paper">{bag.lines.length}</span>}
        </button>
    );
}

function Header({ onMenu }: any) {
    const { url } = usePage();
    return (
        <header className="no-print sticky top-0 z-30 border-b-2 border-line bg-paper">
            <div className="flex h-[72px] items-center justify-between gap-4 px-4">
                <Link href="/" className="shrink-0" aria-label="Miggy Totes N Press home">
                    <img src="/images/brand/logo-sm.webp" alt="Miggy Totes N Press" width="360" height="243" className="h-[54px] w-auto" />
                </Link>
                <nav aria-label="Main" className="hidden lg:block">
                    <ul className="flex items-center">
                        {NAV.map(([href, label]) => (
                            <li key={href}>
                                <Link href={href} aria-current={url.startsWith(href) ? 'page' : undefined} className="px-3 py-2 text-[12.5px] tracking-[0.12em] uppercase hover:text-red hover:underline aria-[current=page]:text-red aria-[current=page]:underline">
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="flex items-center gap-2">
                    <Link href="/contact" className="icon-btn lg:hidden" aria-label="Find us and contact us"><PinIcon className="size-5" /></Link>
                    <Link href="/my-order" className="icon-btn max-[380px]:hidden lg:hidden" aria-label="My order"><UserIcon className="size-5" /></Link>
                    <button type="button" onClick={onMenu} className="icon-btn lg:hidden" aria-label="Open menu"><MenuIcon className="size-5" /></button>
                    <BagButton />
                </div>
            </div>
        </header>
    );
}

function Menu({ open, onClose }: any) {
    const { store, navCategories } = usePage().props;
    return (
        <Sheet open={open} onClose={onClose} label="Menu" className="drawer drawer-left m-0 h-dvh max-h-none w-full max-w-none bg-paper p-0 text-ink">
            <div className="flex min-h-full flex-col">
                <div className="flex h-[72px] items-center justify-between border-b-2 border-line px-4">
                    <img src="/images/brand/logo-sm.webp" alt="" className="h-[54px] w-auto" />
                    <button type="button" onClick={onClose} className="icon-btn" aria-label="Close menu"><CloseIcon className="size-5" /></button>
                </div>
                <div className="grid flex-1 md:grid-cols-2">
                    <nav aria-label="Main" className="border-line md:border-r-2">
                        <ul>
                            {[['/', 'Home'], ...NAV, ['/my-order', 'My order']].map(([href, label], i) => (
                                <li key={href} className="menu-item border-b-2 border-line" style={{ '--i': i }}>
                                    <Link href={href} onClick={onClose} className="block px-4 py-3 font-head text-[clamp(2rem,5vw,3.4rem)] leading-tight hover:bg-red hover:text-white">
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <div className="px-4 py-6">
                        <p className="text-[12px] tracking-[0.12em] text-ink-soft uppercase">Shop by category</p>
                        <ul className="mt-3 space-y-2">
                            {navCategories.map((c) => (
                                <li key={c.slug}><Link href={`/products?category=${c.slug}`} onClick={onClose} className="font-head text-[24px] hover:text-red hover:underline">{c.name}</Link></li>
                            ))}
                        </ul>
                        {store.messenger && (
                            <a href={store.messenger} target="_blank" rel="noopener noreferrer" className="btn btn-teal mt-8 w-full">
                                <MessengerIcon className="size-5" /> Message us
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </Sheet>
    );
}

function BagDrawer() {
    const bag = useBag();
    const router = useInertiaRouter();
    const close = () => bag.setOpen(false);
    const checkout = () => {
        close();
        router.visit(`/checkout?sizes=${[...new Set(bag.lines.map((l) => l.size.id))].join(',')}`);
    };
    return (
        <Sheet open={bag.open} onClose={close} label="Your bag" className="drawer drawer-right m-0 ml-auto h-dvh max-h-none w-full max-w-[440px] border-l-2 border-line bg-paper p-0 text-ink">
            <div className="flex h-full flex-col">
                <div className="flex h-[72px] items-center justify-between border-b-2 border-line px-5">
                    <h2 className="text-[26px]">My bag</h2>
                    <button type="button" onClick={close} className="icon-btn" aria-label="Close bag">
                        <CloseIcon className="size-5" />
                    </button>
                </div>
                {bag.lines.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                        <div className="icon-btn !size-24 !bg-paper !text-red">
                            <BagIcon className="size-12" />
                        </div>
                        <p className="display mt-6 text-[26px]">Nothing here yet</p>
                        <p className="mt-2 text-ink-soft">Pick a product, choose a size and how many pieces, then add it here.</p>
                        <Link href="/products" onClick={close} className="btn btn-teal mt-6">Browse products</Link>
                    </div>
                ) : (
                    <>
                        <ul className="flex-1 divide-y-2 divide-line overflow-y-auto">
                            {bag.lines.map((l) => {
                                const unit = unitPrice(l.size, l.qty, l.addons, l.color, l.embroidery);
                                return (
                                    <li key={l.key} className="grid grid-cols-[72px_1fr] gap-3 px-5 py-4">
                                        <div className="self-start overflow-hidden border-2 border-line">
                                            <ProductImage product={l.product} />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <Link href={l.product.url} onClick={close} className="font-head text-[17px] leading-snug hover:text-red">{l.product.name}</Link>
                                                <button type="button" onClick={() => bag.remove(l.key)} className="-mt-1 -mr-1 grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:text-red" aria-label={`Remove ${l.product.name}`}>
                                                    <TrashIcon className="size-[18px]" />
                                                </button>
                                            </div>
                                            <p className="text-[13.5px] text-ink-soft">{lineLabel(l)}</p>
                                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                                <QtyInput size="sm" value={l.qty} onChange={(n) => bag.setQty(l.key, n)} label={l.product.name} min={l.product.minQty} />
                                                <span className="num text-right">
                                                    <span className="block">{money(lineTotal(l))}</span>
                                                    <span className="text-[12.5px] text-ink-soft">{TIER_LABEL[tierFor(l.qty)]} · {pesos(unit)}/pc</span>
                                                </span>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                        <div className="border-t-2 border-line px-5 pt-4 pb-5">
                            <div className="flex items-baseline justify-between">
                                <span className="text-[13px] tracking-[0.08em] uppercase">Subtotal · {plural(bag.pieces, 'pc')}</span>
                                <span className="num display text-[24px]">{money(bag.subtotal)}</span>
                            </div>
                            <p className="mt-1 text-[13px] text-ink-soft">Lalamove delivery, if you pick it, is paid by you.</p>
                            <button type="button" onClick={checkout} className="btn btn-teal btn-lg mt-4 w-full">Check out</button>
                        </div>
                    </>
                )}
            </div>
        </Sheet>
    );
}

function Footer() {
    const { store, navCategories } = usePage().props;
    const year = new Date().getFullYear();
    const col = 'text-[13px] tracking-[0.06em] text-paper hover:underline';
    return (
        <footer className="no-print border-t-2 border-line bg-teal text-paper">
            <div className="grid gap-8 px-4 pt-6 pb-4 md:grid-cols-[1fr_1fr_1.3fr]">
                <ul className="space-y-1">
                    {navCategories.map((c) => (
                        <li key={c.slug}><Link href={`/products?category=${c.slug}`} className={`${col} inline-block py-1`}>{c.name}</Link></li>
                    ))}
                </ul>
                <ul className="space-y-1">
                    {[['/price-list', 'Price list'], ['/clients', 'Clients'], ['/reviews', 'Reviews'], ['/my-order', 'Find my order'], ['/about', 'About us'], ['/contact', 'Contact & quotes'], ['/terms', 'Terms and conditions']].map(([href, label]) => (
                        <li key={href}><Link href={href} className={`${col} inline-block py-1`}>{label}</Link></li>
                    ))}
                </ul>
                <div>
                    <p className="font-head text-[24px] text-mustard">[MIGGY N’ PRESS]</p>
                    <p className="mt-2 text-[13px]">Totes, pouches and printed souvenirs, made to order from 30 pieces.</p>
                    <ul className="mt-4 space-y-1.5 text-[13px]">
                        {store.phone && <li className="flex gap-2"><PhoneIcon className="size-4 shrink-0" /><a href={`tel:${store.phone.replace(/[^0-9+]/g, '')}`} className="hover:underline">{store.phone}</a></li>}
                        {store.address && <li className="flex gap-2"><PinIcon className="size-4 shrink-0" />{store.address}</li>}
                        {store.hours && <li className="flex gap-2"><ClockIcon className="size-4 shrink-0" />{store.hours}</li>}
                    </ul>
                </div>
            </div>
            <div className="flex gap-4 px-4 pt-4 pb-6">
                {([[store.facebook, FacebookIcon, 'Facebook'], [store.messenger, MessengerIcon, 'Messenger'], [store.shopee, StoreIcon, 'Shopee shop']] as [string | null, any, string][]).map(([href, Icon, label]) =>
                    href ? (
                        <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label={label}>
                            <Icon className="size-5" />
                        </a>
                    ) : null,
                )}
            </div>
            <div className="flex flex-col gap-1 px-4 pb-5 text-[12px] sm:flex-row sm:justify-between">
                <p>©{year} – Miggy N’ Press –</p>
                <p>BIR · DTI · PhilGEPS registered · Since 2024</p>
            </div>
        </footer>
    );
}

function Notice() {
    const { flash } = usePage().props;
    const [shown, setShown] = useState(null);
    useEffect(() => {
        if (!flash.notice) return;
        setShown(flash.notice);
        const t = setTimeout(() => setShown(null), 4000);
        return () => clearTimeout(t);
    }, [flash.notice]);
    if (!shown) return null;
    return (
        <div role="status" className="sticker fixed bottom-5 left-1/2 z-50 -translate-x-1/2 bg-paper px-5 py-3 text-[13px]">
            {shown}
        </div>
    );
}

export default function Layout({ children }: any) {
    const [menu, setMenu] = useState(false);
    return (
        <>
            <a href="#main" className="sr-only z-50 bg-paper px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
            <Rail onMenu={() => setMenu(true)} />
            <div className="lg:ml-20 print:ml-0">
                <Header onMenu={() => setMenu(true)} />
                <Menu open={menu} onClose={() => setMenu(false)} />
                <BagDrawer />
                <main id="main">{children}</main>
                <Footer />
            </div>
            <Notice />
        </>
    );
}
