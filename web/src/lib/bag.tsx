'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { pesos, readStore, writeStore } from './format';
import { clampQty, embroideryFee, lineTotal } from './pricing';

const KEY = 'miggy-bag-v1';
const BagContext = createContext(null);

/** One bag line per product size + color + chosen add-ons. */
export const lineKey = (sizeId, addons, color, embroidery = null) =>
    `${sizeId}:${color?.id ?? ''}:${addons.map((a) => `${a.id}${a.perInch ? `x${a.inches}` : ''}`).sort().join('-')}${embroidery ? `:e${embroidery}` : ''}`;

const addonName = (a) => (a.perInch ? `${a.name} ${a.inches} in` : a.name);

/** "Black (Canvas 1000)" */
export const colorName = (c) => c && (c.fabric ? `${c.name} (${c.fabric})` : c.name);

/** "Red · Small · 10 × 12 in · + A4 print" */
export const lineLabel = (l) =>
    [
        colorName(l.color),
        l.size.label,
        l.size.dimensions && `${l.size.dimensions} in`,
        l.addons.length > 0 && `+ ${l.addons.map(addonName).join(', ')}`,
        l.embroidery && `Embroidery ${pesos(l.embroidery)}/pc + ${pesos(embroideryFee(l.qty))} program fee`,
    ].filter(Boolean).join(' · ');

/**
 * The bag is the cart. It lives in the browser (customers have no
 * accounts); the server re-reads every price when the order is sent.
 */
export function BagProvider({ children }: any) {
    // Starts empty and loads after mount, so the server-rendered page and the
    // first browser render match; `ready` says the saved bag is in.
    const [lines, setLines] = useState([]);
    const [ready, setReady] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (ready) writeStore(KEY, lines);
    }, [lines, ready]);

    // Load the saved bag, then keep tabs in step.
    useEffect(() => {
        setLines(readStore(KEY, []));
        setReady(true);
        const onStorage = (e) => e.key === KEY && setLines(readStore(KEY, []));
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    /** line: { product: {id,name,url,image,kind,minQty}, size: {id,label,dimensions,retail,wholesale,bulk}, color: {id,name,hex,fabric,price,image}|null, addons: [{id,name,price}], qty } */
    const add = useCallback((line) => {
        const key = lineKey(line.size.id, line.addons, line.color, line.embroidery);
        setLines((current) => {
            const existing = current.find((l) => l.key === key);
            const min = line.product.minQty;
            if (existing) return current.map((l) => (l.key === key ? { ...l, qty: clampQty(l.qty + line.qty, min) } : l));
            return [...current, { ...line, key, qty: clampQty(line.qty, min) }];
        });
        setOpen(true);
    }, []);

    const setQty = useCallback((key, qty) => setLines((current) => current.map((l) => (l.key === key ? { ...l, qty: clampQty(qty, l.product.minQty) } : l))), []);
    const remove = useCallback((key) => setLines((current) => current.filter((l) => l.key !== key)), []);

    /** Fold today's prices from the server in; drop what is no longer offered. */
    const refresh = useCallback((fresh) => {
        setLines((current) =>
            current
                .map((l) => {
                    const f = fresh[l.size.id];
                    if (!f) return null;
                    // A color taken off the product (or colors newly added to it) means the line can't be ordered as is.
                    const color = f.colors.find((c) => c.id === l.color?.id) ?? null;
                    if (f.colors.length > 0 && !color) return null;
                    const addons = l.addons
                        .map((a) => {
                            const now = f.addons.find((x) => x.id === a.id);
                            return now && (now.perInch ? { ...now, inches: a.inches ?? 1 } : now);
                        })
                        .filter(Boolean);
                    const embroidery = f.embroidery ? l.embroidery ?? null : null;
                    return {
                        ...l,
                        key: lineKey(l.size.id, addons, color, embroidery),
                        embroidery,
                        color,
                        product: { id: f.productId, name: f.name, url: f.url, image: color?.image ?? f.image, kind: f.kind, minQty: f.minQty },
                        qty: clampQty(l.qty, f.minQty),
                        size: { id: l.size.id, label: f.size, dimensions: f.dimensions, retail: f.retail, wholesale: f.wholesale, bulk: f.bulk },
                        addons,
                    };
                })
                .filter(Boolean),
        );
    }, []);

    const value = useMemo(() => {
        const pieces = lines.reduce((n, l) => n + l.qty, 0);
        const subtotal = lines.reduce((n, l) => n + lineTotal(l), 0);
        return { lines, ready, pieces, subtotal, open, setOpen, add, setQty, remove, refresh, clear: () => setLines([]) };
    }, [lines, ready, open, add, setQty, remove, refresh]);

    return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export const useBag = () => useContext(BagContext);
