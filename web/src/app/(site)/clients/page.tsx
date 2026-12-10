import { readdir } from 'node:fs/promises';
import path from 'node:path';
import Gallery from '@/views/Gallery';
import { pageMeta } from '@/lib/page';

const TITLE = 'Clients we’ve worked with';
const INTRO = 'Companies, government agencies, schools and organizations who trusted us with their totes and souvenirs.';

export const metadata = pageMeta(TITLE, INTRO);

/**
 * Logos from public/images/clients: drop files in to add them.
 * File name is the caption; a leading number sets the order ("01 BIR.webp").
 */
export default async function Page() {
    const files = await readdir(path.join(process.cwd(), 'public/images/clients')).catch(() => [] as string[]);
    const items = files
        .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
        .sort()
        .map((f) => ({
            image: `/images/clients/${encodeURIComponent(f)}`,
            name: path.parse(f).name.replace(/[-_]/g, ' ').replace(/^\d+[\s._-]*/, ''),
        }));
    return <Gallery title={TITLE} intro={INTRO} items={items} logos />;
}
