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
    .map((line) => line.replace(/^\s*(?:[-•]|\d+[.)])\s*/, '').trim())
    .filter(Boolean);
}

export function buyingGuidance(category: string | null | undefined): {
  heading: string;
  points: string[];
} {
  switch (category?.toLowerCase()) {
    case 'phone':
      return {
        heading: 'What to check before choosing this phone',
        points: [
          'Compare storage with the space you already use for photos, apps and offline files. More storage is useful when you keep a phone for several years.',
          'For a refurbished phone, confirm the available cosmetic grade, battery condition, SIM configuration and colour before paying. These can vary between units of the same model.',
          'When a current price is shown, it includes delivery to your address in Nigeria. We confirm supplier availability for the exact variant before fulfilment.',
        ],
      };
    case 'laptop':
      return {
        heading: 'What to check before choosing this laptop',
        points: [
          'Match the processor, memory and storage in the listing to your actual work. Memory matters for running several applications; SSD capacity matters for local files.',
          'Confirm the exact unit’s battery condition, keyboard layout, ports, charger and cosmetic grade before ordering, especially for a refurbished laptop.',
          'Check the software requirements of your most demanding application against the listed hardware before you decide.',
        ],
      };
    default:
      return {
        heading: 'What to check before choosing this watch',
        points: [
          'Check that the watch works with your phone and that its case size fits your wrist.',
          'Confirm the exact unit’s battery condition, strap, charger, connectivity and cosmetic grade before ordering.',
          'If you need cellular features, confirm the supported variant and carrier compatibility first.',
        ],
      };
  }
}
