import '@/styles/agreement.css';

export const dynamic = 'force-dynamic';

export default function PrintLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
