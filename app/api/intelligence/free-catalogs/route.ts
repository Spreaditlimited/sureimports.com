import { listCatalogs } from '@/lib/intelligence/catalogLibrary';
export const dynamic='force-dynamic';
export async function GET(){return Response.json(await listCatalogs(),{headers:{'Cache-Control':'no-store'}});}
