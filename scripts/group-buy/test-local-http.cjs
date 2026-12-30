require('./local-db.cjs');
const assert = require('assert/strict'),
  { PrismaClient } = require('@prisma/client'),
  { randomUUID } = require('crypto'),
  bcrypt = require('bcryptjs');
const db = new PrismaClient();
const origin = 'http://127.0.0.1:3035',
  id = 'GB_ACCESS_' + randomUUID(),
  email = id + '@example.invalid';
const report = [];
async function request(path, method = 'GET', body, token) {
  const r = await fetch(origin + path, {
    method,
    headers: {
      origin,
      'content-type': 'application/json',
      ...(token ? { cookie: token } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return {
    status: r.status,
    body: await r.json(),
    cookie: r.headers.get('set-cookie')?.split(';')[0],
  };
}
(async () => {
  await db.admin.create({
    data: {
      pidUser: id,
      userEmail: email,
      userPassword: await bcrypt.hash('Local-group-buy-access-2027!', 8),
      userFirstname: 'Access test',
      userStatus: 'L2',
      userCid: 'VERIFIED',
    },
  });
  const superLogin = await request('/api/auth/login', 'POST', {
    userEmail: 'group-buy-admin@example.invalid',
    userPassword: 'Local-group-buy-preview-2027!',
  });
  assert.equal(superLogin.status, 200);
  const superCookie = superLogin.cookie;
  assert(superCookie);
  const regular = await request('/api/auth/login', 'POST', {
    userEmail: email,
    userPassword: 'Local-group-buy-access-2027!',
  });
  assert.equal(regular.status, 200);
  const token = regular.cookie;
  assert(token);
  assert.equal((await request('/api/group-buy')).status, 401);
  report.push('Anonymous access denied');
  assert.equal(
    (await request('/api/group-buy', 'GET', null, token)).status,
    403,
  );
  report.push('Unassigned admin denied');
  let r;
  for (const serviceKey of ['group_buy', 'training']) {
    r = await request('/api/crud/admin/permissions', 'POST', {pidUser:id,serviceKeys:[serviceKey]}, superCookie);
    assert.equal(r.status,400);
    report.push(serviceKey + ': delegation blocked while super-admin-only');
    await db.$executeRaw`INSERT INTO admin_permissions(pidPermission,pidUser,serviceKey,canView,canEdit) VALUES(${'TEST_'+id+'_'+serviceKey},${id},${serviceKey},TRUE,TRUE)`;
  }
  assert.equal((await request('/api/group-buy','GET',null,token)).status,403);
  assert.equal((await request('/api/group-buy','POST',{action:'settings',enabled:true,minimumParticipationMinor:0},token)).status,403);
  const media=await fetch(origin+'/api/group-buy/media',{method:'POST',headers:{origin,cookie:token}});
  assert.equal(media.status,403);
  report.push('Stale explicit grants cannot read, write or upload');
  assert.equal((await request('/api/group-buy','GET',null,superCookie)).status,200);
  report.push('Super admin retains full Group Buy access');
  r=await request('/api/crud/admin/permissions','POST',{pidUser:id,serviceKeys:[]},superCookie);
  assert.equal(r.status,200);
  const count=await db.$queryRaw`SELECT COUNT(*) total FROM admin_permissions WHERE pidUser=${id}`;
  assert.equal(Number(count[0].total),0);
  assert.equal((await request('/api/group-buy','GET',null,token)).status,403);
  report.push('Manage Admin can revoke stale grants without affecting the restriction');
  const bad = await fetch(origin + '/api/group-buy', {
    method: 'POST',
    headers: {
      origin: 'https://example.invalid',
      'content-type': 'application/json',
      cookie: superCookie,
    },
    body: JSON.stringify({
      action: 'settings',
      enabled: true,
      minimumParticipationMinor: 0,
    }),
  });
  assert.equal(bad.status, 403);
  report.push('Cross-origin mutations denied');
  console.log(
    JSON.stringify(
      { checks: report, productionWrites: 0, realPayments: 0, realEmails: 0 },
      null,
      2,
    ),
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$executeRaw`DELETE FROM admin_permissions WHERE pidUser=${id}`;
    await db.admin.deleteMany({ where: { pidUser: id } });
    await db.$disconnect();
  });
