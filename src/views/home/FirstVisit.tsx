import { type FC, useEffect, useRef, useState } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';

const STEPS = [
  { key: 'arrive', minute: 0, photo: 'waiting' },
  { key: 'look', minute: 5, photo: 'chair' },
  { key: 'scan', minute: 12, photo: 'lightbox' },
  { key: 'leave', minute: 30, photo: 'grin' },
] as const;

/** The first half hour, minute by minute. The clock and the picture follow whichever moment is being read. */
const FirstVisit: FC = () => {
  const { t } = useAppTranslation('home');

  const list = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!list.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(Number((entry.target as HTMLElement).dataset.step));
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    for (const item of list.current.children) observer.observe(item);
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-labelledby="visit-title" className="bg-canvas py-20 md:py-28">
      <div className="column wide:grid-cols-2 wide:gap-x-20 grid">
        <div>
          <h2 id="visit-title" className="type-display text-wine">
            {t('visit.title')}
          </h2>
          <ol ref={list} className="mt-6">
            {STEPS.map(({ key, minute, photo }, index) => (
              <li
                key={key}
                data-step={index}
                className="border-border wide:min-h-[46vh] flex flex-col justify-center border-t py-10 first:border-t-0"
              >
                <img
                  src={photo === 'grin' ? '/photos/grin.webp' : `/photos/${photo}-640.webp`}
                  alt=""
                  loading="lazy"
                  className="rounded-paper wide:hidden mb-6 aspect-4/3 w-full object-cover object-bottom"
                />
                <p className={cn('type-figure transition-colors', current === index ? 'text-berry' : 'text-fg-muted')}>
                  {t('visit.minute', { minute })}
                </p>
                <h3 className="type-display text-wine mt-2">{t(`visit.${key}.title`)}</h3>
                <p className="type-lead text-fg-muted mt-4 max-w-lg">{t(`visit.${key}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="max-wide:hidden" aria-hidden>
          <div className="rounded-t-tooth rounded-b-paper bg-gum sticky top-28 h-[calc(100vh-10rem)] overflow-hidden">
            {STEPS.map(({ key, photo }, index) => (
              <img
                key={key}
                src={`/photos/${photo}.webp`}
                alt=""
                loading="lazy"
                className={cn('swap absolute inset-0 size-full object-cover', current === index ? 'opacity-100' : 'opacity-0')}
              />
            ))}
            <p className="bg-coral text-wine-deep absolute end-6 bottom-6 flex size-36 flex-col items-center justify-center rounded-full">
              <span key={current} className="written type-number">
                {STEPS[current].minute}
              </span>
              <span className="type-small font-semibold">{t('visit.unit')}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FirstVisit;
