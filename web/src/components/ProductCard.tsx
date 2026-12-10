'use client';

import { Link } from '@/lib/inertia';
import { ProductImage } from './ProductArt';
import { PlusIcon } from './Icons';
import { pesos } from '@/lib/format';

/** Square picture edge to edge, a round "+" on it, name and price under it. Ruled on the right and bottom. */
export default function ProductCard({ product, eager = false, className = '' }: any) {
    return (
        <article className={`group relative border-r-2 border-b-2 border-line bg-paper ${className}`}>
            <div className="relative overflow-hidden border-b-2 border-line">
                <Link href={product.url} tabIndex={-1} aria-hidden="true">
                    <ProductImage product={product} eager={eager} className="transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]" />
                </Link>
                {product.fromPrice == null && <span className="absolute top-0 right-0 border-b-2 border-l-2 border-line bg-paper px-3 py-1.5 text-[12px] tracking-[0.08em]">Quote only</span>}
                <Link href={product.url} className="icon-btn absolute right-2 bottom-2 !size-9 sm:right-3 sm:bottom-3 sm:!size-11" aria-label={`Order ${product.name}`}>
                    <PlusIcon className="size-5" />
                </Link>
            </div>
            <Link href={product.url} className="block px-3 pt-3 pb-4">
                <h3 className="text-[17px] leading-snug group-hover:underline">{product.name}</h3>
                <p className="num mt-1.5 text-[13px]">
                    {product.fromPrice != null ? <>from {pesos(product.fromPrice)} / pc</> : 'Ask for a quote'}
                </p>
            </Link>
        </article>
    );
}

/** Edge-to-edge grid of cards; the right rule of the last column is tucked off-screen. */
export function ProductGrid({ products, className = 'grid-cols-2 lg:grid-cols-4' }: any) {
    return (
        <div className="overflow-hidden">
            <div className={`-mr-[2px] grid ${className}`}>
                {products.map((p, i) => <ProductCard key={p.id} product={p} eager={i < 4} />)}
            </div>
        </div>
    );
}
