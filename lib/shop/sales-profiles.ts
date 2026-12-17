/** Seller-written benefits, separate from the comparison guides. No unit-level promises. */
export type SalesProfile = {
  benefits: readonly string[];
  specifications: readonly string[];
};

export const phoneSalesProfiles: Record<string, SalesProfile> = {
  'iPhone 12': {
    benefits: [
      '6.1-inch OLED screen for crisp messages, photos and videos',
      'A14 Bionic power for your daily apps and entertainment',
      'Main and ultra-wide cameras for portraits, groups and wider scenes',
      'MagSafe support for compatible magnetic charging accessories',
    ],
    specifications: [
      'Display: 6.1-inch Super Retina XDR OLED',
      'Processor: Apple A14 Bionic',
      'Rear cameras: 12MP main and 12MP ultra-wide',
      'Charging connector: Lightning',
    ],
  },
  'iPhone 12 Pro': {
    benefits: [
      'Three rear cameras give you more ways to frame your subject',
      '2x telephoto camera brings portraits and details closer',
      'LiDAR supports depth sensing and low-light portrait photography',
      '6.1-inch OLED display balances viewing space with easy handling',
    ],
    specifications: [
      'Display: 6.1-inch Super Retina XDR OLED',
      'Processor: Apple A14 Bionic',
      'Rear cameras: 12MP main, ultra-wide and telephoto',
      'Telephoto: 2x optical zoom in',
      'Charging connector: Lightning',
    ],
  },
  'iPhone 12 Pro Max': {
    benefits: [
      'Large 6.7-inch OLED screen for watching, reading and editing',
      '2.5x telephoto camera for closer framing',
      'Sensor-shift main-camera stabilisation for steadier shooting',
      'A14 Bionic chip supports everyday work and entertainment',
    ],
    specifications: [
      'Display: 6.7-inch Super Retina XDR OLED',
      'Processor: Apple A14 Bionic',
      'Rear cameras: 12MP main, ultra-wide and telephoto',
      'Main camera stabilisation: sensor-shift optical image stabilisation',
      'Charging connector: Lightning',
    ],
  },
  'iPhone 13': {
    benefits: [
      'A15 Bionic chip for responsive everyday use',
      'Dual cameras with sensor-shift stabilisation on the main camera',
      'Cinematic mode adds a creative focus effect to video',
      '6.1-inch OLED screen for vivid viewing without a Max-size body',
    ],
    specifications: [
      'Display: 6.1-inch Super Retina XDR OLED',
      'Processor: Apple A15 Bionic',
      'Rear cameras: 12MP main and 12MP ultra-wide',
      'Video: Cinematic mode at 1080p',
      'Charging connector: Lightning',
    ],
  },
  'iPhone 13 Pro': {
    benefits: [
      'ProMotion adapts the display refresh rate up to 120Hz',
      '3x telephoto camera gives portraits and details extra reach',
      'Macro photography opens up a closer view of small subjects',
      'A15 Bionic chip powers work, entertainment and creative apps',
    ],
    specifications: [
      'Display: 6.1-inch Super Retina XDR OLED with ProMotion',
      'Processor: Apple A15 Bionic',
      'Rear cameras: 12MP main, ultra-wide and telephoto',
      'Telephoto: 3x optical zoom in',
      'Charging connector: Lightning',
    ],
  },
  'iPhone 13 Pro Max': {
    benefits: [
      '6.7-inch ProMotion screen for spacious, fluid viewing',
      'Triple cameras include a dedicated 3x telephoto lens',
      'Macro photography brings out details in small subjects',
      'A15 Bionic performance for your daily apps and creative work',
    ],
    specifications: [
      'Display: 6.7-inch Super Retina XDR OLED with ProMotion',
      'Processor: Apple A15 Bionic',
      'Rear cameras: 12MP main, ultra-wide and telephoto',
      'Telephoto: 3x optical zoom in',
      'Charging connector: Lightning',
    ],
  },
  'iPhone 14': {
    benefits: [
      'Autofocus front camera for selfies and video calls',
      'Action mode helps steady handheld video',
      '6.1-inch OLED display for sharp, colourful viewing',
      'A15 Bionic chip handles your everyday apps',
    ],
    specifications: [
      'Display: 6.1-inch Super Retina XDR OLED',
      'Processor: Apple A15 Bionic',
      'Rear cameras: 12MP main and 12MP ultra-wide',
      'Front camera: 12MP with autofocus',
      'Charging connector: Lightning',
    ],
  },
  'iPhone 14 Plus': {
    benefits: [
      '6.7-inch OLED display gives your content more room',
      'Dual rear cameras for everyday photos and wider scenes',
      'Autofocus front camera for clear framing on calls',
      'Action mode supports steadier handheld video',
    ],
    specifications: [
      'Display: 6.7-inch Super Retina XDR OLED',
      'Processor: Apple A15 Bionic',
      'Rear cameras: 12MP main and 12MP ultra-wide',
      'Front camera: 12MP with autofocus',
      'Charging connector: Lightning',
    ],
  },
  'iPhone 14 Pro': {
    benefits: [
      '48MP main camera for detailed photos and creative flexibility',
      'ProMotion display with refresh rates up to 120Hz',
      'Dynamic Island for supported alerts and live activities',
      'Dedicated 3x telephoto camera for closer framing',
    ],
    specifications: [
      'Display: 6.1-inch Super Retina XDR OLED with ProMotion',
      'Processor: Apple A16 Bionic',
      'Rear cameras: 48MP main, 12MP ultra-wide and 12MP telephoto',
      'Telephoto: 3x optical zoom in',
      'Charging connector: Lightning',
    ],
  },
  'iPhone 14 Pro Max': {
    benefits: [
      '6.7-inch ProMotion display for immersive viewing and fluid scrolling',
      '48MP main camera for detailed photography',
      '3x telephoto camera for portraits and tighter compositions',
      'Dynamic Island keeps supported activities visible while you use other apps',
    ],
    specifications: [
      'Display: 6.7-inch Super Retina XDR OLED with ProMotion',
      'Processor: Apple A16 Bionic',
      'Rear cameras: 48MP main, 12MP ultra-wide and 12MP telephoto',
      'Telephoto: 3x optical zoom in',
      'Charging connector: Lightning',
    ],
  },
  'iPhone 15': {
    benefits: [
      '48MP main camera with a 2x framing option',
      'USB-C connector for charging and compatible accessories',
      'Dynamic Island for supported alerts and activities',
      'A16 Bionic chip for everyday performance',
    ],
    specifications: [
      'Display: 6.1-inch Super Retina XDR OLED',
      'Processor: Apple A16 Bionic',
      'Rear cameras: 48MP main and 12MP ultra-wide',
      'Charging connector: USB-C',
    ],
  },
  'iPhone 15 Plus': {
    benefits: [
      '6.7-inch OLED display for a larger view of your content',
      '48MP main camera with a 2x framing option',
      'USB-C charging and accessory connection',
      'Dynamic Island for supported live activities',
    ],
    specifications: [
      'Display: 6.7-inch Super Retina XDR OLED',
      'Processor: Apple A16 Bionic',
      'Rear cameras: 48MP main and 12MP ultra-wide',
      'Charging connector: USB-C',
    ],
  },
  'iPhone 15 Pro': {
    benefits: [
      'Titanium design with a compact 6.1-inch ProMotion display',
      'A17 Pro chip for demanding apps and supported games',
      'Action button gives you a shortcut to a chosen function',
      'Dedicated 3x telephoto camera adds photographic reach',
    ],
    specifications: [
      'Display: 6.1-inch Super Retina XDR OLED with ProMotion',
      'Processor: Apple A17 Pro',
      'Rear cameras: 48MP main, 12MP ultra-wide and 12MP telephoto',
      'Charging connector: USB-C',
    ],
  },
  'iPhone 15 Pro Max': {
    benefits: [
      'Dedicated 5x telephoto camera for distant details',
      '6.7-inch ProMotion display for fluid, spacious viewing',
      'A17 Pro chip for creative apps and supported games',
      'Titanium design with a customisable Action button',
    ],
    specifications: [
      'Display: 6.7-inch Super Retina XDR OLED with ProMotion',
      'Processor: Apple A17 Pro',
      'Rear cameras: 48MP main, 12MP ultra-wide and 12MP telephoto',
      'Telephoto: 5x optical zoom in',
      'Charging connector: USB-C',
    ],
  },
  'iPhone 16': {
    benefits: [
      'Camera Control gives you direct access to camera functions',
      'Action button for your preferred shortcut',
      '48MP Fusion main camera for detailed everyday photography',
      'USB-C connection for charging and compatible accessories',
    ],
    specifications: [
      'Display: 6.1-inch Super Retina XDR OLED',
      'Processor: Apple A18',
      'Rear cameras: 48MP Fusion main and 12MP ultra-wide',
      'Controls: Action button and Camera Control',
      'Charging connector: USB-C',
    ],
  },
  'iPhone 16 Pro': {
    benefits: [
      '5x telephoto camera gives your photography more reach',
      '6.3-inch ProMotion display balances space and handling',
      '48MP ultra-wide camera for detailed wider scenes',
      'Camera Control and Action button keep useful tools close',
    ],
    specifications: [
      'Display: 6.3-inch Super Retina XDR OLED with ProMotion',
      'Processor: Apple A18 Pro',
      'Rear cameras: 48MP Fusion main, 48MP ultra-wide and 12MP telephoto',
      'Charging connector: USB-C',
    ],
  },
  'iPhone 16 Pro Max': {
    benefits: [
      'Expansive 6.9-inch ProMotion display',
      '5x telephoto camera for closer views of distant subjects',
      '48MP main and ultra-wide cameras for detailed capture',
      'Camera Control for direct access to camera functions',
    ],
    specifications: [
      'Display: 6.9-inch Super Retina XDR OLED with ProMotion',
      'Processor: Apple A18 Pro',
      'Rear cameras: 48MP Fusion main, 48MP ultra-wide and 12MP telephoto',
      'Charging connector: USB-C',
    ],
  },
  'iPhone 17': {
    benefits: [
      '6.3-inch ProMotion display for fluid viewing',
      'Dynamic Island keeps supported alerts and activities visible',
      'Convenient everyday size for work and entertainment',
      'USB-C connection for charging and compatible accessories',
    ],
    specifications: [
      'Display: 6.3-inch OLED with ProMotion',
      'Interface: Dynamic Island',
      'Charging connector: USB-C',
    ],
  },
  'iPhone 17 Pro': {
    benefits: [
      'Pro Fusion camera system for flexible photography',
      'Dedicated telephoto camera for closer compositions',
      '6.3-inch ProMotion display for fluid interaction',
      'USB-C connection for charging and accessories',
    ],
    specifications: [
      'Display: 6.3-inch OLED with ProMotion',
      'Rear cameras: Pro Fusion main, ultra-wide and telephoto',
      'Charging connector: USB-C',
    ],
  },
  'iPhone 17 Pro Max': {
    benefits: [
      '6.9-inch ProMotion display for immersive viewing',
      'Pro Fusion camera system for creative flexibility',
      'Dedicated telephoto camera brings subjects closer',
      'USB-C connection for charging and compatible accessories',
    ],
    specifications: [
      'Display: 6.9-inch OLED with ProMotion',
      'Rear cameras: Pro Fusion main, ultra-wide and telephoto',
      'Charging connector: USB-C',
    ],
  },
  'iPhone 18 Pro': {
    benefits: [
      'Variable-aperture main camera for creative control',
      'A20 Pro chip for apps and creative workflows',
      '6.3-inch ProMotion display for fluid viewing',
      'USB-C connection for charging and accessories',
    ],
    specifications: [
      'Display: 6.3-inch OLED with ProMotion',
      'Processor: Apple A20 Pro',
      'Main camera: 48MP Fusion Main with variable aperture',
      'Charging connector: USB-C',
    ],
  },
  'iPhone 18 Pro Max': {
    benefits: [
      '6.9-inch ProMotion display for a spacious creative workspace',
      'Variable-aperture main camera for control over light and depth',
      'A20 Pro chip supports your apps and creative work',
      'USB-C connection for charging and accessories',
    ],
    specifications: [
      'Display: 6.9-inch OLED with ProMotion',
      'Processor: Apple A20 Pro',
      'Main camera: 48MP Fusion Main with variable aperture',
      'Charging connector: USB-C',
    ],
  },
  'Google Pixel 7': {
    benefits: [
      'Main and ultra-wide cameras for everyday photos and wider scenes',
      'Google Tensor G2 chip for the Pixel experience',
      '6.3-inch OLED display for clear, colourful viewing',
      'USB-C charging fits a widely used accessory connection',
    ],
    specifications: [
      'Display: 6.3-inch OLED',
      'Processor: Google Tensor G2',
      'Rear cameras: main and ultra-wide',
      'Charging connector: USB-C',
    ],
  },
  'Google Pixel 7 Pro': {
    benefits: [
      '5x telephoto camera for distant subjects and tighter framing',
      'Large 6.7-inch LTPO OLED display',
      'Triple rear cameras for wide, ultra-wide and telephoto views',
      'Google Tensor G2 chip powers your daily Pixel experience',
    ],
    specifications: [
      'Display: 6.7-inch LTPO OLED',
      'Processor: Google Tensor G2',
      'Rear cameras: main, ultra-wide and 5x telephoto',
      'Charging connector: USB-C',
    ],
  },
  'Google Pixel 8': {
    benefits: [
      'Compact 6.2-inch OLED screen for comfortable everyday handling',
      'Google Tensor G3 chip powers apps and camera processing',
      'Main and ultra-wide cameras for flexible everyday framing',
      'USB-C charging and accessory connection',
    ],
    specifications: [
      'Display: 6.2-inch OLED',
      'Processor: Google Tensor G3',
      'Rear cameras: main and ultra-wide',
      'Charging connector: USB-C',
    ],
  },
  'Google Pixel 8 Pro': {
    benefits: [
      'Dedicated 5x telephoto camera for greater photographic reach',
      '6.7-inch LTPO OLED display for spacious viewing',
      'Three rear cameras give you more ways to capture a scene',
      'Google Tensor G3 chip for apps and camera processing',
    ],
    specifications: [
      'Display: 6.7-inch LTPO OLED',
      'Processor: Google Tensor G3',
      'Rear cameras: main, ultra-wide and 5x telephoto',
      'Charging connector: USB-C',
    ],
  },
  'Google Pixel 9': {
    benefits: [
      '6.3-inch OLED screen for work and entertainment',
      'Google Tensor G4 chip powers your everyday apps',
      'Main and ultra-wide cameras for flexible framing',
      'USB-C charging and compatible accessory connection',
    ],
    specifications: [
      'Display: 6.3-inch OLED',
      'Processor: Google Tensor G4',
      'Rear cameras: main and ultra-wide',
      'Charging connector: USB-C',
    ],
  },
  'Google Pixel 9 Pro': {
    benefits: [
      'Pro triple-camera system with dedicated 5x telephoto',
      '6.3-inch LTPO OLED display in a comfortable Pro size',
      'Google Tensor G4 chip for apps and camera processing',
      'USB-C charging and accessory connection',
    ],
    specifications: [
      'Display: 6.3-inch LTPO OLED',
      'Processor: Google Tensor G4',
      'Rear cameras: main, ultra-wide and 5x telephoto',
      'Charging connector: USB-C',
    ],
  },
  'Google Pixel 9 Pro XL': {
    benefits: [
      'Large 6.8-inch LTPO OLED screen for viewing and editing',
      'Dedicated 5x telephoto camera for closer framing',
      'Pro main and ultra-wide cameras expand your creative options',
      'Google Tensor G4 chip powers the experience',
    ],
    specifications: [
      'Display: 6.8-inch LTPO OLED',
      'Processor: Google Tensor G4',
      'Rear cameras: main, ultra-wide and 5x telephoto',
      'Charging connector: USB-C',
    ],
  },
  'Google Pixel 10': {
    benefits: [
      'Dedicated telephoto camera adds reach to your photography',
      '6.3-inch display balances viewing space with handling',
      'Multiple rear cameras give you flexible framing',
      'USB-C connection for charging and compatible accessories',
    ],
    specifications: [
      'Processor: Google Tensor G5',
      'Display: 6.3-inch',
      'Rear cameras: main, ultra-wide and telephoto',
      'Charging connector: USB-C',
    ],
  },
  'Google Pixel 10 Pro': {
    benefits: [
      'Pro triple-camera system for creative flexibility',
      '5x telephoto camera for distant details',
      '6.3-inch LTPO OLED display in a practical Pro size',
      'USB-C charging and accessory connection',
    ],
    specifications: [
      'Processor: Google Tensor G5',
      'Display: 6.3-inch LTPO OLED',
      'Rear cameras: Pro main, ultra-wide and 5x telephoto',
      'Charging connector: USB-C',
    ],
  },
  'Google Pixel 10 Pro XL': {
    benefits: [
      'Spacious 6.8-inch LTPO OLED screen',
      'Pro camera system for wide, ultra-wide and telephoto views',
      'Dedicated 5x telephoto camera adds photographic reach',
      'USB-C charging and compatible accessory connection',
    ],
    specifications: [
      'Processor: Google Tensor G5',
      'Display: 6.8-inch LTPO OLED',
      'Rear cameras: Pro main, ultra-wide and 5x telephoto',
      'Charging connector: USB-C',
    ],
  },
  'Samsung Galaxy S21 Ultra': {
    benefits: [
      '6.8-inch Dynamic AMOLED display for immersive viewing',
      'Multiple rear cameras for flexible photography',
      'S Pen support for compatible separately purchased pens',
      'USB-C connection for charging and accessories',
    ],
    specifications: [
      'Display: 6.8-inch Dynamic AMOLED',
      'Camera system: multiple rear cameras including telephoto',
      'S Pen: compatible; pen not built in or promised in this package',
      'Charging connector: USB-C',
    ],
  },
  'Samsung Galaxy S22 Ultra': {
    benefits: [
      'Built-in S Pen for notes, sketches and precise selection',
      '108MP main camera for detailed photography',
      'Separate 3x and 10x telephoto cameras for flexible reach',
      'Large 6.8-inch screen for content and productivity',
    ],
    specifications: [
      'Display: 6.8-inch Dynamic AMOLED',
      'Main camera: 108MP',
      'Telephoto cameras: 3x and 10x optical zoom',
      'Stylus: built-in S Pen',
      'Charging connector: USB-C',
    ],
  },
  'Samsung Galaxy S22+': {
    benefits: [
      '6.6-inch Dynamic AMOLED screen for colourful viewing',
      'Triple rear cameras add flexibility to everyday photography',
      'Dedicated telephoto camera for closer framing',
      'USB-C charging and accessory connection',
    ],
    specifications: [
      'Display: 6.6-inch Dynamic AMOLED',
      'Rear cameras: main, ultra-wide and telephoto',
      'Charging connector: USB-C',
    ],
  },
  'Samsung Galaxy S23 Ultra': {
    benefits: [
      '200MP main camera for detailed photography',
      'Built-in S Pen for handwriting and precise interaction',
      '6.8-inch display for work and entertainment',
      'Multiple rear cameras give you wider and closer views',
    ],
    specifications: [
      'Display: 6.8-inch Dynamic AMOLED',
      'Main camera: 200MP',
      'Stylus: built-in S Pen',
      'Charging connector: USB-C',
    ],
  },
  'Samsung Galaxy S24 Ultra': {
    benefits: [
      'Flat 6.8-inch display for viewing, writing and editing',
      'Built-in S Pen keeps handwritten ideas within reach',
      '200MP main camera for detailed photography',
      'Dedicated 5x optical telephoto camera for greater reach',
    ],
    specifications: [
      'Display: 6.8-inch Dynamic AMOLED 2X, up to 120Hz',
      'Main camera: 200MP',
      'Telephoto: 5x optical camera alongside a 3x optical camera',
      'Stylus: built-in S Pen',
      'Charging connector: USB-C',
    ],
  },
  'Samsung Galaxy S25 Ultra': {
    benefits: [
      '6.9-inch display for a spacious view of your day',
      'Built-in S Pen for writing and precise interaction',
      'Ultra multi-camera system for flexible photography',
      'USB-C connection for charging and compatible accessories',
    ],
    specifications: [
      'Display: 6.9-inch Dynamic AMOLED',
      'Camera system: Ultra main, ultra-wide and telephoto cameras',
      'Stylus: built-in S Pen',
      'Charging connector: USB-C',
    ],
  },
  'Samsung Galaxy Z Fold 3': {
    benefits: [
      'Foldable inner display gives documents and reading more room',
      'Cover screen handles quick tasks without opening the phone',
      'Supported multi-window apps help you work side by side',
      'Folding design gives you two ways to use one device',
    ],
    specifications: [
      'Inner display: 7.6-inch Dynamic AMOLED 2X',
      'Cover display: 6.2-inch',
      'Processor: Qualcomm Snapdragon 888',
      'Design: foldable smartphone with inner and cover displays',
      'Display use: cover-screen phone tasks and expanded inner-screen workspace',
      'Charging connector: USB-C',
    ],
  },
  'Samsung Galaxy Z Fold 4': {
    benefits: [
      'Large folding inner screen for reading and reviewing work',
      'Cover display for calls, messages and quick tasks',
      'Supported side-by-side apps for convenient multitasking',
      'USB-C connection for charging and accessories',
    ],
    specifications: [
      'Inner display: 7.6-inch Dynamic AMOLED 2X',
      'Cover display: 6.2-inch',
      'Processor: Qualcomm Snapdragon 8+ Gen 1',
      'Design: foldable smartphone with inner and cover displays',
      'App layout: supported multi-window operation',
      'Charging connector: USB-C',
    ],
  },
  'Samsung Galaxy Z Fold 5': {
    benefits: [
      'Expanded inner screen for documents and entertainment',
      'Cover screen for everyday phone use',
      'Supported multi-window layouts for working across apps',
      'Fold-away design for a larger workspace on the move',
    ],
    specifications: [
      'Inner display: 7.6-inch Dynamic AMOLED 2X',
      'Cover display: 6.2-inch',
      'Processor: Snapdragon 8 Gen 2 for Galaxy',
      'Design: foldable smartphone with inner and cover displays',
      'App layout: supported side-by-side app use',
      'Charging connector: USB-C',
    ],
  },
  'Samsung Galaxy Z Fold 6': {
    benefits: [
      '7.6-inch inner display gives your content more space',
      '6.3-inch cover screen for everyday phone tasks',
      'Supported multi-window apps for productive layouts',
      'USB-C connection for charging and accessories',
    ],
    specifications: [
      'Inner display: 7.6-inch',
      'Cover display: 6.3-inch',
      'Design: foldable smartphone',
      'Charging connector: USB-C',
    ],
  },
  'Samsung Galaxy Z Fold 7': {
    benefits: [
      '8.0-inch inner display for a generous workspace',
      '6.5-inch cover screen for convenient closed-phone use',
      'Supported side-by-side apps help you work across tasks',
      'Foldable design combines phone convenience with expanded viewing',
    ],
    specifications: [
      'Inner display: 8.0-inch',
      'Cover display: 6.5-inch',
      'Design: foldable smartphone',
      'Charging connector: USB-C',
    ],
  },
};
