CREATE TABLE IF NOT EXISTS training_measurement (
  registrationId CHAR(36) NOT NULL PRIMARY KEY,
  consent VARCHAR(10) NOT NULL,
  source JSON NULL,
  eventId VARCHAR(80) NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  reason VARCHAR(50) NULL,
  attempts INT NOT NULL DEFAULT 0,
  hasFbp BOOLEAN NOT NULL DEFAULT FALSE,
  hasFbc BOOLEAN NOT NULL DEFAULT FALSE,
  eventsReceived INT NULL,
  providerTrace VARCHAR(100) NULL,
  lastError VARCHAR(100) NULL,
  sentAt DATETIME(3) NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY training_measurement_status(status,createdAt),
  CONSTRAINT training_measurement_registration_fk FOREIGN KEY(registrationId) REFERENCES training_registrations(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
