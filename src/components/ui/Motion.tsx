'use client';

// `useInView` and `useReducedMotion` are small IntersectionObserver / media
// query hooks. Importing only these keeps framer-motion's `motion` component
// machinery — 148 KiB of the critical path — out of the bundle; the animation
// itself is a CSS transition, which for a fade and a short translate runs on
// the compositor.
import { useInView, useReducedMotion } from 'framer-motion';
import Box, { type BoxProps } from '@mui/material/Box';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export const STAGGER_MS = 80;
const DURATION_MS = 500;
/** How many staggered children get their own delay before the ramp flattens. */
const STAGGER_SLOTS = 12;

const HIDDEN = {
  fadeInUp: { opacity: 0, transform: 'translateY(24px)' },
  scaleIn: { opacity: 0, transform: 'scale(0.96)' },
} as const;

export type MotionVariant = keyof typeof HIDDEN;

/**
 * Shared reveal state.
 *
 * `armed` only becomes true after mount, so the hidden styles are never in the
 * server-rendered HTML: with JavaScript disabled, or before hydration, the
 * content is plainly visible rather than stuck at `opacity: 0`.
 */
function useReveal(amount: number) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount });
  const [armed, setArmed] = useState(false);

  useEffect(() => setArmed(true), []);

  return {
    ref,
    armed: armed && !reduced,
    shown: inView || Boolean(reduced),
  };
}

const transition = `opacity ${DURATION_MS}ms ease-out, transform ${DURATION_MS}ms ease-out`;

const reducedMotionReset = {
  '@media (prefers-reduced-motion: reduce)': {
    opacity: 1,
    transform: 'none',
    transition: 'none',
  },
} as const;

/** Reveals its children once, when they first scroll into view. */
export function Reveal({
  children,
  variant = 'fadeInUp',
  delay = 0,
  sx,
  ...other
}: { children: ReactNode; variant?: MotionVariant; delay?: number } & BoxProps) {
  const { ref, armed, shown } = useReveal(0.15);

  return (
    <Box
      ref={ref}
      sx={[
        armed && !shown ? { ...HIDDEN[variant], transition, transitionDelay: `${delay * 1000}ms` } : undefined,
        armed && shown ? { transition, transitionDelay: `${delay * 1000}ms` } : undefined,
        reducedMotionReset,
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {children}
    </Box>
  );
}

/**
 * Staggers its direct `<RevealItem>` children.
 *
 * The group owns the whole animation: one observer and one set of CSS rules,
 * whatever the number of cards. A twenty-card grid costs the same as a
 * one-card grid, which is most of the hydration work on the home page and the
 * shop.
 */
export function RevealGroup({
  children,
  variant = 'fadeInUp',
  sx,
  ...other
}: { children: ReactNode; variant?: MotionVariant } & BoxProps) {
  const { ref, armed, shown } = useReveal(0.1);

  const delays = Object.fromEntries(
    Array.from({ length: STAGGER_SLOTS }, (_, i) => [
      `& > [data-reveal]:nth-of-type(${i + 1})`,
      { transitionDelay: `${i * STAGGER_MS}ms` },
    ]),
  );

  return (
    <Box
      ref={ref}
      sx={[
        armed
          ? {
              '& > [data-reveal]': { transition, ...(shown ? null : HIDDEN[variant]), ...delays },
            }
          : undefined,
        { '& > [data-reveal]': reducedMotionReset },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {children}
    </Box>
  );
}

/**
 * One staggered child of a `<RevealGroup>`.
 *
 * A plain element carrying `data-reveal`; the parent group owns the animation,
 * so `variant` is declared there and accepted here only so call sites can read
 * as a pair.
 */
export function RevealItem({
  children,
  variant: _variant,
  ...other
}: { children: ReactNode; variant?: MotionVariant } & BoxProps) {
  return (
    <Box data-reveal="" {...other}>
      {children}
    </Box>
  );
}
