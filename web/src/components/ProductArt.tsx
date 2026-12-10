'use client';

import { CameraIcon } from './Icons';

/** Stand-in until real photos are uploaded in Admin. */
export default function ProductArt({ name, className = '' }: any) {
    return (
        <div role="img" aria-label={`${name}: photo coming soon`} className={`flex flex-col items-center justify-center gap-3 bg-paper-deep text-ink ${className}`}>
            <CameraIcon className="size-10" />
            <span className="text-[12px] tracking-[0.16em] uppercase">Photo coming soon</span>
        </div>
    );
}

/** A product's photo, or the "coming soon" tile. Square, fixed ratio so nothing shifts. */
export function ProductImage({ product, className = '', eager = false }: any) {
    return product.image ? (
        <img src={product.image} alt={product.name} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`aspect-square w-full object-cover ${className}`} />
    ) : (
        <ProductArt name={product.name} className={`aspect-square w-full ${className}`} />
    );
}
