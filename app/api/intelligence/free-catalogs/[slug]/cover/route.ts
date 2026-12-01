import { openCatalogAsset } from '@/lib/intelligence/catalogStorage.mjs';
import { catalogAsset } from '@/lib/intelligence/catalogLibrary';
import { getCloudinary } from '@/lib/cloudinary/config';
export const dynamic='force-dynamic';
export async function GET(_r:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const asset=await catalogAsset(slug,'cover');if(!asset)return new Response('Not found',{status:404});
 const response=await openCatalogAsset(getCloudinary(),asset.publicId,asset.type);
 return new Response(response.body,{headers:{'Content-Type':'image/png','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
