import { customerWarranty } from '@/lib/warranty/server';
export const GET = customerWarranty.list;
export const POST = customerWarranty.create;
