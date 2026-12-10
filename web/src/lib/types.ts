// The shapes the server hands the pages (same as the Laravel version's props).

export type Store = {
    phone: string | null;
    email: string | null;
    address: string | null;
    hours: string | null;
    messenger: string | null;
    facebook: string | null;
    shopee: string | null;
    announcement: string | null;
    mapQuery: string | null;
    paymentNote: string;
};

export type NavCategory = { name: string; slug: string };

export type Size = { id: number; label: string; dimensions: string | null; retail: number; wholesale: number | null; bulk: number | null };
export type Color = { id: number; name: string; hex: string; fabric: string | null; price: number; image: string | null; thumb: string | null };
export type Addon = { id: number; name: string; price: number; perInch: boolean };

export type ProductCard = {
    id: number;
    name: string;
    slug: string;
    url: string;
    image: string | null;
    category: string | null;
    kind: string | null;
    material: string | null;
    fromPrice: number | null;
    minQty: number;
    tiered: boolean;
    featured: boolean;
};

export type ProductDetail = ProductCard & {
    photos: { image: string; thumb: string }[];
    description: string | null;
    printNote: string | null;
    embroidery: boolean;
    sizes: Size[];
    colors: Color[];
    addons: Addon[];
};

export type OrderAddon = { name: string; price: number };

export type OrderView = {
    reference: string;
    invoice: string;
    status: string;
    statusLabel: string;
    timeline: { key: string; label: string }[];
    cancellable: boolean;
    name: string;
    company: string | null;
    phone: string;
    email: string | null;
    facebook: string | null;
    fulfilment: string;
    viaShopee: boolean;
    address: string | null;
    neededBy: string | null;
    designLink: string | null;
    designFile: boolean;
    notes: string | null;
    signedAt: string | null;
    signedBy: string | null;
    subtotal: number;
    shippingFee: number;
    discount: number;
    amountPaid: number;
    total: number;
    balance: number;
    pieces: number;
    placedAt: string;
    items: { id: number; name: string; size: string | null; tier: string; addons: OrderAddon[]; quantity: number; unitPrice: number; lineTotal: number }[];
};

export type PaymentAccount = { type: string; name: string; number: string; qr: string | null };

export type Flash = { inquirySent?: boolean; reviewSent?: boolean; notice?: string | null };
