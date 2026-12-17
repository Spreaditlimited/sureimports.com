import type { SalesProfile } from './sales-profiles';

/** Family benefits; RAM, SSD, CPU and graphics come from each audited listing. */
export const laptopSalesProfiles: Record<string, SalesProfile> = {
  'air-11-intel': {
    benefits: [
      'Compact 11.6-inch screen keeps your bag light on bulk',
      'Intel Core i5 processor for lighter everyday tasks',
      'SSD storage for responsive file access',
      'Familiar MacBook keyboard and trackpad layout',
    ],
    specifications: ['Display: 11.6-inch', 'Family: Intel MacBook Air'],
  },
  'air-13-intel': {
    benefits: [
      '13.3-inch screen gives documents and browsing comfortable space',
      'Slim MacBook Air design for carrying between home and work',
      'SSD storage for your apps and everyday files',
      'Intel Core i5 configuration for lighter productivity',
    ],
    specifications: ['Display: 13.3-inch', 'Family: Intel MacBook Air'],
  },
  'air-retina-intel': {
    benefits: [
      'Retina display brings crisp text and detail to your work',
      'Touch ID for convenient supported fingerprint authentication',
      'Slim aluminium body for working on the move',
      'SSD storage keeps your everyday files close',
    ],
    specifications: [
      'Display: 13.3-inch Retina',
      'Security: Touch ID',
      'Family: Intel MacBook Air',
    ],
  },
  'air-m1': {
    benefits: [
      'Apple M1 chip for everyday productivity and creative apps',
      'Fanless design for operation without fan noise',
      '13.3-inch Retina display for clear text and images',
      'Touch ID for convenient fingerprint sign-in',
    ],
    specifications: [
      'Display: 13.3-inch Retina',
      'Processor family: Apple M1',
      'Cooling: fanless',
      'Security: Touch ID',
    ],
  },
  'air-m2': {
    benefits: [
      'Apple M2 chip for everyday work and creative apps',
      '13.6-inch Liquid Retina display for spacious viewing',
      'Fanless design keeps fan noise out of your workspace',
      'MagSafe charging and Touch ID for daily convenience',
    ],
    specifications: [
      'Display: 13.6-inch Liquid Retina',
      'Processor family: Apple M2',
      'Cooling: fanless',
      'Security: Touch ID',
    ],
  },
  'air-m3': {
    benefits: [
      'Apple M3 chip for productivity and compatible creative software',
      '13.6-inch Liquid Retina display',
      'Fanless operation for a quiet workspace',
      'Touch ID and MagSafe charging for convenient daily use',
    ],
    specifications: [
      'Display: 13.6-inch Liquid Retina',
      'Processor family: Apple M3',
      'Cooling: fanless',
      'Security: Touch ID',
    ],
  },
  'pro-2015': {
    benefits: [
      '13.3-inch Retina display for detailed viewing',
      'HDMI connection for a compatible monitor or television',
      'USB-A and SDXC connections for familiar accessories',
      'SSD storage for your documents and media',
    ],
    specifications: [
      'Display: 13.3-inch Retina',
      'Connections: HDMI, USB-A and SDXC card slot',
      'Family: Intel MacBook Pro, 2015',
    ],
  },
  'pro-intel': {
    benefits: [
      '13.3-inch Retina display for clear documents and media',
      'Intel processor configuration for compatible Mac applications',
      'SSD storage for your apps and project folders',
      'Portable design for moving between workspaces',
    ],
    specifications: ['Display: 13.3-inch Retina', 'Family: Intel MacBook Pro'],
  },
  'pro-m1': {
    benefits: [
      'Apple M1 chip for productivity and compatible creative apps',
      '13.3-inch Retina screen for detailed viewing',
      'Active cooling for sustained workloads',
      'Touch ID for convenient fingerprint authentication',
    ],
    specifications: [
      'Display: 13.3-inch Retina',
      'Processor family: Apple M1',
      'Cooling: active',
      'Security: Touch ID',
    ],
  },
  'pro-m2': {
    benefits: [
      'Apple M2 chip for everyday and compatible creative workloads',
      '13.3-inch Retina display',
      'Active cooling supports longer work sessions',
      'Touch ID for supported fingerprint authentication',
    ],
    specifications: [
      'Display: 13.3-inch Retina',
      'Processor family: Apple M2',
      'Cooling: active',
      'Security: Touch ID',
    ],
  },
  'pro-14-2021': {
    benefits: [
      '14.2-inch Liquid Retina XDR display for detailed project work',
      '16GB memory gives your active apps more working room',
      'HDMI and SDXC connections support a practical creative desk',
      '512GB SSD for applications and local project folders',
    ],
    specifications: [
      'Display: 14.2-inch Liquid Retina XDR',
      'Model year: 2021',
      'Processor: exact M1 Pro or M1 Max configuration to be confirmed',
    ],
  },
  'pro-m3': {
    benefits: [
      'Apple M3 chip for productivity and compatible creative apps',
      '14.2-inch Liquid Retina XDR display',
      'HDMI connection for a compatible external display',
      'SDXC card slot for convenient media transfers',
    ],
    specifications: [
      'Display: 14.2-inch Liquid Retina XDR',
      'Processor family: Apple M3',
      'Connections include: HDMI and SDXC',
    ],
  },
  'thinkpad-t460s': {
    benefits: [
      '14-inch screen for a practical mobile workspace',
      'ThinkPad keyboard layout for regular document work',
      'SSD storage for everyday files and applications',
      'Business laptop format for home, office and study',
    ],
    specifications: ['Model: Lenovo ThinkPad T460s', 'Display: 14-inch'],
  },
  'probook-430': {
    benefits: [
      'Compact ProBook design for working on the move',
      'Core i5 processor for lighter everyday productivity',
      'SSD storage for documents and applications',
      'Business-focused format for office and study',
    ],
    specifications: ['Model: HP ProBook 430 G3'],
  },
  'probook-450': {
    benefits: [
      '15.6-inch display gives spreadsheets and documents more room',
      'Dedicated NVIDIA MX450 graphics for compatible visual workloads',
      '16GB RAM supports working across several everyday applications',
      '1TB SSD provides substantial local file space',
    ],
    specifications: [
      'Model: HP ProBook 450 G8',
      'Display: 15.6-inch',
      'Graphics: NVIDIA MX450, 2GB dedicated memory',
    ],
  },
  'elitebook-840-g3': {
    benefits: [
      '14-inch business laptop format',
      'SSD storage for everyday documents and applications',
      'Portable workspace for office administration and study',
      'Core i5 or i7 configuration specified for this listing',
    ],
    specifications: ['Model: HP EliteBook 840 G3', 'Display: 14-inch'],
  },
  'elitebook-840-g5': {
    benefits: [
      '14-inch screen balances desk work and portability',
      '8th-generation Intel processor configuration',
      'SSD storage for apps and everyday files',
      'Business laptop format for work and study',
    ],
    specifications: ['Model: HP EliteBook 840 G5', 'Display: 14-inch'],
  },
  'elitebook-840-g8': {
    benefits: [
      '11th-generation Intel processor configuration',
      '16GB RAM for working across everyday applications',
      '512GB SSD for work files and software',
      '14-inch business format for a mobile workspace',
    ],
    specifications: ['Model: HP EliteBook 840 G8', 'Display: 14-inch'],
  },
  'elitebook-1030': {
    benefits: [
      'Convertible x360 design for flexible working positions',
      'Touchscreen interaction for supported apps and navigation',
      'Compact business format for meetings and travel',
      'SSD storage keeps your work files close',
    ],
    specifications: [
      'Model: HP EliteBook x360 1030 G3',
      'Design: convertible touchscreen laptop',
    ],
  },
  'elite-x2': {
    benefits: [
      'Detachable design offers flexible ways to work',
      '16GB RAM gives active applications more working room',
      '512GB SSD for software and project files',
      '8th-generation Core i5 configuration',
    ],
    specifications: [
      'Family: HP Elite x2',
      'Design: detachable computer; exact model generation to be confirmed',
    ],
  },
  'hp-15': {
    benefits: [
      '10th-generation Core i7 configuration',
      '16GB RAM for working across everyday applications',
      '512GB SSD for software and local files',
      'Conventional laptop design for home, office and study',
    ],
    specifications: ['Family: HP 15 Slim; exact model code to be confirmed'],
  },
  'envy-13': {
    benefits: [
      'Slim Envy design for working on the move',
      'Dedicated NVIDIA MX150 graphics for compatible visual tasks',
      '8th-generation Core i5 configuration',
      'SSD storage for applications and project files',
    ],
    specifications: [
      'Family: HP Envy 13',
      'Graphics: NVIDIA MX150',
      'Storage: listing states 360GB SSD; exact installed capacity to be confirmed',
    ],
  },
  'envy-x360': {
    benefits: [
      'x360 convertible design for flexible viewing positions',
      'Touchscreen for direct interaction in supported apps',
      '15-inch-class format gives your content room',
      'SSD storage for everyday applications and files',
    ],
    specifications: [
      'Family: HP Envy 15 x360',
      'Design: convertible touchscreen laptop',
    ],
  },
  'pavilion-14': {
    benefits: [
      '14-inch format for a practical portable workspace',
      'Dedicated NVIDIA MX150 graphics',
      '8th-generation Core i5 configuration',
      '512GB SSD for applications and local files',
    ],
    specifications: [
      'Family: HP Pavilion 14',
      'Display: 14-inch',
      'Graphics: NVIDIA MX150',
    ],
  },
  'pavilion-15': {
    benefits: [
      '15-inch-class format for comfortable everyday viewing',
      '16GB RAM supports several active productivity apps',
      '512GB SSD for software and local files',
      '8th-generation Core i7 configuration',
    ],
    specifications: ['Family: HP Pavilion 15'],
  },
  'omen-15': {
    benefits: [
      'Dedicated NVIDIA graphics for supported games and creative apps',
      '16GB RAM gives games and applications working room',
      'SSD storage for your installed games and project folders',
      'Omen gaming laptop format for work and entertainment',
    ],
    specifications: ['Family: HP Omen 15'],
  },
  'omen-16': {
    benefits: [
      '16-inch-class gaming laptop format',
      'Dedicated NVIDIA graphics for compatible games and creative workloads',
      '16GB RAM supports active games and applications',
      '1TB SSD gives your library and projects substantial local space',
    ],
    specifications: ['Family: HP Omen 16'],
  },
  'asus-rog': {
    benefits: [
      'NVIDIA RTX 2070 graphics with 8GB dedicated memory',
      '10th-generation Core i7 configuration',
      '16GB RAM for games and compatible creative applications',
      '1TB SSD for a substantial local library',
    ],
    specifications: [
      'Family: ASUS ROG 15',
      'Graphics: NVIDIA RTX 2070, 8GB dedicated memory',
      'Exact model code and display refresh rate: confirmed for your order',
    ],
  },
  'dell-g15': {
    benefits: [
      '12th-generation Core i7 configuration',
      'NVIDIA RTX 3060 graphics with 6GB dedicated memory',
      '16GB RAM for games and active applications',
      '1TB SSD for local games, software and projects',
    ],
    specifications: [
      'Family: Dell G15',
      'Graphics: NVIDIA RTX 3060, 6GB dedicated memory',
    ],
  },
  'lenovo-y7000': {
    benefits: [
      '11th-generation Core i7 configuration',
      'Dedicated NVIDIA RTX 3060 graphics',
      '16GB RAM for games and active applications',
      '1TB SSD for a growing local software library',
    ],
    specifications: ['Family: Lenovo Y7000', 'Graphics: NVIDIA RTX 3060'],
  },
  'msi-gp65': {
    benefits: [
      '9th-generation Core i7 configuration',
      '16GB RAM for active applications and games',
      '512GB SSD for software and local projects',
      'Gaming laptop design with dedicated graphics; exact GPU to be confirmed',
    ],
    specifications: [
      'Family: MSI GP65',
      'Graphics: exact NVIDIA model confirmed with your order',
    ],
  },
};
