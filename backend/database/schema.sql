-- =====================================================================
-- CloudNotes — MySQL Schema
-- Engine: InnoDB, Charset: utf8mb4, Collation: utf8mb4_unicode_ci
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `cloudnotes`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `cloudnotes`;

-- ---------------------------------------------------------------------
-- users
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id`                 BIGINT UNSIGNED     NOT NULL AUTO_INCREMENT,
  `name`               VARCHAR(120)        NOT NULL,
  `email`              VARCHAR(190)        NOT NULL,
  `password`           VARCHAR(255)        NOT NULL,
  `role`               ENUM('user','admin') NOT NULL DEFAULT 'user',
  `avatar`             VARCHAR(255)        NULL,
  `bio`                VARCHAR(500)        NULL DEFAULT NULL,
  `is_active`          TINYINT(1)          NOT NULL DEFAULT 1,
  `storage_limit_bytes` BIGINT UNSIGNED    NOT NULL DEFAULT 1073741824, -- 1 GB
  `last_login_at`      DATETIME            NULL,
  `created_at`         DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`         DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- folders (self-referencing for nesting)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `folders`;
CREATE TABLE `folders` (
  `id`         BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `user_id`    BIGINT UNSIGNED  NOT NULL,
  `parent_id`  BIGINT UNSIGNED  NULL,
  `name`       VARCHAR(150)     NOT NULL,
  `color`      VARCHAR(20)      NOT NULL DEFAULT '#6366f1',
  `created_at` DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_folders_user` (`user_id`),
  KEY `idx_folders_parent` (`parent_id`),
  CONSTRAINT `fk_folders_user`   FOREIGN KEY (`user_id`)   REFERENCES `users` (`id`)   ON DELETE CASCADE,
  CONSTRAINT `fk_folders_parent` FOREIGN KEY (`parent_id`) REFERENCES `folders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- tags
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `tags`;
CREATE TABLE `tags` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`    BIGINT UNSIGNED NOT NULL,
  `name`       VARCHAR(60)     NOT NULL,
  `color`      VARCHAR(20)     NOT NULL DEFAULT '#10b981',
  `created_at` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_tags_user_name` (`user_id`, `name`),
  KEY `idx_tags_user` (`user_id`),
  CONSTRAINT `fk_tags_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- notes
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `notes`;
CREATE TABLE `notes` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`    BIGINT UNSIGNED NOT NULL,
  `folder_id`  BIGINT UNSIGNED NULL,
  `title`      VARCHAR(255)    NOT NULL DEFAULT '',
  `content`    TEXT            NULL,                       -- plain text (searchable)
  `rich_text`  LONGTEXT        NULL,                       -- Quill HTML
  `color`      VARCHAR(20)     NOT NULL DEFAULT '#ffffff',
  `share_token` VARCHAR(64)    NULL,                       -- public share link token
  `priority`   ENUM('low','medium','high') NOT NULL DEFAULT 'medium',
  `is_archived` TINYINT(1)     NOT NULL DEFAULT 0,
  `is_pinned`  TINYINT(1)      NOT NULL DEFAULT 0,
  `is_favorite` TINYINT(1)     NOT NULL DEFAULT 0,
  `deleted_at` DATETIME        NULL,                       -- soft delete (trash)
  `created_at` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notes_user_status` (`user_id`, `is_archived`, `deleted_at`),
  KEY `idx_notes_folder` (`folder_id`),
  KEY `idx_notes_pinned` (`user_id`, `is_pinned`),
  KEY `idx_notes_favorite` (`user_id`, `is_favorite`),
  UNIQUE KEY `uq_notes_share_token` (`share_token`),
  CONSTRAINT `fk_notes_user`   FOREIGN KEY (`user_id`)   REFERENCES `users` (`id`)   ON DELETE CASCADE,
  CONSTRAINT `fk_notes_folder` FOREIGN KEY (`folder_id`) REFERENCES `folders` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- note_tags (pivot)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `note_tags`;
CREATE TABLE `note_tags` (
  `note_id`  BIGINT UNSIGNED NOT NULL,
  `tag_id`   BIGINT UNSIGNED NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`note_id`, `tag_id`),
  KEY `idx_note_tags_tag` (`tag_id`),
  CONSTRAINT `fk_nt_note` FOREIGN KEY (`note_id`) REFERENCES `notes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_nt_tag`  FOREIGN KEY (`tag_id`)  REFERENCES `tags`  (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- favorites (audit of favorite actions)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `favorites`;
CREATE TABLE `favorites` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`    BIGINT UNSIGNED NOT NULL,
  `note_id`    BIGINT UNSIGNED NOT NULL,
  `created_at` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_favorites_user_note` (`user_id`, `note_id`),
  KEY `idx_favorites_user` (`user_id`),
  CONSTRAINT `fk_fav_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_fav_note` FOREIGN KEY (`note_id`) REFERENCES `notes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- shared_notes
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `shared_notes`;
CREATE TABLE `shared_notes` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `note_id`    BIGINT UNSIGNED NOT NULL,
  `owner_id`   BIGINT UNSIGNED NOT NULL,
  `user_id`    BIGINT UNSIGNED NOT NULL,   -- recipient
  `permission` ENUM('view','edit') NOT NULL DEFAULT 'view',
  `status`     ENUM('pending','accepted') NOT NULL DEFAULT 'accepted',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_shared_note_user` (`note_id`, `user_id`),
  KEY `idx_shared_recipient` (`user_id`),
  KEY `idx_shared_owner` (`owner_id`),
  CONSTRAINT `fk_share_note`  FOREIGN KEY (`note_id`)  REFERENCES `notes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_share_owner` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_share_user`  FOREIGN KEY (`user_id`)  REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`      BIGINT UNSIGNED NOT NULL,     -- recipient
  `type`         VARCHAR(60)     NOT NULL,     -- share | share_updated | note_restored | system
  `title`        VARCHAR(190)    NOT NULL,
  `message`      TEXT            NULL,
  `reference_id` BIGINT UNSIGNED NULL,         -- note / share id
  `is_read`      TINYINT(1)      NOT NULL DEFAULT 0,
  `created_at`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notif_user_read` (`user_id`, `is_read`),
  CONSTRAINT `fk_notif_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- activity_logs
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `activity_logs`;
CREATE TABLE `activity_logs` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`     BIGINT UNSIGNED NOT NULL,
  `action`      VARCHAR(100)    NOT NULL,      -- note.created, note.updated, folder.deleted ...
  `entity_type` VARCHAR(50)     NOT NULL,      -- note | folder | tag | user | auth | system
  `entity_id`   BIGINT UNSIGNED NULL,
  `details`     JSON            NULL,
  `ip_address`  VARCHAR(45)     NULL,
  `created_at`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_activity_user` (`user_id`),
  KEY `idx_activity_action` (`action`),
  CONSTRAINT `fk_activity_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- password_resets
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `password_resets`;
CREATE TABLE `password_resets` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email`      VARCHAR(190)    NOT NULL,
  `token_hash` VARCHAR(255)    NOT NULL,
  `expires_at` DATETIME        NOT NULL,
  `used`       TINYINT(1)      NOT NULL DEFAULT 0,
  `created_at` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_resets_email` (`email`),
  KEY `idx_resets_token` (`token_hash`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- media (image uploads / storage usage)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `media`;
CREATE TABLE `media` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`    BIGINT UNSIGNED NOT NULL,
  `note_id`    BIGINT UNSIGNED NULL,
  `filename`   VARCHAR(255)    NOT NULL,
  `path`       VARCHAR(500)    NOT NULL,
  `mime_type`  VARCHAR(100)    NOT NULL,
  `size_bytes` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_media_user` (`user_id`),
  KEY `idx_media_note` (`note_id`),
  CONSTRAINT `fk_media_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_media_note` FOREIGN KEY (`note_id`) REFERENCES `notes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
