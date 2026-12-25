import type { FC } from 'react';

import { Accordion } from '@components/ui';

import { useAppTranslation } from '@hooks/shared';

const QUESTIONS = ['pain', 'price', 'late', 'kids', 'often', 'insurance'] as const;

/** Straight answers, next to a brush that gets on with it. */
const Questions: FC = () => {
  const { t } = useAppTranslation('home');

  return (
    <section aria-labelledby="questions-title" className="bg-mint text-mint-deep relative overflow-hidden py-20 md:py-28">
      <img
        src="/photos/brush.webp"
        alt=""
        width="150"
        height="786"
        loading="lazy"
        className="brushing wide:end-[7%] wide:-top-10 wide:h-[115%] absolute -end-4 top-6 h-64 w-auto md:h-96"
      />
      <div className="column relative">
        <h2 id="questions-title" className="type-display wide:max-w-2xl max-w-[70%]">
          {t('questions.title')}
        </h2>
        <Accordion type="single" collapsible defaultValue="pain" className="wide:max-w-2xl max-wide:mt-40 mt-10 max-md:mt-24">
          {QUESTIONS.map((key) => (
            <Accordion.Item key={key} value={key} className="border-mint-deep/25 border-b">
              <Accordion.Trigger className="type-name text-mint-deep py-5 text-start hover:no-underline">
                {t(`questions.${key}.q`)}
              </Accordion.Trigger>
              <Accordion.Content className="type-lead text-mint-deep pb-6">{t(`questions.${key}.a`)}</Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default Questions;
