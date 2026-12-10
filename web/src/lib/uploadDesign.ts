import { createClient } from '@supabase/supabase-js';

const MAX_MB = 25;

/**
 * Sends the customer's PNG straight to the private "designs" bucket through a
 * one-time slot from /api/design-upload. Resolves to its path, or an error message.
 */
export async function uploadDesign(file: File): Promise<{ path: string } | { error: string }> {
    if (file.type !== 'image/png') return { error: 'Upload your design as a PNG file.' };
    if (file.size > MAX_MB * 1024 * 1024) return { error: `PNG files up to ${MAX_MB} MB, please. Send bigger files on Messenger or as a link.` };
    const failed = { error: 'That file didn’t upload. Try a smaller PNG, or paste a link instead.' };
    try {
        const slot = await fetch('/api/design-upload', { method: 'POST' }).then((r) => r.json());
        if (!slot.path) return { error: slot.errors?.design_file ?? slot.errors?.form ?? failed.error };
        const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
        const { error } = await supabase.storage.from('designs').uploadToSignedUrl(slot.path.replace(/^designs\//, ''), slot.token, file, { contentType: 'image/png' });
        return error ? failed : { path: slot.path };
    } catch {
        return failed;
    }
}
