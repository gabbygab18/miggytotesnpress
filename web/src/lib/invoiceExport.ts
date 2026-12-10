/**
 * Saves the invoice card as a PNG (ported from ally-shoppe). The library is
 * loaded only when someone actually saves. On phones that can share files,
 * the share sheet opens instead ("Save Image" / "Save to Photos"); everywhere
 * else the file downloads. Resolves to 'shared' or 'downloaded'; throws on
 * failure, and AbortError means the share sheet was dismissed.
 */
export async function saveInvoicePng(node: HTMLElement, filename: string) {
    const { toPng } = await import('html-to-image');
    const dataUrl = await toPng(node, { pixelRatio: 2, backgroundColor: '#ffffff', cacheBust: true, style: { margin: '0' } });
    const file = new File([await (await fetch(dataUrl)).blob()], `${filename}.png`, { type: 'image/png' });

    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: filename });
        return 'shared';
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = file.name;
    a.click();
    return 'downloaded';
}
