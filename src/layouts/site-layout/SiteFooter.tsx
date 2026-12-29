import type { FC } from 'react';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { FULL_ROUTES_PATH } from '@routes';

const LINK = 'focus-ring type-strong underline-offset-8 hover:text-white hover:underline';

export const SiteFooter: FC = () => {
  const { t } = useAppTranslation('clinic');

  return (
    <footer className="bg-wine-deep text-gum-light">
      <div className="column flex flex-col gap-10 py-14">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
          <p className="font-display text-gum text-[clamp(4rem,14vw,11rem)] leading-[0.8]">{t('name')}</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            <li>
              <KitLink href={FULL_ROUTES_PATH.CLINIC.BOOK} className={LINK}>
                {t('nav.book')}
              </KitLink>
            </li>
            <li>
              <KitLink href={FULL_ROUTES_PATH.CLINIC.APPOINTMENTS} className={LINK}>
                {t('account.appointments')}
              </KitLink>
            </li>
            <li>
              <KitLink href={FULL_ROUTES_PATH.CLINIC.DESK} className={LINK}>
                {t('account.desk')}
              </KitLink>
            </li>
          </ul>
        </div>
        <p className="type-small max-w-3xl">
          {t('footer.demo')}{' '}
          <a href="https://unsplash.com" target="_blank" rel="noreferrer" className="focus-ring underline underline-offset-4">
            {t('footer.photos')}
          </a>
        </p>
        <p lang="en" dir="ltr" className="type-small">
          Made with love by Sherif Fouad
        </p>
      </div>
    </footer>
  );
};
