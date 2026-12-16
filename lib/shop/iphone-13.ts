export const iphone13Path = '/shop/phones/iphone-13';

export function isIphone13(name: string | null | undefined) {
  return /^iPhone 13\s+(?:128|256)GB\b/i.test(name || '');
}

export function iphone13Storage(name: string | null | undefined) {
  return Number(name?.match(/\b(128|256)GB\b/i)?.[1] || 0);
}

type VariantGuide = {
  meta: string;
  summary: string;
  overview: string;
  decision: string;
  checks: string[];
};

export const iphone13VariantGuides: Record<number, VariantGuide> = {
  128: {
    meta: 'See the refurbished iPhone 13 128GB price in Nigeria. Compare it with the iPhone 14 at matching storage and check the exact phone before ordering.',
    summary:
      'The lower-cost iPhone 13 for someone who wants its 6.1-inch OLED screen and keeps a moderate amount of media on the phone.',
    overview:
      'The refurbished iPhone 13 128GB is a 6.1-inch OLED iPhone with the A15 Bionic chip and two 12MP rear cameras. It covers everyday photography, messaging and video without paying for a Pro model. The 128GB capacity is enough for some buyers, but it is a poor shortcut if your current phone is already close to full. Check your used storage, including photos, WhatsApp media, downloaded video and large apps, before choosing the lower listed price. The 256GB iPhone 13 has the same screen and cameras; its advantage is room for more local files.\n\nAgainst the standard iPhone 14, the iPhone 13 keeps the same screen size and a related A15 chip. The 14 adds the Photonic Engine for image processing, autofocus on its front camera and Action mode for video. Decide whether those features justify the live price difference at the same storage and a similar refurbished grade. Sure Imports sources this iPhone 13 from China on order. The displayed Naira price includes delivery to your address in Nigeria. Ask us to check the exact offered device’s battery health, display, Face ID, Lightning charging, cameras, cosmetic condition and Activation Lock status. Confirm its regional SIM arrangement before payment.',
    decision:
      'Choose 128GB if your present storage use leaves comfortable room to grow and you prefer the lower current price to the iPhone 14’s camera additions.',
    checks: [
      'Compare your current used storage with 128GB, allowing room for photos, apps and updates.',
      'Request battery-health, display, camera, Face ID and Lightning charging checks on the actual refurbished unit.',
      'Confirm physical SIM and eSIM support for your Nigerian network, plus Activation Lock and repair status.',
    ],
  },
  256: {
    meta: 'Check the refurbished iPhone 13 256GB price in Nigeria and compare its storage value with the 128GB iPhone 13 and iPhone 14.',
    summary:
      'The same iPhone 13 experience with more room for original photos, offline media, apps and video.',
    overview:
      'The iPhone 13 256GB suits a buyer who wants the standard 6.1-inch iPhone 13 but dislikes managing storage. Its A15 Bionic chip, OLED screen and main and ultra-wide 12MP cameras are the same model hardware as the 128GB version. Paying more for 256GB buys space, not a telephoto lens or a faster display. It can make sense if you keep original photo and video files locally, travel with downloads or have a large app library. If your current phone still has plenty of free space, compare the 128GB iPhone 13 price first.\n\nAt the current Sure Imports prices, this 256GB iPhone 13 can cost less than a 128GB iPhone 14. That is a genuine trade-off between extra storage and the 14’s Photonic Engine, front-camera autofocus and Action mode. Compare matching storage sizes as well before deciding on the value of a generation upgrade. This listing is refurbished and sourced from China after ordering. Its Naira price includes delivery to a Nigerian address. We confirm the actual supplier unit before fulfilment. Ask for the battery-health reading, screen and camera checks, Face ID, charging, cosmetic grade and any previous repair or account-lock warning. Confirm its regional SIM setup for the Nigerian carrier you use.',
    decision:
      'Choose 256GB when local storage matters more to you than the iPhone 14’s camera changes, especially if you are comparing it with a similarly priced 128GB iPhone 14.',
    checks: [
      'Compare the current 128GB and 256GB iPhone 13 prices with your actual storage use.',
      'Check battery health, display, both cameras, Face ID and Lightning charging on the offered unit.',
      'Confirm SIM and eSIM support, Nigerian network compatibility, repairs and Activation Lock status.',
    ],
  },
};
