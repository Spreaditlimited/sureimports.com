const fs = require('node:fs'),
  path = require('node:path'),
  { parseEnv } = require('node:util');
// Do not inherit the developer's production connection for tests or demonstrations.
const saved = path.join(
  process.cwd(),
  '.local/database-review-backup/main-1798658152738.env',
);
const config = process.env.GROUP_BUY_TEST_DATABASE_URL
  ? { DATABASE_URL: process.env.GROUP_BUY_TEST_DATABASE_URL }
  : fs.existsSync(saved)
    ? parseEnv(fs.readFileSync(saved, 'utf8'))
    : {};
if (!config.DATABASE_URL)
  throw Error(
    'Set GROUP_BUY_TEST_DATABASE_URL to the isolated local preview database.',
  );
const url = new URL(config.DATABASE_URL);
if (
  !['127.0.0.1', 'localhost'].includes(url.hostname) ||
  url.port !== '13317' ||
  url.pathname !== '/sureimports_cms_preview'
)
  throw Error('An isolated local preview connection is required.');
process.env.DATABASE_URL = url.toString();
module.exports = { url: url.toString() };
