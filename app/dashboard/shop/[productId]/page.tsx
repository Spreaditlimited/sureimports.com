import { permanentRedirect } from 'next/navigation';

/** Older dashboard links use the same product availability page as the public shop. */
export default async function LegacyShopProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  permanentRedirect(`/shop/${encodeURIComponent(productId)}`);
}
