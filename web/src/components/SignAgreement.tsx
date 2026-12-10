'use client';

import { useEffect, useRef } from 'react';
import { useForm } from '@/lib/inertia';
import { Field } from '@/views/Contact';

/** Draw-to-sign box: pointer strokes on a canvas, saved as a PNG data URL. */
function SignaturePad({ onChange }: any) {
    const ref = useRef(null);

    useEffect(() => {
        const c = ref.current;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        c.width = c.offsetWidth * dpr;
        c.height = c.offsetHeight * dpr;
        const ctx = c.getContext('2d');
        ctx.scale(dpr, dpr);
        Object.assign(ctx, { lineWidth: 2.4, lineCap: 'round', lineJoin: 'round', strokeStyle: '#0d3b34' });
    }, []);

    const at = (e) => {
        const r = ref.current.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
    };
    const down = (e) => {
        ref.current.setPointerCapture(e.pointerId);
        const ctx = ref.current.getContext('2d');
        ctx.beginPath();
        ctx.moveTo(...at(e));
        ctx.lineTo(...at(e));
        ctx.stroke();
    };
    const move = (e) => {
        if (!ref.current.hasPointerCapture(e.pointerId)) return;
        const ctx = ref.current.getContext('2d');
        ctx.lineTo(...at(e));
        ctx.stroke();
    };
    const up = () => onChange(ref.current.toDataURL('image/png'));
    const clear = () => {
        const c = ref.current;
        c.getContext('2d').clearRect(0, 0, c.width, c.height);
        onChange('');
    };

    return (
        <div>
            <canvas
                ref={ref}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                aria-label="Signature box: draw your signature with your finger or mouse"
                role="img"
                className="block h-40 w-full touch-none rounded-2xl border-2 border-dashed border-line bg-white"
            />
            <div className="mt-1 flex justify-between text-[13px]">
                <span>Sign above with your finger or mouse.</span>
                <button type="button" onClick={clear} className="font-bold text-red underline">Clear</button>
            </div>
        </div>
    );
}

export default function SignAgreement({ order }: any) {
    const form = useForm({ name: order.name, signature: '', agree: false, no_photos: false });
    const url = `/orders/${order.reference}/agreement`;

    if (order.signedAt) {
        return (
            <p>
                Signed by <strong className="text-ink">{order.signedBy}</strong> on {order.signedAt}.{' '}
                <a href={url} className="font-bold text-teal underline">View / download PDF</a>
            </p>
        );
    }

    const submit = (e) => {
        e.preventDefault();
        form.post(url, { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} noValidate>
            <p>
                Read our <a href={url} target="_blank" rel="noopener" className="font-bold text-teal underline">order agreement</a> (payment, layout approval, schedule, refunds), then sign below. You can download a PDF copy after.
            </p>
            <div className="mt-4">
                <SignaturePad onChange={(v) => form.setData('signature', v)} />
                {form.errors.signature && <p className="error">{form.errors.signature}</p>}
            </div>
            <div className="mt-4"><Field form={form} name="name" label="Full name" autoComplete="name" required /></div>
            <label className="mt-4 flex items-start gap-2 text-ink">
                <input type="checkbox" className="mt-1 size-4" checked={form.data.agree} onChange={(e) => form.setData('agree', e.target.checked)} />
                I’ve read and agree to the order agreement for {order.reference}.
            </label>
            {form.errors.agree && <p className="error">{form.errors.agree}</p>}
            <label className="mt-2 flex items-start gap-2">
                <input type="checkbox" className="mt-1 size-4" checked={form.data.no_photos} onChange={(e) => form.setData('no_photos', e.target.checked)} />
                Please don’t post photos of my order.
            </label>
            <button type="submit" disabled={form.processing} className="btn btn-teal mt-5">{form.processing ? 'Signing…' : 'Sign agreement'}</button>
        </form>
    );
}
