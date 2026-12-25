import type { CSSProperties, KeyboardEvent, ReactElement } from 'react';

import { cn } from '@utils';

import { LOWER_GUM, LOWER_TEETH, type ToothShape, UPPER_GUM, UPPER_TEETH } from './mouthShapes';

type MouthMapProps = {
  label: string;
  value: number | null;
  onChange: (tooth: number) => void;
  /** What a screen reader calls each tooth. */
  nameOf: (tooth: number) => string;
  /** The words at the two corners: the mouth is seen as in a mirror. */
  sides: { left: string; right: string };
  className?: string;
};

/** Round each arch in reading order, so the arrow keys walk from tooth to neighbour. */
const ROUND = [
  ...UPPER_TEETH.slice(0, 8).toReversed(),
  ...UPPER_TEETH.slice(8),
  ...LOWER_TEETH.slice(8).toReversed(),
  ...LOWER_TEETH.slice(0, 8),
].map(({ id }) => id);

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** An open mouth whose 32 teeth can be pressed, one at a time. */
export default function MouthMap({ label, value, onChange, nameOf, sides, className }: MouthMapProps): ReactElement {
  const handleKey = (event: KeyboardEvent<SVGGElement>, id: number) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      onChange(id);
      return;
    }
    const step = STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const next = ROUND[(ROUND.indexOf(id) + step + ROUND.length) % ROUND.length];
    onChange(next);
    event.currentTarget.closest('svg')?.querySelector<SVGGElement>(`[data-tooth="${next}"]`)?.focus();
  };

  const toTooth = ({ id, x, y, turn, crown, shine, grooves, order }: ToothShape) => (
    <g key={id} transform={`translate(${x} ${y}) rotate(${turn})`}>
      <g
        role="radio"
        aria-checked={value === id}
        aria-label={nameOf(id)}
        tabIndex={(value ?? ROUND[7]) === id ? 0 : -1}
        data-tooth={id}
        className="tooth group/tooth"
        style={{ '--i': order } as CSSProperties}
        onClick={() => onChange(id)}
        onKeyDown={(event) => handleKey(event, id)}
      >
        <path d={crown} className="fill-wine-deep/30" transform="translate(0 5)" />
        <path
          d={crown}
          strokeWidth="4"
          className={cn(
            'group-focus-visible/tooth:stroke-periwinkle stroke-transparent transition-colors',
            value === id ? 'fill-mint stroke-mint' : 'fill-enamel group-hover/tooth:fill-gum-light',
          )}
        />
        <path d={shine} className={value === id ? 'fill-white/55' : 'fill-white'} transform="translate(0 -2)" />
        <path
          d={grooves}
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          className={value === id ? 'stroke-mint-deep/60' : 'stroke-gum'}
        />
      </g>
    </g>
  );

  return (
    <svg viewBox="0 0 600 726" role="radiogroup" aria-label={label} className={className}>
      <g className="lips" aria-hidden>
        <path
          className="fill-lip"
          d="M300 44C338 2 402-4 452 26C536 78 590 220 590 362C590 556 470 722 300 722C130 722 10 556 10 362C10 220 64 78 148 26C198-4 262 2 300 44Z"
        />
        <path
          className="fill-wine-deep"
          d="M300 72C334 48 392 42 436 68C508 114 554 232 554 362C554 536 446 684 300 684C154 684 46 536 46 362C46 232 92 114 164 68C208 42 266 48 300 72Z"
        />
        <path className="fill-white/25" d="M176 664C216 690 262 703 306 703C262 712 206 700 176 664Z" />
      </g>

      <g className="tongue" aria-hidden>
        <path className="fill-gum-deep" d="M186 476C186 402 240 374 300 374S414 402 414 476C414 552 372 612 300 612S186 552 186 476Z" />
        <path className="stroke-lip" fill="none" strokeWidth="5" strokeLinecap="round" d="M300 408C296 440 304 470 300 540" />
      </g>

      <g className="jaw" style={{ '--shut': '5.5rem' } as CSSProperties}>
        <path className="fill-wine" d="M148 326C148 206 208 146 300 146S452 206 452 326C408 350 354 342 300 342S192 350 148 326Z" />
        <g fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-wine-deep" aria-hidden>
          <path d="M300 178V318" />
          <path d="M282 200Q250 206 230 232M318 200Q350 206 370 232M280 234Q246 242 222 272M320 234Q354 242 378 272" />
        </g>
        <path d={UPPER_GUM} fill="none" strokeWidth="74" strokeLinecap="round" className="stroke-gum-deep" />
        {UPPER_TEETH.map(toTooth)}
      </g>

      <g className="jaw" style={{ '--shut': '-5.5rem' } as CSSProperties}>
        <path d={LOWER_GUM} fill="none" strokeWidth="70" strokeLinecap="round" className="stroke-gum-deep" />
        {LOWER_TEETH.map(toTooth)}
      </g>

      <g className="fill-wine font-display text-2xl" textAnchor="middle" aria-hidden>
        <text x="52" y="92">
          {sides.left}
        </text>
        <text x="548" y="92">
          {sides.right}
        </text>
      </g>
    </svg>
  );
}
