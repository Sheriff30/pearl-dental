import type { FC } from 'react';

import { cn } from '@utils';
import type { DoctorId } from '@app-types';

const BACKDROP: Record<DoctorId, string> = { omar: 'bg-coral', karim: 'bg-mint', yassin: 'bg-gum', tarek: 'bg-periwinkle' };

type DoctorPortraitProps = { doctor: DoctorId; className?: string; imageClassName?: string; eager?: boolean };

/** A doctor against their own colour. The name beside it does the talking, so the picture is silent. */
const DoctorPortrait: FC<DoctorPortraitProps> = ({ doctor, className, imageClassName, eager }) => (
  <span className={cn('block overflow-hidden', BACKDROP[doctor], className)}>
    <img
      src={`/photos/${doctor}.webp`}
      alt=""
      width="720"
      height="790"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={cn('size-full object-cover object-top', imageClassName)}
    />
  </span>
);

export default DoctorPortrait;
