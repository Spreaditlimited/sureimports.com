'use client';
import React, { createContext, useContext } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { literalKey } from '@/lib/commerce-content/policy';

const Context = createContext<Record<string, unknown>>({});
export function CommerceContentProvider({
  documents,
  children,
}: {
  documents: Record<string, unknown>;
  children: React.ReactNode;
}) {
  return <Context.Provider value={documents}>{children}</Context.Provider>;
}
export function useCommerceData<T>(key: string, fallback: T): T {
  return (useContext(Context)[key] as T | undefined) ?? fallback;
}
export function CommerceCopy({
  document,
  field,
  fallback,
  slots = {},
}: {
  document: string;
  field: string;
  fallback: string;
  slots?: Record<string, React.ReactNode>;
}) {
  const values = useCommerceData<Record<string, string>>(document, {});
  const text = values[field] ?? fallback;
  return (
    <>
      {text.split(/(\{s\d+\})/g).map((part, index) => (
        <React.Fragment key={index}>
          {/^\{s\d+\}$/.test(part) ? slots[part.slice(1, -1)] : part}
        </React.Fragment>
      ))}
    </>
  );
}
export function CommerceLiteral({
  document,
  value,
}: {
  document: string;
  value: React.ReactNode;
}) {
  const values = useCommerceData<Record<string, string>>(document, {});
  return (
    <>
      {typeof value === 'string' ? (values[literalKey(value)] ?? value) : value}
    </>
  );
}
export function CommerceLink({
  document,
  native = false,
  href,
  ...props
}: Omit<React.ComponentProps<typeof Link>, 'href'> & {
  document: string;
  native?: boolean;
  href: string;
}) {
  const values = useCommerceData<Record<string, string>>(document, {});
  const target = values[literalKey(href)] ?? href;
  return native ? (
    <a {...props} href={target} />
  ) : (
    <Link {...props} href={target} />
  );
}
export function CommerceImage({
  document,
  src,
  ...props
}: React.ComponentProps<typeof Image> & { document: string }) {
  const values = useCommerceData<Record<string, string>>(document, {});
  return (
    <Image
      {...props}
      src={typeof src === 'string' ? (values[literalKey(src)] ?? src) : src}
    />
  );
}
