import { campaigns as groupBuyCampaigns } from '@/lib/group-buy/store';
import { companyVideo, companyFilmPage } from '@/lib/website-videos/company';
import { videoThumbnail } from '@/lib/website-videos/policy';
import { procurementVideo } from '@/lib/website-videos/public';
import { MetadataRoute } from 'next';
import { getPublicPublishedReports } from '@/lib/intelligence/reports';
import { listCatalogs } from '@/lib/intelligence/catalogLibrary';
import { prisma } from '@/lib/prisma';
import { isRedirectedBlogSlug } from '@/lib/blogRedirects';
import { vehicleCatalogue } from '@/lib/vehicles/data';
import { resolveMediaUrl } from '@/lib/cloudinary/url';
import { shopCategories, shopProductUrl } from '@/lib/shop/discovery';
import { iphone14ProMaxPath } from '@/lib/shop/iphone-14-pro-max';
import { pixel9ProDuplicate256Id, pixel9ProPath } from '@/lib/shop/pixel-9-pro';
import { galaxyS22UltraPath } from '@/lib/shop/galaxy-s22-ultra';
import { iphone13Path } from '@/lib/shop/iphone-13';
import { iphone12ProGuides, iphone12ProPath } from '@/lib/shop/iphone-12-pro';
import {
  priorityTwoPath,
  priorityTwoSlugs,
} from '@/lib/shop/priority-two-guides';
import { wholesaleModels } from '@/lib/shop/wholesale/models';
import {
  BODY_CAMERA_LAUNCH_READY,
  bodyCameraLaunchPaths,
} from '@/lib/bodyCameraSolutions/config';

interface BlogForSitemap {
  blogSlug: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

// Blog publication is database-driven, including future-dated scheduled posts.
// Generate the sitemap at request time so newly public posts appear without a redeploy.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://www.sureimports.com';

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/faqs`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/register`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/machines`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/contact-us`, changeFrequency: 'monthly', priority: 0.7 },
    {
      url: baseUrl,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: 'monthly',
      priority: 0.8,
      videos: [
        {
          title: companyVideo.title,
          description: companyVideo.description,
          thumbnail_loc: videoThumbnail(companyVideo.videoId).url,
          player_loc: `https://www.youtube-nocookie.com/embed/${companyVideo.videoId}`,
          publication_date: companyVideo.uploadDate,
          duration: companyVideo.durationSeconds,
        },
      ],
    },
    {
      url: `${baseUrl}/blog`,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/import-hub`,
      lastModified: '2026-09-22T00:00:00.000Z',
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/import-from-china-to-uk`,
      lastModified: '2026-09-22T00:00:00.000Z',
      changeFrequency: 'monthly',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/import-from-china-to-nigeria`,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/china-sourcing-agent-nigeria`,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/china-supplier-payment-service-nigeria`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/supplier-intelligence`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/supplier-verification`,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/supplier-intelligence/reports`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/start`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/buy-from-chinese-websites`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/ship-with-us`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/track`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/shipping-rate`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/buy-phones-from-china`,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/corporate-sourcing`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/laptops-for-business`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/air-vs-sea-calculator`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/tools/cbm-volumetric-weight-calculator`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/tools/carton-optimization`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/tools/generator-sizing`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/tools/landed-cost-estimator`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/tools/retail-price-builder`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms-and-conditions`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/shipping-policy`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/warranty-policy`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  if (BODY_CAMERA_LAUNCH_READY) {
    staticPages.push(
      ...bodyCameraLaunchPaths.map((path, index) => ({
        url: `${baseUrl}${path}`,
        changeFrequency: 'weekly' as const,
        priority: index === 0 ? 0.95 : 0.85,
      })),
    );
  }

  // Fetch published blog posts dynamically
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    const blogs = await prisma.blog.findMany({
      where: {
        blogPublished: true,
        xStaus: 'active',
        AND: [
          { OR: [{ createdAt: null }, { createdAt: { lte: new Date() } }] },
        ],
      },
      select: {
        blogSlug: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    blogPages = blogs
      .filter(
        (blog: BlogForSitemap) =>
          blog.blogSlug &&
          blog.blogSlug.length > 0 &&
          !isRedirectedBlogSlug(blog.blogSlug),
      )
      .map((blog: BlogForSitemap) => ({
        url: `${baseUrl}/blog/${blog.blogSlug}`,
        lastModified:
          blog.updatedAt?.toISOString() ||
          blog.createdAt?.toISOString() ||
          undefined,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }));
  } catch (error) {
    console.error('Error fetching blogs for sitemap:', error);
  }

  let reportPages: MetadataRoute.Sitemap = [];
  try {
    const { reports } = await getPublicPublishedReports();
    reportPages = reports.map((report) => ({
      url: `${baseUrl}/supplier-intelligence/reports/${report.slug}`,
      lastModified: report.updatedAt || report.publishedAt || undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    }));
  } catch (error) {
    console.error(
      'Error fetching Supplier Intelligence reports for sitemap:',
      error,
    );
  }

  let vehiclePages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/cars`, changeFrequency: 'weekly', priority: 0.9 },
  ];
  try {
    vehiclePages = [
      ...vehiclePages,
      ...(await vehicleCatalogue())
        .filter((m) => m.published)
        .map((m) => ({
          url: `${baseUrl}/cars/models/${m.slug}`,
          changeFrequency: 'weekly' as const,
          priority: 0.8,
          images: m.images.filter((url) => /^https?:\/\//.test(url)),
        })),
    ];
  } catch (error) {
    console.error('Unable to load vehicle sitemap entries', error);
  }
  const products = await prisma.store.findMany({
    where: {
      pidProduct: { not: pixel9ProDuplicate256Id },
      productVisibility: true,
      OR: [
        { productStatus: null },
        { productStatus: '' },
        { productStatus: 'available' },
      ],
    },
    select: {
      pidProduct: true,
      productCategory: true,
      productImage: true,
      updatedAt: true,
      createdAt: true,
    },
  });
  const shopPages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/shop`, changeFrequency: 'daily', priority: 0.9 },
    {
      url: `${baseUrl}/shop/wholesale`,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/shop/wholesale/build-carton`,
      changeFrequency: 'weekly',
      priority: 0.75,
    },
    ...Object.entries(wholesaleModels)
      .filter(([slug]) => slug !== 'poco-c95')
      .map(([slug, model]) => ({
        url: `${baseUrl}/shop/wholesale/${slug}`,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
        ...(model.image ? { images: [`${baseUrl}${model.image}`] } : {}),
      })),
    {
      url: `${baseUrl}/shop/phone-prices`,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${baseUrl}${iphone14ProMaxPath}`,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${baseUrl}${pixel9ProPath}`,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${baseUrl}${galaxyS22UltraPath}`,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${baseUrl}${iphone13Path}`,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    ...Object.keys(iphone12ProGuides).map((slug) => ({
      url: `${baseUrl}${iphone12ProPath(slug)}`,
      changeFrequency: 'daily' as const,
      priority: 0.85,
    })),
    ...priorityTwoSlugs.map((slug) => ({
      url: `${baseUrl}${priorityTwoPath(slug)}`,
      changeFrequency: 'daily' as const,
      priority: 0.85,
    })),
    {
      url: `${baseUrl}/shop/compare-phones`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/shop/unavailable-phones`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    ...shopCategories
      .filter((category) =>
        products.some((product) => product.productCategory === category.value),
      )
      .map((category) => ({
        url: `${baseUrl}/shop/category/${category.slug}`,
        changeFrequency: 'daily' as const,
        priority: 0.8,
      })),
    ...products.map((product) => {
      const image = resolveMediaUrl(product.productImage);
      return {
        url: shopProductUrl(product.pidProduct),
        lastModified: product.updatedAt || product.createdAt || undefined,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
        ...(image ? { images: [new URL(image, baseUrl).href] } : {}),
      };
    }),
  ];
  const video = await procurementVideo();
  const videoPages: MetadataRoute.Sitemap = [
    {
      url: companyFilmPage,
      changeFrequency: 'monthly',
      priority: 0.8,
      videos: [
        {
          title: companyVideo.title,
          description: companyVideo.description,
          thumbnail_loc: videoThumbnail(companyVideo.videoId).url,
          player_loc: `https://www.youtube-nocookie.com/embed/${companyVideo.videoId}`,
          publication_date: companyVideo.uploadDate,
          duration: companyVideo.durationSeconds,
        },
      ],
    },
    {
      url: `${baseUrl}/buy-from-chinese-websites/video`,
      changeFrequency: 'weekly',
      priority: 0.8,
      videos: [
        {
          title: video.title,
          description: video.description,
          thumbnail_loc: videoThumbnail(video.videoId).url,
          player_loc: `https://www.youtube-nocookie.com/embed/${video.videoId}`,
          publication_date: video.uploadDate,
          duration: video.durationSeconds,
        },
      ],
    },
  ];
  const catalogPages: MetadataRoute.Sitemap = (await listCatalogs()).map(
    (catalog) => ({
      url: `${baseUrl}/supplier-intelligence/catalogs/${catalog.slug}`,
      changeFrequency: 'monthly',
      priority: 0.7,
      images: [new URL(catalog.coverImageUrl, baseUrl).href],
    }),
  );
  let groupBuyPages: MetadataRoute.Sitemap = [];
  try { groupBuyPages = [{url: `${baseUrl}/group-buy`, changeFrequency: 'daily', priority: 0.7}, ...(await groupBuyCampaigns()).map(c => ({url: `${baseUrl}/group-buy/${c.slug}`, lastModified: new Date(c.updatedAt), changeFrequency: 'daily' as const, priority: 0.6, images:[c.imageUrl]}))]; } catch { /* Additive migration may be pending. Existing sitemap remains available. */ }
  return [
    ...groupBuyPages,
    ...staticPages,
    ...blogPages,
    ...reportPages,
    ...catalogPages,
    ...vehiclePages,
    ...shopPages,
    ...videoPages,
  ];
}
