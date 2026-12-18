import { commerceMetadata } from '@/lib/commerce-content/metadata';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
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
export async function generateMetadata() {
  return commerceMetadata('seo.compare-phones', {
    title: 'Compare Phones in Nigeria | iPhone, Samsung and Pixel',
    description:
      'Choose your next iPhone, Samsung or Pixel from Sure Imports. Compare features and live prices, with fully unlocked phones and Nigerian delivery included.',
    alternates: {
      canonical: 'https://www.sureimports.com/shop/compare-phones',
    },
  });
}
const comparisons = [
  {
    title: 'iPhone 12 Pro vs iPhone 12 Pro Max',
    intro:
      'Choose the comfortable 6.1-inch Pro or the larger 6.7-inch Pro Max. Both offer three rear cameras; the Max adds its own main-camera stabilisation and 2.5x telephoto view. Our matching-storage prices help you choose the size and camera setup you want.',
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
        'Pro cameras in a smaller body',
        'Larger screen and Max camera differences',
      ],
    ],
    source:
      'https://www.apple.com/newsroom/2020/10/apple-introduces-iphone-12-pro-and-iphone-12-pro-max-with-5g/',
    sourceLabel: 'Apple’s 12 Pro and Pro Max camera explanation',
    decision: [
      'Our 12 Pro is a good fit for customers who want the camera options in a smaller phone. The Pro Max gives reading, entertainment and photographs a larger view. Both use A14 Bionic, so you can choose handling and screen space separately from local capacity.',
      'The Max also brings sensor-shift main-camera stabilisation and a 2.5x telephoto lens; the smaller Pro has a 2x lens. The Max’s 5x optical zoom range spans ultra-wide to telephoto, rather than describing a dedicated 5x lens. Open either guide for our 128GB, 256GB and 512GB offers.',
    ],
  },
  {
    title: 'iPhone 13 vs iPhone 14',
    intro:
      'Our iPhone 13 and 14 share a comfortable 6.1-inch OLED format. Choose the 13 for everyday photography and communication, or the 14 for its front-camera autofocus, image processing and Action mode additions.',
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
        'Everyday photography in a comfortable size',
        'Front-camera autofocus and Action mode',
      ],
    ],
    source:
      'https://www.apple.com/uk/iphone/compare/?modelList=iphone-14%2Ciphone-12%2Ciphone-13',
    sourceLabel: 'Apple model comparison',
    decision: [
      'The iPhone 13 gives you A15 Bionic, dual rear cameras and sensor-shift stabilisation on the main camera. It is an appealing everyday option. The iPhone 14 adds Photonic Engine processing, an autofocus front camera and Action mode, useful for selfies, calls and handheld video.',
      'Use the equal-storage offers to see the current model step. A larger-capacity 13 is another useful choice if keeping more local photos and downloads matters more to you than those camera additions. We supply both fully unlocked for Nigerian networks.',
    ],
  },
  {
    title: 'iPhone 14 vs iPhone 15',
    intro:
      'Bring USB-C, Dynamic Island and a 48MP main camera into the choice with our iPhone 15. Our iPhone 14 keeps the familiar 6.1-inch OLED size and Lightning connection. Choose around the features you use every day.',
    models: ['iPhone 14 128GB', 'iPhone 15 128GB'],
    rows: [
      ['Display', '6.1-inch OLED', '6.1-inch OLED with Dynamic Island'],
      ['Connector', 'Lightning', 'USB-C'],
      ['Main camera', '12MP', '48MP'],
      [
        'Best reason to choose',
        'Familiar Lightning setup and dual cameras',
        'USB-C and later camera hardware',
      ],
    ],
    source:
      'https://www.apple.com/uk/iphone/compare/?modelList=iphone-14,iphone-15',
    sourceLabel: 'Apple model comparison',
    decision: [
      'USB-C is useful when other devices already use that connector. The iPhone 15 also gives you a 48MP main camera with a 2x framing option and Dynamic Island for supported activities. It is a practical upgrade for customers who want those changes in a standard-sized phone.',
      'Our iPhone 14 is another comfortable everyday choice if you prefer your existing Lightning setup and regular dual-camera photography. Compare the same capacity in each model, then choose the combination of connector, camera and current price that fits your next order.',
    ],
  },
  {
    title: 'iPhone 15 vs iPhone 16',
    intro:
      'Our iPhone 16 adds Camera Control, the Action button, A18 and macro photography. The iPhone 15 already brings USB-C, Dynamic Island and a 48MP main camera to the standard 6.1-inch format.',
    models: ['iPhone 15 128GB', 'iPhone 16 128GB'],
    rows: [
      ['Display', '6.1-inch OLED', '6.1-inch OLED'],
      ['Processor', 'A16 Bionic', 'A18'],
      ['Camera controls', 'On-screen controls', 'Camera Control button'],
      [
        'Best reason to choose',
        'USB-C and everyday dual-camera photography',
        'Newer controls and macro photography',
      ],
    ],
    source:
      'https://www.apple.com/uk/iphone/compare/?modelList=iphone-15,iphone-16',
    sourceLabel: 'Apple model comparison',
    decision: [
      'Choose the iPhone 16 when you would enjoy direct camera access, a button assigned to your chosen shortcut or close-up macro photographs. Those additions give the newer standard model a clear everyday purpose, with A18 powering the experience.',
      'Our iPhone 15 remains an appealing option for USB-C and everyday photography. The live matching-storage offers let you see the model step clearly. Both retain the comfortable standard-phone size and are supplied fully unlocked for Nigerian networks.',
    ],
  },
  {
    title: 'iPhone 14 Pro vs iPhone 15',
    intro:
      'Choose the ProMotion display and dedicated telephoto lens of our 14 Pro, or the USB-C connection of our standard iPhone 15. Both have a 6.1-inch OLED screen, Dynamic Island and a 48MP main camera.',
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
      'The 14 Pro is a useful choice when fluid ProMotion viewing and a separate telephoto camera are features you want to use often. Its 3x lens adds flexibility for portraits and tighter compositions. It uses Lightning for charging.',
      'The iPhone 15 brings USB-C and a 2x framing option from its main camera sensor. Choose it for a straightforward standard-model experience with the newer connector. Our live prices below show the current offers, and each model guide explains its storage choices.',
    ],
  },
  {
    title: 'Galaxy S22 Ultra vs Galaxy S23 Ultra vs Galaxy S24 Ultra',
    intro:
      'Our Galaxy Ultra offers bring together a large display, a built-in S Pen and versatile cameras. Choose between the S22 Ultra’s zoom setup, the S23 Ultra’s 200MP main camera and the S24 Ultra’s flat display and 5x telephoto reach.',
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
      'The S22 Ultra gives you a 108MP main camera and separate 3x and 10x telephoto lenses. The S23 Ultra has a 200MP main camera while keeping the large-screen S Pen format. Both are useful when notes and photography are important parts of the same working day.',
      'The S24 Ultra offers a flat 6.8-inch screen, built-in S Pen and a dedicated 5x telephoto lens alongside its 200MP main camera. Choose the features that match your photographs and daily use, then select the storage you need. Our phones are fully unlocked and work with Nigerian mobile networks.',
    ],
  },
  {
    title: 'Google Pixel 8 vs Pixel 8 Pro',
    intro:
      'Choose the compact 6.2-inch Pixel 8 or the larger 6.7-inch Pixel 8 Pro. Both use Tensor G3; the Pro brings 12GB RAM and a dedicated 5x telephoto camera for more photographic reach.',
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
        'Compact 6.2-inch body',
        'Larger display and more reach for distant photos',
      ],
    ],
    source: 'https://support.google.com/pixelphone/answer/7158570?hl=en',
    sourceLabel: 'Google Pixel specifications',
    decision: [
      'Our Pixel 8 is a comfortable everyday phone with 8GB RAM and main plus ultra-wide cameras. Choose it when easy handling and ordinary photography are what you want. The Pro offers a larger LTPO display, more RAM and the additional telephoto lens.',
      'Choose the Pixel 8 Pro if you regularly photograph farther-away subjects or prefer more screen space for reading and reviewing images. Compare equal storage so capacity stays separate from the model decision. We supply both fully unlocked for Nigerian networks, with delivery included.',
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
            <CommerceLink
              href="/shop"
              className="underline underline-offset-4"
              document="ui.app.shop.comparephones.page"
            >
              <CommerceCopy
                document="ui.app.shop.comparephones.page"
                field="text_28742cc9"
                fallback="Shop"
              />
            </CommerceLink>{' '}
            / Compare phones
          </nav>
          <header className="max-w-3xl py-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48439B] dark:text-indigo-300">
              <CommerceCopy
                document="ui.app.shop.comparephones.page"
                field="text_814181ed"
                fallback="Phone buying guide"
              />
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              <CommerceCopy
                document="ui.app.shop.comparephones.page"
                field="text_173bb277"
                fallback="Compare phones before you order"
              />
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              <CommerceCopy
                document="ui.app.shop.comparephones.page"
                field="text_96b5caf1"
                fallback="Find the screen, camera and storage that fit your day. Our comparisons bring the useful model differences and current shop prices together. Order directly from us for a fully unlocked phone that works with Nigerian networks, with doorstep delivery included."
              />
            </p>
          </header>

          <section
            className="grid gap-5 md:grid-cols-2"
            aria-label="How to compare refurbished phones"
          >
            {[
              [
                'Choose the features you will use',
                'A larger screen, dedicated zoom camera or built-in S Pen gives you a practical reason to choose one model. Our comparisons make those differences easy to see.',
              ],
              [
                'Match storage to your use',
                'If you keep large photo and video libraries, compare 256GB variants as well as 128GB. The lowest listed price can be a different storage option.',
              ],
              [
                'Fully unlocked for Nigeria',
                'Every phone we ship to Nigeria is fully unlocked and works with Nigerian mobile networks. Tell us your preferred physical SIM/eSIM setup and we can help choose the configuration.',
              ],
              [
                'Compare total delivered prices',
                'Our displayed Naira price includes delivery to your address in Nigeria. Order directly from Sure Imports and we will handle sourcing and shipping.',
              ],
            ].map(([title, body]) => (
              <div
                key={title}
                className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="font-bold">
                  {
                    <CommerceLiteral
                      document="ui.app.shop.comparephones.page"
                      value={title}
                    />
                  }
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {
                    <CommerceLiteral
                      document="ui.app.shop.comparephones.page"
                      value={body}
                    />
                  }
                </p>
              </div>
            ))}
          </section>

          <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h2 className="text-2xl font-bold">
              <CommerceCopy
                document="ui.app.shop.comparephones.page"
                field="text_210b27f3"
                fallback="iPhone, Samsung or Pixel: which fits your needs?"
              />
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-300">
              <CommerceCopy
                document="ui.app.shop.comparephones.page"
                field="text_c6630641"
                fallback="Start with the software and devices you already use. An iPhone works naturally with services such as iMessage, FaceTime and other Apple devices. Galaxy and Pixel phones both use Android, but their interfaces and model features differ. Choose our Galaxy Ultra offers for a built-in S Pen, or explore our Pixels for Google’s Android experience and camera features. The model comparisons below help you choose the features you want to use."
              />
            </p>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              <div>
                <h3 className="font-bold">
                  <CommerceCopy
                    document="ui.app.shop.comparephones.page"
                    field="text_aca99886"
                    fallback="Camera priorities"
                  />
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <CommerceCopy
                    document="ui.app.shop.comparephones.page"
                    field="text_5840065a"
                    fallback="A dedicated telephoto lens helps with farther-away subjects; ultra-wide fits more of a scene into the frame. Choose the camera options you will enjoy, whether you photograph people, places or products for your business."
                  />
                </p>
              </div>
              <div>
                <h3 className="font-bold">
                  <CommerceCopy
                    document="ui.app.shop.comparephones.page"
                    field="text_1a4bf352"
                    fallback="Size and handling"
                  />
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <CommerceCopy
                    document="ui.app.shop.comparephones.page"
                    field="text_1d860468"
                    fallback="A standard iPhone and a Galaxy Ultra are very different sizes. Consider one-handed use, screen space for reading and the weight you are comfortable carrying each day."
                  />
                </p>
              </div>
              <div>
                <h3 className="font-bold">
                  <CommerceCopy
                    document="ui.app.shop.comparephones.page"
                    field="text_8012bf5b"
                    fallback="Refurbished value"
                  />
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <CommerceCopy
                    document="ui.app.shop.comparephones.page"
                    field="text_46be4114"
                    fallback="Our refurbished phones let you choose the features you want in the models we offer. Match storage to your local files, then use the current delivered price to choose your next phone. Our team is here to help with your order."
                  />
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold text-[#48439B] dark:text-indigo-300">
              <CommerceLink
                href="/shop/category/phones"
                className="underline underline-offset-4"
                document="ui.app.shop.comparephones.page"
              >
                <CommerceCopy
                  document="ui.app.shop.comparephones.page"
                  field="text_235c3023"
                  fallback="Browse phones currently listed"
                />
              </CommerceLink>
              <CommerceLink
                href="/shop/phone-prices"
                className="underline underline-offset-4"
                document="ui.app.shop.comparephones.page"
              >
                <CommerceCopy
                  document="ui.app.shop.comparephones.page"
                  field="text_29033185"
                  fallback="Compare current phone prices"
                />
              </CommerceLink>
              <CommerceLink
                href="/shop/unavailable-phones"
                className="underline underline-offset-4"
                document="ui.app.shop.comparephones.page"
              >
                <CommerceCopy
                  document="ui.app.shop.comparephones.page"
                  field="text_487dccb4"
                  fallback="Research unavailable models"
                />
              </CommerceLink>
              <Link
                href={iphone14ProMaxPath}
                className="underline underline-offset-4"
              >
                <CommerceCopy
                  document="ui.app.shop.comparephones.page"
                  field="text_8bf8b3e4"
                  fallback="iPhone 14 Pro Max buying guide"
                />
              </Link>
              <Link
                href={pixel9ProPath}
                className="underline underline-offset-4"
              >
                <CommerceCopy
                  document="ui.app.shop.comparephones.page"
                  field="text_f3ad369e"
                  fallback="Google Pixel 9 Pro buying guide"
                />
              </Link>
              <Link
                href={galaxyS22UltraPath}
                className="underline underline-offset-4"
              >
                <CommerceCopy
                  document="ui.app.shop.comparephones.page"
                  field="text_6041d962"
                  fallback="Galaxy S22 Ultra buying guide"
                />
              </Link>
              <Link
                href={iphone13Path}
                className="underline underline-offset-4"
              >
                <CommerceCopy
                  document="ui.app.shop.comparephones.page"
                  field="text_39a2c030"
                  fallback="iPhone 13 buying guide"
                />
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
                  <h2 className="text-2xl font-bold">
                    {
                      <CommerceLiteral
                        document="ui.app.shop.comparephones.page"
                        value={comparison.title}
                      />
                    }
                  </h2>
                  <p className="mt-3 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-300">
                    {
                      <CommerceLiteral
                        document="ui.app.shop.comparephones.page"
                        value={comparison.intro}
                      />
                    }
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table
                    className={`w-full border-collapse text-left text-sm ${comparison.models.length === 3 ? 'min-w-[820px]' : 'min-w-[620px]'}`}
                  >
                    <thead className="bg-[#48439B]/[0.06] dark:bg-[#48439B]/20">
                      <tr>
                        <th className="p-4">
                          <CommerceCopy
                            document="ui.app.shop.comparephones.page"
                            field="text_d57a0a54"
                            fallback="Compare"
                          />
                        </th>
                        {comparison.models.map((model) => (
                          <th key={model} className="p-4">
                            {
                              <CommerceLiteral
                                document="ui.app.shop.comparephones.page"
                                value={model}
                              />
                            }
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
                          <th className="p-4 font-semibold">
                            {
                              <CommerceLiteral
                                document="ui.app.shop.comparephones.page"
                                value={label}
                              />
                            }
                          </th>
                          {values.map((value, index) => (
                            <td key={`${label}-${index}`} className="p-4">
                              {
                                <CommerceLiteral
                                  document="ui.app.shop.comparephones.page"
                                  value={value}
                                />
                              }
                            </td>
                          ))}
                        </tr>
                      ))}
                      <tr className="border-t border-slate-100 dark:border-slate-800">
                        <th className="p-4 font-semibold">
                          <CommerceCopy
                            document="ui.app.shop.comparephones.page"
                            field="text_31bdf4d6"
                            fallback="Current listed price"
                          />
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
                    <p key={paragraph}>
                      {
                        <CommerceLiteral
                          document="ui.app.shop.comparephones.page"
                          value={paragraph}
                        />
                      }
                    </p>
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
                        <CommerceCopy
                          document="ui.app.shop.comparephones.page"
                          field="text_14e97f1d"
                          fallback="At the current listed comparison prices, the difference is {s0}. Both offers include delivery to your address in Nigeria, so you can compare the models at the same storage capacity."
                          slots={{
                            s0:
                              first === second
                                ? '₦0'
                                : money(Math.abs(second - first)),
                          }}
                        />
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
                        <CommerceCopy
                          document="ui.app.shop.comparephones.page"
                          field="text_58cf87c5"
                          fallback="View {s0}"
                          slots={{
                            s0: model,
                          }}
                        />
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
                        <CommerceCopy
                          document="ui.app.shop.comparephones.page"
                          field="text_39a2c030"
                          fallback="iPhone 13 buying guide"
                        />
                      </Link>
                    ) : guide ? (
                      <Link
                        key={`${name}-guide`}
                        href={priorityTwoPath(guide.slug)}
                        className="self-center text-sm font-semibold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                      >
                        <CommerceCopy
                          document="ui.app.shop.comparephones.page"
                          field="text_66372be4"
                          fallback="{s0} buying guide"
                          slots={{
                            s0: guide.model,
                          }}
                        />
                      </Link>
                    ) : null;
                  })}
                  <a
                    href={comparison.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="self-center text-sm text-slate-500 underline underline-offset-4 dark:text-slate-300"
                  >
                    {
                      <CommerceLiteral
                        document="ui.app.shop.comparephones.page"
                        value={comparison.sourceLabel}
                      />
                    }
                  </a>
                </div>
              </section>
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            <CommerceCopy
              document="ui.app.shop.comparephones.page"
              field="text_3f1c8016"
              fallback="Choose your preferred model and storage, then order directly from us. We source your phone from China, supply it fully unlocked for Nigerian networks and deliver to your address in Nigeria. The product page shows the current price for your selected offer."
            />
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
