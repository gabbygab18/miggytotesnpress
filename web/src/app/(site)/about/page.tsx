import About from '@/views/About';
import { pageMeta } from '@/lib/page';

export const metadata = pageMeta('About us', 'Miggy Totes N Press: a Filipino-owned maker of canvas tote bags and printed products in Valenzuela City since 2024. Quality products, creative printing, reliable service.');

export default function Page() {
    return <About />;
}
