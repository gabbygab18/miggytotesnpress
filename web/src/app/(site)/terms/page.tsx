import Terms from '@/views/Terms';
import { pageMeta } from '@/lib/page';

export const metadata = pageMeta('Terms and conditions', 'Order confirmation, payment, lead time, design approval, delivery, returns and cancellation terms of Miggy Totes N Press.');

export default function Page() {
    return <Terms />;
}
