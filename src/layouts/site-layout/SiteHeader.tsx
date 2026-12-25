import { type FC, useState } from 'react';

import * as DialogPrimitive from '@radix-ui/react-dialog';

import { KitLink } from '@contexts';
import { useSetLanguage } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';
import { PearlLogo } from '@assets/icons';
import { FULL_ROUTES_PATH } from '@routes';
import { biteButton } from '@views/clinic';

import { Menu, X } from 'lucide-react';

import { AccountMenu } from './AccountMenu';

const SECTIONS = ['doctors', 'prices', 'address'] as const;

/** On the home page the header is part of the pink; elsewhere it sits on its own strip of it. */
export const SiteHeader: FC<{ isHome: boolean }> = ({ isHome }) => {
  const { t, currentLanguage } = useAppTranslation('clinic');
  const setLanguage = useSetLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const other = currentLanguage === 'ar' ? 'en' : 'ar';
  const handleLanguage = () => setLanguage(other);
  const handlePick = () => setIsMenuOpen(false);

  const links = SECTIONS.map((key) => (
    <li key={key}>
      <a
        href={`${FULL_ROUTES_PATH.HOME.INDEX}#${key}`}
        onClick={handlePick}
        className="focus-ring type-strong max-wide:type-display decoration-2 underline-offset-8 hover:underline"
      >
        {t(`nav.${key}`)}
      </a>
    </li>
  ));

  return (
    <header className={cn('bg-gum text-wine-deep sticky top-0 z-30', !isHome && 'border-wine/15 border-b')}>
      <div className="column flex h-18 items-center gap-4 md:gap-7">
        <KitLink href={FULL_ROUTES_PATH.HOME.INDEX} className="focus-ring text-wine flex items-center gap-2.5" aria-label={t('nav.home')}>
          <PearlLogo />
          <span className="font-display text-3xl leading-none">{t('name')}</span>
        </KitLink>

        <nav aria-label={t('nav.main')} className="max-wide:hidden ms-6">
          <ul className="flex items-center gap-8">{links}</ul>
        </nav>

        <div className="ms-auto flex items-center gap-2 md:gap-4">
          <button
            type="button"
            lang={other}
            onClick={handleLanguage}
            className="focus-ring type-strong max-wide:hidden cursor-pointer px-2 py-2 underline-offset-8 hover:underline"
          >
            {t('nav.language')}
          </button>
          <AccountMenu />
          <KitLink
            href={FULL_ROUTES_PATH.CLINIC.BOOK}
            className={biteButton({ className: 'min-h-11 px-4 py-2 whitespace-nowrap md:px-6' })}
          >
            <span className="max-md:hidden">{t('nav.book')}</span>
            <span className="md:hidden">{t('nav.bookShort')}</span>
          </KitLink>

          <DialogPrimitive.Root open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <DialogPrimitive.Trigger
              aria-label={t('nav.menu')}
              className="focus-ring wide:hidden -me-2 flex size-11 cursor-pointer items-center justify-center"
            >
              <Menu aria-hidden className="size-7" />
            </DialogPrimitive.Trigger>
            <DialogPrimitive.Portal>
              <DialogPrimitive.Content
                aria-describedby={undefined}
                className="page-in bg-wine text-gum fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto p-5 outline-none"
              >
                <div>
                  <div className="flex h-8 items-center justify-between">
                    <DialogPrimitive.Title className="font-display text-3xl leading-none">{t('name')}</DialogPrimitive.Title>
                    <DialogPrimitive.Close
                      aria-label={t('nav.close')}
                      className="focus-ring -me-2 flex size-11 cursor-pointer items-center justify-center"
                    >
                      <X aria-hidden className="size-7" />
                    </DialogPrimitive.Close>
                  </div>
                  <nav aria-label={t('nav.main')} className="mt-14">
                    <ul className="flex flex-col gap-6">{links}</ul>
                  </nav>
                </div>
                <button
                  type="button"
                  lang={other}
                  onClick={handleLanguage}
                  className="focus-ring type-heading mt-12 cursor-pointer self-start"
                >
                  {t('nav.language')}
                </button>
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </div>
      </div>
    </header>
  );
};
