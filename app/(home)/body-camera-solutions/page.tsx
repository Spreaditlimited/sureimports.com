import { pageShareMetadata } from '@/lib/seo/share';
import styles from './Solutions.module.css';
import HeroPill from '@/components/home/HeroPill';
import heroLayout from '@/components/home/HeroLayout.module.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Camera,
  Check,
  ChevronDown,
  Database,
  Eye,
  FileCheck2,
  Landmark,
  LockKeyhole,
  Radio,
  Server,
  ShieldCheck,
  Truck,
  Waves,
} from 'lucide-react';
import { JsonLdScript } from '@/components/seo/JsonLd';
import {
  BODY_CAMERA_LAUNCH_READY,
  bodyCameraBrand,
  bodyCameraPlaceholders,
  bodyCameraVideo,
} from '@/lib/bodyCameraSolutions/config';
import AssessmentSection from './_components/AssessmentSection';
import DocumentDownloads from './_components/DocumentDownloads';
import BodyCameraVideo from './_components/BodyCameraVideo';
import HeroTitle from './_components/HeroTitle';
import TechnologyStage from './_components/TechnologyStage';
import { bodyCameraProductImages } from '@/lib/bodyCameraSolutions/images';

const pageUrl = `${bodyCameraBrand.baseUrl}${bodyCameraBrand.hubPath}`;

export const metadata: Metadata = pageShareMetadata('/body-camera-solutions', {
  title: 'Body Camera & Digital Evidence Solutions Nigeria',
  description:
    'Buy Hytera body cameras, docking and evidence software from Sure Imports in Nigeria. Get a quote with configuration, training and support for your organisation.',
  keywords: [
    'body camera Nigeria',
    'body worn camera supplier Nigeria',
    'Hytera body camera Nigeria',
    'digital evidence management Nigeria',
    '4G body camera Nigeria',
    'body camera for security companies',
  ],
  alternates: { canonical: pageUrl },
  robots: BODY_CAMERA_LAUNCH_READY
    ? { index: true, follow: true }
    : { index: false, follow: false, noarchive: true },
  openGraph: {
    title: 'Body Camera & Digital Evidence Solutions for Nigeria',
    description:
      'Choose Hytera body cameras, docking and evidence software with Sure Imports. Tell us your team size and requirements for a tailored quote.',
    type: 'website',
    url: pageUrl,
    siteName: 'Sure Imports',
    images: [
      {
        url: `${bodyCameraBrand.baseUrl}${bodyCameraProductImages.sc580.src}`,
        alt: bodyCameraProductImages.sc580.alt,
      },
    ],
  },
});

const workflow = [
  {
    title: 'Capture',
    text: 'Record clear video, audio and photographs in the field.',
    icon: Camera,
  },
  {
    title: 'Collect',
    text: 'Dock, charge and acquire recordings through a controlled handover.',
    icon: Server,
  },
  {
    title: 'Protect',
    text: 'Encrypt, retain and restrict access to sensitive evidence.',
    icon: LockKeyhole,
  },
  {
    title: 'Investigate',
    text: 'Search, tag, link, review and redact evidence efficiently.',
    icon: Eye,
  },
  {
    title: 'Share',
    text: 'Disclose authorised copies through traceable workflows.',
    icon: FileCheck2,
  },
];

const industries = [
  {
    title: 'Banks & financial institutions',
    href: '/body-camera-solutions/body-cameras-for-banks',
    icon: Landmark,
    text: 'Security, sensitive operations, incident review and staff protection.',
  },
  {
    title: 'Private security',
    href: '/body-camera-solutions/body-cameras-for-security-companies',
    icon: ShieldCheck,
    text: 'Guard accountability, client-site evidence and live escalation.',
  },
  {
    title: 'Government & public safety',
    href: '/body-camera-solutions/body-cameras-for-government',
    icon: Building2,
    text: 'Enforcement, inspections and auditable public-facing operations.',
  },
  {
    title: 'Transport & logistics',
    href: '/body-camera-solutions/body-cameras-for-transport-and-logistics',
    icon: Truck,
    text: 'Fleet, terminal, cargo handover and field-team incidents.',
  },
  {
    title: 'Oil, gas & industry',
    href: '/body-camera-solutions/body-cameras-for-oil-gas-and-industry',
    icon: Waves,
    text: 'Site security, inspections, remote supervision and safety review.',
  },
];

const faqs = [
  {
    question: 'Does Sure Imports supply only the body cameras?',
    answer:
      'We supply cameras as well as complete systems. Tell us what you already have and what you need. Your quote will set out the equipment, software, configuration, training and support included.',
  },
  {
    question: 'Can the solution be deployed on premises?',
    answer:
      'Yes. Hytera Digital Evidence Management supports on-premises and cloud options. We help you choose based on where recordings should be held, your connectivity, storage needs and running costs.',
  },
  {
    question: 'Can prices be quoted in naira and US dollars?',
    answer:
      'Yes. Product and project quotations can be prepared in NGN or USD based on your selected equipment, deployment model and support requirements.',
  },
  {
    question: 'Can we run a pilot before a large deployment?',
    answer:
      'Yes. For a larger order, a pilot lets your staff try the cameras and check recording, connectivity, charging and evidence collection at your own sites. We can scope it as part of your proposal.',
  },
  {
    question: 'Do you support tenders and RFPs?',
    answer:
      'Yes. Send your brief and submission deadline. We will review the requirements, prepare an equipment and services proposal and seek manufacturer clarification where needed.',
  },
  {
    question: 'Can Sure Imports serve organisations outside Nigeria?',
    answer:
      'Yes, subject to destination, manufacturer territory rules, shipping, implementation and support requirements. USD quotations are available for eligible African markets.',
  },
];

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Service',
      '@id': `${pageUrl}#service`,
      name: 'Body-Worn Camera and Digital Evidence Solutions',
      description: metadata.description,
      url: pageUrl,
      serviceType:
        'Enterprise body-worn camera and digital evidence deployment',
      provider: {
        '@type': 'Organization',
        name: 'Sure Imports',
        url: bodyCameraBrand.baseUrl,
      },
      areaServed: [
        { '@type': 'Country', name: 'Nigeria' },
        { '@type': 'Place', name: 'Africa' },
      ],
      brand: { '@type': 'Brand', name: 'Hytera' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    },
    {
      '@type': 'VideoObject',
      name: 'Hytera Body Camera and Digital Evidence Solution Overview',
      description:
        'See how Hytera body cameras support frontline recording, evidence collection and coordinated operations across the incident workflow.',
      thumbnailUrl: [bodyCameraVideo.posterUrl],
      uploadDate: '2026-08-23',
      duration: 'PT2M0S',
      contentUrl: bodyCameraVideo.manifestUrl,
      embedUrl: bodyCameraVideo.playerUrl,
    },
  ],
};

const sectionEyebrow =
  'text-xs font-bold uppercase tracking-[0.22em] text-brand-orange-600 dark:text-brand-orange-400';

export default function BodyCameraSolutionsPage() {
  return (
    <main
      className={`${styles.page} overflow-hidden`}
      data-si-page-theme="service"
    >
      <JsonLdScript data={schema} />

      <section
        className={`${heroLayout.flow} ${styles.hero} si-body-hero relative px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-24`}
      >
        <div className="si-public-inner relative mx-auto grid items-center gap-x-14 gap-y-8 lg:grid-cols-[0.92fr_1.08fr]">
          <div className={`${styles.copy} min-w-0 max-w-2xl`}>
            <HeroPill>
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Hytera body-camera solutions
            </HeroPill>
            <p className={`${sectionEyebrow} mt-7`}>
              {bodyCameraBrand.partnerDesignation} ·{' '}
              {bodyCameraBrand.partnerRegion}
            </p>
            <HeroTitle
              lines={[
                'Body cameras.',
                'Clearer evidence.',
                'Support that stays.',
              ]}
            />
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg">
              Equip your team with Hytera body cameras from Sure Imports. We
              help you choose the cameras, collect the recordings and manage the
              evidence, with configuration, training and support.
            </p>
          </div>

          <TechnologyStage
            image={bodyCameraProductImages.sc580}
            eyebrow="Connected operations"
            status="Hytera SC580"
            priority
            className="order-3 lg:col-start-2 lg:row-span-2 lg:row-start-1"
          />

          <div
            className={`${styles.actions} order-2 max-w-2xl lg:col-start-1 lg:row-start-2`}
          >
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="#assessment"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#153f87] px-6 py-3.5 text-sm font-bold text-white shadow-[0_14px_32px_rgba(21,63,135,0.24)] transition hover:-translate-y-0.5 hover:bg-[#0f326f]"
              >
                Request a quote{' '}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="#solutions"
                className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white/80 px-6 py-3.5 text-sm font-bold text-slate-800 transition hover:border-slate-400 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-white"
              >
                Compare body cameras
              </Link>
            </div>
            <div className="mt-9 grid max-w-xl grid-cols-3 border-y border-slate-200/80 py-4 text-left dark:border-white/10">
              {[
                ['Local', 'Nigeria support'],
                ['Flexible', 'NGN / USD'],
                ['Scalable', 'Pilot to fleet'],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="border-l border-slate-200 px-3 first:border-l-0 first:pl-0 dark:border-white/10 sm:px-5"
                >
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    {label}
                  </p>
                  <p className="mt-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 sm:text-xs">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="si-dark-surface bg-[#07111f] px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8">
        <div className="si-public-inner mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">
            From recording to review
          </p>
          <div className="mt-4 grid gap-10 lg:grid-cols-[0.66fr_1.34fr] lg:gap-16">
            <div>
              <h2 className="max-w-md text-4xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl">
                Keep the recording. Find the answers.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-7 text-slate-400 sm:text-base">
                Choose the cameras, docking and evidence software together. Your
                team needs a simple way to record an incident, return the camera
                and find the right footage when a question comes up.
              </p>
            </div>
            <ol className="grid overflow-hidden border border-white/10 sm:grid-cols-5">
              {workflow.map(({ title, text, icon: Icon }, index) => (
                <li
                  key={title}
                  className="relative border-b border-white/10 p-5 last:border-b-0 sm:min-h-56 sm:border-b-0 sm:border-r sm:last:border-r-0"
                >
                  <span className="text-[10px] font-bold tracking-[0.18em] text-slate-500">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="mt-8">
                    <Icon className="h-5 w-5 text-cyan-300" />
                    <h3 className="mt-4 font-bold">{title}</h3>
                    <p className="mt-2 text-xs leading-5 text-slate-400">
                      {text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <BodyCameraVideo />

      <article className="mx-auto mb-16 max-w-[var(--si-content-max)] px-4 sm:px-6 lg:px-8">
        <section id="solutions" className="scroll-mt-28 py-16 sm:py-20">
          <p className={sectionEyebrow}>Choose your camera</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Record for review, or connect your team live.
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {[
              {
                name: 'GC550 Standard Evidence',
                tag: 'Reliable capture',
                href: '/body-camera-solutions/hytera-gc550',
                text: 'Compact 2K recording for teams focused on straightforward capture, central docking and controlled evidence retention.',
                features: [
                  'Under 120 g',
                  '2K recording',
                  'Slide-to-record control',
                  'Central docking and DEM',
                ],
                image: bodyCameraProductImages.gc550,
              },
              {
                name: 'SC580 Connected Command',
                tag: 'Live operations',
                href: '/body-camera-solutions/hytera-sc580',
                text: 'Smart 4G body-worn video for teams that also need live visibility, location information and voice coordination.',
                features: [
                  '4G/WLAN live video',
                  'Push-to-talk',
                  'Positioning',
                  'Record and stream',
                ],
                image: bodyCameraProductImages.sc580,
              },
            ].map((solution) => (
              <div
                key={solution.name}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 dark:border-white/10 dark:bg-slate-900"
              >
                <TechnologyStage
                  image={solution.image}
                  eyebrow={solution.tag}
                  status={
                    solution.name.startsWith('SC580')
                      ? 'Connected'
                      : 'Record ready'
                  }
                  compact
                />
                <div className="p-7 sm:p-8">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700 dark:text-blue-400">
                    {solution.tag}
                  </p>
                  <h3 className="mt-3 text-2xl font-bold">{solution.name}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {solution.text}
                  </p>
                  <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                    {solution.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
                      >
                        <Check className="h-3.5 w-3.5 text-brand-orange-600" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={solution.href}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-brand-orange-600 dark:text-blue-300"
                  >
                    Explore this camera <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 grid border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900 lg:grid-cols-3">
            {[
              {
                title: 'Digital Evidence Management',
                href: '/body-camera-solutions/digital-evidence-management',
                text: 'Protect, search, review, redact and share evidence.',
                icon: Database,
              },
              {
                title: 'EDS30 Docking Station',
                href: '/body-camera-solutions/hytera-eds30-docking-station',
                text: 'Acquire and charge eight cameras simultaneously.',
                icon: Server,
              },
              {
                title: 'Live Command & Dispatch',
                href: '/body-camera-solutions/live-command-and-dispatch',
                text: 'Connect selected field users to authorised dispatchers.',
                icon: Radio,
              },
            ].map(({ title, href, text, icon: Icon }) => (
              <Link
                key={title}
                href={href}
                className="group relative border-b border-slate-200 p-6 transition last:border-b-0 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/[0.03] lg:border-b-0 lg:border-r lg:last:border-r-0"
              >
                <Icon className="h-5 w-5 text-blue-700 dark:text-cyan-300" />
                <span className="mt-7 block">
                  <span className="block font-bold">{title}</span>
                  <span className="mt-2 block text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {text}
                  </span>
                </span>
                <ArrowRight className="absolute right-6 top-6 h-4 w-4 text-slate-400 transition group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </section>

        <section className="py-8 sm:py-12">
          <div className="si-dark-surface relative overflow-hidden rounded-2xl bg-[#0b1930] p-7 text-white sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(34,211,238,0.12),transparent_30%),linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:auto,48px_48px,48px_48px]" />
            <div className="relative">
              <div className="grid gap-7 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
                <div>
                  <Database className="h-7 w-7 text-cyan-300" />
                  <p className="mt-5 text-xs font-bold uppercase tracking-[0.22em] text-brand-orange-400">
                    Secure by design
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                    From field footage to useful, auditable evidence.
                  </h2>
                </div>
                <div>
                  <p className="text-sm leading-7 text-slate-300 sm:text-base">
                    Hytera DEM centralises video, audio, photographs and
                    documents so authorised teams can manage cases without
                    losing control of sensitive material.
                  </p>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {[
                      'AES-256 encryption and digital signatures',
                      'Case and evidence linkage',
                      'User and function permissions',
                      'Activity logs and audit trails',
                      'Evidence search and tagging',
                      'Video, audio and privacy redaction',
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm font-semibold text-slate-200"
                      >
                        <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/body-camera-solutions/digital-evidence-management"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-cyan-300 hover:text-white"
                  >
                    Explore evidence management{' '}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="industries"
          className="scroll-mt-28 border-t border-slate-200 py-16 dark:border-slate-800 sm:py-20"
        >
          <p className={sectionEyebrow}>Find your industry</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Built around the work your team does.
          </h2>
          <div className="mt-7 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {industries.map(({ title, href, icon: Icon, text }) => (
              <Link
                key={title}
                href={href}
                className="group grid gap-2 py-5 sm:grid-cols-[2rem_1fr_auto] sm:items-center sm:gap-4"
              >
                <Icon className="h-5 w-5 text-blue-700 dark:text-blue-400" />
                <span>
                  <span className="block font-bold">{title}</span>
                  <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                    {text}
                  </span>
                </span>
                <ArrowRight className="hidden h-4 w-4 text-slate-400 transition group-hover:translate-x-1 sm:block" />
              </Link>
            ))}
          </div>
        </section>

        {bodyCameraPlaceholders.caseStudyApproved ? (
          <section className="border-t border-slate-200 py-16 dark:border-slate-800 sm:py-20">
            <p className={sectionEyebrow}>Deployment story</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">
              A 1,000-user evidence environment for a Nigerian financial
              institution.
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              A removable case-study module covering a multi-site camera fleet,
              portable docking, 90-day retention, on-premises evidence
              management and an optional live command layer.
            </p>
          </section>
        ) : null}

        <DocumentDownloads />

        <section className="border-t border-slate-200 py-16 dark:border-slate-800 sm:py-20">
          <p className={sectionEyebrow}>Common questions</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">
            Questions about buying and getting started.
          </h2>
          <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {faqs.map((faq) => (
              <details key={faq.question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-bold [&::-webkit-details-marker]:hidden">
                  <span>{faq.question}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-blue-700 transition-transform group-open:rotate-180 dark:text-blue-400" />
                </summary>
                <p className="max-w-3xl pb-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </article>

      <AssessmentSection />
    </main>
  );
}
