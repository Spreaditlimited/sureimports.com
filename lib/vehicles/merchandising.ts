import type { PublicVehicle } from './data';
import { landedBounds, matchesUse, type SearchVariant } from './search.ts';

export const featuredVehicleSlugs = [
  'byd-yuan-plus',
  'changan-lumin',
  'ruichi-ec75',
  'ruichi-r5',
] as const;
export const vehicleCollections = [
  {
    use: 'commuting',
    title: 'City & commuting',
    description: 'Explore cars for everyday journeys.',
    representative: 'changan-lumin',
  },
  {
    use: 'family',
    title: 'Family travel',
    description: 'Compare seating, space and range.',
    representative: 'byd-yuan-plus',
  },
  {
    use: 'delivery',
    title: 'Cargo & deliveries',
    description: 'Find the right vehicle for your routes.',
    representative: 'ruichi-ec75',
  },
  {
    use: 'passengers',
    title: 'Passenger transport',
    description: 'Explore your next fleet addition.',
    representative: 'ruichi-r5',
  },
] as const;

export function selectFeaturedVehicles(
  models: readonly PublicVehicle[],
  selected: readonly string[] = featuredVehicleSlugs,
) {
  return selected.flatMap((slug) => {
    const model = models.find((item) => item.slug === slug);
    return model?.images.length && model.variants.length ? [model] : [];
  });
}

export function collectionVehicle(
  models: readonly PublicVehicle[],
  use: string,
  preferred: string,
) {
  const matches = models.filter(
    (model) =>
      model.images.length &&
      model.variants.some((variant) => matchesUse(model, variant, use)),
  );
  return matches.find((model) => model.slug === preferred) || matches[0];
}

export function vehicleCardSummary(variants: readonly SearchVariant[]) {
  const bounds = variants
    .map(landedBounds)
    .filter(
      (price): price is NonNullable<ReturnType<typeof landedBounds>> =>
        price !== null,
    );
  const ranges = variants
    .map((variant) => variant.rangeKm)
    .filter((range): range is number => range !== null);
  const minimum = bounds.length
    ? Math.min(...bounds.map((price) => price.min))
    : null;
  const maximum = bounds.length
    ? Math.max(...bounds.map((price) => price.max))
    : null;
  return {
    minimum,
    maximum,
    indicative: bounds.some((price) => price.indicative),
    range: ranges.length ? Math.max(...ranges) : null,
  };
}
