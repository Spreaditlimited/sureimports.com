import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { iphone14ProMaxPath } from '@/lib/shop/iphone-14-pro-max';
import { pixel9ProPath } from '@/lib/shop/pixel-9-pro';
import { galaxyS22UltraPath } from '@/lib/shop/galaxy-s22-ultra';
import { iphone13Path, isIphone13 } from '@/lib/shop/iphone-13';
import { iphone12ProGuideForName } from '@/lib/shop/iphone-12-pro';
import {
  priorityTwoGuideForName,
  priorityTwoPath,
} from '@/lib/shop/priority-two-guides';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Compare Phones in Nigeria | iPhone, Samsung and Pixel',
  description:
    'Compare refurbished iPhone, Samsung Galaxy and Google Pixel models by display, camera, storage and current Nigeria shop prices. Check exact listings before ordering.',
  alternates: { canonical: 'https://www.sureimports.com/shop/compare-phones' },
};

const comparisons = [
  {
    title: 'iPhone 12 Pro vs iPhone 12 Pro Max',
    intro:
      'The Max changes the main-camera hardware and telephoto reach as well as the screen size. Compare the current 128GB offers below to separate the model premium from a storage upgrade.',
    models: ['iPhone 12 Pro 128GB', 'iPhone 12 Pro Max 128GB'],
    rows: [
      ['Display', '6.1-inch OLED', '6.7-inch OLED'],
      ['Weight before a case', '189g', '228g'],
      ['Processor', 'A14 Bionic', 'A14 Bionic'],
      ['Telephoto zoom in from main camera', '2x', '2.5x'],
      [
        'Main-camera stabilisation',
        'Optical image stabilisation',
        'Sensor-shift optical image stabilisation',
      ],
      ['Storage options', '128GB, 256GB, 512GB', '128GB, 256GB, 512GB'],
      [
        'Best reason to choose',
        'Smaller body and lower model premium',
        'Larger screen and Max camera differences',
      ],
    ],
    source:
      'https://www.apple.com/newsroom/2020/10/apple-introduces-iphone-12-pro-and-iphone-12-pro-max-with-5g/',
    sourceLabel: 'Apple’s 12 Pro and Pro Max camera explanation',
    decision: [
      'Choose the smaller Pro if handling and pocket fit matter more than the larger display. Choose the Max when you will use its screen space or main-camera changes often enough to justify its price and weight. Its larger sensor and sensor-shift stabilisation are separate from storage. Neither model’s original battery test establishes the condition or runtime of the refurbished phone available today.',
      'The Max’s 5x optical zoom range spans ultra-wide to telephoto; its telephoto lens reaches 2.5x from the main-camera view, compared with 2x on the Pro. Do not buy it expecting a dedicated 5x telephoto camera. Open the two model guides for current 256GB and 512GB prices and a matching-storage price table. Then compare the battery, display, repairs, camera function and regional SIM setup of the exact units.',
    ],
  },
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
    decision: [
      'The iPhone 13 and 14 share a 6.1-inch OLED size and an A15-series chip. The iPhone 14 adds the Photonic Engine, front-camera autofocus and Action mode for handheld video. Those are most useful if you take many selfies, photograph in difficult light or shoot moving scenes. If you mainly message, browse and take everyday photos, judge the 14’s current price premium against how often you would use these additions.',
      'Compare like-for-like storage and a similar refurbished grade. A 256GB iPhone 13 is a different storage decision from a 128GB iPhone 14. Ask for battery-health, display, camera and Face ID checks on the exact offered units, and confirm SIM and eSIM arrangements for your Nigerian network. A lower price on a worn phone is not a useful saving.',
    ],
  },
  {
    title: 'iPhone 14 vs iPhone 15',
    intro:
      'The iPhone 15 adds USB-C, Dynamic Island and a 48MP main camera to the standard 6.1-inch format. Compare the current 128GB prices, then decide whether those changes are worth the gap for the way you charge, photograph and use your phone.',
    models: ['iPhone 14 128GB', 'iPhone 15 128GB'],
    rows: [
      ['Display', '6.1-inch OLED', '6.1-inch OLED with Dynamic Island'],
      ['Connector', 'Lightning', 'USB-C'],
      ['Main camera', '12MP', '48MP'],
      [
        'Best reason to choose',
        'Lower price if these upgrades are not useful',
        'USB-C and later camera hardware',
      ],
    ],
    source:
      'https://www.apple.com/uk/iphone/compare/?modelList=iphone-14,iphone-15',
    sourceLabel: 'Apple model comparison',
    decision: [
      'USB-C is a real convenience if your laptop or other devices already use it. The 48MP main camera and Dynamic Island may also matter to you. If you mainly message, browse and take casual photos, compare the live price difference before assuming the newer phone is better value.',
      'Check the same storage capacity and the actual battery, display and camera condition of both refurbished units. Also confirm regional SIM arrangements; a stock photo cannot establish the configuration of a China-sourced phone.',
    ],
  },
  {
    title: 'iPhone 15 vs iPhone 16',
    intro:
      'Both standard phones have a 6.1-inch OLED display, USB-C, Dynamic Island and a 48MP main camera. The iPhone 16 adds Camera Control, the Action button, an A18 chip and macro photography. Check whether those additions justify its current price step.',
    models: ['iPhone 15 128GB', 'iPhone 16 128GB'],
    rows: [
      ['Display', '6.1-inch OLED', '6.1-inch OLED'],
      ['Processor', 'A16 Bionic', 'A18'],
      ['Camera controls', 'On-screen controls', 'Camera Control button'],
      [
        'Best reason to choose',
        'Core features at a lower price',
        'Newer controls and macro photography',
      ],
    ],
    source:
      'https://www.apple.com/uk/iphone/compare/?modelList=iphone-15,iphone-16',
    sourceLabel: 'Apple model comparison',
    decision: [
      'If you shoot close-up photos or want a dedicated camera control, the 16 has a practical advantage. If you want USB-C and the 48MP main camera without paying for those newer controls, the 15 already supplies them.',
      'Compare 128GB to 128GB first. Then check whether a 256GB iPhone 15 at a similar price would serve your storage needs better than a 128GB iPhone 16. Confirm battery health and condition of the exact available unit before deciding.',
    ],
  },
  {
    title: 'iPhone 14 Pro vs iPhone 15',
    intro:
      'An older Pro phone and a newer standard phone can cost similar amounts. The 14 Pro offers ProMotion and a dedicated telephoto camera; the 15 offers USB-C in a lighter standard-phone format. Compare what you will use rather than buying by year alone.',
    models: ['iPhone 14 Pro 128GB', 'iPhone 15 128GB'],
    rows: [
      ['Display', '6.1-inch ProMotion, up to 120Hz', '6.1-inch OLED, 60Hz'],
      ['Connector', 'Lightning', 'USB-C'],
      ['Telephoto camera', 'Dedicated lens', 'No dedicated telephoto lens'],
      [
        'Best reason to choose',
        'Pro display and optical zoom',
        'USB-C and standard-phone weight',
      ],
    ],
    source:
      'https://www.apple.com/uk/iphone/compare/?modelList=iphone-14-pro,iphone-15',
    sourceLabel: 'Apple model comparison',
    decision: [
      'Choose the 14 Pro if smoother scrolling and optical zoom matter more than a shared USB-C cable. Choose the 15 if those Pro features will be little used and you prefer USB-C. The 14 Pro 128GB also has a lower ProRes recording ceiling than its 256GB sibling, which matters only if you record ProRes.',
      'Refurbished condition can outweigh model features. Compare battery health, display wear, camera function, repairs and regional SIM support on the exact supplier units, along with their current delivered prices.',
    ],
  },
  {
    title: 'Galaxy S22 Ultra vs Galaxy S23 Ultra vs Galaxy S24 Ultra',
    intro:
      'All three are large Galaxy phones with a built-in S Pen. The S22 Ultra has a 108MP main camera; the S23 and S24 Ultra use 200MP main cameras. The biggest zoom change is between the S23 Ultra’s 10x optical telephoto and the S24 Ultra’s 5x optical telephoto with a higher-resolution sensor. Compare current 256GB prices and the condition of the exact phones.',
    models: [
      'Samsung Galaxy S22 Ultra 256GB',
      'Samsung Galaxy S23 Ultra 256GB',
      'Samsung Galaxy S24 Ultra 256GB',
    ],
    rows: [
      [
        'Display',
        '6.8-inch Dynamic AMOLED 2X',
        '6.8-inch Dynamic AMOLED 2X',
        '6.8-inch Dynamic AMOLED 2X',
      ],
      ['Main camera', '108MP', '200MP', '200MP'],
      [
        'Long telephoto',
        '10x optical',
        '10x optical',
        '5x optical, 50MP sensor',
      ],
      ['Built-in S Pen', 'Yes', 'Yes', 'Yes'],
      [
        'Best reason to choose',
        'Lower entry price for the Ultra format',
        '200MP camera with 10x optical reach',
        'Later model with 5x high-resolution telephoto',
      ],
    ],
    source:
      'https://www.samsung.com/ie/support/mobile-devices/comparison-between-the-galaxy-s24-and-s23-series/',
    sourceLabel: 'Samsung S24 and S23 comparison',
    decision: [
      'The S22 Ultra can be better value when its S Pen and camera range meet your needs at the lower current price. The S23 Ultra raises the main-camera resolution and keeps a dedicated 10x optical lens. The S24 Ultra changes that long telephoto to a 50MP 5x lens; Samsung describes optical-quality results at 10x, which is not the same hardware as a 10x optical lens. Choose by the distances you actually photograph, not just the largest zoom number.',
      'Compare the three 256GB listings at similar refurbished grades. Ask for the screen, S Pen, battery, cameras, regional SIM configuration and repairs to be checked on each supplier unit. A more recent model with a worn display or weak battery may be worse value than an older phone in better condition.',
    ],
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
    decision: [
      'The Pixel 8 is easier to carry and costs less in the current catalogue. The Pro adds a 6.7-inch screen, 12GB rather than 8GB RAM, and a dedicated 5x telephoto camera. If you rarely zoom or need a large viewing area, the standard phone may be enough.',
      'Compare the same storage size and ask for battery, display, fingerprint and camera checks on the particular refurbished unit. The Pro’s telephoto specification is useful only if the offered lens functions properly. Confirm SIM, eSIM and carrier compatibility for Nigeria before payment.',
    ],
  },
];

function money(value: number | null) {
  return value && value > 0
    ? `₦${value.toLocaleString('en-NG')}`
    : 'Check current price';
}

const anchor = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-$/, '');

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
              <Link
                href={iphone13Path}
                className="underline underline-offset-4"
              >
                iPhone 13 buying guide
              </Link>
            </div>
          </section>

          <div className="mt-14 space-y-10">
            {comparisons.map((comparison) => (
              <section
                key={comparison.title}
                id={anchor(comparison.title)}
                className="scroll-mt-28 overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="p-6 sm:p-8">
                  <h2 className="text-2xl font-bold">{comparison.title}</h2>
                  <p className="mt-3 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-300">
                    {comparison.intro}
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table
                    className={`w-full border-collapse text-left text-sm ${comparison.models.length === 3 ? 'min-w-[820px]' : 'min-w-[620px]'}`}
                  >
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
                      {comparison.rows.map(([label, ...values]) => (
                        <tr
                          key={label}
                          className="border-t border-slate-100 dark:border-slate-800"
                        >
                          <th className="p-4 font-semibold">{label}</th>
                          {values.map((value, index) => (
                            <td key={`${label}-${index}`} className="p-4">
                              {value}
                            </td>
                          ))}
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
                <div className="space-y-3 border-t border-slate-100 px-6 py-5 leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {comparison.decision.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {(() => {
                    const first =
                      findProduct(comparison.models[0])?.productPrice || 0;
                    const second =
                      findProduct(comparison.models[1])?.productPrice || 0;
                    return comparison.models.length === 2 &&
                      first > 0 &&
                      second > 0 ? (
                      <p className="font-semibold text-slate-900 dark:text-white">
                        At the current listed comparison prices, the difference
                        is{' '}
                        {first === second
                          ? '₦0'
                          : money(Math.abs(second - first))}
                        . Check both exact units before treating that gap as the
                        cost of an upgrade.
                      </p>
                    ) : null;
                  })()}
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
                  {comparison.models.map((name) => {
                    const guide =
                      priorityTwoGuideForName(name) ||
                      iphone12ProGuideForName(name);
                    return isIphone13(name) ? (
                      <Link
                        key={`${name}-guide`}
                        href={iphone13Path}
                        className="self-center text-sm font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                      >
                        iPhone 13 buying guide
                      </Link>
                    ) : guide ? (
                      <Link
                        key={`${name}-guide`}
                        href={priorityTwoPath(guide.slug)}
                        className="self-center text-sm font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                      >
                        {guide.model} buying guide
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
