import { createHash } from 'node:crypto';
import auditedCatalogue from './sales-copy-catalogue.json' with { type: 'json' };
import { phoneSalesProfiles } from './sales-profiles.ts';
import { laptopSalesProfiles } from './laptop-sales-profiles.ts';
import { phoneSalesNarratives } from './phone-sales-narratives.ts';
import { laptopSalesNarratives } from './laptop-sales-narratives.ts';

export type SalesCopyInput = {
  pidProduct: string;
  productName: string | null;
  productCategory: string | null;
  productDescription: string | null;
  productFeature: string | null;
  productSpecification: string | null;
  productCondition: string | null;
  productStatus: string | null;
  warrantyPeriod: string | null;
};
type Facts = {
  hash: string;
  category: string;
  model: string;
  storage: string;
  ram?: string;
  colour?: string;
  sim?: string;
  profile?: string;
  processor?: string;
  year?: string;
  gpu?: string;
  storagePending?: boolean;
};

export function salesCopyFingerprint(product: SalesCopyInput) {
  return createHash('sha256')
    .update(
      JSON.stringify([
        product.productName,
        product.productCategory,
        product.productDescription,
        product.productFeature,
        product.productSpecification,
        product.productCondition,
      ]),
    )
    .digest('hex');
}

function warranty(product: SalesCopyInput) {
  const isNew = ['NEW', 'BRAND_NEW'].includes(product.productCondition || '');
  const months =
    Number(product.warrantyPeriod?.match(/^MONTHS(\d+)$/)?.[1]) ||
    (product.productCategory === 'phone' || isNew ? 12 : 3);
  return `${months}-month limited warranty under our warranty policy`;
}

/** Only replaces the exact audited copy. Subsequent admin edits always win. */
export function productSalesCopy(product: SalesCopyInput) {
  if (product.productStatus === 'unavailable') return null;
  if (
    !['PRE_OWNED', 'REFURBISHED', 'NEW', 'BRAND_NEW'].includes(
      product.productCondition || '',
    )
  )
    return null;
  const facts = (auditedCatalogue as Record<string, Facts>)[product.pidProduct];
  if (
    !facts ||
    facts.category !== product.productCategory ||
    salesCopyFingerprint(product) !== facts.hash
  )
    return null;
  const phone = facts.category === 'phone';
  const profile = phone
    ? phoneSalesProfiles[facts.model]
    : laptopSalesProfiles[facts.profile || ''];
  if (!profile) return null;
  const condition = ['NEW', 'BRAND_NEW'].includes(
    product.productCondition || '',
  )
    ? 'Brand new'
    : phone
      ? 'Refurbished'
      : 'Pre-owned';
  const coverage = warranty(product);
  const narrative = (phone ? phoneSalesNarratives : laptopSalesNarratives)[
    product.pidProduct
  ];
  if (!narrative) return null;
  const sim = facts.sim
    ? `${facts.sim}; we confirm the regional physical SIM/eSIM arrangement for your order`
    : 'We confirm the regional physical SIM/eSIM arrangement for your order';
  const videoNote =
    facts.model === 'iPhone 14 Pro Max'
      ? facts.storage === '128GB'
        ? 'ProRes recording on this 128GB model supports up to 1080p at 30 frames per second.'
        : 'This storage configuration supports ProRes recording up to 4K at 30 frames per second.'
      : null;
  const features = [
    ...(!phone && facts.processor && facts.profile !== 'pro-14-2021'
      ? [`${facts.processor}${facts.year ? ` · ${facts.year} model` : ''}`]
      : []),
    ...profile.benefits,
    ...(phone
      ? [`${facts.storage} storage for your apps, photos and files`]
      : []),
    ...(phone && facts.ram ? [`${facts.ram} RAM for this configuration`] : []),
    ...(phone && facts.sim
      ? [`${facts.sim} specified; regional setup confirmed for your order`]
      : []),
    ...(phone && facts.colour ? [`Colour: ${facts.colour}`] : []),
    ...(!phone
      ? [
          `${facts.ram} ${facts.processor?.startsWith('Apple M') ? 'unified memory' : 'RAM'}${facts.storagePending ? '; SSD capacity confirmed with your order' : ` and ${facts.storage} SSD storage`}`,
        ]
      : []),
    ...(!phone && facts.gpu
      ? [`Dedicated ${facts.gpu} graphics for compatible applications`]
      : []),
    ...(videoNote ? [videoNote] : []),
  ];
  const specifications = [
    `Model: ${facts.model}`,
    ...profile.specifications.filter(
      (line) => !line.startsWith('Processor family:'),
    ),
    ...(facts.processor ? [`Processor: ${facts.processor}`] : []),
    ...(facts.year ? [`Model year: ${facts.year}`] : []),
    ...(facts.ram ? [`${phone ? 'RAM' : 'Memory'}: ${facts.ram}`] : []),
    `Storage: ${facts.storagePending ? 'SSD; installed capacity confirmed with your order' : facts.storage + (phone ? '' : ' SSD')}`,
    ...(!phone &&
    facts.gpu &&
    !profile.specifications.some((line) => line.startsWith('Graphics:'))
      ? [`Graphics: ${facts.gpu}`]
      : []),
    `Condition: ${condition}`,
    ...(phone
      ? [
          `SIM: ${sim}`,
          `Colour: ${facts.colour || 'Ask our team for available colours'}`,
        ]
      : []),
    `Warranty: ${coverage}`,
    'Sold and supplied by: Sure Imports',
    'Sourcing: China, after you order',
    'Delivery: Your address in Nigeria; included in the displayed price',
    'Estimated delivery: 10–15 business days, subject to our shipping policy',
  ];
  return {
    condition,
    description: narrative,
    features: [...new Set(features)].join('\n'),
    specifications: [...new Set(specifications)].join('\n'),
  };
}
