import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { prisma } from '@/lib/prisma';
import { availableShopProductWhere } from '@/lib/shop/product-availability';
import { wholesaleModels } from '@/lib/shop/wholesale/models';
import {
  validateContent,
  type ContentValue,
} from '@/lib/commerce-content/policy';
import { resolveMediaUrl } from '@/lib/cloudinary/url';
import { shareCollections } from '@/lib/seo/share-collections';
export const runtime = 'nodejs';

/** Only public catalogue images are read; preview cookies and customer data are ignored. */
async function productsFor(collection: (typeof shareCollections)[string]) {
  if (!collection.wholesale) {
    return prisma.store.findMany({
      where: {
        ...availableShopProductWhere,
        ...(collection.category
          ? { productCategory: collection.category }
          : {}),
        productImage: { not: null },
      },
      select: { productName: true, productImage: true },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 6,
    });
  }
  const rows = await prisma.$queryRaw<
    Array<{ documentKey: string; published: unknown }>
  >`SELECT documentKey,published FROM commerce_content_documents WHERE documentKey LIKE 'wholesale.model.%' AND published IS NOT NULL`;
  const published = new Map(
    rows.map((row) => [row.documentKey, row.published]),
  );
  return Object.entries(wholesaleModels)
    .slice(0, 6)
    .map(([slug, fallback]) => {
      let model = fallback;
      const raw = published.get('wholesale.model.' + slug);
      if (raw)
        try {
          model = validateContent(
            (typeof raw === 'string' ? JSON.parse(raw) : raw) as ContentValue,
            fallback,
            'wholesale.model.' + slug,
          ) as typeof fallback;
        } catch {
          /* Retain the same validated bundled model as the storefront. */
        }
      return { productName: model.name, productImage: model.image };
    });
}
async function imageData(value: string | null) {
  const raw = resolveMediaUrl(value);
  if (!raw) return null;
  const url = new URL(raw, 'https://www.sureimports.com');
  let bytes: Buffer;
  if (
    url.origin === 'https://www.sureimports.com' &&
    url.pathname.startsWith('/images/')
  ) {
    const file = path.resolve(
      process.cwd(),
      'public',
      '.' + decodeURIComponent(url.pathname),
    );
    if (
      !file.startsWith(path.resolve(process.cwd(), 'public/images') + path.sep)
    )
      return null;
    bytes = await readFile(file);
  } else if (
    url.hostname === 'res.cloudinary.com' &&
    url.protocol === 'https:' &&
    url.pathname.includes('/image/upload/')
  ) {
    const image = url.href.replace(
      '/image/upload/',
      '/image/upload/c_limit,w_600,h_600/f_png,q_85/',
    );
    const response = await fetch(image, {
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    });
    if (
      !response.ok ||
      Number(response.headers.get('content-length')) > 8_000_000
    )
      return null;
    bytes = Buffer.from(await response.arrayBuffer());
  } else return null;
  if (bytes.length > 8_000_000) return null;
  const png = await sharp(bytes)
    .resize(420, 340, { fit: 'contain', background: '#f6f7fc' })
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ collection: string }> },
) {
  const key = (await params).collection;
  const collection = Object.hasOwn(shareCollections, key) ? shareCollections[key] : null;
  if (!collection) return new Response('Not found', { status: 404 });
  try {
    const rows = await productsFor(collection);
    const images = (
      await Promise.all(
        rows.map(async (row) => {
          try {
            const src = await imageData(row.productImage);
            return src ? { src, name: row.productName || 'Product' } : null;
          } catch {
            return null;
          }
        }),
      )
    )
      .filter((item): item is { src: string; name: string } => Boolean(item))
      .slice(0, 3);
    // Never cache a database or image-source outage as the collection's public artwork.
    if (!images.length)
      return new Response('Share image temporarily unavailable', {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      });
    const logo = `data:image/png;base64,${(await readFile(path.join(process.cwd(), 'public/email/sureimports-logo-light.png'))).toString('base64')}`;
    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            background: '#f6f7fc',
            color: '#252343',
            padding: '42px 54px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <img src={logo} alt="Sure Imports" width={286} height={46} />
            <div style={{ fontSize: 16, color: '#625d87', letterSpacing: 2 }}>
              {collection.wholesale
                ? 'WHOLESALE PHONE SHOP'
                : 'SOURCED FROM CHINA'}
            </div>
          </div>
          <div
            style={{
              fontSize: 50,
              fontWeight: 700,
              letterSpacing: -2,
              lineHeight: 1.1,
              marginTop: 26,
              maxWidth: 1000,
            }}
          >
            {collection.title}
          </div>
          <div
            style={{
              display: 'flex',
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 20,
              marginTop: 10,
            }}
          >
            {images.map((image, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: 340,
                }}
              >
                <img
                  src={image.src}
                  width={310}
                  height={250}
                  alt={image.name}
                  style={{ objectFit: 'contain' }}
                />
                <div
                  style={{
                    fontSize: 15,
                    color: '#625d87',
                    textAlign: 'center',
                    marginTop: 8,
                  }}
                >
                  {image.name.slice(0, 70)}
                </div>
              </div>
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderTop: '1px solid #dcdbe9',
              paddingTop: 17,
              fontSize: 18,
            }}
          >
            <div>{`sureimports.com${collection.path}`}</div>
            <div style={{ color: '#625d87' }}>Delivered in Nigeria</div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        headers: {
          'Cache-Control': 'public, max-age=300, s-maxage=3600',
          'X-Content-Type-Options': 'nosniff',
        },
      },
    );
  } catch {
    return new Response('Share image temporarily unavailable', {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    });
  }
}
