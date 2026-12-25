import { type FC, useState } from 'react';

import { useAppTranslation } from '@hooks/shared';

import type { Symptom } from '@constants';
import { MouthMap } from '@assets/icons';
import { useClinicTexts } from '@views/clinic';

import Prescription from './Prescription';

/** The page opens on the question every patient arrives with: which one hurts? */
const Hero: FC = () => {
  const { t } = useAppTranslation('home');
  const texts = useClinicTexts();

  const [tooth, setTooth] = useState<number | null>(null);
  const [symptom, setSymptom] = useState<Symptom | null>(null);

  const handleTooth = (next: number) => {
    setTooth(next);
    setSymptom(null);
  };

  return (
    <section className="bg-gum overflow-hidden">
      <div className="column wide:grid-cols-hero wide:gap-x-14 grid gap-y-8 pt-6 pb-16 md:pt-8 md:pb-24">
        <div className="text-wine-deep wide:self-end">
          <h1 className="type-hero">{t('hero.title')}</h1>
          <p className="type-lead mt-5 max-w-lg">{t('hero.text')}</p>
        </div>
        <div className="wide:col-start-2 wide:row-span-2 wide:row-start-1">
          <MouthMap
            label={t('hero.map')}
            value={tooth}
            onChange={handleTooth}
            nameOf={texts.tooth}
            sides={{ left: t('hero.left'), right: t('hero.right') }}
            className="wide:max-w-xl mx-auto w-full max-w-lg overflow-visible"
          />
        </div>
        <Prescription tooth={tooth} symptom={symptom} onSymptom={setSymptom} />
      </div>
    </section>
  );
};

export default Hero;
