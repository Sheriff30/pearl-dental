import { Suspense } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';

import { Spinner } from '@components/ui';

import { Toaster } from '@components/shared';

import { useAppTranslation } from '@hooks/shared';

import { FULL_ROUTES_PATH } from '@routes';

import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/** The public site's frame. Each page fades in as it takes the last one's place. */
export default function SiteLayout() {
  const { pathname } = useLocation();
  const { t } = useAppTranslation('clinic');

  return (
    <>
      <Toaster />
      <a
        href="#main"
        className="bg-wine focus-ring sr-only z-50 rounded-full px-5 py-3 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t('nav.skip')}
      </a>
      <div className="flex min-h-dvh flex-col">
        <SiteHeader isHome={pathname === FULL_ROUTES_PATH.HOME.INDEX} />
        <main id="main" tabIndex={-1} className="grow outline-none">
          <Suspense
            fallback={
              <div className="flex h-dvh items-center justify-center">
                <Spinner size="lg" />
              </div>
            }
          >
            <div key={pathname} className="page-in">
              <Outlet />
            </div>
          </Suspense>
        </main>
        <SiteFooter />
      </div>
      <ScrollRestoration />
    </>
  );
}
