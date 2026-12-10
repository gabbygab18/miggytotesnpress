import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { tooMany } from '@/lib/api';
import { allow } from '@/lib/access';

/**
 * A one-time upload slot in the private "designs" bucket. The browser sends the PNG
 * straight to storage (big files never pass through this server), then names the path in its order.
 */
export async function POST() {
    if (!(await allow('design', 10, 60))) return tooMany();
    const name = randomBytes(24).toString('base64url').replace(/[^A-Za-z0-9]/g, '').padEnd(32, 'x').slice(0, 32);
    const path = `designs/${name}.png`;
    const { data, error } = await db().storage.from('designs').createSignedUploadUrl(path.slice('designs/'.length));
    if (error) return NextResponse.json({ errors: { design_file: 'That file didn’t upload. Try a smaller PNG, or paste a link instead.' } }, { status: 422 });
    return NextResponse.json({ path, token: data.token });
}
