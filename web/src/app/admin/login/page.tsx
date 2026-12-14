import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/admin';
import { LoginForm } from '@/components/admin/ui';

export const metadata = { title: "Log in · Miggy Totes N Press admin" };

export default async function Page() {
    if (await isAdmin()) redirect('/admin');
    return (
        <div className="grid min-h-dvh place-items-center bg-teal p-4">
            <LoginForm />
        </div>
    );
}
