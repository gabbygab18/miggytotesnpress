import type { Metadata, Viewport } from 'next';
import '@/styles/site.css';
import Site from '@/components/Site';
import { SITE_NAME, navCategories, settings, storeFrom } from '@/lib/shop';

// Prices, stock and orders change from the admin: always read them fresh.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
    title: `${SITE_NAME} · Custom Totes, Prints & Souvenirs`,
    icons: { icon: '/images/brand/favicon.png' },
    openGraph: { siteName: SITE_NAME, images: ['/images/brand/logo.png'], type: 'website' },
};

export const viewport: Viewport = { themeColor: '#ca0809', viewportFit: 'cover' };

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
    const [s, categories] = await Promise.all([settings(), navCategories()]);

    return (
        <html lang="en">
            <body>
                {/* First-load screen; styles and timing in site.css (.loader). */}
                <div className="loader" aria-hidden="true">
                    <div className="loader-band"><span /><span /><span /><span /><span /><span /></div>
                    <img className="loader-mark" src="/images/brand/monogram.webp" alt="" width="220" height="182" />
                </div>
                <Site store={storeFrom(s)} navCategories={categories}>{children}</Site>
            </body>
        </html>
    );
}
