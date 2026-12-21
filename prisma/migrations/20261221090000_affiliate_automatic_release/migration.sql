-- Additive shared operational tables; no commission amount/status is changed here.
CREATE TABLE affiliate_release_checks (
  conversionId INT NOT NULL PRIMARY KEY,
  outcome VARCHAR(24) NOT NULL,
  reason VARCHAR(100) NULL,
  checkedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  nextCheckAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CONSTRAINT affiliate_release_check_conversion_fk FOREIGN KEY (conversionId) REFERENCES affiliate_conversions(id) ON DELETE CASCADE,
  INDEX affiliate_release_check_due (outcome,nextCheckAt)
);
CREATE TABLE affiliate_commission_notice_batches (
  id VARCHAR(80) NOT NULL PRIMARY KEY,
  status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
  attempts INT NOT NULL DEFAULT 0,
  availableAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  leaseToken VARCHAR(80) NULL,
  leaseUntil DATETIME(3) NULL,
  deliveredAt DATETIME(3) NULL,
  lastError VARCHAR(100) NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX affiliate_commission_batch_due (status,availableAt,leaseUntil)
);
CREATE TABLE affiliate_commission_notice_items (
  eventKey VARCHAR(191) NOT NULL PRIMARY KEY,
  eventType VARCHAR(40) NOT NULL,
  conversionId INT NULL,
  payoutId INT NULL,
  batchId VARCHAR(80) NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CONSTRAINT affiliate_notice_conversion_fk FOREIGN KEY (conversionId) REFERENCES affiliate_conversions(id) ON DELETE RESTRICT,
  CONSTRAINT affiliate_notice_payout_fk FOREIGN KEY (payoutId) REFERENCES affiliate_payouts(id) ON DELETE RESTRICT,
  CONSTRAINT affiliate_notice_batch_fk FOREIGN KEY (batchId) REFERENCES affiliate_commission_notice_batches(id) ON DELETE RESTRICT,
  INDEX affiliate_notice_unbatched (batchId,createdAt)
);
CREATE TABLE affiliate_commission_notice_receipts (
  batchId VARCHAR(80) NOT NULL,
  recipientHash CHAR(64) NOT NULL,
  sentAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (batchId,recipientHash),
  CONSTRAINT affiliate_notice_receipt_batch_fk FOREIGN KEY (batchId) REFERENCES affiliate_commission_notice_batches(id) ON DELETE RESTRICT
);
