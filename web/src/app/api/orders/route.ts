import { z } from 'zod';
import { db, must } from '@/lib/supabase';
import { done, invalid, tooMany, zodErrors } from '@/lib/api';
import { allow, rememberOrder } from '@/lib/access';
import { EMBROIDERY_PRICES, MAX_INCHES, MAX_QTY, embroideryFee, priceFor, tierFor } from '@/lib/pricing';
import { FULFILMENT, colorFullName, newReference, phoneKey, sizeFullLabel } from '@/lib/shop';

const MAX_UNPAID_PER_PHONE = 3;
const PHONE = /^[0-9+()\-\s]{7,}$/;
const blank = (v: unknown) => (v === '' || v === undefined ? null : v);
const opt = (max: number) => z.preprocess(blank, z.string().trim().max(max).nullable());

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date());

const Order = z
    .object({
        items: z
            .array(
                z.object({
                    size_id: z.number().int(),
                    quantity: z.number().int().min(1).max(MAX_QTY),
                    color_id: z.number().int().nullable().optional(),
                    addon_ids: z.array(z.number().int()).max(20).nullable().optional(),
                    addon_inches: z.record(z.string(), z.number().int().min(1).max(MAX_INCHES)).nullable().optional(),
                    embroidery: z.number().int().refine((n) => EMBROIDERY_PRICES.includes(n)).nullable().optional(),
                }),
                { error: 'Your bag is empty.' },
            )
            .min(1, 'Your bag is empty.')
            .max(40),
        customer_name: z.string({ error: 'Enter your full name for the invoice.' }).trim().min(1, 'Enter your full name for the invoice.').max(120),
        company: opt(160),
        phone: z.string({ error: 'Enter a mobile number so we can confirm your order.' }).trim().min(1, 'Enter a mobile number so we can confirm your order.').max(30).regex(PHONE, 'Enter a mobile number, e.g. 0917 123 4567.'),
        email: z.preprocess(blank, z.email('That email doesn’t look right. Leave it blank if you prefer.').max(190).nullable()),
        facebook_name: opt(120),
        fulfilment: z.enum(Object.keys(FULFILMENT) as [string, ...string[]]),
        address: opt(255),
        needed_by: z.preprocess(blank, z.iso.date().refine((d) => d >= today(), 'Pick today or a later date.').nullable()),
        design_link: z.preprocess(blank, z.url({ protocol: /^https?$/, error: 'Paste the full link, starting with https://' }).max(255).nullable()),
        // Uploaded straight to private storage first (see /api/design-upload).
        design_path: z.preprocess(blank, z.string().regex(/^designs\/[A-Za-z0-9]{32}\.png$/).nullable()),
        notes: opt(2000),
    })
    .refine((d) => d.fulfilment !== 'delivery' || d.address, { path: ['address'], message: 'Enter the delivery address.' });

/**
 * The bag lives in the visitor's browser, so this trusts only size ids,
 * quantities and add-on ids from it: names and prices are read fresh.
 */
export async function POST(request: Request) {
    const body = await request.json().catch(() => ({}));
    // Bots fill every field; people never see this one.
    if (body.company_website) return done('/products');
    if (!(await allow('orders', 10, 60))) return tooMany();

    const parsed = Order.safeParse(body);
    if (!parsed.success) return invalid(zodErrors(parsed.error));
    const data = parsed.data;

    // Cap unpaid orders per number so a bot can't flood the shop.
    const key = phoneKey(data.phone);
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const open = must(
        await db().from('orders').select('phone').eq('status', 'pending').lte('amount_paid', 0).gt('created_at', since).like('phone', `%${key.slice(-4)}`),
    ) as { phone: string }[];
    if (open.filter((o) => phoneKey(o.phone) === key).length >= MAX_UNPAID_PER_PHONE) {
        return invalid({ phone: `This number already has ${MAX_UNPAID_PER_PHONE} unpaid orders. Pay or cancel one on My order, or message us.` });
    }

    const sizes = must(
        await db().from('product_sizes').select('*, product:products(*, colors:product_colors(*), addons(*))').in('id', data.items.map((i) => i.size_id)),
    ) as any[];
    const byId = new Map(sizes.map((s) => [s.id, s]));

    const lines = [];
    for (const line of data.items) {
        const size = byId.get(line.size_id);
        const product = size?.product;
        if (!product?.is_active) return invalid({ items: 'An item in your bag is no longer offered. Remove it and try again.' });
        // A product that comes in colors needs one of its own colors picked.
        const color = product.colors.find((c: any) => c.id === line.color_id) ?? null;
        if (product.colors.length > 0 && !color) return invalid({ items: `Pick a color for ${product.name}: remove it from your bag and add it again.` });
        const qty = line.quantity;
        if (qty < product.min_qty) return invalid({ items: `${product.name} needs at least ${product.min_qty} pieces.` });

        // Only add-ons this product offers; anything else is ignored.
        const picked = new Set(line.addon_ids ?? []);
        const addons: { name: string; price: number }[] = [...product.addons]
            .sort((a: any, b: any) => a.sort - b.sort || a.name.localeCompare(b.name))
            .filter((a: any) => picked.has(a.id))
            .map((a: any) => {
                if (!a.per_inch) return { name: a.name, price: Number(a.price) };
                const inches = line.addon_inches?.[a.id] ?? 1;
                return { name: `${a.name} · ${inches} in`, price: round(Number(a.price) * inches) };
            });
        let unit = round(priceFor(size, qty) + Number(color?.price ?? 0) + addons.reduce((n, a) => n + a.price, 0));
        // Embroidery: a per-piece amount, plus a one-time program fee on the line.
        let fee = 0;
        if (product.embroidery && line.embroidery) {
            fee = embroideryFee(qty);
            unit = round(unit + line.embroidery);
            addons.push({ name: 'Embroidery', price: line.embroidery });
            addons.push({ name: 'Embroidery program fee (one-time, not per piece)', price: fee });
        }
        lines.push({
            product_id: product.id,
            name: product.name,
            size: (color ? `${colorFullName(color)} · ` : '') + sizeFullLabel(size),
            tier: tierFor(qty),
            unit_price: unit,
            addons,
            quantity: qty,
            line_total: round(unit * qty + fee),
        });
    }

    const delivery = data.fulfilment === 'delivery';
    let order: any = null;
    for (let tries = 0; !order && tries < 5; tries++) {
        const res = await db()
            .from('orders')
            .insert({
                reference: newReference(),
                status: 'pending',
                customer_name: data.customer_name,
                company: data.company,
                phone: data.phone,
                email: data.email,
                facebook_name: data.facebook_name,
                fulfilment: data.fulfilment,
                address: delivery ? data.address : null,
                needed_by: data.needed_by,
                design_link: data.design_link,
                design_file: data.design_path, // private: only the admin can download it
                notes: data.notes,
                subtotal: round(lines.reduce((n, l) => n + l.line_total, 0)),
                item_count: lines.reduce((n, l) => n + l.quantity, 0),
            })
            .select()
            .single();
        if (res.error && res.error.code !== '23505') throw new Error(res.error.message); // 23505: reference taken, try another
        order = res.data;
    }

    const items = await db().from('order_items').insert(lines.map((l) => ({ ...l, order_id: order.id })));
    if (items.error) {
        await db().from('orders').delete().eq('id', order.id);
        throw new Error(items.error.message);
    }

    await rememberOrder(order.reference);
    return done(`/orders/${order.reference}`);
}

function round(n: number) {
    return Math.round(n * 100) / 100;
}
