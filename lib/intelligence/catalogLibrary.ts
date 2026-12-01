import 'server-only';
import {mergeCatalogs} from './catalogPolicy.mjs';
import { prisma } from '@/lib/prisma';
import { freeCatalogs, type FreeCatalog } from './freeCatalogs';
export type ManagedCatalog=FreeCatalog & {managed?:boolean;priceCurrencies?:string};
// Deliberately never select or join supplier records in the public application.
export async function listCatalogs():Promise<ManagedCatalog[]>{
 let rows:any[];
 try{rows=await prisma.$queryRaw<any[]>`SELECT slug,title,description,category,status,qaApproved,legacyCoverUrl,pageCount,fileBytes,priceCurrencies FROM catalog_library`;}
 catch(e:any){if(e?.code==='P2010'&&String(e?.meta?.code)==='1146')return freeCatalogs;throw e;}
 return mergeCatalogs(freeCatalogs, rows);
}
export async function findCatalog(slug:string){return (await listCatalogs()).find(c=>c.slug===slug);}
export async function catalogAsset(slug:string,kind:'public'|'cover'){
 const rows=await prisma.$queryRaw<any[]>`SELECT publicAsset,publicDeliveryType,coverAsset,legacyCoverUrl FROM catalog_library WHERE slug=${slug} AND status='PUBLISHED' AND qaApproved=TRUE`;
 const row=rows[0];if(!row)return null;
 const publicId=kind==='cover'?row.coverAsset:row.publicAsset;
 return publicId?{publicId,type:kind==='cover'?'authenticated':row.publicDeliveryType}:null;
}
