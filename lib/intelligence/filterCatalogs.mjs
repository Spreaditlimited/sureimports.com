const normalize = (value) =>
  String(value || '')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

// Search only the published catalog list and customer-facing editorial fields.
export function filterCatalogs(
  catalogs,
  query,
  searchContent = {},
  sourcingContent = {},
) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return catalogs.filter((catalog) => {
    const detail = searchContent[catalog.slug];
    const sourcing = sourcingContent[catalog.slug];
    const text = normalize(
      [
        catalog.title,
        catalog.slug,
        catalog.description,
        detail?.intro,
        ...(detail?.inside || []),
        sourcing?.heading,
        sourcing?.summary,
      ].join(' '),
    );
    return terms.every((term) => text.includes(term));
  });
}
