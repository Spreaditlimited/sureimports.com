CREATE TABLE IF NOT EXISTS warranty_fez_jobs (
 id VARCHAR(36) PRIMARY KEY, claimId VARCHAR(36) NOT NULL, leg VARCHAR(12) NOT NULL,
 activeKey VARCHAR(100) NULL UNIQUE, requestKey VARCHAR(100) NOT NULL, requestHash VARCHAR(64) NOT NULL,
 accountKey CHAR(64) NULL, reference VARCHAR(100) NOT NULL UNIQUE, status VARCHAR(24) NOT NULL, input JSON NOT NULL, payload JSON NULL,
 quoteTotalMinor BIGINT NULL, quoteExpiresAt DATETIME(3) NULL, authorizedTotalMinor BIGINT NULL,
 feeQuoteId VARCHAR(36) NULL, noFees BOOLEAN NOT NULL DEFAULT FALSE, createdBy VARCHAR(191) NOT NULL,
 trackingId VARCHAR(160) NULL UNIQUE, providerStatus VARCHAR(80) NULL, providerAt DATETIME(3) NULL,
 attemptedAt DATETIME(3) NULL, attempts INT NOT NULL DEFAULT 0, availableAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 leaseUntil DATETIME(3) NULL, lastError VARCHAR(100) NULL, lastCheckedAt DATETIME(3) NULL,
 createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 UNIQUE KEY warranty_fez_request(claimId,requestKey), KEY warranty_fez_due(status,availableAt),
 CONSTRAINT warranty_fez_case FOREIGN KEY(claimId) REFERENCES warranty_claims(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS warranty_fez_inbox (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, eventKey VARCHAR(64) NOT NULL UNIQUE,
 accountKey CHAR(64) NULL, trackingId VARCHAR(160) NOT NULL, rawStatus VARCHAR(80) NOT NULL, signedAt DATETIME(3) NOT NULL,
 status VARCHAR(16) NOT NULL DEFAULT 'PENDING', createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 KEY warranty_fez_inbox_due(status,id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS warranty_fez_control (
 id INT PRIMARY KEY, leaseToken VARCHAR(36) NULL, leaseUntil DATETIME(3) NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
INSERT IGNORE INTO warranty_fez_control(id) VALUES(1);
