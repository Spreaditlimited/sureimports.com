import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const policy = {};
new Function(
  'exports',
  ts.transpileModule(
    readFileSync(
      new URL('../lib/database/pool-policy.ts', import.meta.url),
      'utf8',
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText,
)(policy);

test('production uses a bounded concurrent pool and resolves its CA certificate', () => {
  const url = new URL(
    policy.serverlessDatabaseUrl(
      'mysql://app:password@db.example.test/shop?sslcert=./certificates/mysql-ca.crt&sslaccept=strict',
      'production',
      '/var/task',
    ),
  );
  assert.equal(url.searchParams.get('connection_limit'), '3');
  assert.equal(url.searchParams.get('pool_timeout'), '10');
  assert.equal(
    url.searchParams.get('sslcert'),
    '/var/task/certificates/mysql-ca.crt',
  );
  assert.equal(url.searchParams.get('sslaccept'), 'strict');
});
test('explicit production limits and development settings are preserved', () => {
  const url = new URL(
    policy.serverlessDatabaseUrl(
      'mysql://app:password@db.example.test/shop?connection_limit=2&pool_timeout=7',
      'production',
    ),
  );
  assert.equal(url.searchParams.get('connection_limit'), '2');
  assert.equal(url.searchParams.get('pool_timeout'), '7');
  assert.equal(
    new URL(
      policy.serverlessDatabaseUrl(
        'mysql://app:password@db.example.test/shop',
        'development',
      ),
    ).searchParams.has('connection_limit'),
    false,
  );
});
test('one acquisition failure retries once and recovers', async () => {
  let attempts = 0;
  const value = await policy.withPoolAcquisitionRetry(async () => {
    if (++attempts === 1)
      throw Object.assign(Error('pool wait'), { code: 'P2024' });
    return 42;
  });
  assert.equal(value, 42);
  assert.equal(attempts, 2);
});
test('Prisma initialization pool timeouts are recognised without retrying unrelated initialization failures', () => {
  assert.equal(
    policy.isPoolAcquisitionFailure(
      Object.assign(
        Error('Timed out fetching a new connection from the connection pool'),
        { name: 'PrismaClientInitializationError' },
      ),
    ),
    true,
  );
  assert.equal(
    policy.isPoolAcquisitionFailure(
      Object.assign(Error('Invalid database credentials'), {
        name: 'PrismaClientInitializationError',
      }),
    ),
    false,
  );
});
test('failed retries stop; writes with an uncertain outcome are never retried', async () => {
  for (const code of ['P2024', 'P2010', 'P1001']) {
    let attempts = 0;
    await assert.rejects(
      policy.withPoolAcquisitionRetry(async () => {
        attempts++;
        throw Object.assign(Error(code), { code });
      }),
    );
    assert.equal(attempts, code === 'P2024' ? 2 : 1);
  }
});
