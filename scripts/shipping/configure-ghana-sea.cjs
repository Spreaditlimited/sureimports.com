// Owner-confirmed on 1 January 2027: Ghana (Accra), USD 250 per CBM.
// Apply to production only with the shipping-only form release; older code labels all non-Nigeria routes KG.
const assert = require('node:assert/strict'),
  { randomUUID } = require('node:crypto');
const local = process.argv.includes('--local');
if (local) require('../group-buy/local-db.cjs');
else {
  require('@next/env').loadEnvConfig(process.cwd(), true);
  if (process.argv.includes('--apply'))
    assert(
      process.argv.includes('--production-approved'),
      'Production application requires explicit release approval.',
    );
}
const u = new URL(process.env.DATABASE_URL);
if (!local)
  assert(
    u.hostname === '195.35.29.41' && u.pathname === '/sureimports',
    'Unexpected production database',
  );
const cert = u.searchParams.get('sslcert');
if (cert && !cert.startsWith('/'))
  u.searchParams.set(
    'sslcert',
    process.cwd() + '/' + cert.replace(/^\.\//, ''),
  );
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient({ datasources: { db: { url: u.toString() } } });
(async () => {
  const country = await db.country.findFirst({
    where: { countryName: 'Ghana' },
    include: { shippingPlans: true },
  });
  assert(country, 'Ghana destination missing');
  const sea = country.shippingPlans.find(
    (p) => p.shippingPlanName === 'SEA_SHIPPING',
  );
  if (sea && local && process.argv.includes('--apply')) {
    await db.shippingplan.update({
      where: { pidShippingPlan: sea.pidShippingPlan },
      data: {
        shippingPlanRate: 250,
        shippingPlanUnit: 'CBM',
        updatedAt: new Date(),
      },
    });
    console.log(
      JSON.stringify({
        local: true,
        updated: true,
        pidShippingPlan: sea.pidShippingPlan,
      }),
    );
    return;
  }
  if (sea) {
    assert(
      sea.shippingPlanRate === 250 && sea.shippingPlanUnit === 'CBM',
      'Existing Ghana sea settings differ; review before changing them.',
    );
    console.log(
      JSON.stringify({
        configured: true,
        unchanged: true,
        pidShippingPlan: sea.pidShippingPlan,
      }),
    );
    return;
  }
  if (!process.argv.includes('--apply')) {
    console.log(
      JSON.stringify({
        dryRun: true,
        country: country.countryName,
        rate: 250,
        currency: 'USD',
        unit: 'CBM',
        willAddSeaPlan: true,
      }),
    );
    return;
  }
  const plan = await db.$transaction(async (tx) => {
    const plan = await tx.shippingplan.create({
      data: {
        pidShippingPlan: 'SHPSIGHANASEA2027',
        countryId: country.pidCountry,
        shippingPlanSlug: 'SEA_SHIPPING',
        shippingPlanName: 'SEA_SHIPPING',
        shippingPlanRate: 250,
        shippingPlanUnit: 'CBM',
        updatedAt: new Date(),
      },
    });
    if (!local) {
      const actor = await tx.admin.findUnique({
        where: { userEmail: 'nkwochatochukwu@gmail.com' },
      });
      assert(actor, 'Owner account missing');
      const id = 'OPS-' + randomUUID();
      await tx.admin_activity_requests.create({
        data: {
          id,
          actorId: actor.pidUser,
          actorName: 'Tochukwu Nkwocha',
          actorEmail: actor.userEmail,
          module: 'shipping_plans',
          action: 'Configured Ghana (Accra) sea rate',
          route: 'operator/owner-authorized',
          method: 'POST',
          targetId: plan.pidShippingPlan,
          details: {
            source: 'Owner confirmation on 2027-01-01',
            rate: 250,
            currency: 'USD',
            unit: 'CBM',
          },
        },
      });
      await tx.admin_activity_results.create({
        data: {
          requestId: id,
          outcome: 'success',
          httpStatus: 200,
          details: { configured: true },
        },
      });
    }
    return plan;
  });
  console.log(
    JSON.stringify({
      local,
      configured: true,
      pidShippingPlan: plan.pidShippingPlan,
      rate: 250,
      currency: 'USD',
      unit: 'CBM',
    }),
  );
})()
  .catch((e) => {
    console.error(e.code || e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
