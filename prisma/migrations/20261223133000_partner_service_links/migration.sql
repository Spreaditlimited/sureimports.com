-- Additive service ownership and immutable quote snapshots only.
-- Never alter the existing users table. Its identity column can be latin1 or utf8mb4.
-- Read the exact existing charset/collation before constructing this one atomic DDL.
SET @partner_identity_column = (
 SELECT CONCAT('VARCHAR(191) CHARACTER SET ',CHARACTER_SET_NAME,' COLLATE ',COLLATION_NAME)
 FROM information_schema.COLUMNS
 WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users' AND COLUMN_NAME='pidUser'
 AND DATA_TYPE='varchar' AND CHARACTER_MAXIMUM_LENGTH=191
 AND CHARACTER_SET_NAME REGEXP '^[a-zA-Z0-9_]+$'
 AND COLLATION_NAME REGEXP '^[a-zA-Z0-9_]+$'
);
-- An incompatible/missing identity definition makes PREPARE fail before any table is created.
SET @partner_service_ddl = CONCAT(
'CREATE TABLE partner_service_jobs (
 requestReference VARCHAR(80) PRIMARY KEY,
 accountId VARCHAR(80) NOT NULL,
 pidUser ', @partner_identity_column, ' NOT NULL,
 service VARCHAR(40) NOT NULL,
 requestHash CHAR(64) NOT NULL,
 quoteId VARCHAR(80) NOT NULL,
 payload JSON NOT NULL,
 quote JSON NOT NULL,
 status VARCHAR(40) NOT NULL DEFAULT ''QUOTED'',
 orderReference VARCHAR(191) NULL,
 paymentReference VARCHAR(191) NULL,
 paymentStartedAt DATETIME(3) NULL,
 authorizationUrl TEXT NULL,
 createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 UNIQUE INDEX partner_service_jobs_quoteId_key (quoteId),
 UNIQUE INDEX partner_service_jobs_orderReference_key (orderReference),
 INDEX partner_service_customer (pidUser,createdAt),
 INDEX partner_service_account (accountId,createdAt),
 CONSTRAINT partner_service_customer_fk FOREIGN KEY(pidUser) REFERENCES users(pidUser) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
);
PREPARE partner_service_statement FROM @partner_service_ddl;
EXECUTE partner_service_statement;
DEALLOCATE PREPARE partner_service_statement;
SET @partner_service_ddl = NULL;
SET @partner_identity_column = NULL;
