'use client';

/** Viewport-triggered fade/slide reveal that switches itself off for reduced motion. */

import type { CSSProperties, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';

type RevealTag = 'div' | 'p' | 'span' | 'li' | 'tr' | 'section' | 'article' | 'figure';

export interface RevealProps {
  children: ReactNode;
  as?: RevealTag;
  className?: string;
  id?: string;
  style?: CSSProperties;
  delay?: number;
  y?: number;
  once?: boolean;
  amount?: number;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function Reveal({
  children,
  as = 'div',
  className,
  id,
  style,
  delay = 0,
  y = 22,
  once = true,
  amount = 0.25,
}: RevealProps) {
  const reduced = usePrefersReducedMotion();
  const MotionTag = motion[as] as typeof motion.div;

  if (reduced) {
    return (
      <MotionTag id={id} className={className} style={style}>
        {children}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      id={id}
      className={className}
      style={style}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </MotionTag>
  );
}

export default Reveal;
