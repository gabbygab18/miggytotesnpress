const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 });
const count = new Intl.NumberFormat('en-PH');

export const money = (value: unknown) => peso.format(Number(value) || 0);
/** ₱40 rather than ₱40.00 where cents never appear (price list, cards). */
export const pesos = (value: number) => (Number(value) % 1 === 0 ? `₱${count.format(value)}` : money(value));
export const number = (value: unknown) => count.format(Number(value) || 0);
export const plural = (n: number, one: string, many = `${one}s`) => `${number(n)} ${n === 1 ? one : many}`;

// Storage can throw (private mode, blocked site data); the page must still work.
export function readStore<T>(key: string, fallback: T): T {
    try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

export function writeStore(key: string, value: unknown) {
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        /* the bag simply won't survive a reload */
    }
}

export async function copyText(text: string) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
}
