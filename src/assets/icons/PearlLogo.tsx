import type { SVGProps } from 'react';

/** A pearl sitting where a tooth would. */
export default function PearlLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M18 6.2C14.6 2 5 2.4 4 10.6c-.7 5.6 1.6 8.500 2.500 13.200.8 4.200 1.600 9.700 4.700 9.700 3.600 0 2.800-9.300 6.800-9.300s3.200 9.300 6.800 9.300c3.100 0 3.900-5.500 4.700-9.700.9-4.700 3.200-7.600 2.500-13.200C31 2.400 21.400 2 18 6.200Z"
      />
      <circle cx="18" cy="14" r="5.500" className="fill-gum" />
      <circle cx="16.200" cy="12.200" r="1.700" className="fill-white" />
    </svg>
  );
}
