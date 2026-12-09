CREATE TABLE IF NOT EXISTS `cms_news` (
  `row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id` VARCHAR(100) NOT NULL,
  `published_at` VARCHAR(40) NOT NULL DEFAULT '',
  `published` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(40) NOT NULL DEFAULT '',
  `updated_at` VARCHAR(40) NOT NULL DEFAULT '',
  `title_en` VARCHAR(500) NOT NULL DEFAULT '',
  `title_ar` VARCHAR(500) NOT NULL DEFAULT '',
  `body_en` MEDIUMTEXT NULL,
  `body_ar` MEDIUMTEXT NULL,
  `image_path` VARCHAR(2000) NOT NULL DEFAULT '',
  PRIMARY KEY (`row_id`),
  UNIQUE KEY `uniq_id` (`id`),
  KEY `idx_order` (`published`, `sort_order`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_home_testimonials` (
  `row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id` VARCHAR(100) NOT NULL,
  `published_at` VARCHAR(40) NOT NULL DEFAULT '',
  `published` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(40) NOT NULL DEFAULT '',
  `updated_at` VARCHAR(40) NOT NULL DEFAULT '',
  `title_en` VARCHAR(500) NOT NULL DEFAULT '',
  `title_ar` VARCHAR(500) NOT NULL DEFAULT '',
  `subtitle_en` VARCHAR(1000) NOT NULL DEFAULT '',
  `subtitle_ar` VARCHAR(1000) NOT NULL DEFAULT '',
  `body_en` MEDIUMTEXT NULL,
  `body_ar` MEDIUMTEXT NULL,
  `image_path` VARCHAR(2000) NOT NULL DEFAULT '',
  PRIMARY KEY (`row_id`),
  UNIQUE KEY `uniq_id` (`id`),
  KEY `idx_order` (`published`, `sort_order`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_program_testimonials` (
  `row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id` VARCHAR(100) NOT NULL,
  `published_at` VARCHAR(40) NOT NULL DEFAULT '',
  `published` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(40) NOT NULL DEFAULT '',
  `updated_at` VARCHAR(40) NOT NULL DEFAULT '',
  `title_en` VARCHAR(500) NOT NULL DEFAULT '',
  `title_ar` VARCHAR(500) NOT NULL DEFAULT '',
  `body_en` MEDIUMTEXT NULL,
  `body_ar` MEDIUMTEXT NULL,
  `program` VARCHAR(200) NOT NULL DEFAULT '',
  PRIMARY KEY (`row_id`),
  UNIQUE KEY `uniq_id` (`id`),
  KEY `idx_order` (`published`, `sort_order`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_team` (
  `row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id` VARCHAR(100) NOT NULL,
  `published_at` VARCHAR(40) NOT NULL DEFAULT '',
  `published` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(40) NOT NULL DEFAULT '',
  `updated_at` VARCHAR(40) NOT NULL DEFAULT '',
  `title_en` VARCHAR(500) NOT NULL DEFAULT '',
  `title_ar` VARCHAR(500) NOT NULL DEFAULT '',
  `subtitle_en` VARCHAR(1000) NOT NULL DEFAULT '',
  `subtitle_ar` VARCHAR(1000) NOT NULL DEFAULT '',
  `image_path` VARCHAR(2000) NOT NULL DEFAULT '',
  PRIMARY KEY (`row_id`),
  UNIQUE KEY `uniq_id` (`id`),
  KEY `idx_order` (`published`, `sort_order`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_podcasts` (
  `row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id` VARCHAR(100) NOT NULL,
  `published_at` VARCHAR(40) NOT NULL DEFAULT '',
  `published` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(40) NOT NULL DEFAULT '',
  `updated_at` VARCHAR(40) NOT NULL DEFAULT '',
  `title_en` VARCHAR(500) NOT NULL DEFAULT '',
  `title_ar` VARCHAR(500) NOT NULL DEFAULT '',
  `subtitle_en` VARCHAR(1000) NOT NULL DEFAULT '',
  `subtitle_ar` VARCHAR(1000) NOT NULL DEFAULT '',
  `external_url` VARCHAR(2000) NOT NULL DEFAULT '',
  `shorts_json` MEDIUMTEXT NULL,
  PRIMARY KEY (`row_id`),
  UNIQUE KEY `uniq_id` (`id`),
  KEY `idx_order` (`published`, `sort_order`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_reports` (
  `row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id` VARCHAR(100) NOT NULL,
  `published_at` VARCHAR(40) NOT NULL DEFAULT '',
  `published` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(40) NOT NULL DEFAULT '',
  `updated_at` VARCHAR(40) NOT NULL DEFAULT '',
  `title_en` VARCHAR(500) NOT NULL DEFAULT '',
  `title_ar` VARCHAR(500) NOT NULL DEFAULT '',
  `subtitle_en` VARCHAR(1000) NOT NULL DEFAULT '',
  `subtitle_ar` VARCHAR(1000) NOT NULL DEFAULT '',
  `body_en` MEDIUMTEXT NULL,
  `body_ar` MEDIUMTEXT NULL,
  `image_path` VARCHAR(2000) NOT NULL DEFAULT '',
  `media_path` VARCHAR(2000) NOT NULL DEFAULT '',
  `external_url` VARCHAR(2000) NOT NULL DEFAULT '',
  `filter_id` VARCHAR(500) NOT NULL DEFAULT '',
  PRIMARY KEY (`row_id`),
  UNIQUE KEY `uniq_id` (`id`),
  KEY `idx_order` (`published`, `sort_order`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_stories` (
  `row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id` VARCHAR(100) NOT NULL,
  `published_at` VARCHAR(40) NOT NULL DEFAULT '',
  `published` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(40) NOT NULL DEFAULT '',
  `updated_at` VARCHAR(40) NOT NULL DEFAULT '',
  `title_en` VARCHAR(500) NOT NULL DEFAULT '',
  `title_ar` VARCHAR(500) NOT NULL DEFAULT '',
  `subtitle_en` VARCHAR(1000) NOT NULL DEFAULT '',
  `subtitle_ar` VARCHAR(1000) NOT NULL DEFAULT '',
  `body_en` MEDIUMTEXT NULL,
  `body_ar` MEDIUMTEXT NULL,
  `image_path` VARCHAR(2000) NOT NULL DEFAULT '',
  `external_url` VARCHAR(2000) NOT NULL DEFAULT '',
  `filter_id` VARCHAR(500) NOT NULL DEFAULT '',
  PRIMARY KEY (`row_id`),
  UNIQUE KEY `uniq_id` (`id`),
  KEY `idx_order` (`published`, `sort_order`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_certificates` (
  `row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id` VARCHAR(100) NOT NULL,
  `published_at` VARCHAR(40) NOT NULL DEFAULT '',
  `published` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(40) NOT NULL DEFAULT '',
  `updated_at` VARCHAR(40) NOT NULL DEFAULT '',
  `title_en` VARCHAR(500) NOT NULL DEFAULT '',
  `title_ar` VARCHAR(500) NOT NULL DEFAULT '',
  `certificate_type` VARCHAR(500) NOT NULL DEFAULT '',
  `birthdate` VARCHAR(40) NOT NULL DEFAULT '',
  `program` VARCHAR(200) NOT NULL DEFAULT '',
  `media_path` VARCHAR(2000) NOT NULL DEFAULT '',
  `external_url` VARCHAR(2000) NOT NULL DEFAULT '',
  PRIMARY KEY (`row_id`),
  UNIQUE KEY `uniq_id` (`id`),
  KEY `idx_order` (`published`, `sort_order`, `published_at`),
  KEY `idx_certificate_lookup` (`program`, `birthdate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_workspace_images` (
  `row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id` VARCHAR(100) NOT NULL,
  `published_at` VARCHAR(40) NOT NULL DEFAULT '',
  `published` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(40) NOT NULL DEFAULT '',
  `updated_at` VARCHAR(40) NOT NULL DEFAULT '',
  `title_en` VARCHAR(500) NOT NULL DEFAULT '',
  `title_ar` VARCHAR(500) NOT NULL DEFAULT '',
  `program` VARCHAR(200) NOT NULL DEFAULT '',
  `image_path` VARCHAR(2000) NOT NULL DEFAULT '',
  PRIMARY KEY (`row_id`),
  UNIQUE KEY `uniq_id` (`id`),
  KEY `idx_order` (`published`, `sort_order`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_gallery` (
  `row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id` VARCHAR(100) NOT NULL,
  `published_at` VARCHAR(40) NOT NULL DEFAULT '',
  `published` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(40) NOT NULL DEFAULT '',
  `updated_at` VARCHAR(40) NOT NULL DEFAULT '',
  `title_en` VARCHAR(500) NOT NULL DEFAULT '',
  `title_ar` VARCHAR(500) NOT NULL DEFAULT '',
  `image_path` VARCHAR(2000) NOT NULL DEFAULT '',
  PRIMARY KEY (`row_id`),
  UNIQUE KEY `uniq_id` (`id`),
  KEY `idx_order` (`published`, `sort_order`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_links` (
  `row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id` VARCHAR(100) NOT NULL,
  `published_at` VARCHAR(40) NOT NULL DEFAULT '',
  `published` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(40) NOT NULL DEFAULT '',
  `updated_at` VARCHAR(40) NOT NULL DEFAULT '',
  `title_en` VARCHAR(500) NOT NULL DEFAULT '',
  `title_ar` VARCHAR(500) NOT NULL DEFAULT '',
  `external_url` VARCHAR(2000) NOT NULL DEFAULT '',
  `image_path` VARCHAR(2000) NOT NULL DEFAULT '',
  `icon_key` VARCHAR(100) NOT NULL DEFAULT 'website',
  PRIMARY KEY (`row_id`),
  UNIQUE KEY `uniq_id` (`id`),
  KEY `idx_order` (`published`, `sort_order`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_filters` (
  `row_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id` VARCHAR(100) NOT NULL,
  `published_at` VARCHAR(40) NOT NULL DEFAULT '',
  `published` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` VARCHAR(40) NOT NULL DEFAULT '',
  `updated_at` VARCHAR(40) NOT NULL DEFAULT '',
  `title_en` VARCHAR(500) NOT NULL DEFAULT '',
  `title_ar` VARCHAR(500) NOT NULL DEFAULT '',
  `program` VARCHAR(200) NOT NULL DEFAULT '',
  PRIMARY KEY (`row_id`),
  UNIQUE KEY `uniq_id` (`id`),
  KEY `idx_order` (`published`, `sort_order`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
