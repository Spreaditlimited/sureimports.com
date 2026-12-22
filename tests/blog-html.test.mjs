import assert from 'node:assert/strict';
import test from 'node:test';

import { enhanceBlogTables, openBlogLinksInNewTabs } from '../lib/blogHtml.ts';

test('wraps every blog table in an accessible responsive scroll region', () => {
  const html = enhanceBlogTables(`
    <p>Before</p>
    <table><tbody><tr><td>First</td></tr></tbody></table>
    <p>Between</p>
    <table class="comparison"><tbody><tr><td>Second</td></tr></tbody></table>
  `);

  assert.equal((html.match(/class="blog-table-scroll"/g) || []).length, 2);
  assert.equal((html.match(/role="region"/g) || []).length, 2);
  assert.equal((html.match(/tabindex="0"/g) || []).length, 2);
  assert.match(html, /<table class="comparison">/);
});

test('leaves table-free blog content unchanged', () => {
  const html = '<p>No tabular data here.</p>';
  assert.equal(enhanceBlogTables(html), html);
});

test('article links open a new tab while preserving destinations and editorial attributes', () => {
  const html = enhanceBlogTables(`<p>
    <a href="/shop" class="shop-link">Shop</a>
    <a href='https://www.ncc.gov.ng/devicechecker' target='_self' rel='nofollow sponsored opener'>NCC</a>
    <a HREF=/blog/another-post TARGET=parent REL=ugc>Related</a>
  </p>`);
  assert.equal((html.match(/target="_blank"/g) || []).length, 3);
  assert.match(
    html,
    /href="\/shop" class="shop-link" target="_blank" rel="noopener noreferrer"/,
  );
  assert.match(html, /rel="nofollow sponsored noopener noreferrer"/);
  assert.match(
    html,
    /HREF=\/blog\/another-post target="_blank" rel="ugc noopener noreferrer"/,
  );
  assert.doesNotMatch(
    html,
    /(?:target='_self'|TARGET=parent| sponsored opener)/,
  );
});

test('named anchors and quoted attribute contents are preserved and link enhancement is idempotent', () => {
  const html = `<a id="fees" data-note=" href='/fake' > target='_self'">Fees</a>
    <a href="/shop" data-label="Price > specification" rel="noopener ugc">Shop</a>`;
  const enhanced = openBlogLinksInNewTabs(html);
  assert(
    enhanced.startsWith(
      `<a id="fees" data-note=" href='/fake' > target='_self'">Fees</a>`,
    ),
  );
  assert.match(
    enhanced,
    /data-label="Price > specification" target="_blank" rel="noopener ugc noreferrer"/,
  );
  assert.equal(openBlogLinksInNewTabs(enhanced), enhanced);
});
