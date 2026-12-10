// Shared by the browser and the server: the server reprices every order with the same rules.
import type { Addon, Color, Size } from './types';

export const MIN_QTY = 30;
export const MAX_QTY = 100000;
/** Most inches a customer can pick for a per-inch add-on. */
export const MAX_INCHES = 24;

export type Tier = 'retail' | 'wholesale' | 'bulk';

/** Per-piece price tiers by quantity. The pricelist's gaps (201–299, 501–599) get the tier below. */
export const TIERS = [
    { key: 'bulk', label: 'Bulk', from: 600, range: '600 pcs & up' },
    { key: 'wholesale', label: 'Wholesale', from: 300, range: '300–599 pcs' },
    { key: 'retail', label: 'Retail', from: 0, range: '30–299 pcs' },
] as const;

export function tierFor(qty: number): Tier {
    if (qty >= 600) return 'bulk';
    if (qty >= 300) return 'wholesale';
    return 'retail';
}

export const TIER_LABEL: Record<string, string> = { retail: 'Retail', wholesale: 'Wholesale', bulk: 'Bulk' };

type Priced = Pick<Size, 'retail' | 'wholesale' | 'bulk'>;

/** Price per piece at this quantity; a blank tier falls back to the one below. */
export function priceFor(size: Priced, qty: number): number {
    const chain = ({ bulk: ['bulk', 'wholesale', 'retail'], wholesale: ['wholesale', 'retail'], retail: ['retail'] } as const)[tierFor(qty)];
    for (const key of chain) if (size[key] != null) return Number(size[key]);
    return Number(size.retail);
}

/** What one add-on adds per piece: per-inch ones times the inches picked. */
export const addonPrice = (a: Pick<Addon, 'price' | 'perInch'> & { inches?: number }) => Number(a.price) * (a.perInch ? a.inches ?? 1 : 1);

const cents = (n: number) => Math.round(n * 100) / 100;

/** Size price + the color's fabric extra (e.g. Canvas 1000 +₱15) + add-ons + embroidery per piece. */
export function unitPrice(size: Priced, qty: number, addons: (Addon & { inches?: number })[] = [], color: Pick<Color, 'price'> | null = null, embroidery: number | null = 0) {
    return cents(priceFor(size, qty) + Number(color?.price ?? 0) + addons.reduce((n, a) => n + addonPrice(a), 0) + Number(embroidery ?? 0));
}

/** Embroidery amounts per piece the customer can pick (after asking for a quote). */
export const EMBROIDERY_PRICES = [100, 150, 200, 250, 300];
/** One-time embroidery program fee for a line: ₱1,500, or ₱500 from 300 pieces. */
export const embroideryFee = (qty: number) => (qty >= 300 ? 500 : 1500);

type Line = { size: Priced; qty: number; addons: (Addon & { inches?: number })[]; color: Pick<Color, 'price'> | null; embroidery?: number | null };

/** A bag line's total: pieces × unit price, plus the one-time embroidery program fee. */
export const lineTotal = (l: Line) => unitPrice(l.size, l.qty, l.addons, l.color, l.embroidery) * l.qty + (l.embroidery ? embroideryFee(l.qty) : 0);

/** A single price for every quantity: no tier table to show. */
export const oneTier = (size: Priced) => size.wholesale == null && size.bulk == null;

export const clampQty = (n: unknown, min = MIN_QTY) => Math.max(min, Math.min(MAX_QTY, Math.floor(Number(n) || 0)));
