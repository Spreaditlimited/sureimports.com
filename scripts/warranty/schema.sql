CREATE TABLE IF NOT EXISTS warranty_entitlements (
 id VARCHAR(36) PRIMARY KEY, customerId VARCHAR(191) NOT NULL, salePidStore VARCHAR(191) NULL,
 unitIndex INT NOT NULL, productId VARCHAR(191) NULL, productName VARCHAR(200) NOT NULL, kind VARCHAR(12) NOT NULL,
 purchaseReference VARCHAR(191) NOT NULL, serial VARCHAR(100) NOT NULL DEFAULT '',
 warrantyMonths INT NULL, policyVersion VARCHAR(100) NULL, conditionSnapshot VARCHAR(80) NULL,
 deliveredAt DATETIME(3) NULL, verifiedAt DATETIME(3) NULL, verifiedBy VARCHAR(191) NULL,
 verificationEvidence TEXT NULL, overrideReason TEXT NULL, replacementSerial VARCHAR(100) NULL,
 createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 UNIQUE KEY warranty_sale_unit (salePidStore,unitIndex), KEY warranty_owner (customerId)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS warranty_claims (
 id VARCHAR(36) PRIMARY KEY, reference VARCHAR(40) NOT NULL UNIQUE, customerId VARCHAR(191) NOT NULL,
 entitlementId VARCHAR(36) NOT NULL, activeUnitKey VARCHAR(100) NULL UNIQUE, requestKey VARCHAR(100) NOT NULL,
 requestHash VARCHAR(64) NOT NULL, remedy VARCHAR(20) NULL, stage VARCHAR(30) NOT NULL, fault JSON NOT NULL, revision INT NOT NULL DEFAULT 1,
 assignedTo VARCHAR(191) NULL, lastReminderAt DATETIME(3) NULL, nextUpdateAt DATETIME(3) NULL, submittedAt DATETIME(3) NULL,
 eligibility VARCHAR(24) NOT NULL DEFAULT 'UNVERIFIED', eligibilityReason TEXT NULL,
 outcome TEXT NULL, createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 UNIQUE KEY warranty_request (customerId,requestKey), KEY warranty_queue(stage,updatedAt), KEY warranty_customer(customerId,createdAt),
 CONSTRAINT warranty_claim_entitlement FOREIGN KEY(entitlementId) REFERENCES warranty_entitlements(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS warranty_events (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, claimId VARCHAR(36) NOT NULL, actorId VARCHAR(191) NOT NULL,
 actorKind VARCHAR(16) NOT NULL, kind VARCHAR(30) NOT NULL, stage VARCHAR(30) NULL,
 body TEXT NOT NULL, internal BOOLEAN NOT NULL DEFAULT FALSE, createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 KEY warranty_event_case(claimId,id), CONSTRAINT warranty_event_claim FOREIGN KEY(claimId) REFERENCES warranty_claims(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS warranty_quotes (
 id VARCHAR(36) PRIMARY KEY, claimId VARCHAR(36) NOT NULL, version INT NOT NULL, costLines JSON NOT NULL,
 totalMinor BIGINT NOT NULL, currency VARCHAR(3) NOT NULL DEFAULT 'NGN', status VARCHAR(16) NOT NULL DEFAULT 'PENDING', resumeStage VARCHAR(30) NOT NULL DEFAULT 'APPROVED',
 acceptedAt DATETIME(3) NULL, acceptedBy VARCHAR(191) NULL, paidAt DATETIME(3) NULL, paymentReference VARCHAR(191) NULL UNIQUE,
 paymentEvidence TEXT NULL, verifiedBy VARCHAR(191) NULL, createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 UNIQUE KEY warranty_quote_version(claimId,version), CONSTRAINT warranty_quote_claim FOREIGN KEY(claimId) REFERENCES warranty_claims(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS warranty_shipments (
 id VARCHAR(36) PRIMARY KEY, claimId VARCHAR(36) NOT NULL, leg VARCHAR(30) NOT NULL, carrier VARCHAR(80) NOT NULL,
 trackingReference VARCHAR(160) NOT NULL, trackingUrl VARCHAR(1000) NULL, status VARCHAR(30) NOT NULL,
 evidence TEXT NOT NULL, createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 KEY warranty_shipment_case(claimId), UNIQUE KEY warranty_tracking(carrier,trackingReference,leg),
 CONSTRAINT warranty_shipment_claim FOREIGN KEY(claimId) REFERENCES warranty_claims(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS warranty_evidence (
 id VARCHAR(36) PRIMARY KEY, claimId VARCHAR(36) NOT NULL, actorId VARCHAR(191) NOT NULL, asset VARCHAR(250) NOT NULL UNIQUE,
 name VARCHAR(160) NOT NULL, resourceType VARCHAR(12) NOT NULL, bytes INT NOT NULL DEFAULT 0,
 status VARCHAR(16) NOT NULL DEFAULT 'PENDING', createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 KEY warranty_evidence_case(claimId), CONSTRAINT warranty_evidence_claim FOREIGN KEY(claimId) REFERENCES warranty_claims(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS warranty_notifications (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, claimId VARCHAR(36) NOT NULL, eventId BIGINT NOT NULL UNIQUE,
 status VARCHAR(16) NOT NULL DEFAULT 'PENDING', attempts INT NOT NULL DEFAULT 0, leaseUntil DATETIME(3) NULL,
 nextAttemptAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), sentAt DATETIME(3) NULL,
 KEY warranty_outbox(status,nextAttemptAt), CONSTRAINT warranty_notice_claim FOREIGN KEY(claimId) REFERENCES warranty_claims(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
