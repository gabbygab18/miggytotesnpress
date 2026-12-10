import { db, mediaUrl, must, thumbUrl } from './supabase';
import { TIERS } from './pricing';
import type { Addon, Color, NavCategory, OrderView, PaymentAccount, ProductCard, ProductDetail, Size, Store } from './types';

export const SITE_NAME = 'Miggy Totes N Press';

/** Title + description for a page's <head>. */
export const meta = (title: string | null, description: string) => ({
    title: title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} · Custom Totes, Prints & Souvenirs`,
    description,
});

// ---------- Settings ----------

export async function settings(): Promise<Record<string, string | null>> {
    const rows = must(await db().from('settings').select('key, value')) as { key: string; value: string | null }[];
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

/** Only what the public pages show; never the whole settings map. */
export function storeFrom(s: Record<string, string | null>): Store {
    return {
        phone: s.phone ?? null,
        email: s.email ?? null,
        address: s.address ?? null,
        hours: s.hours ?? null,
        messenger: s.messenger_url ?? null,
        facebook: s.facebook_url ?? null,
        shopee: s.shopee_url ?? null,
        announcement: s.announcement ?? null,
        mapQuery: s.map_query || s.address || null,
        paymentNote: s.payment_note || 'Pay the amount on your invoice by GCash or bank transfer. Production starts once we confirm your payment and design.',
    };
}

export async function navCategories(): Promise<NavCategory[]> {
    return must(await db().from('categories').select('name, slug').order('sort')) as NavCategory[];
}

const QR = ['eastwest', 'gcash', 'maya', 'rcbc']; // files in public/images/pay

/**
 * GCash and bank accounts, one per line in Admin → Settings: "GCash | Account name | 0917 000 0000".
 * A QR shows when public/images/pay/{first word of the type}.png exists.
 */
export function paymentAccounts(raw: string | null | undefined): PaymentAccount[] {
    return String(raw ?? '')
        .split(/\r?\n/)
        .map((line) => line.split('|').map((p) => p.trim()))
        .filter((p) => p.length >= 3 && p[2] !== '')
        .map(([type, name, number]) => {
            const slug = type.split(' ')[0].toLowerCase().replace(/[^a-z0-9]+/g, '-');
            return { type, name, number, qr: QR.includes(slug) ? `/images/pay/${slug}.png` : null };
        });
}

// ---------- Catalog ----------

type Row = Record<string, any>;

const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const bySort = (a: Row, b: Row) => a.sort - b.sort || a.id - b.id;

export const PRODUCT_CARD = '*, category:categories(name, slug, sort), sizes:product_sizes(*)';
export const PRODUCT_FULL = '*, category:categories(name, slug, sort), sizes:product_sizes(*), colors:product_colors(*), addons(*)';

export const sizeData = (s: Row): Size => ({ id: s.id, label: s.label, dimensions: s.dimensions, retail: Number(s.retail), wholesale: num(s.wholesale), bulk: num(s.bulk) });
export const addonData = (a: Row): Addon => ({ id: a.id, name: a.name, price: Number(a.price), perInch: a.per_inch });
export const colorData = (c: Row): Color => ({
    id: c.id,
    name: c.name,
    hex: c.hex,
    fabric: c.fabric,
    price: Number(c.price), // extra per piece for this fabric
    image: mediaUrl(c.image),
    thumb: thumbUrl(c.image),
});

/** "Black (Canvas 1000)": the color as it reads on an invoice. */
export const colorFullName = (c: Row) => c.name + (c.fabric ? ` (${c.fabric})` : '');
export const sizeFullLabel = (s: Row) => `${s.label}${s.dimensions ? ` · ${s.dimensions} in` : ''}`.trim();

/** Sorts a product row's nested lists the way the shop arranged them. */
export function tidy(p: Row): Row {
    p.sizes = [...(p.sizes ?? [])].sort(bySort);
    p.colors = [...(p.colors ?? [])].sort(bySort);
    p.addons = [...(p.addons ?? [])].sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name));
    return p;
}

/** Lowest per-piece price across sizes and tiers: the "from ₱…" on cards. */
function fromPrice(p: Row): number | null {
    const prices = (p.sizes ?? []).flatMap((s: Row) => [s.retail, s.wholesale, s.bulk]).filter((v: unknown) => v !== null).map(Number);
    return prices.length ? Math.min(...prices) : null;
}

/** The shape every public page gets for a product. */
export function card(p: Row): ProductCard {
    return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        url: `/products/${p.slug}`,
        image: thumbUrl(p.image),
        category: p.category?.name ?? null,
        kind: p.category?.slug ?? null,
        material: p.material,
        fromPrice: fromPrice(p),
        minQty: p.min_qty,
        // Has wholesale or bulk prices, not one price for any quantity.
        tiered: (p.sizes ?? []).some((s: Row) => s.wholesale !== null || s.bulk !== null),
        featured: p.is_featured,
    };
}

export function detail(p: Row): ProductDetail {
    tidy(p);
    return {
        ...card(p),
        image: mediaUrl(p.image),
        // Main photo first, then the extras: the product page's gallery.
        photos: [p.image, ...(p.photos ?? [])].filter(Boolean).map((path: string) => ({ image: mediaUrl(path)!, thumb: thumbUrl(path)! })),
        description: p.description,
        printNote: p.print_note,
        minQty: p.min_qty,
        embroidery: p.embroidery,
        sizes: p.sizes.map(sizeData),
        colors: p.colors.map(colorData),
        addons: p.addons.map(addonData),
    };
}

/** Featured first, then the shop's order. */
export const featuredOrder = (a: Row, b: Row) => Number(b.is_featured) - Number(a.is_featured) || a.sort - b.sort;

// ---------- Orders ----------

export const STATUS_LABELS: Record<string, string> = {
    pending: 'Awaiting payment',
    confirmed: 'Payment received',
    in_production: 'In production',
    ready: 'Ready for pick-up / delivery',
    completed: 'Completed',
    cancelled: 'Cancelled',
};

export const FULFILMENT: Record<string, string> = {
    pickup: 'Pick up at the shop',
    delivery: 'Lalamove delivery (fee paid by you)',
    shopee: 'Shopee checkout',
};

const round2 = (n: number) => Math.round(n * 100) / 100;
export const orderTotal = (o: Row) => Math.max(0, round2(Number(o.subtotal) + Number(o.shipping_fee) - Number(o.discount)));
export const orderBalance = (o: Row) => Math.max(0, round2(orderTotal(o) - Number(o.amount_paid)));
export const statusLabel = (status: string) => STATUS_LABELS[status] ?? status.charAt(0).toUpperCase() + status.slice(1);
/** Before any money moves the customer may still cancel. */
export const isCancellable = (o: Row) => o.status === 'pending' && Number(o.amount_paid) <= 0;
export const invoiceNumber = (reference: string) => `INV-${reference.slice(4)}`;
/** Same number, whatever the customer typed: 0917…, +63 917…, 917-… */
export const phoneKey = (phone: string | null | undefined) => String(phone ?? '').replace(/\D/g, '').slice(-10);

/** Dates as the shop reads them, in Manila time. */
export const manila = (iso: string | Date, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', ...opts }).format(new Date(iso));
export const shortDate = (iso: string | Date) => manila(iso, { month: 'short', day: 'numeric', year: 'numeric' });
export const dateTime = (iso: string | Date) => manila(iso, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

/** MNP-261204-7KQ3M: the date for staff, a random tail so it can't be guessed. No 0/O, 1/I/L. */
export function newReference(): string {
    const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
    const bytes = crypto.getRandomValues(new Uint32Array(5));
    const tail = [...bytes].map((n) => alphabet[n % alphabet.length]).join('');
    const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Manila' }));
    const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    return `MNP-${ymd}-${tail}`;
}

export async function findOrder(reference: string): Promise<Row | null> {
    return must(await db().from('orders').select('*, items:order_items(*)').eq('reference', reference).maybeSingle()) as Row | null;
}

/** Everything the order page and the invoice show. */
export function present(o: Row): OrderView {
    return {
        reference: o.reference,
        invoice: invoiceNumber(o.reference),
        status: o.status,
        statusLabel: statusLabel(o.status),
        timeline: Object.entries(STATUS_LABELS).filter(([k]) => k !== 'cancelled').map(([key, label]) => ({ key, label })),
        cancellable: isCancellable(o),
        name: o.customer_name,
        company: o.company,
        phone: o.phone,
        email: o.email,
        facebook: o.facebook_name,
        fulfilment: FULFILMENT[o.fulfilment] ?? o.fulfilment,
        viaShopee: o.fulfilment === 'shopee',
        address: o.address,
        neededBy: o.needed_by ? manila(`${o.needed_by}T12:00:00+08:00`, { month: 'short', day: 'numeric', year: 'numeric' }) : null,
        designLink: o.design_link,
        designFile: o.design_file !== null,
        notes: o.notes,
        signedAt: o.agreement_signed_at ? dateTime(o.agreement_signed_at) : null,
        signedBy: o.agreement_name,
        subtotal: Number(o.subtotal),
        shippingFee: Number(o.shipping_fee),
        discount: Number(o.discount),
        amountPaid: Number(o.amount_paid),
        total: orderTotal(o),
        balance: orderBalance(o),
        pieces: o.item_count,
        placedAt: shortDate(o.created_at),
        items: [...(o.items ?? [])].sort((a, b) => a.id - b.id).map((i: Row) => ({
            id: i.id,
            name: i.name,
            size: i.size,
            tier: TIERS.find((t) => t.key === i.tier)?.label ?? i.tier,
            addons: i.addons ?? [],
            quantity: i.quantity,
            unitPrice: Number(i.unit_price),
            lineTotal: Number(i.line_total),
        })),
    };
}
