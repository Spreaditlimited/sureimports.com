const { spawn } = require('child_process');
const { url } = require('./local-db.cjs');
const target = process.argv[2] === 'admin' ? 'admin' : 'website';
const root =
  target === 'admin'
    ? '/Users/tochukwunkwocha/projects/admin.sureimports.com'
    : process.cwd();
const child = spawn(
  process.execPath,
  [
    root + '/node_modules/next/dist/bin/next',
    'dev',
    '--webpack',
    '--port',
    target === 'admin' ? '3035' : '3034',
  ],
  {
    cwd: root,
    env: {
      ...process.env,
      DATABASE_URL: url,
      ...(target === 'website'
        ? {
            NEXT_PUBLIC_SITE_URL: 'http://localhost:3034',
            ROOT_URL: 'http://localhost:3034',
          }
        : {}),
      GROUP_BUY_LOCAL_PREVIEW: '1',
      GROUP_BUY_LOCAL_SIMULATION: '1',
      GROUP_BUY_EMAILS_ENABLED: '0',
    },
    stdio: 'inherit',
  },
);
for (const signal of ['SIGTERM', 'SIGINT'])
  process.on(signal, () => child.kill(signal));
child.on('exit', (code) => process.exit(code || 0));
