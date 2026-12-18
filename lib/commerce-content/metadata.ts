import type { Metadata } from 'next';
import { commerceData } from './server';
export const defaultCommerceSeo = {
  title: '',
  description: '',
  socialTitle: '',
  socialDescription: '',
};
export async function commerceMetadata(
  key: string,
  fallback: Metadata,
): Promise<Metadata> {
  const seo = await commerceData(key, defaultCommerceSeo);
  return applyCommerceSeo(fallback, seo);
}
export function applyCommerceSeo(
  fallback: Metadata,
  seo: typeof defaultCommerceSeo,
): Metadata {
  return {
    ...fallback,
    ...(seo.title ? { title: seo.title } : {}),
    ...(seo.description ? { description: seo.description } : {}),
    ...(fallback.openGraph
      ? {
          openGraph: {
            ...fallback.openGraph,
            ...(seo.socialTitle || seo.title
              ? { title: seo.socialTitle || seo.title }
              : {}),
            ...(seo.socialDescription || seo.description
              ? { description: seo.socialDescription || seo.description }
              : {}),
          },
        }
      : {}),
    ...(fallback.twitter
      ? {
          twitter: {
            ...fallback.twitter,
            ...(seo.socialTitle || seo.title
              ? { title: seo.socialTitle || seo.title }
              : {}),
            ...(seo.socialDescription || seo.description
              ? { description: seo.socialDescription || seo.description }
              : {}),
          },
        }
      : {}),
  };
}
