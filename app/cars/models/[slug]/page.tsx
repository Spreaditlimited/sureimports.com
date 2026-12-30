import { shareSummary } from '@/lib/seo/share';
import { commerceData } from '@/lib/commerce-content/server';
import { emptyListingContent } from '@/lib/commerce-content/listing';
import {
  applyCommerceSeo,
  commerceMetadata,
} from '@/lib/commerce-content/metadata';
import { vehicleEntitySchema } from '@/lib/vehicles/schema';
import { getPlanSettings } from '@/lib/vehicles/plans';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  vehicleCatalogue,
  vehicleRates,
  publicVehicle,
} from '@/lib/vehicles/data';
import VehicleDetail from '../../VehicleDetail';
import VehicleBuyingGuide from '../../VehicleBuyingGuide';
import { carsSocialImage, vehicleSocialImage } from '@/lib/vehicles/social';
export const dynamic = 'force-dynamic';
type Props = {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    configuration?: string;
    quantity?: string;
  }>;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const model = (await vehicleCatalogue()).find(
    (m) => m.slug === slug && m.published,
  );
  if (!model) notFound();
  const searchName =
    slug === 'byd-yuan-plus' ? 'BYD Atto 3 (Yuan Plus)' : model.name;
  const title = `${searchName} Price in Nigeria | Specs & Import Quote`;
  const description = `Compare ${model.name} specifications and Naira import estimates for Nigeria only. Sourced from China on order; shipping includes clearing, duties and taxes.`;
  const socialDescription = shareSummary(
    `${model.name}. ${model.description || description}`,
  );
  const url = `https://www.sureimports.com/cars/models/${slug}`;
  const photo = model.images.find((image) =>
    image.startsWith('https://res.cloudinary.com/'),
  );
  const socialImage = photo
    ? {
        ...carsSocialImage,
        url: vehicleSocialImage(photo),
        alt: `${model.name} — Sure Imports vehicles from China to Nigeria`,
      }
    : carsSocialImage;
  const listing = await commerceData(
    'listing.vehicle.' + slug,
    emptyListingContent,
  );
  return applyCommerceSeo(
    await commerceMetadata('seo.vehicle.' + slug, {
      title,
      description,
      alternates: { canonical: url },
      openGraph: {
        title,
        description: socialDescription,
        url,
        type: 'website',
        siteName: 'Sure Imports',
        images: [socialImage],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description: socialDescription,
        images: [{ url: socialImage.url, alt: socialImage.alt }],
      },
    }),
    listing.seo,
  );
}
export default async function VehiclePage({ params, searchParams }: Props) {
  const [{ slug }, query, models, rates] = await Promise.all([
    params,
    searchParams,
    vehicleCatalogue(),
    vehicleRates(),
  ]);
  const model = models.find((m) => m.slug === slug && m.published);
  if (!model) notFound();
  const vehicle = publicVehicle(model, rates);
  const url = `https://www.sureimports.com/cars/models/${slug}`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      vehicleEntitySchema(vehicle),
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://www.sureimports.com',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Cars & commercial vehicles',
            item: 'https://www.sureimports.com/cars',
          },
          { '@type': 'ListItem', position: 3, name: model.name, item: url },
        ],
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: `${model.name} in Nigeria`,
        description: model.description,
        breadcrumb: { '@id': `${url}#breadcrumb` },
        isPartOf: { '@id': 'https://www.sureimports.com/#website' },
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />
      <VehicleDetail
        planSettings={await getPlanSettings()}
        key={`${slug}:${query.configuration || ''}:${query.quantity || ''}`}
        model={vehicle}
      >
        <VehicleBuyingGuide
          model={vehicle}
          related={models
            .filter(
              (m) =>
                m.published && m.slug !== slug && m.category === model.category,
            )
            .slice(0, 3)
            .map(({ slug, name }) => ({ slug, name }))}
        />
      </VehicleDetail>
    </>
  );
}
