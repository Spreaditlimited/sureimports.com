import { openCatalogAsset } from '@/lib/intelligence/catalogStorage.mjs';
import { getCloudinary } from '@/lib/cloudinary/config';
import { findCatalog, catalogAsset } from '@/lib/intelligence/catalogLibrary';
export const dynamic='force-dynamic';

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { slug } = await params;
  const catalog = await findCatalog(slug);
  if (!catalog) return new Response('Catalog not found.', { status: 404 });

  if(catalog.managed){
    const asset=await catalogAsset(slug,'public');if(!asset)return new Response('Not found',{status:404});
    const result=await openCatalogAsset(getCloudinary(),asset.publicId,asset.type);
    return new Response(result.body,{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="${catalog.filename}"`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  }
  const signedUrl = getCloudinary().utils.private_download_url(
    catalog.cloudinaryPublicId,
    '',
    {
      resource_type: 'raw',
      type: 'upload',
      expires_at: Math.floor(Date.now() / 1000) + 300,
      attachment: true,
    },
  );

  return new Response(null, {
    status: 302,
    headers: {
      Location: signedUrl,
      'Cache-Control': 'private, no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
