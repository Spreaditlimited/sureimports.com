export const iphone14ProMaxPath = '/shop/phones/iphone-14-pro-max';

export function isIphone14ProMax(name: string | null | undefined) {
  return /^iPhone 14 Pro Max\s+(?:128|256|512)GB\b/i.test(name || '');
}

export function iphone14ProMaxStorage(name: string | null | undefined) {
  return Number(name?.match(/\b(128|256|512)GB\b/i)?.[1] || 0);
}

type VariantGuide = {
  meta: string;
  summary: string;
  overview: string;
  decision: string;
  checks: string[];
};

export const iphone14ProMaxVariantGuides: Record<number, VariantGuide> = {
  128: {
    meta: 'Compare the refurbished iPhone 14 Pro Max 128GB price in Nigeria. Check storage fit, the ProRes limit, supplier unit and included doorstep delivery.',
    summary:
      'The lowest-storage listed option for buyers who want the large Pro display and camera system without paying for space they will not use.',
    overview:
      'The 128GB iPhone 14 Pro Max gives you the same 6.7-inch ProMotion display, Dynamic Island, A16 Bionic chip and 48MP main camera as the higher-storage versions. It is the sensible place to start if most of your photos are backed up, you stream rather than download large libraries and you do not regularly record long videos. Check the storage already used on your current phone before choosing it; a lower entry price is less useful if you will be managing space every week.\n\nOne difference matters to video creators: Apple limits ProRes recording on the 128GB model to 1080p at 30 frames per second. If 4K ProRes is part of your work, compare the 256GB and 512GB options instead. Ordinary 4K video recording is a separate feature and is supported on this model. This listing is refurbished, sourced from China on order and priced for delivery to an address in Nigeria. We will confirm the particular unit, including its battery, appearance and SIM arrangement, before fulfilment.',
    decision:
      'Choose 128GB if your current storage use leaves a comfortable buffer and your video work does not need 4K ProRes. If the phone you use today is nearly full, the 256GB option is likely the more practical comparison.',
    checks: [
      'Look at Settings → General → iPhone Storage on your current phone and allow room for future photos, app updates and offline files.',
      'Ask us to confirm battery health, screen and camera condition, Face ID, Activation Lock status and the cosmetic grade of the supplier unit.',
      'Confirm whether the available regional variant supports the physical SIM or eSIM setup you use in Nigeria.',
    ],
  },
  256: {
    meta: 'See the refurbished iPhone 14 Pro Max 256GB price in Nigeria. Compare storage, ProRes recording, unit condition and included doorstep delivery.',
    summary:
      'A balanced storage choice for buyers who shoot regularly, keep media offline or expect to use the phone for several years.',
    overview:
      'The 256GB iPhone 14 Pro Max suits someone who wants the large 6.7-inch Pro screen and camera range but also wants room to keep a growing photo library, downloaded media and work files on the phone. It has the same core hardware as the 128GB listing: a 48MP main camera, ultrawide and telephoto cameras, ProMotion and the A16 Bionic chip. The extra storage changes how freely you can keep your files; it does not make the processor or cameras faster.\n\nThis is the first storage tier in the range on which Apple lists ProRes recording up to 4K at 30 frames per second. That can matter if you edit video professionally, although ProRes files use substantial space, so 256GB is not unlimited headroom. Compare the live 128GB price against the price of this variant and consider how much local storage you actually use. This refurbished phone is sourced from China after ordering. Its Naira shop price includes delivery to your Nigerian address, while the condition, colour and regional SIM configuration of the exact supplier unit must be confirmed.',
    decision:
      'Choose 256GB when 128GB would feel restrictive but your existing files and recording habits do not justify 512GB. If you plan to keep many large ProRes projects on the device, assess the 512GB price too.',
    checks: [
      'Compare the current 128GB and 256GB prices; the value of more storage depends on the actual difference, not only the model label.',
      'For video work, check your expected file sizes and where you will back up finished footage.',
      'Request confirmation of the specific refurbished unit’s battery, display, cameras, Face ID, network and SIM configuration.',
    ],
  },
  512: {
    meta: 'Check the refurbished iPhone 14 Pro Max 512GB price in Nigeria. See who needs the extra storage, what to verify and how doorstep delivery works.',
    summary:
      'The roomier listed option for creators and buyers who keep large local libraries and want fewer storage compromises.',
    overview:
      'The 512GB iPhone 14 Pro Max is for the buyer who knows that photos, 4K footage, offline media or work files will occupy more than a smaller phone can comfortably hold. Its 6.7-inch ProMotion display gives you space to review images and edit on the move, and its main, ultrawide and telephoto cameras give several ways to frame a shot. The larger capacity is the reason to choose this listing over the 128GB or 256GB versions; screen size, processor and camera hardware remain the same across those storage tiers.\n\nApple lists ProRes recording up to 4K at 30 frames per second for this capacity. Even at 512GB, video projects still need a backup plan, and paying for this much storage makes sense only if you will use it. Compare the current delivered prices of all three listings rather than assuming the highest capacity is the best buy. This is a refurbished iPhone sourced from China on order. The exact unit’s cosmetic condition, battery health, colour, SIM arrangement and availability are confirmed with the supplier; the Naira price displayed here includes delivery to your address in Nigeria.',
    decision:
      'Choose 512GB when your existing phone is already close to 256GB used or you deliberately keep substantial video and photo projects locally. Otherwise, the 256GB listing may leave more money for another need.',
    checks: [
      'Check your current used storage and estimate the space needed for the next few years, especially if you record high-resolution video.',
      'Compare its price with the 256GB variant at the same confirmed condition; more capacity alone is not a reason to overpay.',
      'Ask for confirmation of the supplier unit’s battery, display, cameras, Face ID, Activation Lock status and regional SIM setup.',
    ],
  },
};

export const iphone14ProMaxStorageNotes: Record<number, string> =
  Object.fromEntries(
    Object.entries(iphone14ProMaxVariantGuides).map(([storage, guide]) => [
      Number(storage),
      guide.summary,
    ]),
  );
