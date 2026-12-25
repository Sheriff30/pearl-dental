import { type FC, useState } from 'react';

import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';
import { findService, SERVICES } from '@constants';
import { FULL_ROUTES_PATH } from '@routes';
import { biteButton, useClinicTexts } from '@views/clinic';
import type { ServiceId } from '@app-types';

import { Check, Plus } from 'lucide-react';

/** Every price in the open. Pick what you need and the bill adds itself up before you have booked anything. */
const PriceMenu: FC = () => {
  const { t } = useAppTranslation('home');
  const texts = useClinicTexts();

  const [picked, setPicked] = useState<ServiceId[]>(['checkup']);

  const toggle = (id: ServiceId) => setPicked((ids) => (ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id]));

  const bill = picked.map((id) => findService(id)).filter((service) => service !== undefined);
  const total = bill.reduce((sum, { price }) => sum + price, 0);
  const minutes = bill.reduce((sum, service) => sum + service.minutes, 0);

  return (
    <section id="prices" aria-labelledby="prices-title" className="bg-wine scroll-mt-20 py-20 text-white md:py-28">
      <div className="column wide:grid-cols-menu wide:gap-x-16 grid gap-y-12">
        <div>
          <h2 id="prices-title" className="type-display">
            {t('prices.title')}
          </h2>
          <p className="type-lead text-gum-light mt-4 max-w-xl">{t('prices.text')}</p>

          <ul className="mt-10">
            {SERVICES.map(({ id, price, minutes: length }) => {
              const isPicked = picked.includes(id);
              return (
                <li key={id} className="border-b border-white/15">
                  <button
                    type="button"
                    aria-pressed={isPicked}
                    onClick={() => toggle(id)}
                    className="focus-ring group grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-x-4 py-4 text-start md:gap-x-6"
                  >
                    <span
                      className={cn(
                        'flex size-9 items-center justify-center rounded-full border-2 transition-colors',
                        isPicked ? 'border-mint bg-mint text-mint-deep' : 'group-hover:border-gum group-hover:text-gum border-white/40',
                      )}
                    >
                      <Conditional>
                        <Conditional.If condition={isPicked}>
                          <Check aria-hidden className="written size-5" />
                        </Conditional.If>
                        <Conditional.Else>
                          <Plus aria-hidden className="size-5" />
                        </Conditional.Else>
                      </Conditional>
                    </span>
                    <span>
                      <span className={cn('type-heading group-hover:text-gum block transition-colors', isPicked && 'text-mint')}>
                        {texts.service(id)}
                      </span>
                      <span className="type-small text-gum-light block max-w-lg">{texts.serviceText(id)}</span>
                    </span>
                    <span className="text-end">
                      <span className="type-figure block whitespace-nowrap">{texts.price(price)}</span>
                      <span className="type-small text-gum-light block whitespace-nowrap">{texts.minutes(length)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <div className="torn-bottom rounded-t-paper text-wine-deep sticky top-28 bg-white px-7 pt-7" aria-live="polite">
            <p className="type-heading border-gum-light border-b-2 border-dashed pb-4">{t('prices.bill')}</p>
            <ul className="min-h-24 py-4">
              {bill.map(({ id, price }) => (
                <li key={id} className="type-body written flex items-baseline justify-between gap-4 py-1">
                  <span>{texts.service(id)}</span>
                  <span className="whitespace-nowrap tabular-nums">{texts.price(price)}</span>
                </li>
              ))}
              <Conditional.If condition={bill.length === 0}>
                <li className="type-body text-fg-muted">{t('prices.empty')}</li>
              </Conditional.If>
            </ul>
            <p className="border-gum-light flex items-baseline justify-between border-t-2 border-dashed pt-4">
              <span className="type-strong">{t('prices.total')}</span>
              <span key={total} className="type-heading written whitespace-nowrap tabular-nums">
                {texts.price(total)}
              </span>
            </p>
            <Conditional.If condition={minutes > 0}>
              <p className="type-small text-fg-muted">{t('prices.time', { count: bill.length, time: texts.minutes(minutes) })}</p>
            </Conditional.If>
            <KitLink
              href={`${FULL_ROUTES_PATH.CLINIC.BOOK}?${new URLSearchParams({ service: picked[0] ?? 'checkup' }).toString()}`}
              className={biteButton({ className: 'mt-6 w-full' })}
            >
              {t('prices.book', { service: texts.service(picked[0] ?? 'checkup') })}
            </KitLink>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PriceMenu;
