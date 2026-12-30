// Read-only report. Load the intended environment explicitly; no names,
// contact details, access tokens, raw click IDs or arbitrary URLs are printed.
const path = require('node:path');
const { PrismaClient } = require('@prisma/client');
if (!process.env.DATABASE_URL)
  throw Error('Load the intended database environment first.');
const url = new URL(process.env.DATABASE_URL);
if (url.searchParams.get('sslcert'))
  url.searchParams.set(
    'sslcert',
    path.resolve(url.searchParams.get('sslcert')),
  );
const db = new PrismaClient({ datasources: { db: { url: url.toString() } } });
(async () => {
  const [coverage, sources, delivery] = await Promise.all([
    db.$queryRaw`SELECT COUNT(*) AS registrations,COUNT(m.registrationId) AS measured,COUNT(*)-COUNT(m.registrationId) AS withoutMeasurementRecord FROM training_registrations r LEFT JOIN training_measurement m ON m.registrationId=r.id WHERE r.programmeId='china-import-training'`,
    db.$queryRaw`SELECT consent,COALESCE(JSON_UNQUOTE(JSON_EXTRACT(source,'$.utm_source')),'unlabelled') AS sourceLabel,COALESCE(JSON_UNQUOTE(JSON_EXTRACT(source,'$.utm_medium')),'unlabelled') AS mediumLabel,COALESCE(JSON_UNQUOTE(JSON_EXTRACT(source,'$.utm_campaign')),'unlabelled') AS campaignLabel,COUNT(*) AS registrations FROM training_measurement GROUP BY consent,sourceLabel,mediumLabel,campaignLabel ORDER BY registrations DESC`,
    db.$queryRaw`SELECT status,reason,lastError,COUNT(*) AS registrations,SUM(attempts) AS attempts FROM training_measurement GROUP BY status,reason,lastError ORDER BY registrations DESC`,
  ]);
  console.log(
    JSON.stringify(
      { coverage, sources, delivery },
      (_key, value) => (typeof value === 'bigint' ? value.toString() : value),
      2,
    ),
  );
})()
  .catch((error) => {
    console.error(error.code || 'Measurement report unavailable.');
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
