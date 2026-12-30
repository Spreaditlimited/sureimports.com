
import type { ComponentProps } from 'react';

/** Decorative only: the parent button/native details owns the accessible state. */
export function DisclosureIndicator({
  expanded,
  className = '',
}: {
  expanded?: boolean;
  className?: string;
}) {
  return (
    <svg
      data-disclosure-indicator=""
      data-expanded={expanded === undefined ? undefined : String(expanded)}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={'si-disclosure-indicator ' + className}
    >
      <path data-disclosure-chevron="" d="M5 7.5l5 5 5-5" />
    </svg>
  );
}

/** Preserves native keyboard activation, open state and progressive enhancement. */
export function DisclosureSummary({
  children,
  className = '',
  ...props
}: ComponentProps<'summary'>) {
  return (
    <summary {...props} className={'si-disclosure-summary ' + className}>
      {children}
      <DisclosureIndicator />
    </summary>
  );
}
