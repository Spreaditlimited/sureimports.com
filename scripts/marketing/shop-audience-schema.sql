-- Additive, manual release migration. No contacts are enrolled by this SQL.
CREATE TABLE IF NOT EXISTS shop_audience_exclusions (
  email VARCHAR(255) NOT NULL PRIMARY KEY,
  reason VARCHAR(255) NOT NULL,
  source VARCHAR(120) NOT NULL,
  suppressedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  clearedAt DATETIME(3) NULL,
  clearanceReason TEXT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS shop_audience_sync (
  email VARCHAR(255) NOT NULL PRIMARY KEY,
  revision INT NOT NULL DEFAULT 1,
  attempts INT NOT NULL DEFAULT 0,
  availableAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  finishedAt DATETIME(3) NULL,
  lastDecision VARCHAR(40) NULL,
  lastError VARCHAR(80) NULL,
  INDEX shop_audience_due (finishedAt, availableAt)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS shop_audience_sync_control (
  id INT NOT NULL PRIMARY KEY,
  ready BOOLEAN NOT NULL DEFAULT FALSE,
  nextRunAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  weeklyResumeAt DATETIME(3) NULL,
  leaseToken VARCHAR(40) NULL,
  leaseUntil DATETIME(3) NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- ready remains false until the reconciled exclusions and existing audience
-- have been imported and checked. Never enable it on an unseeded database.
INSERT IGNORE INTO shop_audience_sync_control (id, ready) VALUES (1, FALSE);
