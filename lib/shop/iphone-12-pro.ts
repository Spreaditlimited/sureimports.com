type Variant = {
  meta: string;
  summary: string;
  overview: string;
  decision: string;
  checks: string[];
};

export type Iphone12ProGuide = {
  slug: string;
  model: string;
  source: string;
  intro: string;
  specifications: [string, string][];
  sections: { title: string; paragraphs: string[] }[];
  faqs: { question: string; answer: string }[];
  variants: Record<number, Variant>;
};

export const iphone12ProComparisonAnchor = 'iphone-12-pro-vs-iphone-12-pro-max';
export const iphone12ProPath = (slug: string) => `/shop/phones/${slug}`;

export const iphone12ProGuides: Record<string, Iphone12ProGuide> = {
  'iphone-12-pro': {
    slug: 'iphone-12-pro',
    model: 'iPhone 12 Pro',
    source: 'https://support.apple.com/en-us/111875',
    intro:
      'The iPhone 12 Pro is the smaller choice in Apple’s 12 Pro pair. It makes sense for a buyer who wants a telephoto camera and LiDAR in a more manageable phone, rather than the largest possible display. Compare Sure Imports’ current refurbished 128GB, 256GB and 512GB offers below. Each price belongs to an exact storage listing sourced from China on order for delivery in Nigeria.',
    specifications: [
      ['Display', '6.1-inch OLED Super Retina XDR'],
      ['Processor', 'A14 Bionic'],
      ['Rear cameras', '12MP main, ultra-wide and telephoto; LiDAR scanner'],
      ['Telephoto reach', '2x optical zoom in from the main camera'],
      ['Weight', '189g, before a case'],
      ['Storage options', '128GB, 256GB and 512GB; not expandable'],
      ['Charging and unlock', 'Lightning, MagSafe support and Face ID'],
    ],
    sections: [
      {
        title: 'Who should buy the smaller 12 Pro?',
        paragraphs: [
          'Start with how you hold and carry your phone. A smaller screen gives up viewing space, but can be easier to fit into a pocket or use while standing, commuting or taking a quick call. If you already find a large handset awkward, extra screen area is not automatically an upgrade. Allow for the size and grip of the case you intend to use as well.',
          'The Pro camera is the stronger reason to choose this over a standard-model iPhone solely on price. The separate telephoto view gives you another framing option for portraits and details. LiDAR supports camera depth functions, but neither it nor the Pro name proves that the offered unit’s cameras, autofocus or Face ID work correctly. Ask for checks on the actual phone rather than deciding from a catalogue image.',
        ],
      },
      {
        title: '12 Pro or 12 Pro Max: what changes besides size?',
        paragraphs: [
          'The Pro Max has a 6.7-inch display and weighs 228g before a case. It also has a different main-camera sensor with sensor-shift stabilisation and a telephoto lens reaching 2.5x from the main-camera view, compared with 2x on the 12 Pro. The larger phone is therefore a camera choice as well as a screen choice. A healthy smaller Pro can still be preferable to a worn Max if comfort and unit condition matter more to you.',
          'Compare equal storage before judging the premium. A 128GB Pro Max and a 256GB Pro split your budget differently: one buys a larger phone, the other more room for files. The matching-storage table below isolates the model difference using current shop prices. If the Max’s camera changes would rarely affect your photographs, use the smaller Pro’s price as your starting point.',
        ],
      },
      {
        title: 'Choosing 128GB, 256GB or 512GB without overbuying',
        paragraphs: [
          'Open the storage screen on your current phone and check what is actually occupied. Count WhatsApp media, photos, downloaded films, large apps and files kept for work, then allow room for growth and updates. Cloud storage can reduce what stays on the device, but it depends on connectivity and may add a recurring cost. More local storage does not remove the need for a separate backup.',
          '128GB is the lower-entry option for someone with a modest local library. 256GB offers more breathing room for mixed work and personal use. 512GB is worth considering when large offline collections are a real requirement; it is difficult to justify just for messaging and streaming. Storage does not add a better lens or processor, and a lightly used larger-capacity phone is not guaranteed by its capacity label.',
        ],
      },
      {
        title: 'When a standard iPhone 13 is the better comparison',
        paragraphs: [
          'If your priorities are ordinary photos, messaging and a manageable handset, also open the existing iPhone 13 guide. Decide whether you need the 12 Pro’s dedicated telephoto camera before paying for an older Pro name. Compare current offers at equal capacity and a similar confirmed condition; a generation label alone cannot settle value.',
          'Keep software needs practical. Ask whether the offered phone can run the banking, work and authentication apps you use and check the installed system version. This guide does not promise a future software-support end date. If smooth high-refresh scrolling, USB-C accessories or much longer telephoto reach is essential, discuss a different model rather than expecting storage upgrades to change this phone’s hardware.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is this a UK-used iPhone 12 Pro?',
        answer:
          'These listings are described as refurbished and sourced from China. “UK used” is a search phrase, not proof that a particular device was previously used in the UK. Ask for the actual cosmetic condition, repair information and regional model details instead of treating the phrase as a quality grade.',
      },
      {
        question: 'Does the listed price include delivery in Nigeria?',
        answer:
          'The displayed retail shop price includes delivery to a Nigerian address. The phone is sourced after ordering; an active listing is not a promise of ready-to-ship local stock. Supplier availability and the exact offered unit must be confirmed.',
      },
      {
        question:
          'Will the 512GB model take better photos than the 128GB model?',
        answer:
          'No. Within the iPhone 12 Pro family, storage capacity changes room for files, not camera hardware. More space can be useful for keeping large photo and video libraries locally, but lens condition, focus and camera function still need checking on the particular refurbished phone.',
      },
    ],
    variants: {
      128: {
        meta: 'See the refurbished iPhone 12 Pro 128GB price in Nigeria. Check its storage limits, 2x telephoto camera and exact unit before ordering.',
        summary:
          'Lower entry cost for the smaller Pro when your apps and local media leave enough free space.',
        overview:
          'The refurbished iPhone 12 Pro 128GB is for someone who wants the smaller Pro format and a dedicated telephoto camera without paying for storage they will leave empty. Its 6.1-inch OLED display and A14 Bionic chip are the same model hardware offered by the 256GB and 512GB versions. The three rear cameras and LiDAR are reasons to compare it with a standard iPhone, but capacity alone will not tell you whether it is the right purchase.\n\nBefore choosing 128GB, look at the space occupied on your present phone. A large WhatsApp history, downloaded video and original photo files can turn a lower upfront price into frequent housekeeping. If you are already close to this capacity, open the 256GB listing rather than assuming a cloud subscription will solve everything. The Pro Max is a separate decision: it adds size and camera differences, not extra storage at the same capacity.\n\nSure Imports sources the offered unit from China on order. The displayed Naira price includes delivery to your address in Nigeria. Ask for battery-health, display, Face ID, camera-focus and Lightning charging checks, along with the repair and Activation Lock status of the exact device. Confirm its regional SIM arrangement, carrier compatibility and available colour. Refurbished does not establish previous UK use or a particular battery percentage.',
        decision:
          'Choose 128GB when you have measured your storage use and prefer the lower entry price to keeping a large offline library. Compare the 256GB offer if your present phone is already nearly full.',
        checks: [
          'Check occupied storage and room for future media and updates; 128GB cannot be expanded.',
          'Request battery-health, display, all rear-camera, Face ID and charging checks on the offered phone.',
          'Confirm SIM setup, network compatibility, repair history and Activation Lock before payment.',
        ],
      },
      256: {
        meta: 'Compare the refurbished iPhone 12 Pro 256GB price in Nigeria with 128GB and 512GB. See who benefits from the extra local storage.',
        summary:
          'A middle capacity for work files, photos and downloads while retaining the smaller Pro body.',
        overview:
          'The iPhone 12 Pro 256GB is a useful middle option if you want the smaller 6.1-inch Pro and enough room to mix personal photos with work files and offline downloads. It retains the A14 Bionic chip, dedicated 2x telephoto view and LiDAR of the 128GB version. Paying more for 256GB buys capacity rather than the Pro Max’s larger screen or different main-camera system.\n\nCompare the current price step from 128GB with the amount of media you actually keep. More room can reduce the need to delete downloads between trips or clear WhatsApp attachments, but it does not protect files from loss or replace a backup. If your current usage is modest, the lower-capacity Pro may do the same job. If you keep a substantial video library, check the 512GB price before committing. Also compare matching-storage Pro Max offers so that body size and local capacity remain separate choices.\n\nThis refurbished variant is sourced from China after ordering, with delivery to a Nigerian address included in the displayed shop price. The exact supplier unit and colour need confirmation. Ask about battery condition, display response, Face ID, camera focus, Lightning charging, previous repairs and account locks. Confirm the physical SIM/eSIM configuration for your Nigerian carrier; it cannot be established from the storage label or catalogue photograph.',
        decision:
          'Choose 256GB when your measured storage use makes 128GB restrictive but you do not need the largest local library. Compare its price with both the 128GB Pro and the 256GB Pro Max.',
        checks: [
          'Compare the 128GB-to-256GB price gap with your work files, downloads and photo growth.',
          'Confirm battery condition, screen response, Face ID, camera focus and Lightning charging.',
          'Check the regional SIM configuration, available colour, repairs and account-lock status.',
        ],
      },
      512: {
        meta: 'Check the refurbished iPhone 12 Pro 512GB price in Nigeria. Weigh a large offline library against the 256GB price and the condition of the unit.',
        summary:
          'The most local storage in this smaller Pro family, for substantial media or working files.',
        overview:
          'The iPhone 12 Pro 512GB offers the largest listed capacity in the smaller 12 Pro body. It suits someone who deliberately keeps a substantial collection of original photos, video, offline media or working files on the phone. Its 6.1-inch OLED display, A14 Bionic chip and camera hardware remain those of the iPhone 12 Pro; 512GB does not turn it into a Pro Max or improve the telephoto lens.\n\nStart by checking whether you would use the additional room. A large capacity can be convenient when you travel without dependable connectivity or keep files for several projects, but it is an expensive way to solve a small storage problem. Compare the live 256GB price and remember that a backup is still necessary. If a larger viewing area is more valuable than capacity, compare a Pro Max at the same storage before spending. Do not assume a 512GB unit has been used less or has a healthier battery than a lower-capacity phone.\n\nSure Imports procures this refurbished listing from China on order. The displayed Naira amount includes delivery to your Nigerian address. Supplier availability, cosmetic grade and the particular unit must be confirmed. Request battery-health and display checks, test the cameras and Face ID, and confirm charging, repair history and Activation Lock status. Check SIM and Nigerian network compatibility for the exact regional version rather than relying on a generic model specification.',
        decision:
          'Choose 512GB for a measured need to keep a substantial offline collection in the smaller phone. Keep the 256GB option in view if most of your media is streamed or backed up and removed locally.',
        checks: [
          'Compare the 256GB and 512GB prices against the size of your offline library, not just the larger number.',
          'Ask for battery-health, display, all-camera, Face ID and charging checks on this specific device.',
          'Confirm cosmetic grade, repair history, SIM/network setup and absence of Activation Lock.',
        ],
      },
    },
  },
  'iphone-12-pro-max': {
    slug: 'iphone-12-pro-max',
    model: 'iPhone 12 Pro Max',
    source: 'https://support.apple.com/en-us/111874',
    intro:
      'The iPhone 12 Pro Max suits a buyer who values a larger viewing area and the Max camera hardware enough to carry a bigger, heavier phone. Its price should be judged against the smaller 12 Pro at the same storage, not against a cheaper capacity. Use the live refurbished 128GB, 256GB and 512GB listings to decide where your budget is best spent.',
    specifications: [
      ['Display', '6.7-inch OLED Super Retina XDR'],
      ['Processor', 'A14 Bionic'],
      ['Rear cameras', '12MP main, ultra-wide and telephoto; LiDAR scanner'],
      ['Main-camera stabilisation', 'Sensor-shift optical image stabilisation'],
      ['Telephoto reach', '2.5x optical zoom in from the main camera'],
      ['Weight', '228g, before a case'],
      ['Storage and connection', '128GB, 256GB or 512GB; Lightning connector'],
    ],
    sections: [
      {
        title: 'Buy the screen space only if you will use it',
        paragraphs: [
          'A large display can make it easier to review a spreadsheet, read long messages, edit a photo or watch a film. The trade-off comes every time you carry the phone or reach across the screen. At 228g before a case, the Pro Max deserves a handling check, especially if you currently use a compact handset. A larger case also changes pocket fit and grip.',
          'Think about your normal day rather than occasional use. If most tasks are quick calls, payments and short messages, the smaller 12 Pro may be more comfortable. If the phone is often your main screen for reading or reviewing work, the Max has a clearer purpose. Neither the larger body nor an old manufacturer battery test guarantees the runtime of an individual refurbished unit; ask about the battery actually offered.',
        ],
      },
      {
        title: 'The Max camera is not just the Pro camera on a larger phone',
        paragraphs: [
          'The Pro Max uses a larger main-camera sensor than the smaller 12 Pro, with sensor-shift optical stabilisation. Its telephoto view reaches 2.5x relative to the main camera; the smaller Pro reaches 2x. These are hardware distinctions to consider if camera framing and main-camera shooting are part of your reason to buy the Max.',
          'Keep the zoom language clear. Apple’s 5x optical zoom range spans the ultra-wide-to-telephoto views; it is not a 5x telephoto lens from the main-camera position. The Max is not a substitute for a later phone’s long telephoto reach. Ask for camera tests on the offered device, including focus, lens damage and stabilisation behaviour, because specifications describe a model rather than the condition of a used camera module.',
        ],
      },
      {
        title: 'Capacity for photos, work and time away from Wi-Fi',
        paragraphs: [
          'Use your present storage consumption as the starting point. A 128GB Max gives you the large-screen experience at the lowest listed capacity. It can be enough for lighter local use, but may be restrictive when you keep downloaded series, large apps and years of messaging attachments. Allow space for new media and system updates rather than planning to run permanently at the limit.',
          '256GB gives more room without moving to the highest capacity. 512GB is a more deliberate choice for people keeping substantial offline media or original working files. The camera hardware does not change between these capacities. Compare the current storage price steps below and keep a separate backup: capacity is convenience, not protection from a lost or damaged phone.',
        ],
      },
      {
        title: 'Compare a smaller Pro before spending the difference',
        paragraphs: [
          'A like-for-like comparison keeps capacity fixed and asks what the larger body and camera changes are worth to you. If you would only stretch your budget to a lower-capacity Max, check whether a smaller Pro with more room for files fits your actual work better. The live table below makes that model premium visible at each matching capacity.',
          'The standard iPhone 13 is another useful reference for someone who wants a smaller phone and does not need a dedicated telephoto lens. Its existing guide covers that decision separately. On all these older refurbished options, condition can outweigh the model-year distinction. Check the software needed by your apps and the installed system version without assuming a future support lifetime or treating an older launch battery figure as today’s guarantee.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is the iPhone 12 Pro Max a 5x optical-zoom phone?',
        answer:
          'Its telephoto lens gives 2.5x optical zoom in relative to the main-camera view. Apple’s 5x optical zoom range measures the span from ultra-wide to telephoto. Those descriptions are different; neither extra storage nor digital zoom changes the physical telephoto lens.',
      },
      {
        question: 'Can I request a colour or two physical SIMs?',
        answer:
          'Ask Sure Imports to confirm the colour and regional SIM version available from the supplier. A listing without a specific colour or SIM arrangement is not a promise of every option. Confirm the exact device for your Nigerian carrier before payment.',
      },
      {
        question: 'Does refurbished mean UK used or a new battery?',
        answer:
          'No. These phones are sourced from China and the refurbished label does not establish previous UK use, a replacement battery or a fixed battery-health percentage. Ask for the actual battery reading, cosmetic condition and repair information for the offered phone.',
      },
    ],
    variants: {
      128: {
        meta: 'See the refurbished iPhone 12 Pro Max 128GB price in Nigeria. Compare its large screen, storage limits and exact unit with the smaller Pro.',
        summary:
          'The lowest listed capacity for the large screen and Max camera hardware; check your media use first.',
        overview:
          'The refurbished iPhone 12 Pro Max 128GB combines the 6.7-inch display with the Max’s larger main-camera sensor, sensor-shift stabilisation and 2.5x telephoto view. It is the lower-capacity route into this model, not a reduced-camera edition. It makes most sense when you want screen space for reading, video or photo review but keep a moderate amount of content on the device.\n\nA large screen can encourage more downloads, so check capacity separately from display size. Count your existing photo library, WhatsApp media, apps and offline films before choosing 128GB. If you are already near that limit, compare the 256GB Max or a smaller Pro with more storage. The smaller phone may also be easier to carry: extra screen space has a size and weight cost every day. Apple’s optical zoom-range terminology should not be mistaken for a 5x telephoto lens; the Max’s telephoto view is 2.5x from the main camera.\n\nThis listing is sourced from China after ordering. The displayed Naira price includes delivery to a Nigerian address. Confirm the exact refurbished unit’s battery, display, camera focus and stabilisation, Face ID, Lightning charging and repair history. Ask about colour, SIM configuration, carrier compatibility and Activation Lock before payment. A supplier listing does not establish UK provenance or local stock on hand.',
        decision:
          'Choose 128GB when the Max’s screen and camera differences are useful but you have a modest local library. Compare a 256GB Max before accepting a storage compromise for the larger display.',
        checks: [
          'Measure current local storage and consider whether a smaller Pro with more capacity is the better trade.',
          'Request battery, display, focus, stabilisation, Face ID and charging checks on the offered Max.',
          'Confirm colour, regional SIM version, Nigerian carrier support, repairs and Activation Lock.',
        ],
      },
      256: {
        meta: 'Check the refurbished iPhone 12 Pro Max 256GB price in Nigeria. Compare the same-capacity Pro and decide whether the larger body is worthwhile.',
        summary:
          'More capacity for a mixed photo, work and download library, with the same Max camera system.',
        overview:
          'The iPhone 12 Pro Max 256GB is for a buyer who will use its 6.7-inch viewing area and wants more local storage than the 128GB entry option. The extra capacity can help with offline downloads, work documents and a growing photo library. It does not add a different processor, longer telephoto lens or a better main camera than the other storage versions of the 12 Pro Max.\n\nCompare two price gaps before choosing: the step from the 128GB Max to this 256GB version, and the step from a 256GB smaller Pro to the Max. The first buys capacity; the second buys the larger body and Max camera differences. If you mainly stream and send messages, the lower-capacity Max may be enough. If your files already occupy much of 256GB, check 512GB rather than planning on constant deletion. Keep a backup whatever capacity you select.\n\nSure Imports sources this phone from China on order and includes Nigeria doorstep delivery in the displayed shop price. Availability and the exact supplier unit need confirmation. Check battery health and charging, screen response, camera focus and stabilisation, Face ID and prior repairs. Confirm the available colour, regional physical SIM/eSIM setup, Nigerian carrier compatibility and account-lock status. Storage alone is not evidence of a device’s cosmetic grade, past ownership or remaining battery life.',
        decision:
          'Choose 256GB when 128GB is restrictive and you want the larger Max format. Compare the same-capacity smaller Pro to make the model premium visible, and 512GB only if your library needs it.',
        checks: [
          'Separate the storage-upgrade cost from the price premium over a 256GB smaller Pro.',
          'Check battery, display, cameras, Face ID, charging and repair history on the actual device.',
          'Confirm available colour, SIM/eSIM arrangement, network compatibility and account-lock status.',
        ],
      },
      512: {
        meta: 'Compare the refurbished iPhone 12 Pro Max 512GB price in Nigeria with 256GB. Check whether its local capacity and large screen fit your needs.',
        summary:
          'Large-screen viewing plus the highest listed capacity for substantial original media and offline files.',
        overview:
          'The iPhone 12 Pro Max 512GB combines the large 6.7-inch display with the highest storage capacity in this model family. It is a specific choice for someone who keeps substantial video, original photos, downloaded media or project files locally and wants space to review them on the phone. Its Max camera hardware is shared with the 128GB and 256GB versions; capacity is not an optical-zoom or performance upgrade.\n\nStart with the live 256GB-to-512GB price difference and the space your current files occupy. More capacity is useful when connectivity is unreliable or moving files frequently disrupts your work. It is less useful when your library is small and most media is streamed. A 512GB smaller Pro is also worth comparing if local storage matters more than screen size. Choose the body you can comfortably carry, and do not treat a large capacity as proof of a healthier battery or a more lightly used phone.\n\nThis refurbished variant is procured from China after ordering. The displayed Naira price includes delivery to your address in Nigeria, with supplier availability confirmed for the exact unit. Ask for battery-health, display, Face ID, Lightning charging and camera tests, including focus and stabilisation. Check cosmetic grade, repair history, regional SIM setup, Nigerian network compatibility and Activation Lock. Keep a separate backup of important files; the larger storage cannot protect them if the phone is lost or damaged.',
        decision:
          'Choose 512GB for a substantial measured local-storage need and a preference for the Max’s viewing area. Compare the 256GB Max and 512GB smaller Pro before paying for both size and capacity.',
        checks: [
          'Check the price step from 256GB and the same-capacity smaller Pro against your actual library.',
          'Confirm battery health, display condition, camera focus/stabilisation, Face ID and charging.',
          'Ask about cosmetic grade, repairs, regional SIM/network support and Activation Lock.',
        ],
      },
    },
  },
};

export function iphone12ProStorage(name: string | null | undefined) {
  return Number(
    name?.match(/^iPhone 12 Pro(?: Max)?\s+(128|256|512)GB\b/i)?.[1] || 0,
  );
}

export function iphone12ProGuideForName(name: string | null | undefined) {
  if (!iphone12ProStorage(name)) return undefined;
  return iphone12ProGuides[
    /^iPhone 12 Pro Max\s/i.test(name || '')
      ? 'iphone-12-pro-max'
      : 'iphone-12-pro'
  ];
}

type ListedPhone = {
  productName: string | null;
  productPrice: number | null;
  productStatus: string | null;
};

export function iphone12ProListedVariants<T extends ListedPhone>(
  products: T[],
  slug: string,
) {
  return products
    .filter(
      (product) =>
        iphone12ProGuideForName(product.productName)?.slug === slug &&
        Number(product.productPrice) > 0 &&
        ['', 'available'].includes(
          (product.productStatus || '').trim().toLowerCase(),
        ),
    )
    .sort(
      (a, b) =>
        iphone12ProStorage(a.productName) - iphone12ProStorage(b.productName),
    );
}

export function iphone12ProPriceData<T extends ListedPhone>(
  products: T[],
  slug: string,
) {
  const variants = iphone12ProListedVariants(products, slug);
  const prices = variants.map((product) => Number(product.productPrice));
  const pro = iphone12ProListedVariants(products, 'iphone-12-pro');
  const max = iphone12ProListedVariants(products, 'iphone-12-pro-max');
  return {
    variants,
    low: prices.length ? Math.min(...prices) : null,
    high: prices.length ? Math.max(...prices) : null,
    comparison: [128, 256, 512].map((storage) => {
      const proVariant = pro.find(
        (product) => iphone12ProStorage(product.productName) === storage,
      );
      const maxVariant = max.find(
        (product) => iphone12ProStorage(product.productName) === storage,
      );
      return {
        storage,
        pro: proVariant,
        max: maxVariant,
        difference:
          proVariant && maxVariant
            ? maxVariant.productPrice! - proVariant.productPrice!
            : null,
      };
    }),
  };
}
