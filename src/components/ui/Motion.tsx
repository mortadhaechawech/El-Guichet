'use client';

import { motion, useReducedMotion, type Variants } from 'framer-motion';
import Box, { type BoxProps } from '@mui/material/Box';
import type { ReactNode } from 'react';

const MotionBox = motion.create(Box);

/** The three motion primitives from DESIGN-SYSTEM.md §6. */
export function useVariants() {
  const reduced = useReducedMotion();
  const fadeInUp: Variants = {
    hidden: { opacity: 0, y: reduced ? 0 : 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };
  const scaleIn: Variants = {
    hidden: { opacity: 0, scale: reduced ? 1 : 0.96 },
    show: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
  };
  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduced ? 0 : 0.08 } },
  };
  return { fadeInUp, scaleIn, container };
}

/** Reveals its children once, when they first scroll into view. */
export function Reveal({
  children,
  variant = 'fadeInUp',
  delay = 0,
  ...other
}: { children: ReactNode; variant?: 'fadeInUp' | 'scaleIn'; delay?: number } & BoxProps) {
  const v = useVariants();
  return (
    <MotionBox
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      variants={v[variant]}
      transition={{ delay }}
      {...(other as object)}
    >
      {children}
    </MotionBox>
  );
}

/** Staggers its direct `<RevealItem>` children. */
export function RevealGroup({ children, ...other }: { children: ReactNode } & BoxProps) {
  const { container } = useVariants();
  return (
    <MotionBox initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }} variants={container} {...(other as object)}>
      {children}
    </MotionBox>
  );
}

export function RevealItem({
  children,
  variant = 'fadeInUp',
  ...other
}: { children: ReactNode; variant?: 'fadeInUp' | 'scaleIn' } & BoxProps) {
  const v = useVariants();
  return (
    <MotionBox variants={v[variant]} {...(other as object)}>
      {children}
    </MotionBox>
  );
}
