import type { Metadata } from 'next';
import pages from './share-pages.json';
import { collectionShareImage } from './share-collections';

const origin = 'https://www.sureimports.com';
const genericImage = '/images/sure-imports-social-card.png';
const registry: Record<
  string,
  { title: string; label: string; description: string }
> = pages;

/** Plain, bounded share copy; never expose markup or split the last word. */
export function shareSummary(value: string, limit = 200): string {
  const text = value
    .replace(/<\s*(script|style)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit - 1);
  const end = cut.lastIndexOf(' ');
  return (
    (end > limit / 2 ? cut.slice(0, end) : cut).replace(/[\s,;:.]+$/, '') + '…'
  );
}

/** Share crawlers receive a whole product, with a stable JPEG format on Cloudinary. */
export function productShareImage(
  value: string | null | undefined,
  alt: string,
) {
  if (!value) return [];
  let url: URL;
  try {
    url = new URL(value, origin);
  } catch {
    return [];
  }
  if (!['http:', 'https:'].includes(url.protocol)) return [];
  const cloudinary =
    url.hostname === 'res.cloudinary.com' &&
    url.pathname.includes('/image/upload/');
  return [
    {
      url: cloudinary
        ? url.href.replace(
            '/image/upload/',
            '/image/upload/c_pad,w_1200,h_630,b_rgb:f6f7fc/f_jpg,q_85/',
          )
        : url.href,
      alt,
      ...(cloudinary ? { width: 1200, height: 630, type: 'image/jpeg' } : {}),
    },
  ];
}

export function pageShareImage(path: string) {
  if (!registry[path]) return [];
  return [
    {
      url: collectionShareImage(path)
        ? `${origin}${collectionShareImage(path)}`
        : `${origin}/images/social/${path === '/' ? 'home' : path.slice(1).replaceAll('/', '--')}-v1.png`,
      width: 1200,
      height: 630,
      type: 'image/png',
      alt: registry[path].title,
    },
  ];
}
function titleText(value: Metadata['title']) {
  return typeof value === 'string'
    ? value
    : value &&
        ('absolute' in value
          ? value.absolute
          : 'default' in value
            ? value.default
            : undefined);
}
function hasSpecificImages(images: unknown): boolean {
  const values = Array.isArray(images) ? images : images ? [images] : [];
  return values.some((value) => {
    const url =
      typeof value === 'object' && !(value instanceof URL) ? value?.url : value;
    return Boolean(url) && !String(url).includes(genericImage);
  });
}
/** Complete both share formats while preserving authored images, canonicals and robots. */
export function pageShareMetadata(path: string, metadata: Metadata): Metadata {
  const og = metadata.openGraph;
  const twitter = metadata.twitter;
  const title = og?.title || titleText(metadata.title) || registry[path]?.title;
  const description =
    og?.description || metadata.description || registry[path]?.description;
  const images = hasSpecificImages(og?.images)
    ? og!.images
    : pageShareImage(path);
  const twitterImages = hasSpecificImages(twitter?.images)
    ? twitter!.images
    : images;
  return {
    ...metadata,
    openGraph: {
      type: 'website',
      siteName: 'Sure Imports',
      ...og,
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      url: og?.url || `${origin}${path}`,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      site: '@sureimports',
      ...twitter,
      title: twitter?.title || title,
      description: twitter?.description || description,
      images: twitterImages,
    },
  };
}
/** Commerce content overrides are applied first, then missing social fields are completed. */
export function completePageShare(metadata: Metadata): Metadata {
  const canonical = metadata.alternates?.canonical;
  const raw =
    typeof canonical === 'object' && !(canonical instanceof URL)
      ? canonical?.url
      : canonical;
  if (!raw) return metadata;
  try {
    const url = new URL(String(raw), origin);
    if (url.origin !== origin) return metadata;
    return pageShareMetadata(url.pathname, metadata);
  } catch {
    return metadata;
  }
}
