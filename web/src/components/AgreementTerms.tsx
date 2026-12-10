import TERMS from '@/lib/terms.json';

// The order agreement's terms: the shop's terms (lib/terms.json, also on /terms),
// then what only a signed order needs.
export default function AgreementTerms({ noPhotos }: { noPhotos: boolean }) {
    const n = TERMS.sections.length;
    return (
        <>
            {TERMS.sections.map((s: { title: string; items?: string[]; text?: string[] }, i) => (
                <div key={s.title}>
                    <h2>{i + 1}. {s.title}</h2>
                    {s.items && (
                        <ol>
                            {s.items.map((t, j) => <li key={t}><span className="n">{i + 1}.{j + 1}</span><span>{t}</span></li>)}
                        </ol>
                    )}
                    {s.text?.map((t) => <p key={t}>{t}</p>)}
                </div>
            ))}
            <h2>{n + 1}. Photos of your order</h2>
            <p>We may post photos of finished items on our page and website as samples of our work, unless you tell us not to. <strong><span className="box">{noPhotos ? '✓' : ''}</span> Please do not post my order.</strong></p>
            <h2>{n + 2}. Your personal data</h2>
            <p>We use your name, number, address and design only to process, deliver and support this order, in line with the Data Privacy Act of 2012 (RA 10173). We do not sell or share your data except with the courier you choose.</p>
            <h2>{n + 3}. Electronic signature</h2>
            <p>You agree that signing this agreement electronically on our website is as binding as signing on paper, under the Electronic Commerce Act (RA 8792).</p>
        </>
    );
}
