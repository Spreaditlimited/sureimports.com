const TABLE = /<table\b[\s\S]*?<\/table>/gi;

/** Apply the article link policy at render time so existing posts inherit it. */
export function openBlogLinksInNewTabs(html: string) {
  return html.replace(
    /<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi,
    (tag, attributes: string) => {
      const attribute =
        /\s+([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
      let hasHref = false;
      const rel = new Set<string>();
      const remaining = attributes.replace(
        attribute,
        (
          original,
          name: string,
          double: string,
          single: string,
          bare: string,
        ) => {
          const key = name.toLowerCase();
          if (key === 'href') hasHref = true;
          if (key === 'rel') {
            for (const token of (double ?? single ?? bare ?? '').split(/\s+/)) {
              if (/^[\w-]+$/.test(token) && token.toLowerCase() !== 'opener')
                rel.add(token.toLowerCase());
            }
          }
          return key === 'target' || key === 'rel' ? '' : original;
        },
      );
      if (!hasHref) return tag;
      rel.add('noopener');
      rel.add('noreferrer');
      return `<a${remaining.trimEnd()} target="_blank" rel="${[...rel].join(' ')}">`;
    },
  );
}

export function enhanceBlogTables(html: string) {
  return openBlogLinksInNewTabs(String(html || ''))
    .replace(/<iframe\b([^>]*)>/gi, (_, attributes: string) => {
      const lazy = /\bloading\s*=/.test(attributes)
        ? attributes.replace(/\bloading\s*=\s*(["']).*?\1/gi, 'loading="lazy"')
        : `${attributes} loading="lazy"`;
      const accessible = /\btitle\s*=/.test(lazy)
        ? lazy
        : `${lazy} title="Related video"`;
      return `<iframe${accessible}>`;
    })
    .replace(
      TABLE,
      (table) =>
        `<div class="blog-table-scroll" role="region" aria-label="Scrollable data table" tabindex="0">${table}</div>`,
    );
}
