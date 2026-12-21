const root = require('node:path').resolve(__dirname, '..');
const Module = require('node:module'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const ts = require(root + '/node_modules/typescript');
require.extensions['.ts'] = (module, path) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(path, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    path,
  );
const original = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  if (name.startsWith('@/')) name = root + '/' + name.slice(2);
  return original.call(this, name, ...args);
};
let mailCount = 0,
  failMail = true;
const load = Module._load;
Module._load = function (name, ...args) {
  if (name === '@/lib/email/config/sendEmail')
    return {
      __esModule: true,
      default: async (...data) => {
        assert.equal(data[0], 'shop-receipt-preview@example.test');
        assert.equal(data[3][0].contentType, 'application/pdf');
        if (failMail) throw Error('Mock SMTP failure');
        mailCount++;
        await new Promise((r) => setTimeout(r, 40));
        return { messageId: 'LOCAL_TEST' };
      },
    };
  return load.call(this, name, ...args);
};
const { PrismaClient } = require(root + '/node_modules/@prisma/client');
const u = new URL(process.env.DATABASE_URL);
if (
  u.hostname !== '127.0.0.1' ||
  u.port !== '13317' ||
  u.pathname !== '/sureimports_cms_preview'
)
  throw Error('Local preview only');
const db = new PrismaClient();
const { savePhoneDevices, assertPhoneImeis, phoneUnits } = require(
  root + '/lib/shop/devices.ts',
);
const { ensureShopReceipt, receiptDevices } = require(
  root + '/lib/shop/receipts.ts',
);
const { shopReceiptPdf } = require(root + '/lib/shop/receipt-pdf.ts');
const owner = 'QA_PHONE_RECEIPT_CUSTOMER',
  product = 'QA_PHONE_RECEIPT_PRODUCT',
  sale = 'QA_PHONE_RECEIPT_SALE',
  ref = 'QA_PHONE_RECEIPT_ORDER';
const imeis = ['490154203237518', '356938035643809'];
(async () => {
  await db.users.upsert({
    where: { pidUser: owner },
    create: {
      pidUser: owner,
      userFirstname: 'Preview',
      userLastname: 'Customer',
      userEmail: 'shop-receipt-preview@example.test',
    },
    update: {},
  });
  await db.store.upsert({
    where: { pidProduct: product },
    create: {
      pidProduct: product,
      productName: 'Preview Samsung Galaxy S22+ 256GB',
      productCategory: 'phone',
      productCondition: 'PRE_OWNED',
      productVisibility: false,
    },
    update: {},
  });
  await db.store_sales.upsert({
    where: { pidStore: sale },
    create: {
      pidStore: sale,
      pidUser: owner,
      pidProduct: product,
      product_name: 'Preview Samsung Galaxy S22+ 256GB — Pre-owned',
      quantity: '1',
      unit_price: '455400.00',
      total_price: '455400.00',
      status: 'PAID',
      ext1: ref,
      ext2: 'PAYSTACK',
    },
    update: {},
  });
  await db.payments.upsert({
    where: { pidPayment: 'QA_PHONE_RECEIPT_PAYMENT' },
    create: {
      pidPayment: 'QA_PHONE_RECEIPT_PAYMENT',
      pidUser: owner,
      payerName: 'Preview Customer',
      payerEmail: 'shop-receipt-preview@example.test',
      serviceID: ref,
      serviceDescription: 'Preview purchase',
      amount: 455400,
      currency: 'NGN',
      paymentStatus: 'PAID',
      paymentType: 'PAYSTACK',
      txRef: ref,
      txID: ref,
      serviceName: 'SHOP',
    },
    update: {},
  });
  await db.$executeRaw`DELETE i FROM shop_phone_imeis i JOIN shop_phone_devices d ON d.id=i.deviceId WHERE d.saleId=${sale}`;
  await db.$executeRaw`DELETE FROM shop_phone_devices WHERE saleId=${sale}`;
  const before = JSON.stringify(
    await db.payments.findMany({ where: { pidUser: owner } }),
  );
  await assert.rejects(
    db.$transaction((tx) => assertPhoneImeis(tx, ref)),
    /Record the IMEIs/,
  );
  await savePhoneDevices(
    db,
    ref,
    sale,
    [{ unit: 1, imeiCount: 2, imei1: imeis[0], imei2: imeis[1] }],
    0,
    'QA_ADMIN',
  );
  await db.$transaction((tx) => assertPhoneImeis(tx, ref));
  await assert.rejects(
    savePhoneDevices(
      db,
      ref,
      sale,
      [{ unit: 1, imeiCount: 1, imei1: imeis[0] }],
      0,
      'QA_ADMIN',
    ),
    /changed/,
  );
  const second = 'QA_PHONE_RECEIPT_SALE_2';
  await db.store_sales.upsert({
    where: { pidStore: second },
    create: {
      pidStore: second,
      pidUser: owner,
      pidProduct: product,
      product_name: 'Preview second phone',
      quantity: '1',
      unit_price: '1',
      total_price: '1',
      status: 'PAID',
    },
    update: {},
  });
  await assert.rejects(
    savePhoneDevices(
      db,
      second,
      second,
      [{ unit: 1, imeiCount: 1, imei1: imeis[1] }],
      0,
      'QA_ADMIN',
    ),
  );
  assert.equal(
    (await phoneUnits(db, [second])).length,
    0,
    'Duplicate IMEI transaction rolled back',
  );
  const receipts = await Promise.all([
    ensureShopReceipt(db, sale, owner),
    ensureShopReceipt(db, sale, owner),
  ]);
  assert.equal(
    receipts[0].number,
    receipts[1].number,
    'Concurrent downloads reuse one receipt',
  );
  await assert.rejects(ensureShopReceipt(db, sale, 'OTHER_USER'), /not found/);
  const data = receipts[0];
  const pdf = shopReceiptPdf(data, await receiptDevices(db, data));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  fs.writeFileSync('/private/tmp/shop-receipt-preview.pdf', pdf);
  assert.equal(
    JSON.stringify(await db.payments.findMany({ where: { pidUser: owner } })),
    before,
  );
  const invoice = 'QA_PHONE_INVOICE',
    invoiceNumber = 'PREVIEW-INV-PHONES';
  await db.$executeRaw`INSERT INTO invoices(pidInvoice,invoiceNumber,pidUser,customerName,customerEmail,currency,subtotal,grandTotal,amountPaid,balanceDue,status,paidAt,createdAt,updatedAt) VALUES(${invoice},${invoiceNumber},${owner},'Preview Customer','shop-receipt-preview@example.test','NGN',910800,910800,910800,0,'PAID',NOW(3),NOW(3),NOW(3)) ON DUPLICATE KEY UPDATE pidInvoice=VALUES(pidInvoice)`;
  await db.$executeRaw`INSERT INTO invoice_payments(pidInvoicePayment,pidInvoice,pidUser,amount,currency,paymentMethod,paidAt,createdAt,updatedAt) VALUES('QA_PHONE_INVOICE_PAYMENT',${invoice},${owner},910800,'NGN','BANK_TRANSFER',NOW(3),NOW(3),NOW(3)) ON DUPLICATE KEY UPDATE pidInvoicePayment=VALUES(pidInvoicePayment)`;
  const invoiceSale = 'QA_PHONE_INVOICE_SALE';
  await db.store_sales.upsert({
    where: { pidStore: invoiceSale },
    create: {
      pidStore: invoiceSale,
      pidUser: owner,
      pidProduct: product,
      product_name: 'Preview two invoiced Samsung S22+ phones',
      quantity: '2',
      unit_price: '455400.00',
      total_price: '910800.00',
      status: 'DELIVERED',
      ext1: invoice,
      ext2: 'INVOICE_PAID',
    },
    update: {},
  });
  const invoiceReceipt = await ensureShopReceipt(db, invoiceSale, owner);
  assert.equal(invoiceReceipt.totalMinor, 91080000);
  assert.equal(invoiceReceipt.sourceInvoice, invoiceNumber);
  assert.deepEqual(invoiceReceipt.paymentReferences, [
    'QA_PHONE_INVOICE_PAYMENT',
  ]);
  assert.equal(
    JSON.stringify(await db.payments.findMany({ where: { pidUser: owner } })),
    before,
  );
  const [invoiceUnsent] =
    await db.$queryRaw`SELECT emailRequestedAt FROM shop_order_receipts WHERE orderKey=${invoice}`;
  assert.equal(
    invoiceUnsent.emailRequestedAt,
    null,
    'Historical download does not request email',
  );
  console.log(
    'PASS: fully paid invoice receipt, two-phone quantity, original invoice-payment references, no new payment or historical email.',
  );
  const { queueShopReceipt, deliverShopReceipt } = require(
    root + '/lib/shop/receipt-email.ts',
  );
  await db.$executeRaw`UPDATE shop_order_receipts SET emailSentAt=NULL,emailLeaseUntil=NULL,emailNextAttemptAt=NULL WHERE orderKey=${ref}`;
  await assert.rejects(queueShopReceipt(db, sale), /Mock SMTP/);
  const [pending] =
    await db.$queryRaw`SELECT emailSentAt,emailRequestedAt,emailNextAttemptAt FROM shop_order_receipts WHERE orderKey=${ref}`;
  assert.equal(pending.emailSentAt, null);
  assert.ok(pending.emailRequestedAt);
  assert.ok(pending.emailNextAttemptAt);
  await db.$executeRaw`UPDATE shop_order_receipts SET emailNextAttemptAt=NULL WHERE orderKey=${ref}`;
  failMail = false;
  await Promise.all([
    deliverShopReceipt(db, data),
    deliverShopReceipt(db, data),
  ]);
  assert.equal(mailCount, 1, 'Concurrent delivery uses one email lease');
  await deliverShopReceipt(db, data);
  assert.equal(mailCount, 1, 'Sent receipt is not emailed again');
  console.log(
    'PASS: SMTP failure recovery, PDF attachment, durable queue, email lease and sent-flag idempotency (mock mail; no external email).',
  );
  console.log(
    'PASS: arrival blocking, dual IMEI save, optimistic concurrency, global cross-slot duplicate rollback, owner-only receipt, concurrent receipt idempotency, PDF generation, unchanged payments.',
  );
  console.log(
    JSON.stringify({
      saleId: sale,
      orderId: ref,
      receiptNumber: data.number,
      pdfBytes: pdf.length,
    }),
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
