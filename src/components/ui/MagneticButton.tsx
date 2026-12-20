'use client';

/**
 * Pill CTA that can render as <a> (hash, route or external) or <button>.
 * data-magnetic enables the cursor-follow pull (see CustomCursor).
 */

import type { MouseEvent, ReactNode } from 'react';
import { scrollToId } from '@/lib/lenis';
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

export function MagneticButton(props: MagneticButtonProps) {
  const { children, className, variant = 'primary', magnetic = true, ariaLabel, ariaPressed, id } = props;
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
      <a
        id={id}
        href={href}
        className={classes}
        onClick={handleClick}
        data-magnetic={magneticAttr}
        data-cursor="hover"
        aria-label={ariaLabel}
        aria-pressed={ariaPressed}
        suppressHydrationWarning
        {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    );
  }

  const { onClick, type = 'button', disabled } = props;

  return (
    <button
      id={id}
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled}
      data-magnetic={magneticAttr}
      data-cursor="hover"
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      suppressHydrationWarning
    >
      {children}
    </button>
  );
}

export default MagneticButton;
