'use client';

import { useEffect, useState } from 'react';
import { MinusIcon, PlusIcon } from './Icons';
import { MIN_QTY, clampQty } from '@/lib/pricing';

/** Pieces: type any amount; the steppers move by 10 (or 1). Never below the product's minimum. */
export default function QtyInput({ value, onChange, label, id, size = 'md', min = MIN_QTY }: any) {
    const [draft, setDraft] = useState(String(value));
    useEffect(() => setDraft(String(value)), [value]);
    const commit = (v) => {
        const n = clampQty(v, min);
        setDraft(String(n));
        if (n !== value) onChange(n);
    };
    const h = size === 'sm' ? 'h-10' : 'h-12';
    // Bags step by 10; things sold by the piece step by 1.
    const step = min < 10 ? 1 : 10;
    return (
        <div className={`inline-flex ${h} items-stretch overflow-hidden border-2 border-line bg-white`}>
            <button type="button" onClick={() => commit(value - step)} disabled={value <= min} className="grid w-11 place-items-center text-ink hover:bg-paper disabled:opacity-35" aria-label={`${step} fewer ${label}`}>
                <MinusIcon className="size-4" />
            </button>
            <input
                id={id}
                type="number"
                inputMode="numeric"
                min={min}
                step="1"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={(e) => commit(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), commit(e.currentTarget.value))}
                aria-label={`Pieces of ${label}`}
                className="num w-20 [appearance:textfield] border-0 bg-transparent text-center text-[16px] font-bold focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button type="button" onClick={() => commit(value + step)} className="grid w-11 place-items-center text-ink hover:bg-paper" aria-label={`${step} more ${label}`}>
                <PlusIcon className="size-4" />
            </button>
        </div>
    );
}
