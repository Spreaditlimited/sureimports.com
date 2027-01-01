CREATE TABLE IF NOT EXISTS training_whatsapp_messages (
  noticeId CHAR(36) NOT NULL PRIMARY KEY,
  recipient VARCHAR(20) NOT NULL,
  senderPhoneId VARCHAR(80) NOT NULL,
  templateName VARCHAR(100) NOT NULL,
  fullName VARCHAR(120) NOT NULL,
  startsAt DATETIME(3) NOT NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY training_wa_recipient (recipient,createdAt)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
