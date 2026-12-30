import { completePageShare } from '@/lib/seo/share';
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
  const base = completePageShare(fallback);
  return completePageShare({
    ...base,
    ...(seo.title ? { title: seo.title } : {}),
    ...(seo.description ? { description: seo.description } : {}),
    ...(base.openGraph
      ? {
          openGraph: {
            ...base.openGraph,
            ...(seo.socialTitle || seo.title
              ? { title: seo.socialTitle || seo.title }
              : {}),
            ...(seo.socialDescription || seo.description
              ? { description: seo.socialDescription || seo.description }
              : {}),
          },
        }
      : {}),
    ...(base.twitter
      ? {
          twitter: {
            ...base.twitter,
            ...(seo.socialTitle || seo.title
              ? { title: seo.socialTitle || seo.title }
              : {}),
            ...(seo.socialDescription || seo.description
              ? { description: seo.socialDescription || seo.description }
              : {}),
          },
        }
      : {}),
  });
}
