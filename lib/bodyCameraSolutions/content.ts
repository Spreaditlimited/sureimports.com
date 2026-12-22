export type SolutionPage = {
  slug: string;
  eyebrow: string;
  title: string;
  shortTitle: string;
  description: string;
  searchIntent: string[];
  heroPoints: string[];
  audience: string;
  challengeTitle: string;
  challenge: string;
  outcomes: Array<{ title: string; text: string }>;
  capabilities: Array<{ title: string; text: string }>;
  specifications?: Array<{ label: string; value: string }>;
  process: string[];
  faqs: Array<{ question: string; answer: string }>;
  relatedSlugs: string[];
  sourceUrl?: string;
  sourceLabel?: string;
  productName?: string;
};

export const solutionPages: SolutionPage[] = [
  {
    slug: 'hytera-body-cameras',
    eyebrow: 'Professional body-worn video',
    title: 'Hytera body cameras for accountable field operations',
    shortTitle: 'Hytera body cameras',
    description:
      'Buy Hytera body cameras for your organisation in Nigeria. Sure Imports supplies cameras, docking and evidence software, with configuration, training and support.',
    searchIntent: [
      'Hytera body cameras Nigeria',
      'body camera supplier Nigeria',
    ],
    heroPoints: [
      'Choose GC550 or connected SC580',
      'Cameras, docking and evidence software',
      'Configuration, training and support',
    ],
    audience:
      'Banks, security providers, public agencies, transport operators and industrial teams',
    challengeTitle:
      'Choose cameras your team can use, and footage you can find',
    challenge:
      'Tell us who will wear the cameras, where they work and how you need to use their recordings. We will help you choose between the compact GC550 and the connected SC580, then quote the docking, evidence software and support your team needs.',
    outcomes: [
      {
        title: 'Clearer incident records',
        text: 'Capture video, audio and photographs with devices designed for demanding frontline use.',
      },
      {
        title: 'Operational choice',
        text: 'Select streamlined evidence capture or connected command with live visibility and voice coordination.',
      },
      {
        title: 'Controlled evidence',
        text: 'Move recordings into a governed evidence environment instead of unmanaged memory cards and folders.',
      },
    ],
    capabilities: [
      {
        title: 'SC580 Connected Command',
        text: 'Smart 4G body camera for live video, positioning, push-to-talk and central supervision.',
      },
      {
        title: 'GC550 Standard Evidence',
        text: 'Compact 2K body camera for straightforward, high-quality evidence capture.',
      },
      {
        title: 'Complete ecosystem',
        text: 'Combine cameras with EDS30 docking and Hytera Digital Evidence Management.',
      },
      {
        title: 'Deployment support',
        text: 'Fleet sizing, storage planning, configuration, training, warranty and ongoing support.',
      },
    ],
    process: [
      'Define users, sites and incident types',
      'Select connected or record-only operation',
      'Size docking, storage and retention',
      'Pilot with representative users',
      'Deploy, train and govern',
    ],
    faqs: [
      {
        question: 'Which Hytera body camera should we buy?',
        answer:
          'Choose the GC550 if you need compact 2K recording and want to collect footage when staff return to base. Consider the SC580 when supervisors also need live video, location information or push-to-talk. Tell us how your team works and we will help you choose.',
      },
      {
        question: 'Can you supply cameras for several sites?',
        answer:
          'Yes. Share your locations, user numbers and shift patterns. We will work out where cameras return for charging and upload, how recordings reach your evidence system and who needs access.',
      },
      {
        question: 'Can I request a quote for a single camera?',
        answer:
          'Yes. Tell us which model you need and how you will collect and store its recordings. We will confirm the suitable equipment, accessories and support in your quote.',
      },
    ],
    relatedSlugs: [
      'hytera-sc580',
      'hytera-gc550',
      'digital-evidence-management',
    ],
    sourceUrl:
      'https://www.hytera.com/en/product-new/body-worn-camera/body-worn-camera-solution.page',
    sourceLabel: 'Hytera body-worn camera solution',
  },
  {
    slug: 'hytera-sc580',
    eyebrow: 'Connected command',
    title: 'Hytera SC580 smart 4G body camera',
    shortTitle: 'Hytera SC580',
    productName: 'Hytera SC580 Smart 4G Body Camera',
    description:
      'Equip your team with Hytera SC580 4G body cameras from Sure Imports. Record incidents, share live video and coordinate staff with push-to-talk. Request a Nigeria quote.',
    searchIntent: ['Hytera SC580 Nigeria', '4G body camera Nigeria'],
    heroPoints: [
      'Live video over 4G or WLAN',
      'Push-to-talk and positioning',
      'Record and stream simultaneously',
    ],
    audience:
      'Operations that need command-centre visibility and immediate field coordination',
    challengeTitle: 'See what your team is facing while you can still help',
    challenge:
      'When an incident needs a quick response, a recording reviewed later is only part of the picture. We supply the SC580 for teams that need local recording alongside live video, location and voice coordination. We help you plan the connectivity and compatible command platform that make those features useful.',
    outcomes: [
      {
        title: 'See the incident as it happens',
        text: 'Give the control room live video over suitable 4G or WLAN connectivity, so supervisors can understand the situation before directing support.',
      },
      {
        title: 'Keep staff connected',
        text: 'Use push-to-talk for field coordination through a compatible platform. We will confirm the voice and dispatch setup in your quote.',
      },
      {
        title: 'Keep the local recording',
        text: 'Record locally while streaming compressed video. Pre-event recording can also capture activity before the wearer starts recording manually.',
      },
    ],
    capabilities: [
      {
        title: 'Stabilised recording',
        text: 'Six-axis stabilisation supports clearer footage while the wearer is moving.',
      },
      {
        title: 'Low-light options',
        text: 'Infrared and starlight configurations are available subject to the selected model.',
      },
      {
        title: 'Field resilience',
        text: 'IP68 protection and a design intended for full-shift professional use.',
      },
      {
        title: 'Secure workflow',
        text: 'Integrates with Hytera docking, DEM and compatible command-and-dispatch services.',
      },
    ],
    specifications: [
      {
        label: 'Video',
        value: 'Up to 1080p at 30 fps',
      },
      {
        label: 'Battery',
        value: '3,200 mAh; configuration dependent',
      },
      {
        label: 'Connectivity',
        value: '4G LTE, WLAN, Bluetooth 5.1',
      },
      {
        label: 'Positioning',
        value: 'GPS, BDS, GLONASS and A-GPS',
      },
      {
        label: 'Protection',
        value: 'IP68',
      },
      {
        label: 'Storage',
        value: '16 GB, 32 GB, 64 GB or 128 GB options',
      },
    ],
    process: [
      'Tell us your team size and locations',
      'Check coverage and platform requirements',
      'Confirm camera options and accessories',
      'Test live video and battery needs',
      'Configure, train and deploy',
    ],
    faqs: [
      {
        question: 'Can the SC580 record and stream at the same time?',
        answer:
          'Yes. Hytera describes a dual-stream workflow that retains high-quality footage locally while transmitting compressed video.',
      },
      {
        question: 'Does live video require mobile data?',
        answer:
          'Live operation requires suitable 4G/LTE or WLAN connectivity and a compatible platform. We assess coverage, data usage and command infrastructure during solution design.',
      },
      {
        question: 'Is night vision included?',
        answer:
          'Available capabilities depend on the exact SC580 configuration. The final quotation and datasheet will identify infrared or starlight options explicitly.',
      },
    ],
    relatedSlugs: [
      'live-command-and-dispatch',
      'digital-evidence-management',
      'hytera-eds30-docking-station',
    ],
    sourceUrl:
      'https://www.hytera.com/eu/terminal.page/products_terminal_body-worn-camera_sc580',
    sourceLabel: 'Official Hytera SC580 information',
  },
  {
    slug: 'hytera-gc550',
    eyebrow: 'Standard evidence capture',
    title: 'Hytera GC550 compact 2K body camera',
    shortTitle: 'Hytera GC550',
    productName: 'Hytera GC550 2K Mini Body Camera',
    description:
      'Buy the compact Hytera GC550 2K body camera from Sure Imports in Nigeria. Simple slide-to-record control, lightweight wear and support for collecting your footage.',
    searchIntent: ['Hytera GC550 Nigeria', '2K body camera Nigeria'],
    heroPoints: [
      'Ultra-compact body-worn design',
      'Clear 2K recording',
      'Physical slide-to-record control',
    ],
    audience:
      'Teams that prioritise dependable recording and central evidence collection without live command',
    challengeTitle: 'A small camera that makes daily recording easier',
    challenge:
      'If your team needs dependable recording without live cellular features, the GC550 keeps the job straightforward. Its compact body, physical recording switch and 2K video suit staff who wear a camera throughout their work. We help you choose the accessories and footage collection setup alongside the cameras.',
    outcomes: [
      {
        title: 'Less wearer burden',
        text: 'The camera weighs under 120 grams and is smaller than a standard business card.',
      },
      {
        title: 'Fast activation',
        text: 'A physical sliding switch provides an immediate, tactile way to start and confirm recording.',
      },
      {
        title: 'Useful detail',
        text: '2K video and a wide field of view help preserve important visual context.',
      },
    ],
    capabilities: [
      {
        title: 'Flexible wearing',
        text: 'Compatible carrying accessories support epaulette or front-pocket use.',
      },
      {
        title: 'Night operation',
        text: 'Infrared capability supports evidence capture in low-light environments.',
      },
      {
        title: 'Efficient shifts',
        text: 'Low-power design supports extended FHD recording during daytime operations.',
      },
      {
        title: 'Central collection',
        text: 'Pair with compatible docking and DEM for governed transfer and retention.',
      },
    ],
    specifications: [
      {
        label: 'Video',
        value: 'Up to 2K recording',
      },
      {
        label: 'Weight',
        value: 'Less than 120 g',
      },
      {
        label: 'Storage',
        value: 'Project configuration dependent',
      },
      {
        label: 'Operation',
        value: 'Physical slide-to-record switch',
      },
    ],
    process: [
      'Share user numbers and daily recording needs',
      'Choose wearing accessories',
      'Plan charging and footage collection',
      'Try the camera with representative staff',
      'Configure and train your team',
    ],
    faqs: [
      {
        question: 'Does the GC550 provide live 4G streaming?',
        answer:
          'The GC550 is positioned here as the streamlined recording option. Use the SC580 solution when live 4G command visibility is required.',
      },
      {
        question: 'How is footage collected?',
        answer:
          'Compatible docking infrastructure can acquire recordings and move them into the organisation’s evidence-management workflow.',
      },
      {
        question: 'Can we start with a pilot?',
        answer:
          'Yes. A controlled pilot is recommended to validate wearing position, recording policy, docking throughput and supervisor workflows.',
      },
    ],
    relatedSlugs: [
      'hytera-sc580',
      'hytera-eds30-docking-station',
      'digital-evidence-management',
    ],
    sourceUrl:
      'https://www.hytera.com/en/product-new/body-worn-camera/body-worn-camera/gc550.html',
    sourceLabel: 'Official Hytera GC550 information',
  },
  {
    slug: 'digital-evidence-management',
    eyebrow: 'Evidence from field to review',
    title: 'Hytera Digital Evidence Management for secure, auditable footage',
    shortTitle: 'Digital Evidence Management',
    productName: 'Hytera Digital Evidence Management Platform',
    description:
      'Keep your body-camera footage organised with Hytera Digital Evidence Management from Sure Imports. Search recordings, control access and manage evidence sharing.',
    searchIntent: [
      'digital evidence management Nigeria',
      'body camera evidence software',
    ],
    heroPoints: [
      'Centralised evidence repository',
      'Permissions and audit trails',
      'On-premises or cloud deployment options',
    ],
    audience:
      'Organisations that must preserve evidence integrity, privacy and operational control at scale',
    challengeTitle: 'Find the recording you need, without losing control of it',
    challenge:
      'Recordings spread across devices and shared folders are hard to investigate. We supply and configure Hytera Digital Evidence Management so your team can bring footage and supporting files together, find material by case or recording details, and control who can view or share it.',
    outcomes: [
      {
        title: 'Preserve integrity',
        text: 'Encryption, digital signatures and activity logging help protect evidence from capture through review.',
      },
      {
        title: 'Find evidence faster',
        text: 'Search by user, recording location, metadata or tags and link related material to cases.',
      },
      {
        title: 'Control disclosure',
        text: 'Permissions, traceable sharing and redaction support more responsible access to sensitive recordings.',
      },
    ],
    capabilities: [
      {
        title: 'Case and evidence linkage',
        text: 'Organise related recordings and documents around an incident or investigation.',
      },
      {
        title: 'Auditability',
        text: 'Record evidence-related activities and produce a traceable history of access and actions.',
      },
      {
        title: 'Redaction',
        text: 'Create redacted copies of video, audio, faces, licence plates or other sensitive details.',
      },
      {
        title: 'Scalable deployment',
        text: 'Support on-premises or cloud architecture, capacity growth and multi-site collection.',
      },
    ],
    process: [
      'Show us how recordings reach your team',
      'Agree retention and access requirements',
      'Choose on-premises or cloud deployment',
      'Size storage and backup requirements',
      'Test search, review and sharing with your staff',
    ],
    faqs: [
      {
        question: 'Can Hytera DEM be deployed on premises?',
        answer:
          'Yes. Hytera describes both on-premises and cloud deployment options. The appropriate design depends on sovereignty, connectivity, resilience and operating-cost requirements.',
      },
      {
        question: 'Can administrators control who sees footage?',
        answer:
          'Yes. User- and function-based permissions can be designed around organisational roles and evidence responsibilities.',
      },
      {
        question: 'Does DEM support non-camera files?',
        answer:
          'Current Hytera materials describe support for video, audio, photographs, documents and evidence from other compatible sources. Exact integrations must be confirmed during solution design.',
      },
    ],
    relatedSlugs: [
      'hytera-eds30-docking-station',
      'hytera-sc580',
      'body-cameras-for-government',
    ],
    sourceUrl:
      'https://www.hytera.com/en/product-new/body-worn-camera/management-platform/dem.html',
    sourceLabel: 'Official Hytera DEM information',
  },
  {
    slug: 'hytera-eds30-docking-station',
    eyebrow: 'Evidence intake',
    title: 'Hytera EDS30 portable eight-bay docking station',
    shortTitle: 'Hytera EDS30',
    productName: 'Hytera EDS30 Portable Docking Station',
    description:
      'Buy the Hytera EDS30 eight-bay docking station from Sure Imports in Nigeria. Charge compatible body cameras and collect their recordings at the same time.',
    searchIntent: [
      'Hytera EDS30 Nigeria',
      'body camera docking station Nigeria',
    ],
    heroPoints: [
      'Eight-camera simultaneous acquisition',
      'Charging during evidence transfer',
      'Portable multi-site design',
    ],
    audience:
      'Distributed teams that need predictable evidence intake at branches, posts or temporary locations',
    challengeTitle:
      'Return the cameras. Collect the footage. Prepare for the next shift.',
    challenge:
      'The EDS30 charges and collects recordings from eight compatible cameras at once. Its built-in display lets staff check progress at the collection point. Tell us how many cameras come back at each shift change and we will help you size docking and storage for each site.',
    outcomes: [
      {
        title: 'Faster turnaround',
        text: 'Acquire data from eight body cameras simultaneously while replenishing device power.',
      },
      {
        title: 'Portable collection',
        text: 'A 7.5 kg form factor supports movement between sites when fixed infrastructure is unsuitable.',
      },
      {
        title: 'Visible status',
        text: 'A 10.1-inch touchscreen shows acquisition and charging progress and supports media playback.',
      },
    ],
    capabilities: [
      {
        title: 'WLAN upload',
        text: 'Transfer acquired evidence onwards through a suitable wireless network.',
      },
      {
        title: 'Expandable storage',
        text: 'Hytera specifies local storage configurations up to 48 TB, plus cloud options.',
      },
      {
        title: 'Independent operation',
        text: 'Integrated computing and operating system support portable evidence intake.',
      },
      {
        title: 'Fleet design',
        text: 'We size docking quantities against shift changes, locations, upload windows and resilience requirements.',
      },
    ],
    specifications: [
      {
        label: 'Camera bays',
        value: '8 simultaneous acquisition and charging bays',
      },
      {
        label: 'Display',
        value: '10.1-inch HD touchscreen',
      },
      {
        label: 'Weight',
        value: '7.5 kg',
      },
      {
        label: 'Network',
        value: 'Gigabit Ethernet and 802.11 a/b/g/n/ac WLAN',
      },
      {
        label: 'Local storage',
        value: 'Up to 48 TB, configuration dependent',
      },
      {
        label: 'Operating range',
        value: '-10°C to +45°C',
      },
    ],
    process: [
      'Count cameras returning at each shift change',
      'Choose collection points',
      'Check network and upload time',
      'Specify local storage capacity',
      'Confirm compatible cameras and rollout',
    ],
    faqs: [
      {
        question: 'How many cameras can an EDS30 handle at once?',
        answer:
          'The EDS30 supports simultaneous acquisition and charging for eight compatible body cameras.',
      },
      {
        question: 'Can it operate at remote sites?',
        answer:
          'Its portable design and local computing make it suitable for distributed collection, subject to power, storage and onward network requirements.',
      },
      {
        question: 'How many docking stations do we need?',
        answer:
          'The answer depends on fleet size, shift-change concentration, evidence volume and transfer speed. Sure Imports models this during the assessment.',
      },
    ],
    relatedSlugs: [
      'digital-evidence-management',
      'hytera-sc580',
      'hytera-gc550',
    ],
    sourceUrl: 'https://www.hytera.com/eu/products/ids-system/eds30',
    sourceLabel: 'Official Hytera EDS30 information',
  },
  {
    slug: 'live-command-and-dispatch',
    eyebrow: 'Real-time operations',
    title: 'Live body-camera command and dispatch',
    shortTitle: 'Live command and dispatch',
    description:
      'Give your control room live body-camera video, location and push-to-talk with Sure Imports. We plan compatible Hytera cameras, connectivity and dispatch setup.',
    searchIntent: [
      'live streaming body camera Nigeria',
      'body camera command centre',
    ],
    heroPoints: [
      'Live field video',
      'Location-aware supervision',
      'Push-to-talk coordination',
    ],
    audience:
      'Control rooms managing dispersed personnel, high-risk incidents or time-sensitive response',
    challengeTitle:
      'Help the person on the ground with a clearer view from the control room',
    challenge:
      'A phone call cannot always show a supervisor what is happening. We bring connected SC580 cameras, a compatible dispatch platform and the right connectivity together so your control room can see selected live feeds and coordinate support. Start with the roles and locations where a live view will make a practical difference.',
    outcomes: [
      {
        title: 'Better situational awareness',
        text: 'Authorised dispatchers can see selected live feeds and understand what field personnel are facing.',
      },
      {
        title: 'Faster coordination',
        text: 'Voice communication and location information help teams direct support with less ambiguity.',
      },
      {
        title: 'Evidence continuity',
        text: 'Connected operation complements rather than replaces high-quality local recording and DEM intake.',
      },
    ],
    capabilities: [
      {
        title: 'Command workstations',
        text: 'Design dispatcher positions, monitors and audio peripherals around operational responsibilities.',
      },
      {
        title: 'Connectivity planning',
        text: 'Assess SIMs, APNs, WLAN, coverage, bandwidth and data consumption.',
      },
      {
        title: 'Permission design',
        text: 'Limit live-view and dispatch capabilities to authorised roles and groups.',
      },
      {
        title: 'Operational runbooks',
        text: 'Define activation, escalation, incident and service-recovery procedures.',
      },
    ],
    process: [
      'Identify who needs live support',
      'Check mobile and WLAN coverage',
      'Agree dispatcher access and equipment',
      'Test video and voice at your sites',
      'Train field staff and control-room users',
    ],
    faqs: [
      {
        question: 'Does every camera need live connectivity?',
        answer:
          'No. Connected cameras can be assigned only to sites, roles or incident types that benefit from live visibility.',
      },
      {
        question: 'What happens when network coverage drops?',
        answer:
          'The operational design should preserve local recording and define how footage is later transferred. Exact behaviour depends on the configured camera and platform.',
      },
      {
        question: 'Can we add live command after starting with recording?',
        answer:
          'A phased design may be possible. Compatibility, licences, mobile connectivity and command infrastructure should be planned from the outset.',
      },
    ],
    relatedSlugs: [
      'hytera-sc580',
      'digital-evidence-management',
      'body-cameras-for-security-companies',
    ],
  },
  {
    slug: 'body-cameras-for-banks',
    eyebrow: 'Industry solution',
    title: 'Body-camera systems for banks and financial institutions',
    shortTitle: 'Body-camera systems for banks and financial institutions',
    description:
      'Buy body cameras and evidence management for your bank from Sure Imports. Record security incidents, investigate disputes and control access across branches.',
    searchIntent: [
      'body cameras for banks and financial institutions Nigeria',
      'body worn camera solution banks and financial institutions',
    ],
    heroPoints: [
      'Security and facility incidents',
      'Cash-movement and sensitive-area operations',
      'Dispute investigation and staff protection',
    ],
    audience:
      'Bank security, facilities, operations, risk, compliance and technology teams',
    challengeTitle:
      'Give branch security a clear record when an incident needs answers',
    challenge:
      'A complaint, security incident or disputed handover can involve several teams and locations. We help your bank choose cameras for the staff who need them, collect recordings at the right branches and give security or investigation teams controlled access to the evidence.',
    outcomes: [
      {
        title: 'Review branch incidents',
        text: 'Use footage to understand what happened during security incidents or difficult customer-facing interactions.',
      },
      {
        title: 'Keep sensitive footage controlled',
        text: 'Set viewing and export permissions around your security, risk and investigation responsibilities.',
      },
      {
        title: 'Keep branches working consistently',
        text: 'Plan charging, camera returns and footage collection around each branch and its shift pattern.',
      },
    ],
    capabilities: [
      {
        title: 'Cameras by staff role',
        text: 'Choose compact recording for routine security or connected cameras where supervisors need live support.',
      },
      {
        title: 'Branch collection points',
        text: 'Size docking around camera numbers and the time available for upload between shifts.',
      },
      {
        title: 'Incident files',
        text: 'Bring related recordings and supporting documents together for review in DEM.',
      },
      {
        title: 'Staff training',
        text: 'Cover camera operation, charging, recording handover and the access rules your bank agrees.',
      },
    ],
    process: [
      'Share branches, roles and camera numbers',
      'Agree recording and privacy requirements',
      'Select cameras and collection points',
      'Try the setup at representative branches',
      'Train staff and expand by site',
    ],
    faqs: [
      {
        question: 'Can several branches use one evidence system?',
        answer:
          'Yes. We can plan branch collection points with central evidence management. Your network, storage, access rules and recording retention requirements determine the final design.',
      },
      {
        question: 'Do all branch staff need connected cameras?',
        answer:
          'No. Use connected SC580 cameras where live support is needed. GC550 recording cameras may be suitable where footage will be collected for later review.',
      },
      {
        question: 'What should we send for a quotation?',
        answer:
          'Send the number of branches, proposed users, shift patterns and how long you need to retain recordings. Include your procurement brief or tender deadline if you have one.',
      },
    ],
    relatedSlugs: [
      'hytera-body-cameras',
      'digital-evidence-management',
      'live-command-and-dispatch',
    ],
  },
  {
    slug: 'body-cameras-for-security-companies',
    eyebrow: 'Industry solution',
    title: 'Body cameras for private security companies',
    shortTitle: 'Body cameras for private security companies',
    description:
      'Equip your guards with Hytera body cameras from Sure Imports. Capture client-site incidents, collect shift recordings and add live supervisor support where needed.',
    searchIntent: [
      'body cameras for private security companies Nigeria',
      'body worn camera solution private security companies',
    ],
    heroPoints: [
      'Guard accountability and service verification',
      'Live escalation from client locations',
      'Complaint and incident investigation',
    ],
    audience:
      'Guarding companies, control rooms, supervisors and enterprise security contractors',
    challengeTitle:
      'Back up your guards, and answer client questions with clearer evidence',
    challenge:
      'Your guards may be spread across client sites while supervisors cover several locations. We help you choose recording or connected cameras by assignment, plan how each site returns its footage and organise evidence so the right people can investigate an incident or respond to a client complaint.',
    outcomes: [
      {
        title: 'Clearer incident reports',
        text: 'Use recordings to add context to a guard report and review what happened at a client site.',
      },
      {
        title: 'Support when it matters',
        text: 'Choose connected cameras for assignments where a control room needs live video and voice coordination.',
      },
      {
        title: 'Consistent shift handovers',
        text: 'Give guards a clear routine for returning cameras, uploading footage and charging for the next assignment.',
      },
    ],
    capabilities: [
      {
        title: 'Cameras for each assignment',
        text: 'Match compact recording or live-connected options to the work at each client site.',
      },
      {
        title: 'Collection across sites',
        text: 'Plan docking at client premises or your own bases, with upload arrangements that suit the network.',
      },
      {
        title: 'Controlled client disclosure',
        text: 'Set who can review, export or share recordings rather than circulating sensitive footage freely.',
      },
      {
        title: 'Practical staff training',
        text: 'Train guards and supervisors on camera controls, returns and the agreed escalation process.',
      },
    ],
    process: [
      'Share sites, guard numbers and shifts',
      'Identify assignments needing live support',
      'Agree recording and client access rules',
      'Test cameras with selected guards',
      'Train supervisors and roll out by contract',
    ],
    faqs: [
      {
        question: 'Can we use different cameras on different contracts?',
        answer:
          'Yes. Some assignments may need compact GC550 recording cameras; others may benefit from SC580 live video and push-to-talk. We will quote a mix around your requirements.',
      },
      {
        question: 'Can our control room support guards remotely?',
        answer:
          'With connected cameras, a compatible command platform and suitable coverage, supervisors can use selected live feeds and voice coordination. We assess those requirements with you.',
      },
      {
        question: 'How do we request a fleet quote?',
        answer:
          'Send your proposed camera numbers, client-site locations and shift pattern. Tell us where guards return equipment and whether you need live video, evidence software or both.',
      },
    ],
    relatedSlugs: [
      'hytera-body-cameras',
      'digital-evidence-management',
      'live-command-and-dispatch',
    ],
  },
  {
    slug: 'body-cameras-for-government',
    eyebrow: 'Industry solution',
    title: 'Body-camera and evidence systems for government',
    shortTitle: 'Body-camera and evidence systems for government',
    description:
      'Source Hytera body cameras, docking and evidence software for your agency from Sure Imports. Request a scoped proposal for field inspections, enforcement or public safety.',
    searchIntent: [
      'body cameras for government and public safety Nigeria',
      'body worn camera solution government and public safety',
    ],
    heroPoints: [
      'Field enforcement and inspection',
      'Public-facing incident records',
      'Auditable evidence and inter-agency review',
    ],
    audience:
      'Government agencies, public safety, enforcement, customs and regulatory teams',
    challengeTitle:
      'Keep field records that your agency can retrieve and review',
    challenge:
      'Field inspections and public-facing enforcement need clear records and clear responsibility for those records. We help your agency specify cameras, collection points, evidence access and training around the work staff perform, with a written equipment and implementation scope for procurement.',
    outcomes: [
      {
        title: 'Document field activity',
        text: 'Give authorised reviewers recordings of inspections, encounters and incidents alongside staff reports.',
      },
      {
        title: 'Organise investigations',
        text: 'Link recordings and supporting files to cases so teams can locate relevant material.',
      },
      {
        title: 'Control access and disclosure',
        text: 'Agree viewing, export and retention responsibilities before staff begin using the system.',
      },
    ],
    capabilities: [
      {
        title: 'A defined equipment schedule',
        text: 'Specify camera models, docking, software and accessories against the roles and sites in your brief.',
      },
      {
        title: 'Storage planning',
        text: 'Size capacity around recording hours, retention and your chosen deployment model.',
      },
      {
        title: 'Access and activity records',
        text: 'Use evidence permissions and activity logging to support your internal review procedures.',
      },
      {
        title: 'Implementation and training',
        text: 'Plan configuration, user training and phased delivery around your procurement scope.',
      },
    ],
    process: [
      'Share your brief or procurement requirements',
      'Confirm users, sites and retention needs',
      'Agree equipment and implementation scope',
      'Validate the setup with representative users',
      'Train teams and deploy in phases',
    ],
    faqs: [
      {
        question: 'Can Sure Imports respond to an RFP or tender?',
        answer:
          'Yes. Send the scope, technical requirements and submission deadline. We can prepare an equipment and services proposal and seek manufacturer clarification where needed.',
      },
      {
        question: 'Can recordings stay on our own infrastructure?',
        answer:
          'Hytera DEM supports on-premises and cloud options. We help you assess the infrastructure, connectivity and storage requirements for your preferred approach.',
      },
      {
        question: 'Does buying a camera settle our recording policy?',
        answer:
          'No. Your agency needs to agree when recording is permitted, who may access footage, how long it is kept and how it is disclosed. We use those requirements when configuring the system.',
      },
    ],
    relatedSlugs: [
      'hytera-body-cameras',
      'digital-evidence-management',
      'live-command-and-dispatch',
    ],
  },
  {
    slug: 'body-cameras-for-transport-and-logistics',
    eyebrow: 'Industry solution',
    title: 'Body cameras for transport and logistics operations',
    shortTitle: 'Body cameras for transport and logistics operations',
    description:
      'Buy body-camera solutions for transport and logistics teams from Sure Imports. Record cargo handovers, depot incidents and field activity, with central evidence collection.',
    searchIntent: [
      'body cameras for transport and logistics Nigeria',
      'body worn camera solution transport and logistics',
    ],
    heroPoints: [
      'Driver and field-team incidents',
      'Cargo handover and dispute records',
      'Terminal, depot and roadside operations',
    ],
    audience:
      'Transport operators, logistics providers, terminals, fleet managers and field supervisors',
    challengeTitle:
      'A clearer record of the handover, the journey and the incident',
    challenge:
      'When a delivery, cargo handover or roadside incident is disputed, accounts may arrive from several people. We help you equip the staff who need a camera and organise how recordings return from depots, terminals or field teams, so supervisors can find the relevant footage.',
    outcomes: [
      {
        title: 'Review disputed handovers',
        text: 'Use recordings to add context when investigating cargo handover or service complaints.',
      },
      {
        title: 'Support dispersed staff',
        text: 'Consider connected cameras where supervisors need live field video, location and voice coordination.',
      },
      {
        title: 'Collect evidence at base',
        text: 'Plan camera returns and uploads around the depots, terminals and shifts your teams use.',
      },
    ],
    capabilities: [
      {
        title: 'Cameras matched to the job',
        text: 'Choose recording or connected cameras around depot, terminal and field responsibilities.',
      },
      {
        title: 'Depot docking',
        text: 'Size charging and evidence intake for the cameras returning at the same time.',
      },
      {
        title: 'Searchable incident records',
        text: 'Use DEM to organise recordings and supporting documents for investigation.',
      },
      {
        title: 'Coverage planning',
        text: 'Check connectivity for live operation and plan how local recordings are transferred when staff return.',
      },
    ],
    process: [
      'Map roles, routes and operating bases',
      'Identify incidents you need to record',
      'Plan camera returns and footage upload',
      'Try cameras on representative assignments',
      'Train teams and expand across locations',
    ],
    faqs: [
      {
        question: 'Do we need a live data connection for every camera?',
        answer:
          'No. GC550 recording cameras can suit work where footage is collected afterwards. Live SC580 operation needs suitable connectivity and a compatible platform.',
      },
      {
        question: 'Can several depots feed a central evidence system?',
        answer:
          'Yes. We plan collection points and onward transfer around your network, recording volume and storage requirements.',
      },
      {
        question: 'What details do you need to quote?',
        answer:
          'Send staff and camera numbers, your operating bases, shift patterns and the incidents you want to record. Tell us whether supervisors need live support or later review.',
      },
    ],
    relatedSlugs: [
      'hytera-body-cameras',
      'digital-evidence-management',
      'live-command-and-dispatch',
    ],
  },
  {
    slug: 'body-cameras-for-oil-gas-and-industry',
    eyebrow: 'Industry solution',
    title: 'Body cameras for oil, gas and industrial teams',
    shortTitle: 'Body cameras for oil, gas and industrial teams',
    description:
      'Source body cameras for industrial security and inspections from Sure Imports. Plan recording, footage collection and evidence access around your sites and operating rules.',
    searchIntent: [
      'body cameras for oil, gas and industrial operations Nigeria',
      'body worn camera solution oil, gas and industrial operations',
    ],
    heroPoints: [
      'Site security and contractor incidents',
      'Inspection and maintenance records',
      'Remote supervision and safety review',
    ],
    audience:
      'Oil and gas operators, utilities, manufacturers, inspectors and industrial security teams',
    challengeTitle:
      'Keep a useful field record, with equipment suitable for the site',
    challenge:
      'An inspection, contractor incident or security report is easier to review when the relevant recording is available. We help you plan cameras, collection points and evidence access for the areas where the equipment is suitable. Share your site restrictions early so the proposed devices can be checked against them.',
    outcomes: [
      {
        title: 'Review inspections and incidents',
        text: 'Bring field recordings into the review of inspection findings, contractor activity or security incidents.',
      },
      {
        title: 'Help remote supervisors',
        text: 'Assess connected cameras where live video would help a supervisor understand conditions and direct support.',
      },
      {
        title: 'Keep recordings organised',
        text: 'Agree how footage is collected, retained and accessed across sites and contractors.',
      },
    ],
    capabilities: [
      {
        title: 'Site suitability checks',
        text: 'Confirm environmental and equipment restrictions against the exact model and the site requirements.',
      },
      {
        title: 'Collection at operating bases',
        text: 'Plan camera return, charging and upload around the locations staff actually use.',
      },
      {
        title: 'Evidence access by role',
        text: 'Set permissions around security, inspection, operations and investigation responsibilities.',
      },
      {
        title: 'Training for the assignment',
        text: 'Cover camera use and footage handover alongside your own site rules and recording policy.',
      },
    ],
    process: [
      'Share sites, tasks and equipment restrictions',
      'Confirm the proposed models are suitable',
      'Plan collection, storage and access',
      'Test in an approved operating area',
      'Train staff and deploy by site',
    ],
    faqs: [
      {
        question: 'Can these cameras be used in a hazardous area?',
        answer:
          'Do not assume suitability from an IP rating or rugged design. Tell us the exact hazardous-area classification and required certification. The proposed model must be checked against your site requirements before purchase or use.',
      },
      {
        question: 'Can a remote supervisor see live footage?',
        answer:
          'Connected SC580 cameras can provide live video through suitable 4G or WLAN connectivity and a compatible platform. We assess coverage and site restrictions with you.',
      },
      {
        question: 'What should we include in our enquiry?',
        answer:
          'Send the intended tasks, locations, proposed user numbers and any equipment restrictions. Include your recording retention requirements and whether live supervision is needed.',
      },
    ],
    relatedSlugs: [
      'hytera-body-cameras',
      'digital-evidence-management',
      'live-command-and-dispatch',
    ],
  },
];

export const solutionPageBySlug = new Map(
  solutionPages.map((page) => [page.slug, page]),
);
