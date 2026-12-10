import { requireAdmin, SETTING_FIELDS } from '@/lib/admin';
import { settings } from '@/lib/shop';
import { saveSettings } from '@/app/admin/actions';
import { AdminPage } from '@/components/admin/Page';
import { AdminForm } from '@/components/admin/ui';

const LONG = ['payment_accounts', 'address', 'payment_note', 'announcement'];

export default async function Page() {
    await requireAdmin();
    const values = await settings();

    return (
        <AdminPage title="Settings" sub="Shown across the website.">
            <AdminForm action={saveSettings} className="a-card grid max-w-3xl gap-4 p-5 sm:grid-cols-2">
                {Object.entries(SETTING_FIELDS).map(([key, [label]]) => (
                    <div key={key} className={LONG.includes(key) ? 'sm:col-span-2' : ''}>
                        <label htmlFor={key} className="a-label">{label}</label>
                        {key === 'payment_accounts' ? (
                            <textarea id={key} name={key} rows={4} className="a-input num" placeholder="GCash | Eloisa O. | 0917 000 0000" defaultValue={values[key] ?? ''} />
                        ) : (
                            <input id={key} name={key} defaultValue={values[key] ?? ''} className="a-input" />
                        )}
                    </div>
                ))}
                <div className="sm:col-span-2"><button className="a-btn a-btn-primary">Save settings</button></div>
            </AdminForm>
        </AdminPage>
    );
}
