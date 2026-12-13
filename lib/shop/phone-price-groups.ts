export const phonePriceGroups = [
  {
    model: 'iPhone 13',
    pattern: /^iPhone 13 (?:\d+GB|1TB)\b/i,
    note: 'The standard iPhone 13 has a 6.1-inch display. Compare 128GB and 256GB listings against your photo and app storage needs; each listing represents a specific refurbished variant.',
  },
  {
    model: 'iPhone 14',
    pattern: /^iPhone 14 (?:\d+GB|1TB)\b/i,
    note: 'The standard iPhone 14 keeps a 6.1-inch format and adds camera features over the iPhone 13. Compare like-for-like storage and the confirmed condition of the unit when judging the price difference.',
  },
  {
    model: 'iPhone 14 Pro',
    pattern: /^iPhone 14 Pro (?:\d+GB|1TB)\b/i,
    note: 'The iPhone 14 Pro adds ProMotion and a telephoto camera to the smaller Pro format. If you mainly want the same generation at a lower price, compare the standard iPhone 14 first.',
  },
  {
    model: 'iPhone 14 Pro Max',
    pattern: /^iPhone 14 Pro Max (?:\d+GB|1TB)\b/i,
    note: 'The Pro Max is the larger iPhone 14 Pro option. Compare the storage and condition of each refurbished unit, and decide whether the bigger display is worth the difference from the Pro model.',
  },
  {
    model: 'iPhone 15',
    pattern: /^iPhone 15 (?:\d+GB|1TB)\b/i,
    note: 'The standard iPhone 15 brings USB-C and a 48MP main camera to this range. Check the storage variant and confirmed battery and cosmetic condition before comparing its price with older models.',
  },
  {
    model: 'iPhone 16',
    pattern: /^iPhone 16 (?:\d+GB|1TB)\b/i,
    note: 'The standard iPhone 16 is a newer-generation option. Its price should be compared with the iPhone 15 at the same storage level, along with the exact condition and available supplier variant.',
  },
  {
    model: 'Samsung Galaxy S22 Ultra',
    pattern: /^Samsung Galaxy S22 Ultra\b/i,
    note: 'The S22 Ultra combines a large display with a built-in S Pen. Check the SIM configuration, battery and cosmetic condition of the specific refurbished unit; those details can matter as much as the model-year difference.',
  },
  {
    model: 'Samsung Galaxy S23 Ultra',
    pattern: /^Samsung Galaxy S23 Ultra\b/i,
    note: 'The S23 Ultra keeps the large-screen S Pen format and adds a 200MP main camera. Compare its current delivered price with the S22 Ultra, then ask us to confirm the exact device condition.',
  },
  {
    model: 'Samsung Galaxy S24 Ultra',
    pattern: /^Samsung Galaxy S24 Ultra\b/i,
    note: 'The S24 Ultra is a later Galaxy Ultra model. Use the variant listings to compare storage and SIM setup, and check whether the price step from older Ultra phones is justified for your needs.',
  },
  {
    model: 'Google Pixel 8',
    pattern: /^Google Pixel 8 (?:\d+GB|1TB)\b/i,
    note: 'The Pixel 8 is a compact Android option. Compare 128GB and 256GB listings and verify the condition, battery and carrier compatibility of the particular refurbished phone.',
  },
  {
    model: 'Google Pixel 8 Pro',
    pattern: /^Google Pixel 8 Pro (?:\d+GB|1TB)\b/i,
    note: 'The Pixel 8 Pro has a larger display and a telephoto camera compared with the standard Pixel 8. Check whether those differences justify the price gap for your photos and daily use.',
  },
] as const;
