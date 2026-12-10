import Contact from '@/views/Contact';
import { one, pageMeta, type Search } from '@/lib/page';

export const metadata = pageMeta('Contact', 'Ask for a quote, send your design, or message us about your order.');

export default async function Page({ searchParams }: Search) {
    return <Contact subject={one((await searchParams).subject).slice(0, 150) || null} />;
}
