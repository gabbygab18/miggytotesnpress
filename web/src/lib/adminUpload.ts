import { createClient } from '@supabase/supabase-js';
import { uploadSlot } from '@/app/admin/actions';

// Browser side of admin photo uploads. Photos never pass through the server (Vercel caps
// request bodies at 4.5 MB): resized here like the Laravel version's WebpImage (1600px WebP
// q82 + 640px .thumb.webp q75), then sent straight to the "media" bucket.

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function encode(img: ImageBitmap, max: number, type: string, quality: number): Promise<Blob | null> {
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    if (type === 'image/jpeg') {
        ctx.fillStyle = '#fff'; // JPEG has no transparency: white, not black
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Resizes a photo and stores it under uploads/{dir}/. Resolves to its path in "media". */
export async function uploadImage(file: File, dir: string): Promise<string> {
    if (!TYPES.includes(file.type)) throw new Error('Photos must be JPG, PNG or WebP files.');
    try {
        const img = await createImageBitmap(file, { imageOrientation: 'from-image' }); // phone photos upright
        let full = await encode(img, 1600, 'image/webp', 0.82);
        // Browsers that can't encode WebP (older Safari) hand back PNG: use JPEG, and skip the
        // thumbnail, since thumbPath() only knows uploads/*.webp.
        const webp = full?.type === 'image/webp';
        if (!webp) full = await encode(img, 1600, 'image/jpeg', 0.82);
        const thumb = webp ? await encode(img, 640, 'image/webp', 0.75) : null;
        img.close();

        const slot = await uploadSlot(dir, webp ? 'webp' : 'jpg');
        const media = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!).storage.from('media');
        const put = async (path: string, token: string, blob: Blob) => {
            const { error } = await media.uploadToSignedUrl(path, token, blob, { contentType: blob.type });
            if (error) throw error;
        };
        await put(slot.path, slot.token, full);
        if (thumb && slot.thumb) await put(slot.thumb.path, slot.thumb.token, thumb);
        return slot.path;
    } catch {
        throw new Error(`${file.name} didn’t upload. Try again, or try a smaller photo.`);
    }
}
