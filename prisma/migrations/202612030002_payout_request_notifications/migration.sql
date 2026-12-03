CREATE TABLE payout_request_notifications (
  pidPayout VARCHAR(191) NOT NULL PRIMARY KEY,
  attempts INT NOT NULL DEFAULT 0,
  availableAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  leaseUntil DATETIME(3) NULL,
  leaseToken VARCHAR(36) NULL,
  deliveredAt DATETIME(3) NULL,
  lastError VARCHAR(60) NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX payout_notice_due (deliveredAt,availableAt)
);
CREATE TABLE payout_request_notification_receipts (
  pidPayout VARCHAR(191) NOT NULL,
  recipientHash CHAR(64) NOT NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (pidPayout,recipientHash)
);
