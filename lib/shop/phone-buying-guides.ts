import { morePhoneBuyingGuides } from './phone-buying-guides-more.ts';

export type BuyingGuideVariant = { summary: string; paragraphs: string[] };
export type PhoneBuyingGuide = {
  model: string;
  source: string;
  variantsAnchor: string;
  intro: string;
  whyHeading: string;
  why: string[];
  everydayHeading: string;
  everyday: string[];
  comparisonHeading: string;
  otherModel: string;
  otherPath: string;
  comparison: string[];
  variants: Record<number, BuyingGuideVariant>;
  faqs: { question: string; answer: string }[];
};

export const phoneBuyingGuides: Record<string, PhoneBuyingGuide> = {
  ...morePhoneBuyingGuides,
  'iphone-12-pro': {
    model: 'iPhone 12 Pro',
    source: 'https://support.apple.com/en-us/111875',
    variantsAnchor: 'model-variants',
    intro:
      'Enjoy the Pro camera experience in a phone that is comfortable to carry. Our refurbished iPhone 12 Pro brings a 6.1-inch OLED display, three rear cameras and a stainless-steel design together. Choose your storage below and order directly from Sure Imports, with delivery to your Nigerian address included.',
    whyHeading: 'A smaller Pro with three useful camera views',
    why: [
      'The appeal of the 12 Pro starts with its size. A 6.1-inch screen gives messages, photographs and video a clear view without asking you to carry the larger Pro Max. It is an easy size to make part of your day, from a quick reply while out to reading and browsing at home.',
      'The dedicated 2x telephoto camera gives you another way to frame portraits and details. Use the main camera for everyday photographs, ultra-wide for a group or a room, and telephoto when a tighter composition works better. LiDAR adds depth-sensing capability to the Pro camera system.',
      'A14 Bionic powers the experience, with Face ID for convenient authentication and MagSafe support for compatible magnetic charging accessories. The OLED screen makes text and images sharp, while the stainless-steel design gives the phone the familiar feel of this Pro generation.',
    ],
    everydayHeading: 'Useful for your camera roll and your working day',
    everyday: [
      'A phone often becomes the camera you use for everything: a family photograph, a product for your business, a receipt or a document someone needs quickly. The 12 Pro’s different lenses help you choose the view that suits the task. Its smaller body is useful when you want those camera options without a large handset.',
      'Think of storage as space for the way you already use your phone. WhatsApp media, original photos and offline video all share it with your applications. Choose the capacity that leaves room for new files, and keep a separate backup for the things you cannot replace. We can help you choose between the capacities we offer.',
    ],
    comparisonHeading:
      '12 Pro or 12 Pro Max: choose the size and camera setup you prefer',
    otherModel: 'iPhone 12 Pro Max',
    otherPath: '/shop/phones/iphone-12-pro-max',
    comparison: [
      'Choose the 12 Pro for its more manageable 6.1-inch body. Choose the Pro Max when you would enjoy a 6.7-inch screen for films, reading or reviewing work. The Max is also heavier: Apple lists 228g before a case, compared with 189g for the smaller Pro.',
      'There is a camera distinction as well as a size distinction. The Pro Max has sensor-shift stabilisation on its main camera and 2.5x telephoto zoom in; the smaller Pro has a 2x telephoto lens. The Max’s advertised 5x optical zoom range spans ultra-wide to telephoto; it is not a dedicated 5x telephoto lens.',
      'Use the matching-storage prices below to see the current step between the two models. A 256GB Pro and a 128GB Pro Max answer different needs: one gives you more local file space, the other a larger screen. If the smaller format is what you enjoy using, the 12 Pro gives you a clear reason to stay with it.',
    ],
    variants: {
      128: {
        summary:
          'Pro cameras in the smaller body, with storage for an everyday app and photo collection.',
        paragraphs: [
          'Our 128GB iPhone 12 Pro is a useful starting point if your local files are modest. You get the same OLED display, A14 Bionic and three rear cameras as the higher capacities. Streaming entertainment and backing up older photographs can make this a comfortable fit.',
          'Choose it for the Pro hardware and convenient size when you do not need a large offline library. If your present phone is already close to 128GB, the 256GB version gives you more room to carry forward your files.',
        ],
      },
      256: {
        summary:
          'A balanced capacity for photographs, work files and downloads in a 6.1-inch Pro.',
        paragraphs: [
          'The 256GB version gives personal and work files useful room together. Keep more original photos, WhatsApp attachments and downloaded content on the phone, with less frequent clearing of folders.',
          'This is a good capacity to consider when you want to keep the smaller Pro for several years and expect your library to grow. The camera and processor stay the same; the extra space is what makes everyday file management easier.',
        ],
      },
      512: {
        summary:
          'More local room for a substantial photo or video library without a Max-size phone.',
        paragraphs: [
          'Choose 512GB when the phone is carrying a substantial collection of photos, recordings or project files. It gives you more freedom to keep content available offline in the smaller 12 Pro body.',
          'You still get the 6.1-inch display and 2x telephoto camera. This capacity is about keeping more of your work and memories close, so it is particularly useful when you already know that 256GB would feel restrictive.',
        ],
      },
    },
    faqs: [
      {
        question: 'Is the iPhone 12 Pro we supply fully unlocked?',
        answer:
          'Yes. Our iPhone 12 Pro phones are fully unlocked and work with Nigerian mobile networks. Tell us if you have a particular physical SIM or eSIM preference so we can help you choose the configuration you want.',
      },
      {
        question: 'Does 512GB improve the 12 Pro camera?',
        answer:
          'All three capacities share the same 12 Pro camera system. The larger capacity gives photographs and recordings more room on the device. Choose your capacity around the files you want to keep, and choose Pro versus Pro Max around the body and camera differences.',
      },
      {
        question: 'Are these new phones or refurbished phones?',
        answer:
          'These are our refurbished iPhone 12 Pro offers. We sell them directly, source your order from China and deliver to your address in Nigeria. The displayed price includes that delivery, with a complimentary case and screen protector for your phone.',
      },
    ],
  },
  'iphone-12-pro-max': {
    model: 'iPhone 12 Pro Max',
    source: 'https://support.apple.com/en-us/111874',
    variantsAnchor: 'model-variants',
    intro:
      'Give your photographs, films and everyday reading a larger screen. Our refurbished iPhone 12 Pro Max combines a 6.7-inch OLED display with the Max camera hardware and a choice of storage capacities. We supply it fully unlocked for Nigerian networks and deliver your order to your door.',
    whyHeading: 'More screen space and the Max camera hardware',
    why: [
      'The 6.7-inch Super Retina XDR display is the first reason to choose this phone. There is more room to read a long message, review a photograph or follow a video. If your phone is the screen you use most throughout the day, that extra viewing area can be a worthwhile part of the purchase.',
      'The main camera uses sensor-shift optical stabilisation, and the dedicated telephoto lens gives 2.5x zoom in from the main-camera view. Together with the ultra-wide camera and LiDAR, that gives you several useful ways to frame a scene. These are model features you get at every storage capacity.',
      'A14 Bionic, Face ID and MagSafe support round out the everyday experience. This is a substantial phone at 228g before a case. Choose it if you enjoy a larger handset and want the display to be part of how you work, photograph and relax.',
    ],
    everydayHeading: 'A comfortable place to review what you have captured',
    everyday: [
      'A larger view is useful after the picture has been taken, too. You can check a product photograph, read a document someone sent or go through travel photos without reaching for another screen. The Max works particularly well for customers who enjoy doing those tasks on the phone itself.',
      'Pair the display with the storage your content needs. Occasional photography and streaming can fit a smaller capacity, while original video, offline entertainment and large work folders benefit from more room. A backup remains useful at every capacity; storage and a backup solve different problems.',
    ],
    comparisonHeading: 'A larger Max or a smaller 12 Pro?',
    otherModel: 'iPhone 12 Pro',
    otherPath: '/shop/phones/iphone-12-pro',
    comparison: [
      'Our smaller 12 Pro has a 6.1-inch screen and is easier to accommodate if you prefer a compact phone. The Max’s 6.7-inch display is more inviting for longer viewing. Both use A14 Bionic and offer 128GB, 256GB and 512GB, so you can choose size separately from capacity.',
      'The Max adds its different main-camera sensor and sensor-shift stabilisation, with a 2.5x telephoto lens instead of the smaller Pro’s 2x lens. Its 5x optical zoom range is measured across the camera system; the dedicated lens is not a 5x telephoto camera.',
      'The live price table pairs equal storage sizes, so the difference is easy to see. Choose the body you will enjoy carrying and using, then select the space you need. For more local files in a smaller handset, a higher-capacity 12 Pro is another option in our shop.',
    ],
    variants: {
      128: {
        summary:
          'The large OLED display and Max cameras with a moderate amount of local storage.',
        paragraphs: [
          'The 128GB Pro Max gives you the big-screen experience without choosing a large storage drive. It works well for everyday applications, regular photographs and customers who mostly stream films and music.',
          'All the Max camera features are here, including sensor-shift stabilisation and the 2.5x telephoto lens. This version is a useful fit when your main reason for moving up is the 6.7-inch display.',
        ],
      },
      256: {
        summary:
          'More room for the photographs and downloads you enjoy on the 6.7-inch screen.',
        paragraphs: [
          'Our 256GB configuration balances the Max display with useful local capacity. Keep a growing camera roll, personal files and offline entertainment together, particularly if the phone travels with you for work or holidays.',
          'It is an appealing middle option when 128GB would need regular housekeeping but a much larger archive is unnecessary. You get the same A14 Bionic and Max cameras as the other capacities.',
        ],
      },
      512: {
        summary:
          'The larger display paired with space for a substantial offline library.',
        paragraphs: [
          'Choose 512GB when your phone is carrying plenty of original photography, video or downloaded content. The larger local capacity means you can keep more available without a connection, with a 6.7-inch screen to enjoy it.',
          'This is a useful configuration for customers who know their files already take up a lot of space. The camera hardware stays the same as the smaller capacities; what changes is how much you can keep alongside your applications.',
        ],
      },
    },
    faqs: [
      {
        question: 'Will this iPhone 12 Pro Max work with my Nigerian line?',
        answer:
          'Yes. We ship fully unlocked phones that work with Nigerian mobile networks. If you use two lines or prefer a particular physical SIM/eSIM setup, let us know and we can help you choose the right configuration.',
      },
      {
        question: 'Does the Pro Max have a dedicated 5x telephoto lens?',
        answer:
          'Its telephoto lens gives 2.5x zoom in from the main camera. Apple’s 5x optical zoom range covers the span from ultra-wide to telephoto. That distinction is useful when choosing a phone for a particular type of photography.',
      },
      {
        question:
          'Can I buy the larger capacity without changing the screen size?',
        answer:
          'Yes. Our 128GB, 256GB and 512GB iPhone 12 Pro Max offers all use the same 6.7-inch format. Choose more capacity for your files; choose between Pro and Pro Max for the body size and camera differences.',
      },
    ],
  },
  'iphone-13': {
    model: 'iPhone 13',
    source: 'https://support.apple.com/en-us/111872',
    variantsAnchor: 'iphone-13-variants',
    intro:
      'Our iPhone 13 is an easy everyday choice: a comfortable 6.1-inch OLED screen, A15 Bionic and a capable dual-camera system. Choose 128GB or 256GB from our refurbished offers, supplied fully unlocked for Nigerian networks. We handle sourcing and delivery so you can order your next iPhone directly from us.',
    whyHeading: 'An everyday iPhone with a camera you will use',
    why: [
      'The iPhone 13 is a useful size for the things a phone does most often. Messages, browsing and photographs are clear on the Super Retina XDR display, while the 6.1-inch body is comfortable to carry. It gives you an OLED iPhone experience without the size of a Max model.',
      'The two 12MP rear cameras give you main and ultra-wide views. Sensor-shift stabilisation on the main camera supports handheld shooting, and Cinematic mode adds a creative focus effect to 1080p video. You can use the same phone for everyday memories and simple content for your business.',
      'A15 Bionic powers your applications, with Face ID for convenient sign-in and Lightning for charging. The phone supports MagSafe accessories as well. If you already use Lightning accessories, that familiar connection can make the move to this model straightforward.',
    ],
    everydayHeading: 'Choose capacity for the way you keep your files',
    everyday: [
      'Your next phone needs room for more than its camera roll. Applications, WhatsApp attachments, downloaded music and work documents all use the same storage. The difference between our 128GB and 256GB offers is how much of that content you can keep locally; both share the iPhone 13 screen, processor and cameras.',
      'If you enjoy recording occasions or keep plenty of family photographs, 256GB leaves more room for the collection to grow. If your regular routine is messaging, streaming and backing up older photos, 128GB can be a comfortable choice. Our team can help you select the version that suits how you actually use a phone.',
    ],
    comparisonHeading: 'iPhone 13 or iPhone 14 for your next order?',
    otherModel: 'iPhone 14',
    otherPath: '/shop/phone-prices#iphone-14',
    comparison: [
      'Both models have a 6.1-inch OLED display and an A15-series chip. The iPhone 13 has a lot to offer for daily communication, entertainment and photography. The standard iPhone 14 adds Photonic Engine image processing, autofocus on the front camera and Action mode for handheld video.',
      'The 14’s additions are useful if you often take selfies or record moving scenes. For a customer whose priorities are a clear screen, everyday photographs and comfortable handling, the iPhone 13 remains an appealing option in our shop.',
      'Compare equal capacities in the live table before you decide how to spend the difference. You may prefer extra local storage in the iPhone 13, or the front-camera and video additions in the iPhone 14. Both choices are available through Sure Imports with our Nigerian network assurance.',
    ],
    variants: {
      128: {
        summary:
          'A practical everyday iPhone for regular apps, photos and streaming.',
        paragraphs: [
          'Our 128GB iPhone 13 is a straightforward choice for a moderate local library. Keep the applications and photographs you use often, with streaming and backups helping you manage larger collections.',
          'You still get A15 Bionic, the OLED display and sensor-shift stabilisation on the main camera. Choose this capacity when the everyday iPhone experience is your priority and 128GB gives you room to grow.',
        ],
      },
      256: {
        summary:
          'Extra local space for a growing camera roll, downloads and work files.',
        paragraphs: [
          'The 256GB version is useful when you want more of your content available on the device. Photographs, family videos, larger apps and offline files can stay together with less frequent clearing of folders.',
          'It is the same comfortable 6.1-inch iPhone 13, with more space around your daily use. Choose it when you expect your library to grow or regularly take content away from a dependable connection.',
        ],
      },
    },
    faqs: [
      {
        question: 'Is our iPhone 13 ready to use on Nigerian networks?',
        answer:
          'Yes. We supply the iPhone 13 fully unlocked and compatible with Nigerian mobile networks. You do not need to arrange an overseas carrier unlock. Our team can help with your physical SIM or eSIM preference when choosing the configuration.',
      },
      {
        question: 'What changes between 128GB and 256GB?',
        answer:
          'The amount of local storage changes. Both versions retain the 6.1-inch OLED display, A15 Bionic and dual rear cameras. Choose 256GB to keep more files, or 128GB when your storage needs are lighter.',
      },
      {
        question: 'Can the iPhone 13 record ordinary 4K video?',
        answer:
          'Yes. Ordinary 4K video recording is available on the iPhone 13. Cinematic mode on this model is a separate option at 1080p. If you record frequently, the 256GB version gives those files more local space.',
      },
    ],
  },
  'iphone-14-pro-max': {
    model: 'iPhone 14 Pro Max',
    source: 'https://support.apple.com/en-us/111846',
    variantsAnchor: 'variants',
    intro:
      'Give your photography and everyday viewing a bigger screen with our iPhone 14 Pro Max. The 6.7-inch ProMotion display, 48MP main camera and Dynamic Island make this a rewarding large iPhone to own. Choose your refurbished storage option below; we supply every phone fully unlocked for use in Nigeria.',
    whyHeading: 'A large Pro screen and a detailed main camera',
    why: [
      'The 6.7-inch display is useful well beyond watching films. You have room to read documents, review photographs and work through messages without a cramped view. ProMotion adapts refresh rates up to 120Hz, making supported scrolling and animation feel fluid.',
      'A 48MP main camera is joined by ultra-wide and dedicated 3x telephoto cameras. Take a wider view of a place, frame a portrait more closely or capture detail for a product photograph. Those camera options are present across the storage capacities we offer.',
      'A16 Bionic powers the model, while Dynamic Island keeps supported alerts and live activities visible as you use other applications. This generation uses Lightning for charging. It is an appealing combination if you want the larger Pro format and enjoy using your phone for both photographs and daily tasks.',
    ],
    everydayHeading: 'Storage matters when the phone is also your camera',
    everyday: [
      'The photographs and recordings you keep are what make the capacity decision important. Everyday photos and occasional clips can fit a smaller library, while regular 4K recording, offline entertainment and larger project files benefit from more space. The screen and processor remain the same as you move up in capacity.',
      'There is one specific video difference to know. The 128GB model records ProRes at up to 1080p and 30 frames per second. The 256GB and 512GB versions support ProRes up to 4K at 30 frames per second. Ordinary 4K recording is separate and is supported on the 128GB model too. Pick the capacity around the format you intend to use.',
    ],
    comparisonHeading: '14 Pro Max or the smaller 14 Pro?',
    otherModel: 'iPhone 14 Pro',
    otherPath: '/shop/phones/iphone-14-pro',
    comparison: [
      'Our 14 Pro gives you the A16 Bionic, 48MP main camera and ProMotion experience in a smaller 6.1-inch body. The Pro Max is the choice when you want the viewing area to be part of the upgrade. You can keep the camera features you enjoy and choose the size that feels right for daily use.',
      'The equal-storage prices below make that decision easier. A capacity upgrade and a larger handset are separate ways to spend your budget. Choose the Max for the screen, then give its camera the file space that matches your habits.',
      'If USB-C is part of your next charging setup, our standard iPhone 15 offers another route. It has a 48MP main camera and USB-C in a 6.1-inch format; the 14 Pro Max brings the larger ProMotion display and a dedicated telephoto camera. The useful choice is the feature set you will enjoy using.',
    ],
    variants: {
      128: {
        summary:
          'The full Max screen and camera system for a moderate local media collection.',
        paragraphs: [
          'Choose the 128GB version for the large display, regular photography and everyday applications. It is a useful fit when you back up older files or mostly stream entertainment.',
            'For creators, its ProRes limit is 1080p at 30 frames per second. You can still record ordinary 4K video. If 4K ProRes is part of your work, the 256GB or 512GB version is the capacity to choose.',
        ],
      },
      256: {
        summary: 'More room for photographs and video, with 4K ProRes support.',
        paragraphs: [
          'The 256GB Pro Max gives recordings, applications and work files useful space together. It is an appealing middle option for a camera roll that keeps growing.',
          'This capacity supports ProRes up to 4K at 30 frames per second. ProRes files can be large, so a routine for moving completed projects to a backup helps you keep room for the next recording.',
        ],
      },
      512: {
        summary:
          'Space for a larger library of original photos, recordings and offline content.',
        paragraphs: [
          'Our 512GB version is useful when your phone holds a substantial local collection. Keep more photos, 4K footage and downloaded entertainment available without a connection.',
          'You get 4K ProRes support at up to 30 frames per second and the same Max camera system as the other capacities. Choose this option when you already know you will make use of the additional file space.',
        ],
      },
    },
    faqs: [
      {
        question: 'Will our iPhone 14 Pro Max work in Nigeria?',
        answer:
          'Yes. The phones we ship are fully unlocked and work with Nigerian mobile networks. If you have a particular physical SIM or eSIM requirement, our team can help you choose that configuration; network unlocking is already part of what we supply.',
      },
      {
        question: 'Can I record 4K video on the 128GB model?',
        answer:
          'Yes, ordinary 4K video is supported. The 1080p limit applies specifically to ProRes recording on the 128GB version. For 4K ProRes at up to 30 frames per second, choose 256GB or 512GB.',
      },
      {
        question: 'Does 512GB give me a better camera than 256GB?',
        answer:
          'Both share the same model camera hardware. The larger capacity lets you keep more photos and recordings locally. It is useful when your library needs the space, while the 256GB version remains a practical choice for a smaller collection.',
      },
    ],
  },
};
