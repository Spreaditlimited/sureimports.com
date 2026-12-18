import { NextRequest, NextResponse } from 'next/server';
import { readCommercePreview } from '@/lib/commerce-content/preview';
import { listingDefinition } from '@/lib/commerce-content/listing';
import { commerceDefaults } from '@/lib/commerce-content/server';
export async function GET(request: NextRequest) {
  const clear = request.nextUrl.searchParams.get('clear') === '1';
  const token = request.nextUrl.searchParams.get('token') || '';
  const preview = readCommercePreview(
    token,
    process.env.COMMERCE_CONTENT_PREVIEW_SECRET,
  );
  const doc =
    preview &&
    (commerceDefaults.find((d) => d.key === preview.key) ??
      listingDefinition(preview.key));
  if (!clear && !doc)
    return new NextResponse('This preview link is invalid or expired.', {
      status: 403,
      headers: {
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  const response = NextResponse.redirect(
    new URL(doc?.route || '/shop', request.url),
  );
  response.cookies.set('commerce_preview', clear ? '' : token, {
    httpOnly: true,
    secure: request.nextUrl.protocol === 'https:',
    sameSite: 'lax',
    path: '/',
    maxAge: clear ? 0 : 900,
  });
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}
