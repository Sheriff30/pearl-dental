import { type FC, useState } from 'react';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';
import { biteButton } from '@views/clinic';

/** Where each part is on the photo, in percent of it. */
const PARTS = [
  { key: 'crown', place: 'top-[37%] left-[48%]' },
  { key: 'joint', place: 'top-[49.5%] left-[48%]' },
  { key: 'screw', place: 'top-[63%] left-[48%]' },
  { key: 'bone', place: 'top-[66%] left-[58%]' },
] as const;

/** A model from the clinic's own shelf, with its parts to press. */
const ImplantSection: FC = () => {
  const { t } = useAppTranslation('home');
  const [part, setPart] = useState<(typeof PARTS)[number]['key']>('crown');

  return (
    <section aria-labelledby="implant-title" className="bg-velvet text-white">
      <div className="wide:grid-cols-[1.45fr_1fr] grid items-stretch">
        <div className="relative" dir="ltr">
          <img
            src="/photos/implant.webp"
            srcSet="/photos/implant-640.webp 640w, /photos/implant.webp 1338w"
            sizes="(width >= 72rem) 60vw, 100vw"
            alt={t('implant.photo')}
            width="1338"
            height="891"
            loading="lazy"
            className="size-full object-cover"
          />
          {PARTS.map(({ key, place }) => (
            <button
              key={key}
              type="button"
              aria-pressed={part === key}
              aria-label={t(`implant.${key}.title`)}
              onClick={() => setPart(key)}
              className={cn('focus-ring absolute -mt-5 -ml-5 flex size-10 cursor-pointer items-center justify-center rounded-full', place)}
            >
              <span
                className={cn(
                  'relative block size-5 rounded-full border-3 border-white transition-transform',
                  part === key ? 'bg-lip text-lip beacon scale-125' : 'bg-wine/70 hover:scale-125',
                )}
              />
            </button>
          ))}
        </div>
        <div className="flex flex-col justify-center gap-8 px-5 py-16 md:px-12">
          <h2 id="implant-title" className="type-display">
            {t('implant.title')}
          </h2>
          <ul className="flex flex-col">
            {PARTS.map(({ key }) => (
              <li key={key} className="border-t border-white/15">
                <button
                  type="button"
                  aria-expanded={part === key}
                  onClick={() => setPart(key)}
                  className={cn(
                    'focus-ring type-name block w-full cursor-pointer py-3 text-start transition-colors',
                    part === key ? 'text-coral' : 'hover:text-gum text-white/70',
                  )}
                >
                  {t(`implant.${key}.title`)}
                </button>
                <p className={cn('type-body text-gum-light max-w-md', part === key ? 'written pb-4' : 'hidden')}>
                  {t(`implant.${key}.text`)}
                </p>
              </li>
            ))}
          </ul>
          <KitLink
            href={`${FULL_ROUTES_PATH.CLINIC.BOOK}?service=implant`}
            className={biteButton({ tone: 'coral', className: 'self-start' })}
          >
            {t('implant.book')}
          </KitLink>
        </div>
      </div>
    </section>
  );
};

export default ImplantSection;
