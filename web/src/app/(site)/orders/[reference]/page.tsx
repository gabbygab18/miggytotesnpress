import { notFound } from 'next/navigation';
import OrderPlaced from '@/views/OrderPlaced';
import { findOrder, paymentAccounts, present, settings } from '@/lib/shop';
import { ownsOrder } from '@/lib/access';
import { pageMeta, type Params } from '@/lib/page';

type P = Params<{ reference: string }>;

export async function generateMetadata({ params }: P) {
    return { ...pageMeta(`Order ${(await params).reference}`, "Your Miggy Totes N Press order."), robots: { index: false } };
}

/** Only a browser that placed or looked up the order may open it. */
export default async function Page({ params }: P) {
    const { reference } = await params;
    if (!(await ownsOrder(reference))) notFound();
    const [order, s] = await Promise.all([findOrder(reference), settings()]);
    if (!order) notFound();
    return <OrderPlaced order={present(order)} accounts={paymentAccounts(s.payment_accounts)} />;
}
