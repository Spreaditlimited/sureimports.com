CREATE TABLE wholesale_carton_requests (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  requestNumber VARCHAR(32) NOT NULL UNIQUE,
  requestKey VARCHAR(36) NOT NULL UNIQUE,
  pidUser VARCHAR(191) NOT NULL,
  customerName VARCHAR(191) NOT NULL,
  customerEmail VARCHAR(191) NOT NULL,
  whatsappNumber VARCHAR(32) NOT NULL,
  selections JSON NOT NULL,
  supplierSnapshot JSON NOT NULL,
  indicativePhoneTotalNgn DECIMAL(18,2) NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'SUBMITTED',
  currentQuoteVersion INT NOT NULL DEFAULT 0,
  acceptedQuoteVersion INT NULL,
  invoiceId VARCHAR(191) NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX wholesale_carton_customer (pidUser, createdAt),
  INDEX wholesale_carton_queue (status, createdAt),
  INDEX wholesale_carton_email (customerEmail)
);

CREATE TABLE wholesale_carton_quotes (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  requestId VARCHAR(36) NOT NULL,
  version INT NOT NULL,
  customerLines JSON NOT NULL,
  supplierLines JSON NOT NULL,
  phoneTotalNgn DECIMAL(18,2) NOT NULL,
  deliveryNgn DECIMAL(18,2) NOT NULL,
  grandTotalNgn DECIMAL(18,2) NOT NULL,
  rateNgnPerUsd DECIMAL(18,2) NOT NULL,
  allowanceNgn DECIMAL(18,2) NOT NULL,
  markupNgn DECIMAL(18,2) NOT NULL,
  note TEXT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
  preparedByPidUser VARCHAR(191) NOT NULL,
  sentAt DATETIME(3) NULL,
  acceptedAt DATETIME(3) NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY wholesale_quote_version (requestId, version),
  CONSTRAINT wholesale_quote_request FOREIGN KEY (requestId) REFERENCES wholesale_carton_requests(id) ON DELETE CASCADE
);

CREATE TABLE wholesale_carton_events (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  requestId VARCHAR(36) NOT NULL,
  actorType VARCHAR(16) NOT NULL,
  actorId VARCHAR(191) NULL,
  eventType VARCHAR(48) NOT NULL,
  detail JSON NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX wholesale_carton_event_timeline (requestId, createdAt),
  CONSTRAINT wholesale_event_request FOREIGN KEY (requestId) REFERENCES wholesale_carton_requests(id) ON DELETE CASCADE
);
