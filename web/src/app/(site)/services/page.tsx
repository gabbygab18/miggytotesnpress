import Services from '@/views/Services';
import { db, mediaUrl, must } from '@/lib/supabase';
import { pageMeta } from '@/lib/page';

export const metadata = pageMeta('Printing services', 'Sublimation, DTF and embroidery printing, custom bag making and personalized souvenirs.');

export default async function Page() {
    const rows = must(await db().from('services').select('*').eq('is_active', true).order('sort')) as any[];
    return <Services services={rows.map((s) => ({ id: s.id, name: s.name, description: s.description, priceNote: s.price_note, image: mediaUrl(s.image) }))} />;
}
