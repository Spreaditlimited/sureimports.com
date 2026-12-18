CREATE TABLE IF NOT EXISTS commerce_content_documents (
  documentKey VARCHAR(191) PRIMARY KEY,
  draft JSON NOT NULL,
  published JSON NULL,
  revision INT NOT NULL DEFAULT 1,
  publishedRevision INT NULL,
  updatedBy VARCHAR(191) NOT NULL,
  updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  publishedAt DATETIME(3) NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS commerce_content_revisions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  documentKey VARCHAR(191) NOT NULL,
  revision INT NOT NULL,
  action VARCHAR(30) NOT NULL,
  content JSON NOT NULL,
  actor VARCHAR(191) NOT NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY commerce_content_revision (documentKey, revision)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
