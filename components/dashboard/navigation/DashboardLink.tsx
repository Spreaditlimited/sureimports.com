'use client';

import Link from 'next/link';
import { useState, type ComponentProps } from 'react';

// Do not fan out requests to every private dashboard route on first render.
// Warm a route when the customer shows intent to open it instead.
export default function DashboardLink({
  prefetch,
  onMouseEnter,
  onFocus,
  onTouchStart,
  ...props
}: ComponentProps<typeof Link>) {
  const [active, setActive] = useState(false);
  return (
    <Link
      {...props}
      prefetch={prefetch === undefined ? (active ? null : false) : prefetch}
      onMouseEnter={(event) => {
        setActive(true);
        onMouseEnter?.(event);
      }}
      onFocus={(event) => {
        setActive(true);
        onFocus?.(event);
      }}
      onTouchStart={(event) => {
        setActive(true);
        onTouchStart?.(event);
      }}
    />
  );
}
