'use client';

/** Full-bleed ticker of giant type between two rules. Duplicated once so the loop is seamless. */
export default function Marquee({ items, face = 'mega', className = 'bg-paper stack-red', speed = '60s' }: any) {
    const run = (hidden) => (
        <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
            {items.map((item, i) => (
                <li key={i} className={`px-[30px] text-[30px] leading-[1.3] whitespace-nowrap sm:text-[clamp(2.5rem,6vw,6rem)] ${face === 'mega' ? 'mega' : 'font-head'}`}>
                    {item}
                </li>
            ))}
        </ul>
    );
    return (
        <div className={`marquee-pause overflow-hidden border-y-2 border-line py-2 ${className}`}>
            <div className="marquee" style={{ '--speed': speed }}>
                {run(false)}
                {run(true)}
            </div>
        </div>
    );
}
