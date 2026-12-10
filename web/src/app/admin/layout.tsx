import type { Metadata } from 'next';
import '@/styles/admin.css';

// Orders, stock and settings change all the time: never serve a cached admin page.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    robots: { index: false, follow: false },
    icons: { icon: { url: '/images/brand/favicon.png', type: 'image/png' } },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
