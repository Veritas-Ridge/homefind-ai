import React from 'react';
import { LOGO } from '@/lib/brand';

/**
 * Brand logo, matching crandellrealestate.com.
 *   header (default): phoenix emblem beside the text wordmark, in a fixed
 *     height box so nothing around it moves.
 *   footer: the full horizontal lockup, light version for the dark footer.
 * Both keep "Balboa Realty" readable (ARMLS IDX rule 23.3.7).
 */
export default function BrandLogo({ variant = 'header' }) {
  if (variant === 'footer') {
    return (
      <img
        src={LOGO.footer}
        alt={LOGO.alt}
        width="240"
        height="82"
        loading="lazy"
        decoding="async"
        className="w-[240px] h-auto"
      />
    );
  }
  return (
    <span className="flex h-8 md:h-10 items-center gap-2.5">
      <img
        src={LOGO.emblem}
        alt=""
        aria-hidden="true"
        width="44"
        height="40"
        decoding="async"
        className="h-8 md:h-10 w-auto flex-shrink-0"
      />
      <span className="flex flex-col justify-center leading-none">
        <span className="font-display font-semibold whitespace-nowrap text-foreground text-[13px] min-[380px]:text-[15px] min-[430px]:text-[17px] md:uppercase md:text-[20px] md:tracking-[0.01em]">
          Crandell Real Estate Team
        </span>
        <span className="mt-1 text-[10px] md:text-[11px] font-extrabold uppercase tracking-[0.14em] text-primary">
          With Balboa Realty
        </span>
      </span>
    </span>
  );
}
