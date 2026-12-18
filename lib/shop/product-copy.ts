import { phoneNetworkAssurance } from './phone-assurance.ts';

/** Convert legacy catalogue HTML to safe, readable text. Never render database HTML. */
export function cleanProductCopy(value: string | null | undefined): string {
  if (!value) return '';
  return value
    .replace(/<\s*(script|style)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*br\s*\/?\s*>/gi, '\n')
    .replace(/<\s*\/\s*(?:p|div|li|ul|ol|h[1-6])\s*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;|&#38;/gi, '&')
    .replace(/&lt;|&#60;/gi, '<')
    .replace(/&gt;|&#62;/gi, '>')
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\r\n?/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/ {2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function productCopyLines(value: string | null | undefined): string[] {
  return cleanProductCopy(value)
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:[-•]|\d+[.)](?!\d))\s*/, '').trim())
    .filter(Boolean);
}

export function buyingGuidance(category: string | null | undefined): {
  heading: string;
  points: string[];
} {
  switch (category?.toLowerCase()) {
    case 'phone':
      return {
        heading: 'Your phone, supplied by Sure Imports',
        points: [
          phoneNetworkAssurance,
          'Buy directly from us. We source your phone from China and arrange delivery to your address in Nigeria, included in the displayed price.',
          'Have a colour or SIM preference? Speak with our team and we will help confirm the right configuration for your order.',
          'Your phone comes with a complimentary case and screen protector. Our team is also your point of contact for order and after-sales support.',
        ],
      };
    case 'laptop':
      return {
        heading: 'Your laptop, supplied by Sure Imports',
        points: [
          'Order directly from us and we will arrange sourcing from China and delivery to your address in Nigeria. Nationwide doorstep delivery is included in the displayed price.',
          'Tell us the applications you use and any keyboard, port or charger requirements. We can help confirm the configuration and package for your order.',
          'Our team remains your point of contact after delivery. Get in touch for help with your purchase and support under the applicable limited warranty.',
        ],
      };
    default:
      return {
        heading: 'Your watch, supplied by Sure Imports',
        points: [
          'Buy directly from us. We source your watch from China and arrange delivery to your address in Nigeria, included in the displayed price.',
          'Tell us your preferred case size, colour and strap style. Our team can help you choose the configuration and confirm the package for your order.',
          'Apple Watch pairs with a compatible iPhone. If you want a cellular version, speak with us about the watch model and network support for that service.',
          'Contact us for order and after-sales support. Eligible returns can go to China for repair or replacement; return shipping and applicable fees may be payable by you.',
        ],
      };
  }
}
