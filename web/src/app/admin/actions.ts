'use server';

import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireAdmin, SETTING_FIELDS } from '@/lib/admin';
import { allow } from '@/lib/access';
import { authClient, db, must, thumbPath } from '@/lib/supabase';
import { STATUS_LABELS } from '@/lib/shop';

// Every admin mutation. Each one checks the admin first; forms post through
// <AdminForm>, which shows the returned messages (Laravel's validation errors).

type Errors = string[] | void;
type Row = Record<string, any>;

// ---------- Helpers ----------

/** Trimmed, and blank means null (Laravel's TrimStrings + ConvertEmptyStringsToNull). */
const clean = (v: unknown) => (typeof v === 'string' ? v.trim() || null : (v ?? null));

const text = (field: string, max: number, required = false) => {
    const s = z.string({ error: `The ${field} field is required.` }).max(max, `The ${field} field must not be greater than ${max} characters.`);
    return z.preprocess(clean, required ? s : s.nullable());
};

const numeric = (field: string, min: number, max: number, { int = false, required = false } = {}) => {
    let n = z
        .number({ error: (i) => (i.input == null ? `The ${field} field is required.` : `The ${field} field must be ${int ? 'a whole number' : 'a number'}, e.g. 150.`) })
        .min(min, `The ${field} field must be at least ${min}.`)
        .max(max, `The ${field} field must not be greater than ${max}.`);
    if (int) n = n.int(`The ${field} field must be an integer.`);
    return z.preprocess(toNumber, required ? n : n.nullable());
};

/** "₱1,500", "P150", "150 pesos", "150.00" → a number; blank → null; anything else → NaN (an error). */
const toNumber = (v: unknown) => {
    const s = clean(v);
    if (typeof s !== 'string') return s === null ? null : Number(s);
    const t = s.replace(/₱|php|pesos?|,|\s/gi, '').replace(/^p(?=[\d.])/i, '');
    return t === '' ? null : Number(t);
};

function check<T extends z.ZodType>(schema: T, input: unknown): { data?: z.infer<T>; errors?: string[] } {
    const r = schema.safeParse(input);
    return r.success ? { data: r.data } : { errors: [...new Set(r.error.issues.map((i) => i.message))] };
}

const on = (fd: FormData, name: string) => fd.get(name) === '1';
const now = () => new Date().toISOString();

/** sizes[3][label]=… → [{ label: … }], in form order. */
function rows(fd: FormData, group: string): Record<string, string>[] {
    const out = new Map<string, Record<string, string>>();
    const pattern = new RegExp(`^${group}\\[([^\\]]+)\\]\\[(\\w+)\\]$`);
    for (const [key, value] of fd) {
        const m = key.match(pattern);
        if (!m || typeof value !== 'string') continue;
        if (!out.has(m[1])) out.set(m[1], {});
        out.get(m[1])[m[2]] = value;
    }
    return [...out.values()];
}

/** A path from uploadSlot(), as the browser posted it back; anything else is ignored. */
const upload = (value: unknown, dir: string) => (typeof value === 'string' && new RegExp(`^uploads/${dir}/[a-f0-9]{40}\\.(webp|jpg)$`).test(value) ? value : null);

/** Deletes photos (and their thumbnails) from the "media" bucket. */
async function removeMedia(paths: (string | null | undefined)[]) {
    const list = paths.filter(Boolean) as string[];
    if (list.length) await db().storage.from('media').remove([...list, ...list.map(thumbPath).filter(Boolean)]);
}

/** Laravel's session flash: a cookie the next admin page shows once (components/admin/Page.tsx). */
async function flash(message: string, kind: 'success' | 'error' = 'success') {
    (await cookies()).set(`flash_${kind}`, message, { path: '/admin', maxAge: 60, sameSite: 'lax' });
    revalidatePath('/admin', 'layout'); // nav badges too
}

const slugify = (s: string) =>
    s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

async function slugTaken(table: string, slug: string, ignore: number | null) {
    let q = db().from(table).select('id').eq('slug', slug);
    if (ignore) q = q.neq('id', ignore);
    return must(await q.limit(1)).length > 0;
}

// ---------- Log in / out ----------

type LoginState = { error?: string; email?: string };

export async function login(_: LoginState, fd: FormData): Promise<LoginState> {
    const email = String(fd.get('email') ?? '').trim();
    const password = String(fd.get('password') ?? '');
    const fail = (error: string) => ({ error, email });
    if (!(await allow('login', 5, 60))) return fail('Too many tries. Wait a minute and try again.');
    if (!email) return fail('The email field is required.');
    if (!z.email().safeParse(email).success) return fail('The email field must be a valid email address.');
    if (!password) return fail('The password field is required.');

    const auth = (await authClient()).auth;
    if ((await auth.signInWithPassword({ email, password })).error) return fail('That email and password don’t match.');
    const { data } = await db().from('admins').select('email').eq('email', email.toLowerCase()).maybeSingle();
    if (!data) {
        await auth.signOut();
        return fail('That email and password don’t match.');
    }
    redirect('/admin');
}

export async function logout() {
    await (await authClient()).auth.signOut();
    redirect('/admin/login');
}

// ---------- Photo uploads (lib/adminUpload.ts) ----------

/** One-time upload slots in "media" for a photo and its thumbnail: the browser sends the files straight to storage. */
export async function uploadSlot(dir: string, ext: string) {
    await requireAdmin();
    if (!['products', 'services'].includes(dir) || !['webp', 'jpg'].includes(ext)) throw new Error('Bad upload.');
    const path = `uploads/${dir}/${randomBytes(20).toString('hex')}.${ext}`;
    const slot = async (p: string) => ({ path: p, token: must(await db().storage.from('media').createSignedUploadUrl(p)).token });
    const thumb = thumbPath(path);
    return { ...(await slot(path)), thumb: thumb ? await slot(thumb) : null };
}

// ---------- Orders ----------

const orderSchema = z.object({
    status: z.enum(Object.keys(STATUS_LABELS) as [string, ...string[]], { error: 'The selected status is invalid.' }),
    amount_paid: numeric('amount paid', 0, 99999999),
    shipping_fee: numeric('shipping fee', 0, 99999999),
    discount: numeric('discount', 0, 99999999),
    staff_notes: text('staff notes', 3000),
});

export async function updateOrder(id: number, fd: FormData): Promise<Errors> {
    await requireAdmin();
    const { data, errors } = check(orderSchema, Object.fromEntries(fd));
    if (errors) return errors;
    must(
        await db()
            .from('orders')
            .update({
                status: data.status,
                amount_paid: data.amount_paid ?? 0,
                shipping_fee: data.shipping_fee ?? 0,
                discount: data.discount ?? 0,
                staff_notes: data.staff_notes,
                updated_at: now(),
            })
            .eq('id', id),
    );
    await flash('Order saved.');
}

export async function deleteOrder(id: number): Promise<Errors> {
    await requireAdmin();
    const o = must(await db().from('orders').select('reference, design_file').eq('id', id).maybeSingle()) as Row | null;
    if (o) {
        must(await db().from('orders').delete().eq('id', id));
        if (o.design_file) await db().storage.from('designs').remove([o.design_file.replace(/^designs\//, '')]);
        await flash(`Order ${o.reference} deleted.`);
    }
    redirect('/admin/orders');
}

// ---------- Products ----------

const sizeRow = z
    .object({
        label: text('size', 60),
        dimensions: text('dimensions', 60),
        retail: numeric('retail price', 0, 999999),
        wholesale: numeric('wholesale price', 0, 999999),
        bulk: numeric('bulk price', 0, 999999),
    })
    .refine((s) => (s.label === null && s.wholesale === null && s.bulk === null) || s.retail !== null, 'Each size needs at least a retail price.');

const colorRow = z.object({
    id: numeric('color', 1, Number.MAX_SAFE_INTEGER, { int: true }),
    name: text('color name', 40),
    hex: z.preprocess(clean, z.string().regex(/^#[0-9a-fA-F]{6}$/, 'The swatch color format is invalid.').nullable()),
    fabric: text('fabric', 60),
    price: numeric('extra price', 0, 99999),
    image: z.unknown().optional(), // absent when no photo is picked; Zod 4 rejects a missing z.unknown() key
    remove_image: z.unknown().optional(),
});

const productSchema = z.object({
    category_id: numeric('category', 1, Number.MAX_SAFE_INTEGER, { int: true, required: true }),
    name: text('name', 160, true),
    material: text('material', 160),
    description: text('description', 3000),
    print_note: text('print note', 255),
    min_qty: numeric('min qty', 1, 100000, { int: true }),
    sort: numeric('sort', 0, 9999, { int: true }),
    sizes: z.array(sizeRow).max(20, 'The sizes field must not have more than 20 items.'),
    colors: z.array(colorRow).max(40, 'The colors field must not have more than 40 items.'),
    addons: z.array(z.coerce.number().int()),
    photos: z.array(z.unknown()).max(12, 'The photos field must not have more than 12 items.'),
    remove_photos: z.array(z.string()),
});

export async function saveProduct(id: number | null, fd: FormData): Promise<Errors> {
    await requireAdmin();
    const { data, errors } = check(productSchema, {
        ...Object.fromEntries(fd),
        sizes: rows(fd, 'sizes'),
        colors: rows(fd, 'colors'),
        addons: fd.getAll('addons'),
        photos: fd.getAll('photos'),
        remove_photos: fd.getAll('remove_photos'),
    });
    if (errors) return errors;

    const sb = db();
    if (!must(await sb.from('categories').select('id').eq('id', data.category_id).maybeSingle())) return ['The selected category is invalid.'];
    const addonIds = [...new Set(data.addons)];
    if (addonIds.length && must(await sb.from('addons').select('id').in('id', addonIds)).length !== addonIds.length) return ['The selected add-ons are invalid.'];

    const old: Row = id ? must(await sb.from('products').select('*, colors:product_colors(*)').eq('id', id).single()) : { photos: null, colors: [] };
    const stale: (string | null)[] = []; // photos to delete once nothing points at them

    const fields: Row = {
        category_id: data.category_id,
        name: data.name,
        material: data.material,
        description: data.description,
        print_note: data.print_note,
        min_qty: data.min_qty ?? 30,
        sort: data.sort ?? 0,
        embroidery: on(fd, 'embroidery'),
        is_featured: on(fd, 'is_featured'),
        is_active: on(fd, 'is_active'),
        updated_at: now(),
    };
    if (!old.slug || old.name !== data.name) {
        const base = slugify(data.name) || 'item';
        let slug = base;
        for (let n = 2; await slugTaken('products', slug, id); n++) slug = `${base}-${n}`;
        fields.slug = slug;
    }

    const image = upload(fd.get('image'), 'products');
    if (on(fd, 'remove_image') || image) {
        stale.push(old.image);
        fields.image = image;
    }
    // More photos: ticked ones removed, new uploads added to the end.
    const current: string[] = old.photos ?? [];
    const removed = data.remove_photos.filter((p) => current.includes(p));
    stale.push(...removed);
    const photos = [...current.filter((p) => !removed.includes(p)), ...data.photos.map((p) => upload(p, 'products')).filter(Boolean)];
    fields.photos = photos.length ? photos : null;

    // ponytail: no transaction (supabase-js has none); a failure midway leaves a partly saved product, saving again fixes it.
    const pid: number = id
        ? must(await sb.from('products').update(fields).eq('id', id).select('id').single()).id
        : must(await sb.from('products').insert(fields).select('id').single()).id;

    // Sizes are replaced wholesale; orders keep their own copy of the label and price.
    must(await sb.from('product_sizes').delete().eq('product_id', pid));
    const sizes = data.sizes
        .filter((s) => s.label || s.retail !== null) // a price with no size name is the product's one size
        .map((s, i) => ({ product_id: pid, label: s.label ?? 'Standard', dimensions: s.dimensions, retail: s.retail, wholesale: s.wholesale, bulk: s.bulk, sort: i }));
    if (sizes.length) must(await sb.from('product_sizes').insert(sizes));

    // Colors keep their id so their photos survive a save; rows taken off the form are deleted.
    const kept: number[] = [];
    let sort = 0;
    for (const c of data.colors) {
        if (!c.name) continue;
        const prev = old.colors.find((o: Row) => o.id === c.id);
        const row: Row = { product_id: pid, name: c.name, hex: c.hex ?? '#ffffff', fabric: c.fabric, price: c.price ?? 0, sort: sort++ };
        const file = upload(c.image, 'products');
        if (file || c.remove_image === '1') {
            stale.push(prev?.image);
            row.image = file;
        }
        if (prev) {
            must(await sb.from('product_colors').update(row).eq('id', prev.id));
            kept.push(prev.id);
        } else {
            must(await sb.from('product_colors').insert(row));
        }
    }
    const gone = old.colors.filter((o: Row) => !kept.includes(o.id));
    if (gone.length) {
        must(await sb.from('product_colors').delete().in('id', gone.map((o: Row) => o.id)));
        stale.push(...gone.map((o: Row) => o.image));
    }

    must(await sb.from('addon_product').delete().eq('product_id', pid));
    if (addonIds.length) must(await sb.from('addon_product').insert(addonIds.map((addon_id) => ({ addon_id, product_id: pid }))));

    await removeMedia(stale);
    if (id) return void (await flash('Product saved.'));
    await flash('Product added.');
    redirect(`/admin/products/${pid}/edit`);
}

export async function deleteProduct(id: number): Promise<Errors> {
    await requireAdmin();
    const p = must(await db().from('products').select('name, image, photos, colors:product_colors(image)').eq('id', id).maybeSingle()) as Row | null;
    if (p) {
        must(await db().from('products').delete().eq('id', id));
        await removeMedia([p.image, ...(p.photos ?? []), ...p.colors.map((c: Row) => c.image)]);
        await flash(`${p.name} deleted.`);
    }
    redirect('/admin/products');
}

// ---------- Categories ----------

const categorySchema = z.object({
    name: text('name', 120, true),
    description: text('description', 255),
    sort: numeric('sort', 0, 9999, { int: true }),
});

export async function saveCategory(id: number | null, fd: FormData): Promise<Errors> {
    await requireAdmin();
    const { data, errors } = check(categorySchema, Object.fromEntries(fd));
    if (errors) return errors;
    const slug = slugify(data.name) || 'category';
    const row = { ...data, sort: data.sort ?? 0, slug: (await slugTaken('categories', slug, id)) ? `${slug}-${randomBytes(2).toString('hex')}` : slug, updated_at: now() };
    must(id ? await db().from('categories').update(row).eq('id', id) : await db().from('categories').insert(row));
    await flash(id ? 'Category saved.' : 'Category added.');
    redirect('/admin/categories');
}

export async function deleteCategory(id: number): Promise<Errors> {
    await requireAdmin();
    const res = await db().from('products').select('id', { count: 'exact', head: true }).eq('category_id', id);
    must(res);
    if (res.count) return void (await flash('Move or delete its products first.', 'error'));
    must(await db().from('categories').delete().eq('id', id));
    await flash('Category deleted.');
}

// ---------- Add-ons ----------

const addonSchema = z.object({
    name: text('name', 120, true),
    price: numeric('price', 0, 999999, { required: true }),
    sort: numeric('sort', 0, 9999, { int: true }),
});

export async function saveAddon(id: number | null, fd: FormData): Promise<Errors> {
    await requireAdmin();
    const { data, errors } = check(addonSchema, Object.fromEntries(fd));
    if (errors) return errors;
    const row = { ...data, sort: data.sort ?? 0, per_inch: on(fd, 'per_inch'), updated_at: now() };
    must(id ? await db().from('addons').update(row).eq('id', id) : await db().from('addons').insert(row));
    await flash(id ? 'Add-on saved.' : 'Add-on added. Tick it on the products that offer it.');
    redirect('/admin/addons');
}

export async function deleteAddon(id: number): Promise<Errors> {
    await requireAdmin();
    must(await db().from('addons').delete().eq('id', id));
    await flash('Add-on deleted.');
}

// ---------- Services ----------

const serviceSchema = z.object({
    name: text('name', 120, true),
    description: text('description', 2000),
    price_note: text('price note', 255),
    sort: numeric('sort', 0, 9999, { int: true }),
});

export async function saveService(id: number | null, fd: FormData): Promise<Errors> {
    await requireAdmin();
    const { data, errors } = check(serviceSchema, Object.fromEntries(fd));
    if (errors) return errors;
    const old = id ? (must(await db().from('services').select('image').eq('id', id).single()) as Row) : null;
    const row: Row = { ...data, sort: data.sort ?? 0, is_active: on(fd, 'is_active'), updated_at: now() };
    const image = upload(fd.get('image'), 'services');
    if (on(fd, 'remove_image') || image) row.image = image;
    must(id ? await db().from('services').update(row).eq('id', id) : await db().from('services').insert(row));
    if (old && 'image' in row) await removeMedia([old.image]);
    await flash(id ? 'Service saved.' : 'Service added.');
    redirect('/admin/services');
}

export async function deleteService(id: number): Promise<Errors> {
    await requireAdmin();
    const s = must(await db().from('services').select('image').eq('id', id).maybeSingle()) as Row | null;
    must(await db().from('services').delete().eq('id', id));
    await removeMedia([s?.image]);
    await flash('Service deleted.');
}

// ---------- Inquiries & reviews ----------

export async function deleteInquiry(id: number): Promise<Errors> {
    await requireAdmin();
    must(await db().from('inquiries').delete().eq('id', id));
    await flash('Inquiry deleted.');
    redirect('/admin/inquiries');
}

/** Show it on the site, or hide it again. */
export async function toggleReview(id: number): Promise<Errors> {
    await requireAdmin();
    const r = must(await db().from('reviews').select('is_approved').eq('id', id).single()) as Row;
    must(await db().from('reviews').update({ is_approved: !r.is_approved, updated_at: now() }).eq('id', id));
    await flash(r.is_approved ? 'Review hidden from the site.' : 'Review is now on the site.');
}

export async function deleteReview(id: number): Promise<Errors> {
    await requireAdmin();
    must(await db().from('reviews').delete().eq('id', id));
    await flash('Review deleted.');
}

// ---------- Settings ----------

const validUrl = (v: string) => {
    try {
        return ['http:', 'https:'].includes(new URL(v).protocol);
    } catch {
        return false;
    }
};

const settingsSchema = z.object(
    Object.fromEntries(
        Object.entries(SETTING_FIELDS).map(([key, [, max, format]]) => {
            const field = key.replace(/_/g, ' ');
            const rule =
                format === 'email'
                    ? text(field, max).refine((v) => v === null || z.email().safeParse(v).success, `The ${field} field must be a valid email address.`)
                    : format === 'url'
                      ? text(field, max).refine((v) => v === null || validUrl(v), `The ${field} field must be a valid URL.`)
                      : text(field, max);
            return [key, rule];
        }),
    ),
);

export async function saveSettings(fd: FormData): Promise<Errors> {
    await requireAdmin();
    const { data, errors } = check(settingsSchema, Object.fromEntries(fd));
    if (errors) return errors;
    must(await db().from('settings').upsert(Object.keys(SETTING_FIELDS).map((key) => ({ key, value: (data[key] as string | null) ?? null }))));
    await flash('Settings saved.');
}
