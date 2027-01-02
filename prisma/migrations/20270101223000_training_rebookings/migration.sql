CREATE TABLE IF NOT EXISTS training_rebookings (
  id CHAR(36) NOT NULL PRIMARY KEY,
  registrationId CHAR(36) NOT NULL,
  previousStartsAt DATETIME(3) NOT NULL,
  startsAt DATETIME(3) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'REGISTERED',
  source VARCHAR(20) NOT NULL,
  consentVersion VARCHAR(30) NOT NULL,
  consentAt DATETIME(3) NOT NULL,
  remindersStoppedAt DATETIME(3) NULL,
  joinedAt DATETIME(3) NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY training_rebooking_once(registrationId,startsAt),
  KEY training_rebooking_session(startsAt,status),
  CONSTRAINT training_rebooking_owner_fk FOREIGN KEY(registrationId) REFERENCES training_registrations(id),
  CONSTRAINT training_rebooking_session_fk FOREIGN KEY(startsAt) REFERENCES training_sessions(startsAt)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE training_outbox
  ADD COLUMN bookingKey VARCHAR(36) NOT NULL DEFAULT '',
  DROP INDEX training_notice_once,
  ADD UNIQUE KEY training_notice_once(registrationId,bookingKey,kind,channel);
