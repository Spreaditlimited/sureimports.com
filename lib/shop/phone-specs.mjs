// Verified model specifications. See docs/shop-phone-specifications.txt for sources.
// S23 Ultra 256GB stock is 12GB RAM, confirmed by the owner on 2026-12-01.
const specs = {};
const add = (model, ramGb, screenInches, coverInches = null) => {
  specs[model.toLowerCase()] = { model, ramGb, screenInches, coverInches };
};
for (const generation of [12, 13, 14, 15, 16, 17]) {
  add(
    `iPhone ${generation}`,
    generation <= 13 ? 4 : generation <= 15 ? 6 : 8,
    generation === 17 ? 6.3 : 6.1,
  );
  add(
    `iPhone ${generation} Pro`,
    generation <= 14 ? 6 : generation <= 16 ? 8 : 12,
    generation >= 16 ? 6.3 : 6.1,
  );
  add(
    `iPhone ${generation} Pro Max`,
    generation <= 14 ? 6 : generation <= 16 ? 8 : 12,
    generation >= 16 ? 6.9 : 6.7,
  );
}
add('iPhone 14 Plus', 6, 6.7);
add('iPhone 15 Plus', 6, 6.7);
add('iPhone 18 Pro', 12, 6.3);
add('iPhone 18 Pro Max', 12, 6.9);
for (const generation of [3, 4, 5, 6, 7])
  add(
    `Samsung Galaxy Z Fold ${generation}`,
    12,
    generation === 7 ? 8 : 7.6,
    generation === 7 ? 6.5 : generation === 6 ? 6.3 : 6.2,
  );
for (const generation of [21, 22, 23, 24, 25])
  add(`Samsung Galaxy S${generation} Ultra`, 12, generation === 25 ? 6.9 : 6.8);
add('Google Pixel 6 Pro', 12, 6.7);
add('Google Pixel 7', 8, 6.3);
add('Google Pixel 7 Pro', 12, 6.7);
add('Google Pixel 8', 8, 6.2);
add('Google Pixel 8 Pro', 12, 6.7);
add('Google Pixel 9', 12, 6.3);
add('Google Pixel 9 Pro', 16, 6.3);
add('Google Pixel 9 Pro XL', 16, 6.8);
add('Google Pixel 9 Pro Fold', 16, 8, 6.3);
add('Google Pixel 10', 12, 6.3);
add('Google Pixel 10 Pro', 16, 6.3);
add('Google Pixel 10 Pro XL', 16, 6.8);
add('Google Pixel 10 Pro Fold', 16, 8, 6.4);
const models = Object.keys(specs).sort((a, b) => b.length - a.length);
export function phoneSpecs(product) {
  const name = String(product.productName || product)
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/pixel 10 fold\b/, 'pixel 10 pro fold');
  const key = models.find((model) => {
    const at = name.indexOf(model);
    if (at < 0) return false;
    // Do not accidentally match another generation, e.g. iPhone 12 in iPhone 120.
    const tail = name.slice(at + model.length);
    return (
      !/^[a-z0-9]/.test(tail) &&
      !/^\s+(?:pro|plus|mini|ultra|fold|xl)\b/.test(tail)
    );
  });
  const stored = String(product.productSpecification || '').replace(
    /<[^>]*>/g,
    '\n',
  );
  const storedRam = stored.match(/^RAM:\s*(\d+(?:\.\d+)?)\s*GB\b/im);
  const storedDisplay = stored.match(
    /^Display:\s*(\d+(?:\.\d+)?)\s*(?:-|inch|in\b)/im,
  );
  if (!key && !storedRam && !storedDisplay) return null;
  // Saved product specifications take precedence over the legacy model index.
  const value = {
    ...(key
      ? specs[key]
      : { model: product.productName, ramGb: null, screenInches: null }),
    ...(storedRam ? { ramGb: Number(storedRam[1]) } : {}),
    ...(storedDisplay ? { screenInches: Number(storedDisplay[1]) } : {}),
  };
  return {
    ...value,
    ram: value.ramGb ? `${value.ramGb}GB` : '—',
    screen: value.coverInches
      ? `${value.screenInches.toFixed(1)} in main / ${value.coverInches.toFixed(1)} in cover`
      : value.screenInches
        ? `${value.screenInches.toFixed(1)} in`
        : '—',
  };
}
