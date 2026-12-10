import Lenis from 'lenis';

// Smooth, eased wheel scrolling for the whole page (touch scrolling stays native).
let lenis: Lenis | null = null;

export function startSmoothScroll() {
    if (lenis) return;
    lenis = new Lenis({
        autoRaf: true,
        anchors: true, // in-page #links glide too
        allowNestedScroll: true, // the bag list and other scroll boxes keep their own scrolling
        stopInertiaOnNavigate: true, // a link click doesn't carry the glide onto the next page
        respectReducedMotion: true,
    } as ConstructorParameters<typeof Lenis>[0]);
}

/** Freeze the page behind an open menu or bag; let it go again on close. */
export const lockScroll = (locked: boolean) => (locked ? lenis?.stop() : lenis?.start());
