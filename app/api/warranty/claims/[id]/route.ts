import { customerWarranty } from '@/lib/warranty/server';
type Context = { params: Promise<{ id: string }> };
export async function GET(request: Request, context: Context) {
  return customerWarranty.read(request, (await context.params).id);
}
export async function POST(request: Request, context: Context) {
  return customerWarranty.change(request, (await context.params).id);
}
