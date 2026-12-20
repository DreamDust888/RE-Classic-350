'use client';

/**
 * Masked, line-by-line text reveal.
 *
 * Each line sits in an overflow-hidden mask and slides up from 112%.
 * • Pass `play` to control the reveal (hero waits for the preloader).
 * • Leave `play` undefined to reveal automatically when scrolled into view.
 * • Lines can be styled individually with `lineClassNames`.
 */

import { motion, type Variants } from 'framer-motion';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'div';

export interface SplitTextProps {
  lines: readonly string[];
  as?: Tag;
  id?: string;
  className?: string;
  lineClassNames?: ReadonlyArray<string | undefined>;
  /** Controlled mode: true plays the reveal, false keeps it hidden. */
  play?: boolean;
  delay?: number;
  stagger?: number;
  once?: boolean;
  amount?: number;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function SplitText({
  lines,
  as = 'h2',
  id,
  className,
  lineClassNames,
  play,
  delay = 0,
  stagger = 0.085,
  once = true,
  amount = 0.4,
}: SplitTextProps) {
  const reduced = usePrefersReducedMotion();
  const MotionTag = motion[as] as typeof motion.div;
  const controlled = typeof play === 'boolean';
  const isHeading = as === 'h1' || as === 'h2' || as === 'h3';

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };
  const line: Variants = {
    hidden: { y: '112%' },
    visible: { y: '0%', transition: { duration: 0.95, ease: EASE } },
  };

  return (
    <MotionTag
      id={id}
      className={className}
      variants={reduced ? undefined : container}
      initial={reduced ? false : controlled ? 'hidden' : undefined}
      animate={controlled ? (play || reduced ? 'visible' : 'hidden') : undefined}
      whileInView={!controlled && !reduced ? 'visible' : undefined}
      viewport={{ once, amount }}
      aria-label={isHeading ? lines.join(' ') : undefined}
    >
      {lines.map((text, index) => (
        <span key={`${text}-${index}`} className={cn('split-line', lineClassNames?.[index])} aria-hidden={isHeading || undefined}>
          {/* Reduced motion: render a plain span, so lines that were already
              mounted in the hidden state snap to their final position. */}
          {reduced ? <span>{text}</span> : <motion.span variants={line}>{text}</motion.span>}
        </span>
      ))}
    </MotionTag>
  );
}

export default SplitText;
