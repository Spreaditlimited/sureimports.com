export type PriorityTwoVariant = {
  summary: string;
  overview: string;
  decision: string;
  checks: string[];
  meta: string;
};

export type PriorityTwoGuide = {
  slug: string;
  model: string;
  brand: 'Apple' | 'Google';
  source: string;
  intro: string;
  valueHeading: string;
  value: string[];
  comparisonHeading: string;
  comparison: string[];
  compareAnchor: string;
  variants: Record<number, PriorityTwoVariant>;
};

export const priorityTwoGuides: Record<string, PriorityTwoGuide> = {
  'iphone-16': {
    slug: 'iphone-16',
    model: 'iPhone 16',
    brand: 'Apple',
    source: 'https://support.apple.com/en-us/121029',
    intro:
      'The standard iPhone 16 is a 6.1-inch phone for buyers who want Apple’s newer controls without moving to a Pro size or price. Compare the current 128GB and 256GB refurbished listings, then decide whether the extra cost over an iPhone 15 buys changes you will actually use.',
    valueHeading: 'What do you gain over the iPhone 15?',
    value: [
      'The Action button and Camera Control are the clearest everyday changes. Camera Control gives you a physical way to open and adjust the camera. The Action button can be assigned to a shortcut you use often. The iPhone 16 also uses Apple’s A18 chip and includes an ultra-wide camera capable of macro photography. None of these changes makes the iPhone 15 unusable; weigh them against the live price gap.',
      'Both models have a 6.1-inch OLED display, Dynamic Island, USB-C and a 48MP main camera. If your current phone already meets your camera and performance needs, the less expensive iPhone 15 can be the more sensible purchase. If you regularly take close-up photos or want the newer controls, the iPhone 16 has a clearer case.',
    ],
    comparisonHeading: 'iPhone 16 or iPhone 15 at the current prices?',
    comparison: [
      'Compare the same storage capacity and a similar refurbished grade. A price difference between a 128GB iPhone 16 and a 256GB iPhone 15 is partly a storage decision, not just a generation upgrade. Open both product pages and ask about the available unit’s battery, display and repair history.',
      'The iPhone 16 is also different from the iPhone 16 Pro. This standard model does not add a dedicated telephoto camera or ProMotion display. If those are your priorities, compare the Pro listing instead of assuming a newer standard iPhone replaces a Pro model.',
    ],
    compareAnchor: 'iphone-15-vs-iphone-16',
    variants: {
      128: {
        meta: 'See the refurbished iPhone 16 128GB price in Nigeria, what the storage suits and what to check on the exact supplier phone before ordering.',
        summary:
          'The lower-cost entry to the standard iPhone 16 for someone who keeps a modest local photo and app library.',
        overview:
          'This refurbished iPhone 16 pairs Apple’s 6.1-inch OLED display with the A18 chip, Action button and Camera Control. The 128GB capacity changes how much you can keep on the device; it does not remove those model features. Before choosing it for the lower price, check your current phone’s used storage and allow room for new photos, downloaded media and system updates. If you are already near 128GB, the apparent saving may become inconvenient.\n\nThe standard iPhone 16 has a 48MP main camera and an ultra-wide camera with macro capability, but it has no separate Pro telephoto lens. That matters if you expect long-range optical zoom. Sure Imports sources this phone from China on order. The Naira price includes delivery to your Nigerian address. Ask us to confirm the offered refurbished unit’s battery health, display, cameras, Face ID, charging, cosmetic grade and regional SIM arrangement. A model specification cannot establish the condition of the unit you will receive.',
        decision:
          'Choose 128GB when your existing storage use leaves comfortable room to grow and the lower current price matters more than keeping a large offline library.',
        checks: [
          'Check how much of your current phone’s storage is already occupied before committing to 128GB.',
          'Ask for the exact battery-health reading, display and Face ID checks, and any repair or Activation Lock warnings.',
          'Confirm the regional SIM and eSIM setup of the supplier unit for your Nigerian network.',
        ],
      },
      256: {
        meta: 'Check the refurbished iPhone 16 256GB price in Nigeria and compare its storage value with the 128GB version and iPhone 15.',
        summary:
          'More room for local photos, video and apps without changing the standard iPhone 16 camera or screen size.',
        overview:
          'The 256GB iPhone 16 suits a buyer who wants the standard 6.1-inch model and expects to keep plenty of photos, video, games or downloaded files on the phone. It has the same A18 chip, Camera Control, Action button and camera hardware as the 128GB iPhone 16. Paying more for this variant buys storage headroom, not a faster processor or a Pro telephoto camera. Compare the price gap with your actual storage habits rather than assuming more capacity is always useful.\n\nThis listing is refurbished and sourced from China after ordering. The displayed Naira price includes delivery to a Nigerian address, plus a complimentary case and screen protector. We confirm supplier availability and the exact offered unit before fulfilment. Ask for checks of battery health, the display, both cameras, Face ID, USB-C charging and any prior repair or account lock. Confirm physical SIM and eSIM support for the regional model, especially if you use two lines. Storage and condition both affect whether this is better value than a cheaper iPhone 15.',
        decision:
          'Choose 256GB when your present library is growing or you often keep original videos offline. Compare the 128GB price if your current phone still has substantial free space.',
        checks: [
          'Compare live 128GB and 256GB prices with the storage you actually use today.',
          'Confirm battery health, screen condition, Camera Control, Face ID and charging on the exact offered phone.',
          'Check regional SIM configuration, Nigerian carrier support and the absence of Activation Lock.',
        ],
      },
    },
  },
  'iphone-15': {
    slug: 'iphone-15',
    model: 'iPhone 15',
    brand: 'Apple',
    source: 'https://support.apple.com/en-us/111831',
    intro:
      'The standard iPhone 15 brought USB-C, Dynamic Island and a 48MP main camera to Apple’s 6.1-inch non-Pro phone. Its value depends on the actual price gap to an iPhone 14 or 16, the storage you need and the condition of the particular refurbished unit.',
    valueHeading: 'Where the iPhone 15 improves on the 14',
    value: [
      'USB-C is useful if your other devices already charge with the same cable. Dynamic Island changes how live activities and alerts appear. The 48MP main camera can deliver a 2x crop, but it is not a dedicated telephoto lens. These are practical distinctions from the standard iPhone 14; the iPhone 14 can still be the better value if the price gap is large and those changes do not matter to you.',
      'The iPhone 15 keeps a 6.1-inch OLED display. It is a different choice from the 14 Pro: the older Pro has ProMotion and a separate telephoto camera, while the 15 offers USB-C and the lighter standard-phone format. Compare the capabilities you would use, then inspect both refurbished units rather than choosing by model year alone.',
    ],
    comparisonHeading: 'When should you pay more for iPhone 16?',
    comparison: [
      'The iPhone 16 adds Camera Control, the Action button, an A18 chip and macro photography through its ultra-wide camera. If those features fit your daily use, compare the live 128GB prices. If they do not, the iPhone 15 already has USB-C, Dynamic Island and a 48MP main camera at a lower listed price.',
      'Check like-for-like storage before comparing. A 256GB iPhone 15 may suit you better than a 128GB iPhone 16 if you regularly run out of space. Condition, battery health and regional SIM configuration can change the real value of either listing.',
    ],
    compareAnchor: 'iphone-14-vs-iphone-15',
    variants: {
      128: {
        meta: 'See the refurbished iPhone 15 128GB price in Nigeria and decide whether USB-C and Dynamic Island justify it over the iPhone 14.',
        summary:
          'The lower-cost iPhone 15 with USB-C and Dynamic Island for a buyer whose local storage needs are moderate.',
        overview:
          'The refurbished iPhone 15 128GB gives you a 6.1-inch OLED screen, USB-C, Dynamic Island and a 48MP main camera. It is a meaningful step from the standard iPhone 14 if you want a shared charging cable and the newer camera, but it does not include the telephoto lens or 120Hz ProMotion screen of a Pro phone. Treat 128GB as a practical limit: check the space used by your photos, apps and downloads before choosing the less expensive listing.\n\nSure Imports sources this phone from China on order, with the Naira price including delivery to your address in Nigeria. It is refurbished, so the model’s technical specification cannot confirm the battery and display of the actual supplier unit. Ask about battery health, the screen, USB-C charging, cameras, Face ID, cosmetic condition and Activation Lock. Regional SIM arrangements differ; confirm the physical SIM and eSIM setup you need for your Nigerian network before payment. The included screen protector and case do not replace those unit checks.',
        decision:
          'Choose 128GB if your current storage use leaves plenty of room and USB-C, Dynamic Island and the 48MP main camera justify the current gap over the iPhone 14.',
        checks: [
          'Measure your current storage use and allow room for new photos and system updates.',
          'Verify battery health, USB-C charging, Face ID, display and camera condition on the offered unit.',
          'Confirm regional SIM support and that the phone is free of Activation Lock.',
        ],
      },
      256: {
        meta: 'Compare the refurbished iPhone 15 256GB price in Nigeria with its 128GB version and the iPhone 16 before ordering.',
        summary:
          'The standard iPhone 15 with more local room for photos, apps and offline media.',
        overview:
          'The 256GB iPhone 15 is useful if you like the standard 6.1-inch phone but do not want to manage local storage closely. Its USB-C connector, Dynamic Island and 48MP main camera are the same as on the 128GB version; the higher price buys capacity rather than a different camera or display. Consider it if you save original photos and video, keep large games or travel with downloaded files. If you mostly stream and use cloud storage, compare the lower-cost 128GB listing first.\n\nThis is a refurbished phone sourced from China after ordering. The displayed Naira price includes doorstep delivery in Nigeria, a screen protector and a case. We confirm supplier availability and the exact unit, because battery condition, display wear, previous repairs and SIM configuration cannot be inferred from a catalogue picture. Ask for checks of Face ID, the cameras, USB-C charging, speakers and any Activation Lock warning. Compare its live price with a 128GB iPhone 16 only after deciding whether the extra 128GB is more valuable to you than Camera Control and the newer chip.',
        decision:
          'Choose 256GB when storage headroom matters more to you than the extra controls on a similarly priced 128GB iPhone 16.',
        checks: [
          'Compare the 128GB and 256GB price difference with the size of your current local library.',
          'Check battery health, display wear, cameras, Face ID and USB-C charging on the exact refurbished phone.',
          'Confirm physical SIM and eSIM support, network compatibility and account-lock status.',
        ],
      },
    },
  },
  'iphone-14-pro': {
    slug: 'iphone-14-pro',
    model: 'iPhone 14 Pro',
    brand: 'Apple',
    source: 'https://support.apple.com/en-us/111849',
    intro:
      'The iPhone 14 Pro keeps the Pro camera and screen features in a 6.1-inch body. Compare the refurbished 128GB and 256GB listings against the standard iPhone 14, iPhone 15 and larger 14 Pro Max before choosing on price alone.',
    valueHeading: 'Why choose a 14 Pro instead of a standard iPhone?',
    value: [
      'The ProMotion display can refresh up to 120Hz, which makes scrolling feel smoother than on the standard iPhone 14 or 15. A separate telephoto camera gives you optical reach, and the 48MP main camera offers more flexibility for photographs. Dynamic Island and the always-on display are part of this Pro generation. These are reasons to consider it if you will use them, not a guarantee that a refurbished unit is in good condition.',
      'The standard iPhone 15 has USB-C and a 48MP main camera, but lacks ProMotion and a dedicated telephoto lens. The 14 Pro uses Lightning. Decide whether the Pro display and camera matter more to you than sharing a USB-C cable with newer devices. Compare exact listed prices and condition; a lower-grade Pro phone can be worse value than a well-kept standard model.',
    ],
    comparisonHeading: '14 Pro or 14 Pro Max?',
    comparison: [
      'Both have the ProMotion screen and Pro camera system. The Pro Max gives you a larger 6.7-inch display; the 14 Pro is the smaller 6.1-inch option. If one-handed use or pocket size matters, the smaller phone may suit you better. Check current Naira prices at the same storage size and ask about the exact battery and screen of each available unit.',
      'Storage matters differently for video creators. Apple limits ProRes recording on the 128GB iPhone 14 Pro to 1080p at 30 frames per second, while higher-capacity models can record ProRes up to 4K at 30 frames per second. Do not pay for 256GB solely for this feature unless you actually use ProRes; ordinary photos and video still work on 128GB.',
    ],
    compareAnchor: 'iphone-14-pro-vs-iphone-15',
    variants: {
      128: {
        meta: 'See the refurbished iPhone 14 Pro 128GB price in Nigeria and learn about its ProMotion screen, telephoto camera and 128GB ProRes limit.',
        summary:
          'The lower-cost 14 Pro for buyers who want its smaller Pro screen and telephoto camera without a large local media library.',
        overview:
          'The refurbished iPhone 14 Pro 128GB is a 6.1-inch Pro phone with a ProMotion display, Dynamic Island, a 48MP main camera and a separate telephoto camera. Those features distinguish it from the standard iPhone 14. The 128GB capacity can work if you manage photos and downloads, but check your current storage use before choosing the cheaper listing. Apple limits ProRes on this capacity to 1080p at 30 frames per second; larger-capacity 14 Pro models can record ProRes up to 4K at 30 frames per second. This difference matters most to a buyer who actually edits ProRes footage.\n\nSure Imports sources this refurbished phone from China on order, with the Naira price including delivery to your Nigerian address. Ask for the exact supplier unit’s battery health, display, Face ID, all camera lenses, charging port and cosmetic grade. Confirm any previous repairs and Activation Lock status. Regional iPhone 14 Pro models differ in physical SIM and eSIM arrangements, so verify the offered unit against your Nigerian network and two-line needs before payment.',
        decision:
          'Choose 128GB if your current storage use leaves room to grow and you want the Pro display and telephoto camera without paying for capacity you will not use.',
        checks: [
          'Check current used storage and whether the 128GB ProRes recording limit affects your work.',
          'Verify battery health, ProMotion display, telephoto camera, Face ID and charging on the offered unit.',
          'Confirm regional SIM setup, repairs and Activation Lock status.',
        ],
      },
      256: {
        meta: 'Compare the refurbished iPhone 14 Pro 256GB price in Nigeria with the 128GB Pro and 14 Pro Max before ordering.',
        summary:
          'More local storage and higher-capacity ProRes recording in the smaller 14 Pro body.',
        overview:
          'The 256GB iPhone 14 Pro keeps the same 6.1-inch ProMotion screen, 48MP main camera, telephoto lens and Dynamic Island as the 128GB model. Its extra storage is useful for a large photo library, offline media and video projects. It also removes the 128GB model’s ProRes 1080p recording ceiling: Apple lists ProRes up to 4K at 30 frames per second for this higher capacity. That benefit is specific to ProRes and should not be confused with a general camera-quality upgrade.\n\nAt the live Sure Imports price, compare this phone with a 14 Pro Max of the same storage and a standard iPhone 15. The Max buys a larger screen; the 15 offers USB-C but no ProMotion or dedicated telephoto lens. This 14 Pro is refurbished and sourced from China after ordering, with Nigerian doorstep delivery included in the Naira price. Ask us to verify battery health, the display, all cameras, Face ID, Lightning charging, cosmetic grade, prior repairs and account-lock status on the exact supplier unit. Confirm its regional SIM and eSIM configuration before paying.',
        decision:
          'Choose 256GB if you need space for photos or video, or plan to record ProRes above the 128GB limit, while preferring the smaller Pro body to a Pro Max.',
        checks: [
          'Compare storage use and any ProRes recording need against the current 128GB price.',
          'Ask for battery, screen, telephoto, Face ID and charging checks on the actual refurbished device.',
          'Verify SIM arrangement, Nigerian network support, previous repairs and Activation Lock.',
        ],
      },
    },
  },
  'google-pixel-8-pro': {
    slug: 'google-pixel-8-pro',
    model: 'Google Pixel 8 Pro',
    brand: 'Google',
    source: 'https://support.google.com/pixelphone/answer/7158570?hl=en',
    intro:
      'The Pixel 8 Pro is Google’s larger Pixel 8 with a dedicated 5x telephoto camera. Compare the current 128GB and 256GB refurbished prices against the smaller Pixel 8, then confirm the exact supplier unit and its compatibility with your Nigerian carrier.',
    valueHeading: 'What does the Pro add to the Pixel 8?',
    value: [
      'The Pixel 8 Pro has a 6.7-inch display, 12GB RAM and a triple rear-camera system. Its dedicated 5x telephoto lens is the key reason to choose it if you often photograph distant subjects. The standard Pixel 8 is smaller at 6.2 inches, has 8GB RAM and lacks that separate telephoto lens. Both use Google Tensor G3, so the Pro premium is primarily about screen space, camera range and memory rather than an entirely different chip.',
      'A larger phone is less comfortable for some buyers to hold or pocket. If you mostly use the main camera and prefer a compact device, check the Pixel 8 price before paying for the Pro. If zoom and a larger view are important, inspect the actual refurbished Pro unit’s screen and all three camera modules rather than relying on a specification sheet.',
    ],
    comparisonHeading: 'Which Pixel 8 Pro storage should you buy?',
    comparison: [
      'Both listed capacities have the same model camera system and 12GB RAM. The 256GB version gives more space for original photos, video and offline media; it does not add another lens. Compare current prices with the storage already used on your phone. A modest library may be comfortable on 128GB, while regular 4K video or large downloads can make 256GB more practical.',
      'Regional Pixel models and carrier features vary. Before ordering a China-sourced refurbished unit for Nigeria, confirm the model code, physical SIM and eSIM arrangement and support on the network you actually use. Also ask about battery, display and camera condition; a nominal Pro camera offers little value if the offered telephoto lens does not focus correctly.',
    ],
    compareAnchor: 'google-pixel-8-vs-pixel-8-pro',
    variants: {
      128: {
        meta: 'Check the refurbished Google Pixel 8 Pro 128GB price in Nigeria, its 5x zoom and the condition and carrier checks that matter.',
        summary:
          'The lower-priced Pixel 8 Pro with a large screen and 5x telephoto lens for a buyer with moderate local storage needs.',
        overview:
          'The refurbished Pixel 8 Pro 128GB is for a buyer who wants Google’s larger 6.7-inch Pixel 8 screen and a dedicated 5x telephoto camera. It has Tensor G3, 12GB RAM and a triple rear-camera system. The 128GB capacity does not reduce the camera hardware, but it does limit how many original photos, videos and offline files you can keep without clearing space. Check your current used storage and leave room for updates before choosing the lower listed price.\n\nThis phone is sourced from China on order, with the Naira shop price including delivery to a Nigerian address. Its refurbished condition needs confirmation on the exact supplier unit. Ask for checks of the display, battery, charging, fingerprint unlock and the main, ultra-wide and telephoto cameras. Confirm that the 5x lens focuses correctly rather than inferring quality from a stock image. Regional Pixel versions vary, so verify physical SIM, eSIM and carrier support for your Nigerian network before payment. A complimentary screen protector and case are included, but they cannot compensate for a worn screen or poor battery.',
        decision:
          'Choose 128GB if you want the Pro camera range and larger screen, and your current storage use leaves a comfortable buffer.',
        checks: [
          'Check used storage on your current phone and how often you keep full-resolution photos or video locally.',
          'Confirm battery, display, fingerprint, charging and all three cameras on the actual offered device.',
          'Verify the regional model, SIM and eSIM arrangement and Nigerian carrier compatibility.',
        ],
      },
      256: {
        meta: 'Compare the refurbished Google Pixel 8 Pro 256GB price in Nigeria with the 128GB Pro and smaller Pixel 8.',
        summary:
          'The larger Pixel 8 Pro with extra room for photos, video and offline files alongside its 5x zoom camera.',
        overview:
          'The Pixel 8 Pro 256GB keeps the same 6.7-inch display, Tensor G3 chip, 12GB RAM and 5x telephoto camera as the 128GB Pro. The extra cost is for local storage, which can matter when you retain original photos, shoot long videos or travel with downloaded media. If your present phone has ample free space, compare the lower-priced 128GB version instead. If you value a smaller body more than zoom and screen size, also compare the standard Pixel 8 at the same storage level.\n\nThis is a refurbished phone sourced from China after ordering. The displayed Naira price includes doorstep delivery in Nigeria. We confirm supplier availability and the exact unit before fulfilment; model specifications alone do not establish battery life, display quality or camera function. Ask about the condition of all three rear cameras, including focus at 5x, plus the charging port, speakers and fingerprint reader. Confirm the regional model’s physical SIM and eSIM setup and its support on your Nigerian carrier. Check the condition of the available device before deciding whether the 256GB price is worthwhile.',
        decision:
          'Choose 256GB when the Pro camera and large display suit you and you need more room for original media than the 128GB listing provides.',
        checks: [
          'Compare the 128GB price with your actual storage use; the camera and RAM are the same.',
          'Ask for a telephoto focus test, plus display, battery, charging and fingerprint checks on the exact unit.',
          'Confirm regional SIM and eSIM support for your Nigerian network before payment.',
        ],
      },
    },
  },
  'google-pixel-8': {
    slug: 'google-pixel-8',
    model: 'Google Pixel 8',
    brand: 'Google',
    source: 'https://support.google.com/pixelphone/answer/7158570?hl=en',
    intro:
      'The Pixel 8 is the smaller phone in Google’s eighth-generation pair. Compare current 128GB and 256GB refurbished prices, then decide whether the Pro’s larger screen and 5x telephoto camera are worth paying for.',
    valueHeading: 'Why choose the smaller Pixel 8?',
    value: [
      'The Pixel 8 has a 6.2-inch display and a dual rear-camera system with main and ultra-wide lenses. It uses Tensor G3 and has 8GB RAM. It is easier to carry than the 6.7-inch Pixel 8 Pro and costs less in the current Sure Imports catalogue. Choose it when you value a smaller handset and mainly photograph everyday scenes rather than distant subjects.',
      'The Pro has a separate 5x telephoto camera and 12GB RAM. Those are real hardware differences, but they are not automatically worth the price gap for someone who rarely zooms beyond the main camera. Compare actual listed prices at the same storage size and ask about the condition of the particular refurbished phone offered.',
    ],
    comparisonHeading: 'Pixel 8 or Pixel 8 Pro for a Nigerian buyer?',
    comparison: [
      'Start with hand feel and camera use. The standard Pixel 8 is compact; the Pro gives more viewing space and optical zoom. Both need the same checks on battery, display, fingerprint unlock and charging. A less expensive Pixel 8 in sound condition can be better value than a worn Pro.',
      'Do not assume every international Pixel has identical carrier features. Confirm the supplier model code, SIM and eSIM arrangement and compatibility with your Nigerian network before payment. A product listing identifies the model and storage; the available supplier unit determines the condition you receive.',
    ],
    compareAnchor: 'google-pixel-8-vs-pixel-8-pro',
    variants: {
      128: {
        meta: 'See the refurbished Google Pixel 8 128GB price in Nigeria and compare its compact size and dual camera with the Pixel 8 Pro.',
        summary:
          'The least expensive listed Pixel 8 for a buyer who wants a compact Google phone and keeps a manageable local media library.',
        overview:
          'The refurbished Google Pixel 8 128GB is a compact 6.2-inch phone with Tensor G3, 8GB RAM and main plus ultra-wide rear cameras. It is a practical choice if the larger Pixel 8 Pro feels unnecessary and you do not rely on a dedicated telephoto lens. The 128GB capacity is a storage decision, not a change in screen or camera hardware. Check how much space your present apps, photos and downloads occupy; leave a buffer for future files and system updates.\n\nSure Imports sources this phone from China on order. Its displayed Naira price includes delivery to your address in Nigeria, a case and a screen protector. Because it is refurbished, ask us to confirm battery condition, display quality, charging, fingerprint unlock, both cameras and cosmetic grade on the actual supplier unit. A stock photo cannot prove those details. Also confirm the regional model’s physical SIM, eSIM and network support with your Nigerian carrier, especially if you use two lines or depend on 5G.',
        decision:
          'Choose 128GB when you prefer the smaller Pixel 8 and your current storage use leaves enough room for the next few years.',
        checks: [
          'Look at current storage use before choosing the least expensive variant.',
          'Ask for battery, display, camera, charging and fingerprint checks on the exact refurbished phone.',
          'Confirm model code, SIM configuration and compatibility with your Nigerian carrier.',
        ],
      },
      256: {
        meta: 'Check the refurbished Google Pixel 8 256GB price in Nigeria and learn when its extra storage is worth more than a Pixel 8 Pro upgrade.',
        summary:
          'The compact Pixel 8 with more local space for photos, video, apps and downloads.',
        overview:
          'The Pixel 8 256GB suits a buyer who prefers a smaller 6.2-inch phone but needs room for a growing local library. It has the same Tensor G3 chip, 8GB RAM, display and dual rear cameras as the 128GB Pixel 8. The extra capacity helps if you keep original photos, video, large games or offline files; it does not add the Pro model’s dedicated 5x telephoto camera. Compare the live 256GB Pixel 8 price with the 128GB Pixel 8 Pro only after deciding whether storage or zoom matters more to you.\n\nThis listing is refurbished and sourced from China after ordering. The Naira shop price includes Nigerian doorstep delivery and complimentary phone accessories. We ask the supplier to confirm the exact available unit, including its battery, display, cameras, charging, fingerprint reader and cosmetic condition. Do not treat the catalogue image as a condition report. Regional Pixel 8 units vary in SIM and eSIM arrangement and network support; check those details for the Nigerian carrier you intend to use before payment.',
        decision:
          'Choose 256GB if local storage is your main need and you prefer the standard Pixel 8’s compact body to the Pro’s larger screen and zoom.',
        checks: [
          'Compare your current storage use with the live 128GB and 256GB price gap.',
          'Request battery, display, camera, charging and fingerprint checks on the exact supplier unit.',
          'Verify regional SIM and eSIM configuration and Nigerian network support.',
        ],
      },
    },
  },
};

export const priorityTwoSlugs = Object.keys(priorityTwoGuides);
export const priorityTwoPath = (slug: string) => `/shop/phones/${slug}`;

export function priorityTwoGuideForName(name: string | null | undefined) {
  return Object.values(priorityTwoGuides).find((guide) =>
    new RegExp(
      `^${guide.model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+(?:128|256)GB\\b`,
      'i',
    ).test(name || ''),
  );
}

export function priorityTwoStorage(name: string | null | undefined) {
  return Number(name?.match(/\b(128|256)GB\b/i)?.[1] || 0);
}
