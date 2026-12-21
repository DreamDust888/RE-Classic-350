'use client';

/**
 * Pill CTA that can render as <a> (hash, route or external) or <button>.
 *
 * Real physics-driven magnetic pull: the pill is displaced toward the pointer
 * with a damped spring, while the inner label and icon travel 1.4x further for
 * a parallax feel. A diagonal champagne sheen sweeps the pill on hover.
 * Disabled on touch pointers and for reduced motion. Keyboard focus is kept.
 */

import { useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { scrollToId } from '@/lib/lenis';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'ghost' | 'dark' | 'bare';

interface BaseProps {
  children: ReactNode;
  className?: string;
  variant?: Variant;
  /** Set false for buttons that sit inside forms or toggles. */
  magnetic?: boolean;
  ariaLabel?: string;
  ariaPressed?: boolean;
  id?: string;
}

type LinkProps = BaseProps & {
  href: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  type?: never;
  disabled?: never;
};

type ButtonProps = BaseProps & {
  href?: undefined;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
};

export type MagneticButtonProps = LinkProps | ButtonProps;

const VARIANT_CLASS: Record<Variant, string> = {
  primary: 'btn-primary',
  ghost: 'btn-ghost',
  dark: 'btn-dark',
  bare: 'px-0 py-0 normal-case tracking-normal',
};

const SPRING = { stiffness: 240, damping: 18, mass: 0.45 } as const;
const PULL_X = 0.26;
const PULL_Y = 0.3;
const INNER_PARALLAX = 1.4;

export function MagneticButton(props: MagneticButtonProps) {
  const { children, className, variant = 'primary', magnetic = true, ariaLabel, ariaPressed, id } = props;
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLElement | null>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, SPRING);
  const sy = useSpring(my, SPRING);
  const ix = useTransform(sx, (v) => v * INNER_PARALLAX);
  const iy = useTransform(sy, (v) => v * INNER_PARALLAX);

  const active = magnetic && !reduced;

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!active || event.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    mx.set(dx * PULL_X);
    my.set(dy * PULL_Y);
  };

  const onPointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const motionStyle = active ? { x: sx, y: sy } : undefined;

  const inner = (
    <>
      <span className="btn-sheen" aria-hidden="true" />
      <motion.span
        className="pointer-events-none relative z-[2] inline-flex items-center justify-center gap-2.5"
        style={active ? { x: ix, y: iy } : undefined}
      >
        {children}
      </motion.span>
    </>
  );

  const classes = cn('btn', VARIANT_CLASS[variant], className);
  const magneticAttr = magnetic ? '' : undefined;

  if (props.href !== undefined) {
    const { href, onClick } = props;
    const isHash = href.startsWith('#');
    const isExternal = !isHash && /^https?:\/\//.test(href);

    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
      if (isHash) {
        event.preventDefault();
        scrollToId(href.slice(1));
      }
      onClick?.(event);
    };

    return (
      <motion.a
        ref={(el) => {
          ref.current = el;
        }}
        id={id}
        href={href}
        className={classes}
        onClick={handleClick}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        style={motionStyle}
        data-magnetic={magneticAttr}
        data-cursor="hover"
        aria-label={ariaLabel}
        aria-pressed={ariaPressed}
        suppressHydrationWarning
        {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {inner}
      </motion.a>
    );
  }

  const { onClick, type = 'button', disabled } = props;

  return (
    <motion.button
      ref={(el) => {
        ref.current = el;
      }}
      id={id}
      type={type}
      className={classes}
      onClick={onClick}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      disabled={disabled}
      style={motionStyle}
      data-magnetic={magneticAttr}
      data-cursor="hover"
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      suppressHydrationWarning
    >
      {inner}
    </motion.button>
  );
}

export default MagneticButton;
