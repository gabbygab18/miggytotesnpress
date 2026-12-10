import { notFound } from 'next/navigation';
import AgreementTerms from '@/components/AgreementTerms';
import PrintButton from '@/components/PrintButton';
import { findOrder, invoiceNumber, shortDate, dateTime } from '@/lib/shop';
import { ownsOrder } from '@/lib/access';
import { isAdmin } from '@/lib/admin';
import { pageMeta, type Params } from '@/lib/page';

type P = Params<{ reference: string }>;

export async function generateMetadata({ params }: P) {
    const { reference } = await params;
    return { title: { absolute: `Order Agreement ${reference} · Miggy Totes N Press` }, robots: { index: false } };
}

/** The order agreement: read before signing, printed / saved as PDF after, by the customer and the shop. */
export default async function Page({ params }: P) {
    const { reference } = await params;
    const customer = await ownsOrder(reference);
    const admin = !customer && (await isAdmin());
    if (!customer && !admin) notFound();
    const o = await findOrder(reference);
    if (!o) notFound();
    const back = admin ? `/admin/orders/${o.id}` : `/orders/${reference}`;

    return (
        <>
            <div className="bar"><PrintButton /><a href={back}>Back</a></div>
            <header>
                <img src="/images/brand/logo.png" alt="Miggy Totes N Press" />
                <div className="t">
                    <h1>Order Agreement</h1>
                    <small>MIGGY TOTES N PRESS · 21 Excelsior St., Arbortowne Village, Gen. T. de Leon, Valenzuela City · +63 917 709 7957 · BIR · DTI · PhilGEPS registered</small>
                </div>
                {o.agreement_signed_at && <div className="stamp">SIGNED<br />{shortDate(o.agreement_signed_at)}</div>}
            </header>
            <p style={{ marginTop: 12 }}>Order no.: <strong>{o.reference}</strong> &nbsp; Date: <strong>{shortDate(o.created_at)}</strong></p>
            <p><strong>Customer:</strong> {o.customer_name}{o.company ? ` / ${o.company}` : ''} &nbsp; Mobile: {o.phone}{o.email ? ` · ${o.email}` : ''}</p>
            <p>The items, sizes, colors, quantities, add-ons and prices are those listed on invoice {invoiceNumber(o.reference)} for this order number. That invoice is part of this agreement.</p>
            <AgreementTerms noPhotos={o.no_photos} />
            <div className="sign">
                <div>
                    <h3>Customer</h3>
                    {o.agreement_signature ? <img className="sig" src={o.agreement_signature} alt={`Signature of ${o.agreement_name}`} /> : <span className="sig" />}
                    <div className="line">{o.agreement_name || 'Signature over printed name'}</div>
                    <div className="line">Date: {o.agreement_signed_at ? dateTime(o.agreement_signed_at) : ''}</div>
                </div>
                <div>
                    <h3>Miggy Totes N Press</h3>
                    <span className="sig" />
                    <div className="line">Signature over printed name</div>
                    <div className="line">Date:</div>
                </div>
            </div>
            <footer>Signed electronically on the Miggy Totes N Press website{o.agreement_signed_at ? ` · IP ${o.agreement_ip}` : ''} · Order {o.reference}</footer>
        </>
    );
}
