export const phonePriceGroups = [
  {
    model: 'iPhone 12 Pro',
    pattern: /^iPhone 12 Pro (?:128|256|512)GB\b/i,
    note: 'The smaller 12 Pro has a 6.1-inch display and a dedicated telephoto camera. Compare its current storage offers and confirmed refurbished condition with the larger Pro Max.',
  },
  {
    model: 'iPhone 12 Pro Max',
    pattern: /^iPhone 12 Pro Max (?:128|256|512)GB\b/i,
    note: 'The 6.7-inch Max adds main-camera sensor and stabilisation differences as well as screen size. Compare matching storage, handling and the exact refurbished unit.',
  },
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
    model: 'Google Pixel 7',
    pattern: /^Google Pixel 7 (?:\d+GB|1TB)\b/i,
    note: 'The standard Pixel 7 has a 6.3-inch display and Google Tensor G2. Compare the listed storage and delivered price, then ask us to confirm battery condition, SIM setup and Nigerian network compatibility for the exact refurbished unit.',
  },
  {
    model: 'Google Pixel 7 Pro',
    pattern: /^Google Pixel 7 Pro (?:\d+GB|1TB)\b/i,
    note: 'The Pixel 7 Pro adds a larger 6.7-inch display and a 5x telephoto camera to the Pixel 7 generation. Compare the available storage and actual refurbished condition before deciding whether the Pro price is worthwhile.',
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
  {
    model: 'Google Pixel 9',
    pattern: /^Google Pixel 9 (?:\d+GB|1TB)\b/i,
    note: 'Compare the Pixel 9 storage options at their current delivered prices. Ask us to confirm the battery, cosmetic grade, SIM configuration and Nigerian network compatibility of the exact refurbished phone.',
  },
  {
    model: 'Google Pixel 9 Pro',
    pattern: /^Google Pixel 9 Pro (?:\d+GB|1TB)\b/i,
    note: 'The Pixel 9 Pro is the smaller Pro option in this generation. Compare it with the standard Pixel 9 and the larger Pro XL at the same storage level, then check the condition of the particular unit.',
  },
  {
    model: 'Google Pixel 9 Pro XL',
    pattern: /^Google Pixel 9 Pro XL (?:\d+GB|1TB)\b/i,
    note: 'Choose the Pixel 9 Pro XL if you want the larger Pro format. Compare like-for-like storage and the current delivered price with the Pixel 9 Pro; supplier variant and refurbished condition still need confirmation.',
  },
  {
    model: 'Google Pixel 10',
    pattern: /^Google Pixel 10 (?:\d+GB|1TB)\b/i,
    note: 'The standard Pixel 10 is a newer-generation Google phone. Compare the 128GB and 256GB listings, and ask us to confirm the exact refurbished unit before you order.',
  },
  {
    model: 'Google Pixel 10 Pro',
    pattern: /^Google Pixel 10 Pro (?:\d+GB|1TB)\b/i,
    note: 'Compare the Pixel 10 Pro with the standard Pixel 10 at matching storage. Check the actual price difference, battery and cosmetic condition, SIM setup and supplier variant before deciding.',
  },
  {
    model: 'Google Pixel 10 Pro XL',
    pattern: /^Google Pixel 10 Pro XL (?:\d+GB|1TB)\b/i,
    note: 'The Pixel 10 Pro XL is the larger Pro option. Use the current listings to compare storage and delivered price with the Pixel 10 Pro, then confirm the condition of the exact device.',
  },
] as const;
