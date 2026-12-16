export const pixel9ProPath = '/shop/phones/google-pixel-9-pro';
export const pixel9ProPrimary256Id = 'STORE1764421109848';
export const pixel9ProDuplicate256Id = 'STORE1753338854774';

export function isPixel9Pro(name: string | null | undefined) {
  return /^Google Pixel 9 Pro\s+(?:128|256|512)GB\b/i.test(name || '');
}

export function pixel9ProStorage(name: string | null | undefined) {
  return Number(name?.match(/\b(128|256|512)GB\b/i)?.[1] || 0);
}

type VariantGuide = {
  meta: string;
  summary: string;
  overview: string;
  decision: string;
  checks: string[];
};

export const pixel9ProVariantGuides: Record<number, VariantGuide> = {
  128: {
    meta: 'See the refurbished Google Pixel 9 Pro 128GB price in Nigeria. Compare its compact Pro camera, storage and supplier-unit checks before ordering.',
    summary:
      'The lower-cost listed Pixel 9 Pro for someone who wants its smaller Pro camera phone and keeps most large files in the cloud.',
    overview:
      'The 128GB Pixel 9 Pro gives you Google’s Pro camera system in a 6.3-inch phone. It has a 1–120Hz LTPO display, Tensor G4, 16GB RAM and a dedicated 5x telephoto camera. Those are the model’s features; choosing 128GB instead of 256GB does not remove the telephoto lens or reduce the RAM. This version makes sense if you want the smaller Pro phone but do not keep a large collection of downloaded videos, games or camera files on the device.\n\nCheck the storage already used on your current phone before choosing the lower price. Photos and 4K clips can accumulate faster than expected, and a refurbished phone should still have enough room for system updates. This listing is sourced from China on order and priced for delivery to an address in Nigeria. We will confirm the exact unit’s battery, display, camera, cosmetic condition and regional SIM configuration with the supplier. A catalogue photo and a model specification cannot confirm those unit-level details.',
    decision:
      'Choose 128GB if your current storage use leaves a healthy buffer and you prefer the lower listed price. If you routinely download media or keep original photos and videos locally, compare the 256GB option.',
    checks: [
      'Look at the storage already used on your current phone, then allow room for the files you expect to keep over the next few years.',
      'Ask us to confirm display and camera condition, battery health, fingerprint and face unlock, and whether the exact unit is free of account locks.',
      'Check the supplier variant’s SIM and eSIM arrangement and network compatibility for the Nigerian carrier you use.',
    ],
  },
  256: {
    meta: 'Check the refurbished Google Pixel 9 Pro 256GB price in Nigeria. Learn when its extra storage is useful and what to verify on the exact unit.',
    summary:
      'The roomier Pixel 9 Pro for a growing photo library, offline media and regular video without moving to the larger Pro XL.',
    overview:
      'The 256GB Pixel 9 Pro is for a buyer who likes the compact 6.3-inch Pro format but wants more room for local photos, videos, apps and offline files. Google lists the same Tensor G4 processor, 16GB RAM, LTPO display and Pro triple-camera system for this storage option as for the 128GB model. The extra capacity is a convenience rather than a camera or speed upgrade. It is worth paying for if you often run out of space or prefer to keep original files on the phone.\n\nThe Pixel 9 Pro’s 5x telephoto camera is a practical reason to compare it with the standard Pixel 9; the Pro XL is the larger-screen alternative if handling and viewing area matter more to you. Compare the current delivered prices of those phones before choosing. This 256GB listing is refurbished and sourced from China after ordering. The Naira shop price includes doorstep delivery in Nigeria. We will confirm the available unit, including its battery, display, camera function, cosmetic grade and SIM arrangement, rather than assuming every supplier device has the same condition.',
    decision:
      'Choose 256GB when you want the smaller Pixel 9 Pro and your existing photo, app or video library makes 128GB restrictive. If you value a larger display more than storage, compare the Pro XL at a matching capacity.',
    checks: [
      'Compare the live 128GB and 256GB prices against your actual storage use; more capacity has value only when you need it.',
      'Request checks of the telephoto and main cameras, display, battery, charging, biometric unlock and any account or repair warnings on the offered unit.',
      'Confirm the regional model and its SIM, eSIM and carrier support before payment, especially if you rely on two lines.',
    ],
  },
};
