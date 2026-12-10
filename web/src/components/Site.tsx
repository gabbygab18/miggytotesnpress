'use client';

import 'lenis/dist/lenis.css';
import { Suspense, useEffect, type ReactNode } from 'react';
import { SiteProvider } from '@/lib/inertia';
import { BagProvider } from '@/lib/bag';
import { startSmoothScroll } from '@/lib/scroll';
import type { NavCategory, Store } from '@/lib/types';
import Layout from './Layout';

/** Everything client-side the public pages share: store details, the bag, the chrome. */
export default function Site({ store, navCategories, children }: { store: Store; navCategories: NavCategory[]; children: ReactNode }) {
    useEffect(() => {
        startSmoothScroll();
        // Lift the loading screen once the page and its fonts are in.
        document.fonts.ready.then(() => requestAnimationFrame(() => document.documentElement.classList.add('is-ready')));
    }, []);

    return (
        <Suspense>
            <SiteProvider store={store} navCategories={navCategories}>
                <BagProvider>
                    <Layout>{children}</Layout>
                </BagProvider>
            </SiteProvider>
        </Suspense>
    );
}
