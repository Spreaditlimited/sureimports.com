const assert = require('node:assert/strict');

// Called by the isolated warehouse integration suite, with email/storage stubbed.
module.exports = async function testDirectQuotes({
  db,
  initializeWarehouse,
  warehouseStore,
  sourceId,
  warehouse,
  reviewer,
  customer,
  draft,
  air,
  sea,
  country,
}) {
  const rows = [];
  const source = (await warehouseStore(db).read(warehouse, sourceId)).document;
  async function make(plan) {
    const reference = 'LOCAL-DIRECT-QUOTE-' + Date.now() + '-' + rows.length;
    await db.shipping_only.create({
      data: {
        pidShippingOnly: reference,
        pidUser: customer.id,
        shippingName: 'Synthetic direct warehouse quote',
        shippingTo: country.pidCountry,
        shippingPlan: plan.pidShippingPlan,
        status: 'request-received',
      },
    });
    const row = await initializeWarehouse(
      db,
      warehouse,
      'SHIPPING_ONLY',
      reference,
    );
    rows.push({ id: row.id, reference });
    const document = structuredClone(source);
    document.dispatches = [];
    delete document.completedReceiptCheck;
    await db.$executeRaw`UPDATE warehouse_workspaces SET data=${JSON.stringify(document)} WHERE id=${row.id}`;
    return row.id;
  }
  const store = warehouseStore(db);
  async function act(id, actor, action, payload = {}) {
    const row = await store.read(warehouse, id);
    return store.mutate(actor, id, {
      revision: row.revision,
      action,
      ...payload,
    });
  }
  try {
    const id = await make(air);
    const request = {
      ...draft,
      arrangement: 'REQUESTED',
      proposedCharges: [
        {
          label: 'Additional protective packing',
          quantity: '1',
          unitRmb: '10',
        },
      ],
    };
    for (const denied of [
      reviewer,
      customer,
      { ...warehouse, canEdit: false },
      { ...warehouse, scopes: ['PROCUREMENT'] },
    ]) {
      await assert.rejects(
        () => act(id, denied, 'issue_dispatch', { dispatch: request }),
        /role|access|assigned|unavailable|permission/i,
      );
    }
    await assert.rejects(
      () =>
        act(id, warehouse, 'issue_dispatch', {
          dispatch: {
            ...request,
            proposedCharges: [{ label: '', quantity: '1', unitRmb: '10' }],
          },
        }),
      /description|reason|charge/,
    );
    assert.equal(
      (await store.read(warehouse, id)).document.dispatches.length,
      0,
      'Invalid extra charge rolls back the entire quote',
    );
    await assert.rejects(
      () =>
        act(id, warehouse, 'issue_dispatch', {
          dispatch: { ...request, planId: 'INVALID-PLAN' },
        }),
      /plan|shipping/i,
    );
    await act(id, warehouse, 'issue_dispatch', { dispatch: request });
    let dispatch = (await store.read(warehouse, id)).document.dispatches[0];
    assert.equal(dispatch.state, 'QUOTED');
    assert.equal(dispatch.quote.issuedBy, warehouse.id);
    assert.equal(
      dispatch.quote.lines.length,
      2,
      'No consolidation/checking fee on Sure Imports shipments',
    );
    assert.match(dispatch.quote.lines[0].label, /5 KG × USD/);
    const expectedUsd = new (require('@prisma/client').Prisma.Decimal)(
      air.shippingPlanRate,
    )
      .mul('5')
      .add(
        new (require('@prisma/client').Prisma.Decimal)('10').div(
          dispatch.quote.fx.rmbPerUsd,
        ),
      );
    assert.ok(
      Math.abs(
        Number(dispatch.quote.totalUsd) - Number(expectedUsd.toFixed(2)),
      ) <= 0.01,
    );
    await assert.rejects(
      () => act(id, warehouse, 'issue_dispatch', { dispatchId: dispatch.id }),
      /locked/,
    );
    assert.equal(
      (await store.read(warehouse, id)).document.dispatches.length,
      1,
      'Retry cannot create a duplicate quote',
    );
    await assert.rejects(
      () =>
        act(id, warehouse, 'dispatch', {
          dispatchId: dispatch.id,
          tracking: 'DIRECT-QUOTE-AIR',
        }),
      /agree|accept/i,
    );
    await act(id, customer, 'accept_dispatch', {
      dispatchId: dispatch.id,
      quoteId: dispatch.quote.id,
    });
    const ready = (await store.read(warehouse, id)).document;
    assert.equal(ready.completedReceiptCheck, undefined);
    async function replaceDocument(document) {
      await db.$executeRaw`UPDATE warehouse_workspaces SET data=${JSON.stringify(document)} WHERE id=${id}`;
    }
    const missing = structuredClone(ready);
    missing.expectedProducts[0].quantity = String(
      Number(missing.expectedProducts[0].quantity) + 1,
    );
    await replaceDocument(missing);
    await assert.rejects(
      () => act(id, warehouse, 'dispatch', { dispatchId: dispatch.id }),
      /Still waiting/,
    );
    assert.equal(
      (await store.read(warehouse, id)).document.completedReceiptCheck,
      undefined,
      'Failed dispatch cannot save final confirmation',
    );
    const pending = structuredClone(ready);
    pending.receipts[0].review.state = 'PENDING';
    await replaceDocument(pending);
    await assert.rejects(
      () => act(id, warehouse, 'dispatch', { dispatchId: dispatch.id }),
      /customer review/,
    );
    const issue = structuredClone(ready);
    issue.requests.push({
      id: 'DIRECT-QUOTE-OPEN-ISSUE',
      kind: 'PARCEL_ISSUE',
      text: 'Synthetic unresolved issue',
    });
    await replaceDocument(issue);
    await assert.rejects(
      () => act(id, warehouse, 'dispatch', { dispatchId: dispatch.id }),
      /open parcel issues/,
    );
    await replaceDocument(ready);
    await act(id, warehouse, 'dispatch', {
      dispatchId: dispatch.id,
    });
    dispatch = (await store.read(warehouse, id)).document.dispatches[0];
    assert.equal(
      dispatch.state,
      'DISPATCHED',
      'Nigeria shipment moves after customer agreement without payment or reviewer approval',
    );
    assert.equal(dispatch.quote.invoiceId, undefined);
    const completed = (await store.read(warehouse, id)).document
      .completedReceiptCheck;
    assert.equal(completed.by, warehouse.id);
    assert.deepEqual(
      completed.receiptVersions,
      Object.fromEntries(
        ready.receipts.map((receipt) => [receipt.id, receipt.revision]),
      ),
    );
    const shippingRequest = rows.find((row) => row.id === id);
    assert.equal(
      dispatch.tracking,
      shippingRequest.reference,
      'Dispatch reuses the system tracking reference without manual input',
    );
    const seaId = await make(sea);
    await act(seaId, warehouse, 'save_dispatch', {
      dispatch: {
        ...draft,
        method: 'SEA',
        planId: sea.pidShippingPlan,
        unit: 'CBM',
        measurement: '0.15',
        arrangement: 'REQUESTED',
      },
    });
    const saved = (await store.read(warehouse, seaId)).document.dispatches[0];
    await act(seaId, warehouse, 'issue_dispatch', { dispatchId: saved.id });
    const seaQuote = (await store.read(warehouse, seaId)).document.dispatches[0]
      .quote;
    const [rates] =
      await db.$queryRaw`SELECT CAST(quotationSeaRateNgnPerCbm AS CHAR) rate FROM exchange_rate WHERE id=1`;
    assert.match(seaQuote.lines[0].label, /CBM × NGN/);
    const expectedNgn = Number(rates.rate) * 0.15;
    assert.ok(
      Math.abs(Number(seaQuote.totalNgn) - expectedNgn) <= 0.02,
      'Nigeria sea uses live NGN/CBM setting',
    );
    assert.equal(seaQuote.lines.length, 1);
    const [audit] =
      await db.$queryRaw`SELECT COUNT(*) count FROM warehouse_events WHERE workspaceId=${id} AND action='issue_dispatch'`;
    assert.equal(Number(audit.count), 1);
    const [notifications] =
      await db.$queryRaw`SELECT COUNT(*) count FROM warehouse_notifications WHERE workspaceId=${id} AND recipientKind='CUSTOMER'`;
    assert.ok(
      Number(notifications.count) > 0,
      'Customer notification is recorded',
    );
    console.log(
      'Direct warehouse quotes passed: rate calculation, extras, ownership, role denial, rollback, air/sea, old draft, customer agreement, no prepayment gate, audit and notification.',
    );
  } finally {
    for (const row of rows) {
      await db.$executeRaw`DELETE FROM warehouse_notifications WHERE workspaceId=${row.id}`;
      await db.$executeRaw`DELETE FROM warehouse_events WHERE workspaceId=${row.id}`;
      await db.$executeRaw`DELETE FROM warehouse_workspaces WHERE id=${row.id}`;
      await db.shipping_only.delete({
        where: { pidShippingOnly: row.reference },
      });
    }
  }
};
