'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useFeatureVisibility } from '@/components/dashboard/features/FeatureAvailability';
import type { FormEvent } from 'react';
import CatalogueSearch from '@/components/catalogue/CatalogueSearch';

export default function DashboardSearch() {
  const router = useRouter();
  const visible = useFeatureVisibility();
  const [query, setQuery] = useState('');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (term.length >= 2)
      router.push(`/dashboard/shop?search=${encodeURIComponent(term)}`);
  }
  if (!visible('/dashboard/shop')) return null;
  return (
    <div className="w-full max-w-[400px]">
      <CatalogueSearch
        compact
        label="Search shop products"
        placeholder="Search shop products…"
        value={query}
        onChange={setQuery}
        onSubmit={submit}
      />
    </div>
  );
}
