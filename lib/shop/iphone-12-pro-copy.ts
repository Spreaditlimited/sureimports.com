import { createHash } from 'node:crypto';
import baselines from './iphone-12-pro-copy-baseline.json' with { type: 'json' };
import { iphone12ProGuideForName } from './iphone-12-pro.ts';

// Match the complete audited copy, not a generic opening sentence. Admin edits
// to the description, features or specifications take precedence over this copy.
export function canApplyIphone12ProEditorial(product: {
  pidProduct: string;
  productName: string | null;
  productDescription: string | null;
  productFeature: string | null;
  productSpecification: string | null;
}) {
  if (!iphone12ProGuideForName(product.productName)) return false;
  const baseline = (baselines as Record<string, string>)[product.pidProduct];
  if (!baseline) return false;
  const hash = createHash('sha256')
    .update(
      JSON.stringify([
        product.productDescription,
        product.productFeature,
        product.productSpecification,
      ]),
    )
    .digest('hex');
  return hash === baseline;
}
