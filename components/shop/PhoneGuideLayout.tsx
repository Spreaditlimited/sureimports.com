import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import type { ReactNode } from 'react';
import Link from 'next/link';
// Short summaries of facts already covered in each model's existing guide.
// Catalogue prices and unit-specific condition remain in the original pages.
const quickFacts: Record<string, readonly (readonly [string, string])[]> = {
  'iPhone 12 Pro': [
    ['Display', '6.1-inch OLED'],
    ['Telephoto', '2x optical zoom in'],
    ['Storage options', '128GB, 256GB and 512GB'],
  ],
  'iPhone 12 Pro Max': [
    ['Display', '6.7-inch OLED'],
    ['Telephoto', '2.5x optical zoom in'],
    ['Main camera', 'Sensor-shift stabilisation'],
  ],
  'iPhone 13': [
    ['Display', '6.1-inch OLED'],
    ['Chip', 'A15 Bionic'],
    ['Connection', 'Lightning'],
  ],
  'iPhone 14 Pro': [
    ['Display', '6.1-inch ProMotion'],
    ['Main camera', '48MP'],
    ['Telephoto', 'Dedicated lens'],
  ],
  'iPhone 14 Pro Max': [
    ['Display', '6.7-inch ProMotion'],
    ['Chip', 'A16 Bionic'],
    ['Telephoto', 'Dedicated 3x lens'],
  ],
  'iPhone 15': [
    ['Display', '6.1-inch OLED'],
    ['Main camera', '48MP'],
    ['Connection', 'USB-C'],
  ],
  'iPhone 16': [
    ['Chip', 'A18'],
    ['Controls', 'Action button and Camera Control'],
    ['Close-up photos', 'Ultra-wide macro capability'],
  ],
  'Google Pixel 8': [
    ['Display', '6.2 inches'],
    ['Chip', 'Google Tensor G3'],
    ['Rear cameras', 'Main and ultra-wide'],
  ],
  'Google Pixel 8 Pro': [
    ['Display', '6.7 inches'],
    ['Memory', '12GB RAM'],
    ['Telephoto', 'Dedicated 5x lens'],
  ],
  'Google Pixel 9 Pro': [
    ['Display', '6.3-inch LTPO OLED'],
    ['Memory', '16GB RAM'],
    ['Telephoto', 'Dedicated 5x lens'],
  ],
  'Samsung Galaxy S22 Ultra': [
    ['Display', '6.8 inches'],
    ['Pen', 'Built-in S Pen'],
    ['Telephoto', '3x and 10x optical lenses'],
  ],
};
export function PhoneGuideOverview({ model }: { model: string }) {
  const facts = quickFacts[model];
  if (!facts) return null;
  return (
    <dl
      aria-label={`${model} at a glance`}
      className="mt-7 grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-3 sm:p-6"
    >
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {
              <CommerceLiteral
                document="ui.components.shop.PhoneGuideLayout"
                value={label}
              />
            }
          </dt>
          <dd className="mt-2 text-sm font-semibold leading-6 text-slate-900 dark:text-white">
            {
              <CommerceLiteral
                document="ui.components.shop.PhoneGuideLayout"
                value={value}
              />
            }
          </dd>
        </div>
      ))}
    </dl>
  );
}
export function PhoneGuideReading({
  sections,
  children,
}: {
  sections: readonly (readonly [string, string])[];
  children: ReactNode;
}) {
  return (
    <div className="mt-10 grid items-start gap-7 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-28 lg:p-6">
        <nav aria-label="In this phone guide">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-500 dark:text-slate-400">
            <CommerceCopy
              document="ui.components.shop.PhoneGuideLayout"
              field="text_457f4206"
              fallback="In this guide"
            />
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 lg:grid-cols-1">
            {sections.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="inline-flex min-h-11 items-center py-2 text-sm font-semibold leading-5 text-[#48439B] underline-offset-4 hover:underline dark:text-indigo-300"
                >
                  {
                    <CommerceLiteral
                      document="ui.components.shop.PhoneGuideLayout"
                      value={label}
                    />
                  }
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div className="min-w-0 max-w-4xl space-y-8 [&_h2[id]]:scroll-mt-28 [&_section]:scroll-mt-28">
        {
          <CommerceLiteral
            document="ui.components.shop.PhoneGuideLayout"
            value={children}
          />
        }
      </div>
    </div>
  );
}
export function PhoneGuideNextStep({
  model,
  variantsAnchor,
  hasOffers,
}: {
  model: string;
  variantsAnchor: string;
  hasOffers: boolean;
}) {
  return (
    <section
      aria-label="Choose your next step"
      className="mt-10 flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#48439B]/15 bg-[#48439B]/[0.04] p-6 dark:bg-[#48439B]/10 sm:p-8"
    >
      <div className="max-w-2xl">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
          <CommerceCopy
            document="ui.components.shop.PhoneGuideLayout"
            field="text_b0b56237"
            fallback="Ready to choose your {s0}?"
            slots={{
              s0: model,
            }}
          />
        </h2>
        <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
          {hasOffers
            ? 'Choose the storage that fits your day and order directly from us. We supply your phone fully unlocked for Nigerian networks, with doorstep delivery included.'
            : 'Let us help you choose another phone from our available offers, supplied fully unlocked for use in Nigeria.'}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-5">
        <Link
          href={hasOffers ? `#${variantsAnchor}` : '/shop/category/phones'}
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#48439B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#38337c]"
        >
          {hasOffers ? 'Choose your phone' : 'Shop available phones'}
        </Link>
        <CommerceLink
          href="/contact-us"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
          document="ui.components.shop.PhoneGuideLayout"
        >
          <CommerceCopy
            document="ui.components.shop.PhoneGuideLayout"
            field="text_a89482f8"
            fallback="Ask about this model"
          />
        </CommerceLink>
      </div>
    </section>
  );
}
