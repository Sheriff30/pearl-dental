import { cva } from 'class-variance-authority';

/** The clinic's main button: hover, and something has taken a bite of it. */
export const biteButton = cva(
  'bite focus-ring type-strong inline-flex min-h-13 cursor-pointer items-center justify-center gap-2.5 rounded-full px-8 py-3 text-center select-none disabled:cursor-not-allowed disabled:opacity-55',
  {
    variants: {
      tone: {
        wine: 'bg-wine hover:bg-wine-deep text-white',
        coral: 'bg-coral text-wine-deep',
        white: 'text-wine bg-white',
      },
    },
    defaultVariants: { tone: 'wine' },
  },
);

/** A time or a choice that can be picked. The one picked fills with mint, as the tooth does. */
export const chip = cva(
  'focus-ring type-strong inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border-2 px-4 py-1.5 text-center transition-colors active:scale-95 disabled:cursor-not-allowed disabled:opacity-40',
  {
    variants: {
      picked: {
        true: 'border-mint-deep bg-mint text-mint-deep',
        false: 'border-border-strong/45 hover:border-wine text-wine bg-white',
      },
    },
    defaultVariants: { picked: false },
  },
);
