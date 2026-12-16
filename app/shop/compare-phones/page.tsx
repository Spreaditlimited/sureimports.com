import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { iphone14ProMaxPath } from '@/lib/shop/iphone-14-pro-max';
import { pixel9ProPath } from '@/lib/shop/pixel-9-pro';
import { galaxyS22UltraPath } from '@/lib/shop/galaxy-s22-ultra';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Compare Phones in Nigeria | iPhone, Samsung and Pixel',
  description:
    'Compare refurbished iPhone, Samsung Galaxy and Google Pixel models by display, camera, storage and current Nigeria shop prices. Check exact listings before ordering.',
  alternates: { canonical: 'https://www.sureimports.com/shop/compare-phones' },
};

const comparisons = [
  {
    title: 'iPhone 13 vs iPhone 14',
    intro:
      'Both have a 6.1-inch OLED display and an A15 Bionic chip. The iPhone 14 adds the Photonic Engine for image processing and autofocus on the front camera. Choose by the actual price gap, storage and condition of the available units.',
    models: ['iPhone 13 128GB', 'iPhone 14 128GB'],
    rows: [
      ['Display', '6.1-inch OLED', '6.1-inch OLED'],
      ['Processor', 'A15 Bionic', 'A15 Bionic (5-core GPU)'],
      [
        'Camera difference',
        'Dual 12MP rear cameras',
        'Dual 12MP rear cameras; Photonic Engine',
      ],
      [
        'Best reason to choose',
        'Lower cost for the same screen size',
        'Camera improvements if the price gap suits you',
      ],
    ],
    source:
      'https://www.apple.com/uk/iphone/compare/?modelList=iphone-14%2Ciphone-12%2Ciphone-13',
    sourceLabel: 'Apple model comparison',
  },
  {
    title: 'Galaxy S22 Ultra vs Galaxy S23 Ultra',
    intro:
      'These are large Galaxy phones with a built-in S Pen and a 6.8-inch display. The S23 Ultra has a newer processor and a 200MP main camera; the S22 Ultra has a 108MP main camera. Check the actual unit and price before treating a specification difference as a better buy.',
    models: [
      'Samsung Galaxy S22 Ultra 256GB',
      'Samsung Galaxy S23 Ultra 256GB',
    ],
    rows: [
      ['Display', '6.8-inch Dynamic AMOLED 2X', '6.8-inch Dynamic AMOLED 2X'],
      ['Main camera', '108MP', '200MP'],
      ['Built-in S Pen', 'Yes', 'Yes'],
      [
        'Best reason to choose',
        'Lower entry price for the Ultra format',
        'Newer processing and main camera hardware',
      ],
    ],
    source:
      'https://www.samsung.com/au/mobile/buying-guide/samsung-s22-ultra-vs-s23-ultra/',
    sourceLabel: 'Samsung model comparison',
  },
  {
    title: 'Google Pixel 8 vs Pixel 8 Pro',
    intro:
      'Both use Google Tensor G3. The Pixel 8 is smaller; the Pixel 8 Pro gives you a larger display and a dedicated 5x telephoto camera. Compare the price of the same storage size and confirm the condition of the particular refurbished unit before choosing.',
    models: ['Google Pixel 8 128GB', 'Google Pixel 8 Pro 128GB'],
    rows: [
      ['Display', '6.2-inch OLED', '6.7-inch LTPO OLED'],
      ['Processor', 'Google Tensor G3', 'Google Tensor G3'],
      [
        'Telephoto camera',
        'No dedicated telephoto camera',
        '5x optical telephoto camera',
      ],
      [
        'Best reason to choose',
        'Smaller phone and lower listed price',
        'Larger display and more reach for distant photos',
      ],
    ],
    source: 'https://support.google.com/pixelphone/answer/7158570?hl=en',
    sourceLabel: 'Google Pixel specifications',
  },
];

function money(value: number | null) {
  return value && value > 0
    ? `₦${value.toLocaleString('en-NG')}`
    : 'Check current price';
}

export default async function ComparePhonesPage() {
  const products = await prisma.store.findMany({
    where: { productVisibility: true, productCategory: 'phone' },
    select: {
      pidProduct: true,
      productName: true,
      productPrice: true,
      productCondition: true,
    },
  });
  const findProduct = (name: string) =>
    products.find((item) => item.productName?.startsWith(name));

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#fcfcfd] px-4 pb-20 pt-28 text-slate-900 dark:bg-slate-950 dark:text-white sm:px-6 lg:px-8">
        <div className="si-public-inner">
          <nav className="text-sm text-slate-500 dark:text-slate-400">
            <Link href="/shop" className="underline underline-offset-4">
              Shop
            </Link>{' '}
            / Compare phones
          </nav>
          <header className="max-w-3xl py-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48439B] dark:text-indigo-300">
              Phone buying guide
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Compare phones before you order
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              Compare the differences that affect daily use, then check the
              price and condition of the exact phone you want. Sure Imports
              sources these devices from China on order for delivery in Nigeria.
            </p>
          </header>

          <section
            className="grid gap-5 md:grid-cols-2"
            aria-label="How to compare refurbished phones"
          >
            {[
              [
                'Start with condition',
                'A model name does not tell you the battery condition or cosmetic grade of a refurbished unit. Ask us to confirm the available unit before paying.',
              ],
              [
                'Match storage to your use',
                'If you keep large photo and video libraries, compare 256GB variants as well as 128GB. The lowest listed price can be a different storage option.',
              ],
              [
                'Check SIM and network needs',
                'SIM configuration can vary by market and supplier. Confirm the exact variant and Nigerian carrier compatibility if this matters to you.',
              ],
              [
                'Compare total delivered prices',
                'The displayed Naira shop price includes delivery to your address in Nigeria. Supplier availability is confirmed after you place an order.',
              ],
            ].map(([title, body]) => (
              <div
                key={title}
                className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="font-bold">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {body}
                </p>
              </div>
            ))}
          </section>

          <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h2 className="text-2xl font-bold">
              iPhone, Samsung or Pixel: which fits your needs?
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-300">
              Start with the software and devices you already use. An iPhone
              works naturally with services such as iMessage, FaceTime and other
              Apple devices. Galaxy and Pixel phones both use Android, but their
              interfaces and model features differ. A Galaxy Ultra may appeal if
              you want an S Pen; a Pixel may appeal if you prefer Google’s
              Android interface and camera features. Compare the exact models
              and prices before choosing.
            </p>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              <div>
                <h3 className="font-bold">Camera priorities</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Compare the actual camera systems of the two models, then look
                  at real samples for the type of photos you take. Camera
                  megapixels alone do not tell you how a phone handles motion,
                  portraits or low light.
                </p>
              </div>
              <div>
                <h3 className="font-bold">Size and handling</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  A standard iPhone and a Galaxy Ultra are very different sizes.
                  Consider one-handed use, screen space for reading and the
                  weight you are comfortable carrying each day.
                </p>
              </div>
              <div>
                <h3 className="font-bold">Refurbished value</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Compare equal storage and condition grades. A cheaper unit can
                  be poor value if its battery, display or connectivity differs
                  from what you expected. Ask for the exact variant before
                  paying.
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold text-[#48439B] dark:text-indigo-300">
              <Link
                href="/shop/category/phones"
                className="underline underline-offset-4"
              >
                Browse phones currently listed
              </Link>
              <Link
                href="/shop/phone-prices"
                className="underline underline-offset-4"
              >
                Compare current phone prices
              </Link>
              <Link
                href="/shop/unavailable-phones"
                className="underline underline-offset-4"
              >
                Research unavailable models
              </Link>
              <Link
                href={iphone14ProMaxPath}
                className="underline underline-offset-4"
              >
                iPhone 14 Pro Max buying guide
              </Link>
              <Link
                href={pixel9ProPath}
                className="underline underline-offset-4"
              >
                Google Pixel 9 Pro buying guide
              </Link>
              <Link
                href={galaxyS22UltraPath}
                className="underline underline-offset-4"
              >
                Galaxy S22 Ultra buying guide
              </Link>
            </div>
          </section>

          <div className="mt-14 space-y-10">
            {comparisons.map((comparison) => (
              <section
                key={comparison.title}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="p-6 sm:p-8">
                  <h2 className="text-2xl font-bold">{comparison.title}</h2>
                  <p className="mt-3 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-300">
                    {comparison.intro}
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                    <thead className="bg-[#48439B]/[0.06] dark:bg-[#48439B]/20">
                      <tr>
                        <th className="p-4">Compare</th>
                        {comparison.models.map((model) => (
                          <th key={model} className="p-4">
                            {model}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {comparison.rows.map(([label, first, second]) => (
                        <tr
                          key={label}
                          className="border-t border-slate-100 dark:border-slate-800"
                        >
                          <th className="p-4 font-semibold">{label}</th>
                          <td className="p-4">{first}</td>
                          <td className="p-4">{second}</td>
                        </tr>
                      ))}
                      <tr className="border-t border-slate-100 dark:border-slate-800">
                        <th className="p-4 font-semibold">
                          Current listed price
                        </th>
                        {comparison.models.map((model) => (
                          <td key={model} className="p-4 font-bold">
                            {money(findProduct(model)?.productPrice ?? null)}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="flex flex-wrap gap-3 border-t border-slate-100 p-6 dark:border-slate-800">
                  {comparison.models.map((model) => {
                    const item = findProduct(model);
                    return item ? (
                      <Link
                        key={model}
                        href={`/shop/${item.pidProduct}`}
                        className="rounded-full bg-[#48439B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#38337c]"
                      >
                        View {model}
                      </Link>
                    ) : null;
                  })}
                  <a
                    href={comparison.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="self-center text-sm text-slate-500 underline underline-offset-4 dark:text-slate-300"
                  >
                    {comparison.sourceLabel}
                  </a>
                </div>
              </section>
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Manufacturer specifications describe the model, not the condition or
            configuration of an individual refurbished device. Prices can
            change. Confirm the unit, supplier availability and final order
            details with Sure Imports before paying.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
