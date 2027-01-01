CREATE TABLE IF NOT EXISTS training_whatsapp_events (
  id CHAR(64) NOT NULL PRIMARY KEY,
  noticeId CHAR(36) NULL,
  providerId VARCHAR(191) NULL,
  eventType VARCHAR(24) NOT NULL,
  occurredAt DATETIME(3) NOT NULL,
  bodyText VARCHAR(2000) NULL,
  errorCode VARCHAR(80) NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY training_wa_notice (noticeId,occurredAt),
  KEY training_wa_provider (providerId,eventType),
  KEY training_wa_type_time (eventType,occurredAt)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
