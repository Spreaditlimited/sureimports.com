// Public-facing editorial copy for the active phone catalogue. Model claims
// are checked against manufacturer specifications; unit condition and regional
// configuration remain subject to supplier confirmation.
type PhoneInput = {
  productName: string | null;
  productCategory: string | null;
  productCondition: string | null;
  productStatus: string | null;
};
import { iphone14ProMaxVariantGuides } from './iphone-14-pro-max.ts';
import { pixel9ProVariantGuides } from './pixel-9-pro.ts';
import { galaxyS22UltraGuide } from './galaxy-s22-ultra.ts';
import { iphone13VariantGuides } from './iphone-13.ts';
import {
  iphone12ProGuideForName,
  iphone12ProStorage,
} from './iphone-12-pro.ts';
import {
  priorityTwoGuideForName,
  priorityTwoStorage,
} from './priority-two-guides.ts';

type Profile = {
  overview: string;
  features: readonly [string, string, string];
};

const profiles: Record<string, Profile> = {
  'iPhone 12': {
    overview:
      'The iPhone 12 brings a 6.1-inch OLED display, an A14 Bionic chip and a dual-camera system to a familiar, easy-to-handle size. It is a useful starting point if you want an iPhone with MagSafe charging without paying for a Pro camera.',
    features: [
      '6.1-inch Super Retina XDR display',
      'Dual rear cameras',
      'MagSafe support',
    ],
  },
  'iPhone 12 Pro': {
    overview:
      'The iPhone 12 Pro keeps the 6.1-inch size but adds a telephoto camera and LiDAR scanner to the standard iPhone 12 design. Choose it when the extra camera options matter more than simply buying the least expensive iPhone in this generation.',
    features: [
      '6.1-inch Super Retina XDR display',
      'Telephoto camera',
      'LiDAR scanner',
    ],
  },
  'iPhone 12 Pro Max': {
    overview:
      'The iPhone 12 Pro Max adds a 6.7-inch display, a larger main-camera sensor with sensor-shift stabilisation and a 2.5x telephoto view compared with the smaller 12 Pro. Compare its size, storage and exact refurbished condition before ordering.',
    features: [
      '6.7-inch Super Retina XDR display',
      '2.5x telephoto camera',
      'Sensor-shift main-camera stabilisation',
    ],
  },
  'iPhone 13': {
    overview:
      'The iPhone 13 is a 6.1-inch iPhone with the A15 Bionic chip and a dual-camera system. Compare it with the iPhone 12 if you want a later model without moving to the larger or heavier Pro versions.',
    features: [
      '6.1-inch Super Retina XDR display',
      'A15 Bionic chip',
      'Dual rear cameras',
    ],
  },
  'iPhone 13 Pro': {
    overview:
      'The iPhone 13 Pro adds a 120Hz ProMotion display and a telephoto camera while retaining a 6.1-inch screen. It is the compact choice in the 13 Pro pair for buyers who care about smoother scrolling and more camera reach.',
    features: [
      '6.1-inch ProMotion display',
      'Telephoto camera',
      'Compact Pro format',
    ],
  },
  'iPhone 13 Pro Max': {
    overview:
      'The iPhone 13 Pro Max combines a 6.7-inch ProMotion display with the 13 Pro camera system. Consider it when display size is central to your work or entertainment; compare its weight and price with the smaller 13 Pro.',
    features: [
      '6.7-inch ProMotion display',
      'Telephoto camera',
      'Large Pro format',
    ],
  },
  'iPhone 14': {
    overview:
      'The iPhone 14 stays with the 6.1-inch format and A15 Bionic chip, while adding the Photonic Engine for camera processing and autofocus on the front camera. The decision against an iPhone 13 should come down to the actual price gap and the condition of the available units.',
    features: [
      '6.1-inch OLED display',
      'Photonic Engine',
      'Autofocus front camera',
    ],
  },
  'iPhone 14 Plus': {
    overview:
      'The iPhone 14 Plus offers the standard 14 camera experience on a larger 6.7-inch display, without the Pro model’s telephoto camera. It is a good comparison point if screen size matters more to you than Pro camera controls.',
    features: [
      '6.7-inch OLED display',
      'Dual rear cameras',
      'Larger standard iPhone format',
    ],
  },
  'iPhone 14 Pro': {
    overview:
      'The iPhone 14 Pro introduces Dynamic Island and a 48MP main camera to the smaller 6.1-inch Pro format. Its ProMotion display and telephoto camera make it a different purchase from the standard iPhone 14, so compare the features you will actually use.',
    features: [
      '6.1-inch ProMotion display',
      '48MP main camera',
      'Dynamic Island',
    ],
  },
  'iPhone 14 Pro Max': {
    overview:
      'The iPhone 14 Pro Max gives you the 14 Pro camera system, Dynamic Island and ProMotion on a 6.7-inch display. Choose it for the larger viewing area, then compare its delivered price and refurbished condition with the smaller 14 Pro.',
    features: [
      '6.7-inch ProMotion display',
      '48MP main camera',
      'Large Pro format',
    ],
  },
  'iPhone 15': {
    overview:
      'The iPhone 15 brings USB-C, Dynamic Island and a 48MP main camera to the standard 6.1-inch model. It is worth comparing with the iPhone 14 if you want USB-C charging and the later camera hardware without choosing a Pro phone.',
    features: ['USB-C connector', '48MP main camera', 'Dynamic Island'],
  },
  'iPhone 15 Plus': {
    overview:
      'The iPhone 15 Plus combines the standard 15 camera and USB-C connector with a larger 6.7-inch display. It is aimed at buyers who want a spacious screen but do not need the telephoto camera or ProMotion display of a Pro Max.',
    features: ['6.7-inch OLED display', 'USB-C connector', '48MP main camera'],
  },
  'iPhone 15 Pro': {
    overview:
      'The iPhone 15 Pro adds a titanium design, Action button, ProMotion display and telephoto camera to a 6.1-inch body. Compare it with the 15 Pro Max if you want Pro camera controls but prefer a smaller handset.',
    features: [
      '6.1-inch ProMotion display',
      'Action button',
      'Telephoto camera',
    ],
  },
  'iPhone 15 Pro Max': {
    overview:
      'The iPhone 15 Pro Max is the large 6.7-inch Pro model with a 5x telephoto camera and USB-C. It is most useful to compare with the smaller 15 Pro on screen size, zoom reach and the condition of the specific refurbished unit.',
    features: [
      '6.7-inch ProMotion display',
      '5x telephoto camera',
      'USB-C connector',
    ],
  },
  'iPhone 16': {
    overview:
      'The iPhone 16 adds Camera Control and the Action button to the standard 6.1-inch iPhone. It is a practical option if you want a current-style iPhone interface and camera access without the size or price of a Pro Max.',
    features: ['6.1-inch OLED display', 'Camera Control', 'Action button'],
  },
  'iPhone 16 Pro': {
    overview:
      'The iPhone 16 Pro moves to a 6.3-inch ProMotion display and includes a 5x telephoto camera and Camera Control. Compare it with the 16 Pro Max if you want the Pro camera range in the smaller of the two sizes.',
    features: [
      '6.3-inch ProMotion display',
      '5x telephoto camera',
      'Camera Control',
    ],
  },
  'iPhone 16 Pro Max': {
    overview:
      'The iPhone 16 Pro Max has a 6.9-inch ProMotion display and the 16 Pro camera range. It provides the most screen space in this generation, but the larger body is worth considering alongside the price difference from the 16 Pro.',
    features: [
      '6.9-inch ProMotion display',
      '5x telephoto camera',
      'Camera Control',
    ],
  },
  'iPhone 17': {
    overview:
      'The standard iPhone 17 has a 6.3-inch ProMotion display, bringing smoother scrolling to this non-Pro model. It is a useful comparison with the iPhone 16 if display feel matters more to you than a Pro telephoto camera.',
    features: [
      '6.3-inch ProMotion display',
      'Dynamic Island',
      'Standard iPhone format',
    ],
  },
  'iPhone 17 Pro': {
    overview:
      'The iPhone 17 Pro pairs a 6.3-inch ProMotion display with Apple’s Pro Fusion camera system. Consider it if you shoot regularly across wide, ultrawide and telephoto views but want a smaller phone than the Pro Max.',
    features: [
      '6.3-inch ProMotion display',
      'Pro Fusion camera system',
      'Telephoto camera',
    ],
  },
  'iPhone 17 Pro Max': {
    overview:
      'The iPhone 17 Pro Max gives you the 17 Pro camera system in a larger 6.9-inch phone. Compare it with the 17 Pro at the same storage level: the main buying difference is how much you value the larger screen and battery capacity.',
    features: [
      '6.9-inch ProMotion display',
      'Pro Fusion camera system',
      'Large Pro format',
    ],
  },
  'iPhone 18 Pro': {
    overview:
      'The iPhone 18 Pro has a 6.3-inch ProMotion display and Apple’s A20 Pro chip. Its 48MP Fusion Main camera has variable aperture, which gives photographers another way to control light and depth compared with earlier Pro models.',
    features: [
      '6.3-inch ProMotion display',
      'A20 Pro chip',
      'Variable-aperture main camera',
    ],
  },
  'iPhone 18 Pro Max': {
    overview:
      'The iPhone 18 Pro Max carries the 18 Pro camera system and A20 Pro chip into a larger 6.9-inch format. Choose between the Pro and Pro Max by the display size you want, the storage you need and the price of the confirmed colour.',
    features: [
      '6.9-inch ProMotion display',
      'A20 Pro chip',
      'Variable-aperture main camera',
    ],
  },
  'Google Pixel 7': {
    overview:
      'The Pixel 7 is a 6.3-inch Android phone built around Google Tensor G2 and Google’s camera software. Its smaller size and dual rear cameras make it worth comparing with the larger Pixel 7 Pro if you do not need a dedicated telephoto lens.',
    features: [
      '6.3-inch OLED display',
      'Google Tensor G2',
      'Dual rear cameras',
    ],
  },
  'Google Pixel 7 Pro': {
    overview:
      'The Pixel 7 Pro adds a larger 6.7-inch display and a dedicated 5x telephoto camera to the Pixel 7 generation. It is the stronger fit if distant subjects and a larger viewing area matter more than a compact phone.',
    features: [
      '6.7-inch LTPO OLED display',
      '5x telephoto camera',
      'Google Tensor G2',
    ],
  },
  'Google Pixel 8': {
    overview:
      'The Pixel 8 is a compact 6.2-inch Google phone with Tensor G3 and a dual-camera system. Compare it with the Pixel 8 Pro if you prefer a smaller device and can do without the Pro model’s dedicated telephoto camera.',
    features: [
      '6.2-inch OLED display',
      'Google Tensor G3',
      'Compact Pixel format',
    ],
  },
  'Google Pixel 8 Pro': {
    overview:
      'The Pixel 8 Pro brings a 6.7-inch LTPO display and a 5x telephoto camera to the Tensor G3 generation. Its larger screen and camera reach are the main reasons to choose it over the standard Pixel 8.',
    features: [
      '6.7-inch LTPO OLED display',
      '5x telephoto camera',
      'Google Tensor G3',
    ],
  },
  'Google Pixel 9': {
    overview:
      'The Pixel 9 is the standard 6.3-inch model in Google’s ninth generation, powered by Tensor G4. It keeps a smaller footprint than the Pro XL and is a useful choice if you want the newer generation without paying for a Pro camera system.',
    features: [
      '6.3-inch OLED display',
      'Google Tensor G4',
      'Standard Pixel format',
    ],
  },
  'Google Pixel 9 Pro': {
    overview:
      'The Pixel 9 Pro puts a Pro triple-camera system, including a telephoto lens, into a 6.3-inch body. It is the option to compare with the Pixel 9 Pro XL when you want Pro photography features without the larger handset.',
    features: [
      '6.3-inch LTPO OLED display',
      'Pro triple-camera system',
      'Smaller Pro format',
    ],
  },
  'Google Pixel 9 Pro XL': {
    overview:
      'The Pixel 9 Pro XL offers the ninth-generation Pro camera system on a larger 6.8-inch display. If you are choosing between the two 9 Pro sizes, compare how much screen space you want with the price and weight of the available unit.',
    features: [
      '6.8-inch LTPO OLED display',
      'Pro triple-camera system',
      'Larger Pro format',
    ],
  },
  'Google Pixel 10': {
    overview:
      'The Pixel 10 is the 6.3-inch standard model of Google’s tenth-generation range. Unlike earlier standard Pixels, it includes a dedicated telephoto camera, making it useful to compare on camera needs as well as price against the Pixel 9.',
    features: [
      '6.3-inch display',
      'Dedicated telephoto camera',
      'Standard Pixel 10 format',
    ],
  },
  'Google Pixel 10 Pro': {
    overview:
      'The Pixel 10 Pro keeps a 6.3-inch format but adds the Pro camera system and a 5x telephoto lens. Compare it with the standard Pixel 10 for camera priorities, or with the Pro XL if you mainly want a bigger display.',
    features: [
      '6.3-inch LTPO OLED display',
      'Pro camera system',
      '5x telephoto camera',
    ],
  },
  'Google Pixel 10 Pro XL': {
    overview:
      'The Pixel 10 Pro XL brings the tenth-generation Pro cameras to a larger 6.8-inch display. It is intended for buyers who want the most screen space in this Pixel range while retaining the Pro telephoto camera.',
    features: [
      '6.8-inch LTPO OLED display',
      'Pro camera system',
      'Larger Pro format',
    ],
  },
  'Samsung Galaxy S21 Ultra': {
    overview:
      'The Galaxy S21 Ultra is a large-screen Samsung flagship with multiple rear cameras and S Pen support. The pen is a separate accessory on this model, so check the exact package if stylus use is part of your decision.',
    features: [
      '6.8-inch Dynamic AMOLED display',
      'Multi-camera system',
      'S Pen compatible; pen not built in',
    ],
  },
  'Samsung Galaxy S22 Ultra': {
    overview:
      'The Galaxy S22 Ultra combines a 6.8-inch display, a built-in S Pen and a 108MP main camera. It suits buyers who want Samsung’s note-taking and large-screen format without moving immediately to a newer Ultra model.',
    features: [
      '6.8-inch Dynamic AMOLED display',
      'Built-in S Pen',
      '108MP main camera',
    ],
  },
  'Samsung Galaxy S22+': {
    overview:
      'The Galaxy S22+ is a 6.6-inch Samsung phone with a triple rear-camera system. It gives you a larger display than the standard S22 without the S Pen and bulk of the S22 Ultra; compare those differences before paying for the Ultra.',
    features: [
      '6.6-inch Dynamic AMOLED display',
      'Triple rear cameras',
      'Larger S22-series format',
    ],
  },
  'Samsung Galaxy S23 Ultra': {
    overview:
      'The Galaxy S23 Ultra keeps the large-screen, built-in S Pen format and moves to a 200MP main camera. Compare it with the S22 Ultra on the price of the actual refurbished unit, since headline camera resolution is only one part of the buying decision.',
    features: [
      '6.8-inch Dynamic AMOLED display',
      'Built-in S Pen',
      '200MP main camera',
    ],
  },
  'Samsung Galaxy S24 Ultra': {
    overview:
      'The Galaxy S24 Ultra has a 6.8-inch flat display, built-in S Pen and Samsung’s later Ultra camera system. It is a good comparison with the S23 Ultra if you want a newer generation, but storage and the confirmed condition still affect value.',
    features: [
      '6.8-inch flat display',
      'Built-in S Pen',
      'Later-generation Ultra cameras',
    ],
  },
  'Samsung Galaxy S25 Ultra': {
    overview:
      'The Galaxy S25 Ultra is the larger 6.9-inch model in this Samsung range and retains the built-in S Pen. Compare its handling, camera priorities and delivered price with the S24 Ultra rather than choosing solely by model year.',
    features: ['6.9-inch display', 'Built-in S Pen', 'Large Ultra format'],
  },
  'Samsung Galaxy Z Fold 3': {
    overview:
      'The Galaxy Z Fold 3 works as a phone when closed and opens to a larger inner screen for reading and multitasking. On a refurbished foldable, the inner display, hinge movement and cover screen deserve particular attention before ordering.',
    features: [
      'Foldable main display',
      'Cover screen for closed use',
      'Multitasking layout',
    ],
  },
  'Samsung Galaxy Z Fold 4': {
    overview:
      'The Galaxy Z Fold 4 combines a cover screen for quick tasks with a larger inner display for documents and multiple apps. If you are comparing used Fold models, ask about hinge movement and both displays as well as the listed storage.',
    features: [
      'Foldable main display',
      'Cover screen for closed use',
      'Multitasking layout',
    ],
  },
  'Samsung Galaxy Z Fold 5': {
    overview:
      'The Galaxy Z Fold 5 is a foldable Samsung phone that opens into a tablet-like work area. It is suited to buyers who regularly read, review documents or use apps side by side; confirm the condition of both displays and the hinge.',
    features: [
      'Foldable main display',
      'Cover screen for closed use',
      'Side-by-side app use',
    ],
  },
  'Samsung Galaxy Z Fold 6': {
    overview:
      'The Galaxy Z Fold 6 offers a 6.3-inch cover display and a 7.6-inch inner display. The outside screen handles quick phone tasks; opening it gives more room for reading and multitasking. Ask us to verify both panels and the hinge on the available refurbished device.',
    features: [
      '7.6-inch main display',
      '6.3-inch cover display',
      'Two-screen foldable design',
    ],
  },
  'Samsung Galaxy Z Fold 7': {
    overview:
      'The Galaxy Z Fold 7 moves to an 8.0-inch inner screen and a wider 6.5-inch cover screen. It is useful for people who want a more conventional phone experience when closed and a large work area when open; verify the hinge and both displays on the exact unit.',
    features: [
      '8.0-inch main display',
      '6.5-inch cover display',
      'Wider closed-phone screen',
    ],
  },
};

const storageAdvice: Record<number, string> = {
  64: '64GB suits lighter app and photo use, especially if you already keep media in cloud storage.',
  128: '128GB is a practical starting point for apps, photos and everyday video; frequent large video recording may call for more space.',
  256: '256GB gives more room for offline files, photos and video without relying as heavily on cloud storage.',
  512: '512GB is better suited to large video libraries, offline media and other storage-heavy use.',
};

function modelName(name: string) {
  return name.match(/^(.*?)\s(?:64|128|256|512)GB(?=\s|\b)/)?.[1] || '';
}

export function phoneEditorialCopy(product: PhoneInput) {
  if (product.productCategory?.toLowerCase() !== 'phone') return null;
  // The separately curated unavailable archive keeps its own honest sourcing copy.
  if (product.productStatus === 'unavailable') return null;
  const name = product.productName || '';
  const model = modelName(name);
  const profile = profiles[model];
  const storage = Number(name.match(/\b(64|128|256|512)GB\b/)?.[1]);
  if (!profile || !storage) return null;
  const colour = name.match(/ — (Black|Burgundy|Glacier|Silver) — /)?.[1];
  const sim = name.match(
    / - (1 SIM|2 SIMs|SIM configuration to be confirmed) - /,
  )?.[1];
  const ram = name.match(/\b(\d+)GB RAM\b/)?.[1];
  const condition =
    product.productCondition === 'BRAND_NEW' || /brand new/i.test(name)
      ? 'Brand new'
      : 'Refurbished';
  const variant = `${condition} ${model} with ${storage}GB storage${colour ? ` in ${colour}` : ''}.`;
  const configuration = sim
    ? sim === 'SIM configuration to be confirmed'
      ? 'The SIM arrangement will be confirmed for the available unit.'
      : `This listing specifies ${sim}; we will verify the supplier variant before fulfilment.`
    : 'We will confirm the SIM arrangement and Nigerian network compatibility of the supplier variant before fulfilment.';
  const modelOverview =
    iphone12ProGuideForName(name)?.variants[iphone12ProStorage(name)]
      ?.overview ||
    (model === 'iPhone 13'
      ? iphone13VariantGuides[storage]?.overview
      : model === 'iPhone 14 Pro Max'
        ? iphone14ProMaxVariantGuides[storage]?.overview
        : model === 'Google Pixel 9 Pro'
          ? pixel9ProVariantGuides[storage]?.overview
          : model === 'Samsung Galaxy S22 Ultra'
            ? galaxyS22UltraGuide.overview
            : priorityTwoGuideForName(name)?.variants[priorityTwoStorage(name)]
                ?.overview);
  const description =
    modelOverview ||
    [
      profile.overview,
      `${variant} ${storageAdvice[storage]} ${configuration} Sure Imports sources this phone from China on order. The displayed Naira price includes delivery to your address in Nigeria. A screen protector and phone case are included at no extra cost.`,
    ].join('\n\n');
  const features = [
    ...profile.features,
    `${storage}GB storage`,
    ...(ram ? [`${ram}GB RAM listed for this variant`] : []),
    `${condition} condition`,
    'Complimentary screen protector and phone case',
    'Nigeria doorstep delivery included in the displayed price',
  ].join('\n');
  const specifications = [
    `Model: ${model}`,
    `Storage: ${storage}GB`,
    ...(ram ? [`RAM: ${ram}GB`] : []),
    `Condition: ${condition}`,
    ...(colour
      ? [`Listed colour: ${colour}`]
      : ['Colour: Confirm available options before ordering']),
    `SIM: ${sim || 'Confirm the supplier variant before ordering'}`,
    'Source: China, procured on order',
    'Delivery destination: Customer address in Nigeria',
  ].join('\n');
  return { description, features, specifications, model };
}
