-- Database schema for the Fitscene backend (oxi).
--
-- The tables match the JPA entities. The *_text columns are generated from their binary UUID
-- columns: the backend maps them read-only and relies on the database to fill them in.
-- Loaded once, when the mysql-data volume is created.

SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE `apparel_type` (
  `id` int NOT NULL,
  `icon_name` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `bookmark` (
  `id` binary(16) NOT NULL,
  `created_on` datetime(6) DEFAULT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `item_id` binary(16) DEFAULT NULL,
  `item_id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`item_id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `username` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `brand` (
  `id` binary(16) NOT NULL,
  `blue` int DEFAULT NULL,
  `green` int DEFAULT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `link` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `red` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `companies_roles` (
  `company_id` binary(16) NOT NULL,
  `role_id` bigint NOT NULL,
  KEY `FKqxnmjh44wb2p5lj4gixwi5lp7` (`role_id`),
  KEY `FKule53ttjubo5qews0pghhtvr` (`company_id`),
  CONSTRAINT `FKqxnmjh44wb2p5lj4gixwi5lp7` FOREIGN KEY (`role_id`) REFERENCES `company_role` (`id`),
  CONSTRAINT `FKule53ttjubo5qews0pghhtvr` FOREIGN KEY (`company_id`) REFERENCES `company` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `company` (
  `id` binary(16) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `enabled` bit(1) NOT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `password` varchar(255) DEFAULT NULL,
  `company_name` varchar(255) DEFAULT NULL,
  `shop_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `company_privilege` (
  `id` bigint NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `company_role` (
  `id` bigint NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `company_roles_privileges` (
  `role_id` bigint NOT NULL,
  `privilege_id` bigint NOT NULL,
  KEY `FKoppi0s4c4huqubf8s9m45ta62` (`privilege_id`),
  KEY `FKk3eq5eyniw7twtj9ry24ksmk2` (`role_id`),
  CONSTRAINT `FKk3eq5eyniw7twtj9ry24ksmk2` FOREIGN KEY (`role_id`) REFERENCES `company_role` (`id`),
  CONSTRAINT `FKoppi0s4c4huqubf8s9m45ta62` FOREIGN KEY (`privilege_id`) REFERENCES `company_privilege` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `company_verification_token` (
  `id` binary(16) NOT NULL,
  `expiry_date` datetime(6) DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `company_id` binary(16) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKpnv0hp9cfy59u4d5y2vv6469s` (`company_id`),
  CONSTRAINT `FKpnv0hp9cfy59u4d5y2vv6469s` FOREIGN KEY (`company_id`) REFERENCES `company` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `content` (
  `id` binary(16) NOT NULL,
  `coverpicuri` varchar(255) DEFAULT NULL,
  `created_on` datetime(6) NOT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `outfit_id` binary(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKcnpdjevqijxqu22t3vbsuq8wh` (`outfit_id`),
  CONSTRAINT `FKcnpdjevqijxqu22t3vbsuq8wh` FOREIGN KEY (`outfit_id`) REFERENCES `outfit` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `following` (
  `followee_profile_id` binary(16) NOT NULL,
  `follower_profile_id` binary(16) NOT NULL,
  `created_on` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`followee_profile_id`,`follower_profile_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `hibernate_sequence` (
  `next_val` bigint DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `item` (
  `id` binary(16) NOT NULL,
  `apparel_type` int NOT NULL,
  `created_on` datetime(6) NOT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `outfit_id` binary(16) DEFAULT NULL,
  `outfit_id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`outfit_id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `platform` varchar(24) NOT NULL,
  `product` json DEFAULT NULL,
  `size_chart_id` binary(16) DEFAULT NULL,
  `size_chart_id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`size_chart_id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `size_group_id` binary(16) DEFAULT NULL,
  `size_group_id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`size_group_id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `udr` varchar(255) DEFAULT NULL,
  `uds` varchar(255) DEFAULT NULL,
  `updated_on` datetime(6) DEFAULT NULL,
  `picture_id` binary(16) DEFAULT NULL,
  `retailer_account_id` binary(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKhbrxl4qdq46as8pmvckja0wup` (`picture_id`),
  KEY `FKedjehxpxkd2x2enjdu2yxvkdw` (`retailer_account_id`),
  CONSTRAINT `FKedjehxpxkd2x2enjdu2yxvkdw` FOREIGN KEY (`retailer_account_id`) REFERENCES `retailer_account` (`id`),
  CONSTRAINT `FKhbrxl4qdq46as8pmvckja0wup` FOREIGN KEY (`picture_id`) REFERENCES `picture` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `item_content` (
  `created_on` datetime(6) DEFAULT NULL,
  `positionx` float DEFAULT NULL,
  `positiony` float DEFAULT NULL,
  `size_label_id` int DEFAULT NULL,
  `content_id` binary(16) NOT NULL,
  `item_id` binary(16) NOT NULL,
  PRIMARY KEY (`content_id`,`item_id`),
  KEY `FK54ntrrvv7mjt0ipaqnvlo5v3h` (`item_id`),
  CONSTRAINT `FK54ntrrvv7mjt0ipaqnvlo5v3h` FOREIGN KEY (`item_id`) REFERENCES `item` (`id`),
  CONSTRAINT `FK7vodvmwfusuighm2o5pidgxte` FOREIGN KEY (`content_id`) REFERENCES `content` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `like_count` (
  `id` binary(16) NOT NULL,
  `count` int NOT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `created_on` datetime(6) DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  `outfit_id` binary(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKi5sp6fibh86q7cxy2sm888gs8` (`outfit_id`),
  CONSTRAINT `FKi5sp6fibh86q7cxy2sm888gs8` FOREIGN KEY (`outfit_id`) REFERENCES `outfit` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `like_count_item` (
  `item_id` binary(16) NOT NULL,
  `likeCount_id` binary(16) NOT NULL,
  PRIMARY KEY (`item_id`,`likeCount_id`),
  KEY `FKnmp4h3o1ypgl4q5ff2jucdptp` (`likeCount_id`),
  CONSTRAINT `FK2vwq8xc7nlubgtdys22vxt6rr` FOREIGN KEY (`item_id`) REFERENCES `item` (`id`),
  CONSTRAINT `FKnmp4h3o1ypgl4q5ff2jucdptp` FOREIGN KEY (`likeCount_id`) REFERENCES `like_count` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `like_count_profile` (
  `created_on` datetime(6) DEFAULT NULL,
  `likeCount_id` binary(16) NOT NULL,
  `profile_id` binary(16) NOT NULL,
  PRIMARY KEY (`likeCount_id`,`profile_id`),
  KEY `FKkp840bgtcxjv8r5ie18erwd1x` (`profile_id`),
  CONSTRAINT `FKa5i9nob8w7bkhdjwlhkg77cno` FOREIGN KEY (`likeCount_id`) REFERENCES `like_count` (`id`),
  CONSTRAINT `FKkp840bgtcxjv8r5ie18erwd1x` FOREIGN KEY (`profile_id`) REFERENCES `profile` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `outfit` (
  `id` binary(16) NOT NULL,
  `comments` varchar(255) DEFAULT NULL,
  `cover_picture_id` binary(16) DEFAULT NULL,
  `coverpicuri` varchar(255) DEFAULT NULL,
  `created_on` datetime(6) NOT NULL,
  `createdOnText` varchar(255) DEFAULT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `likes` int NOT NULL,
  `picture_profile_id` binary(16) DEFAULT NULL,
  `updated_on` datetime(6) DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  `profile_id` binary(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK77s564b7rlbli7095trckjg49` (`profile_id`),
  CONSTRAINT `FK77s564b7rlbli7095trckjg49` FOREIGN KEY (`profile_id`) REFERENCES `profile` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `picture` (
  `id` binary(16) NOT NULL,
  `crop` json DEFAULT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `largeuri` varchar(255) DEFAULT NULL,
  `mediumuri` varchar(255) DEFAULT NULL,
  `originaluri` varchar(255) DEFAULT NULL,
  `smalluri` varchar(255) DEFAULT NULL,
  `thumbnailuri` varchar(255) DEFAULT NULL,
  `profile_id` binary(16) DEFAULT NULL,
  `content_id` binary(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK3kg4g8n225cbf6qymvv372gy4` (`content_id`),
  CONSTRAINT `FK3kg4g8n225cbf6qymvv372gy4` FOREIGN KEY (`content_id`) REFERENCES `content` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `picture_delete` (
  `id` binary(16) NOT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `largeuri` varchar(255) DEFAULT NULL,
  `smalluri` varchar(255) DEFAULT NULL,
  `thumbnailuri` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `picture_profile` (
  `id` binary(16) NOT NULL,
  `crop` json DEFAULT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `largeuri` varchar(255) DEFAULT NULL,
  `mediumuri` varchar(255) DEFAULT NULL,
  `originaluri` varchar(255) DEFAULT NULL,
  `smalluri` varchar(255) DEFAULT NULL,
  `thumbnailuri` varchar(255) DEFAULT NULL,
  `profile_id` binary(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKny0h8fl0007od0abxxcm82r3o` (`profile_id`),
  CONSTRAINT `FKny0h8fl0007od0abxxcm82r3o` FOREIGN KEY (`profile_id`) REFERENCES `profile` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `privilege` (
  `id` bigint NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `profile` (
  `id` binary(16) NOT NULL,
  `country` varchar(255) DEFAULT NULL,
  `date_of_birth` varchar(255) DEFAULT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `username` varchar(255) DEFAULT NULL,
  `user_id` binary(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKawh070wpue34wqvytjqr4hj5e` (`user_id`),
  CONSTRAINT `FKawh070wpue34wqvytjqr4hj5e` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `profile_stats` (
  `id` binary(16) NOT NULL,
  `following` bigint NOT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `last_update` datetime(6) DEFAULT NULL,
  `likes` bigint NOT NULL,
  `points` int NOT NULL,
  `profile_id` binary(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKhcodethm7ptecplpyjbv8dypi` (`profile_id`),
  CONSTRAINT `FKhcodethm7ptecplpyjbv8dypi` FOREIGN KEY (`profile_id`) REFERENCES `profile` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `retailer` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_on` datetime(6) DEFAULT NULL,
  `home_page_url` varchar(255) DEFAULT NULL,
  `logo_url` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `retailer_account` (
  `id` binary(16) NOT NULL,
  `city` varchar(255) DEFAULT NULL,
  `company_name` varchar(36) DEFAULT NULL,
  `country` varchar(255) DEFAULT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `state` varchar(255) DEFAULT NULL,
  `street_address1` varchar(36) DEFAULT NULL,
  `street_address2` varchar(36) DEFAULT NULL,
  `company_id` binary(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKsrtejqxveyxgsh2omc7eiqnnf` (`company_id`),
  CONSTRAINT `FKsrtejqxveyxgsh2omc7eiqnnf` FOREIGN KEY (`company_id`) REFERENCES `company` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `role` (
  `id` bigint NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `roles_privileges` (
  `role_id` bigint NOT NULL,
  `privilege_id` bigint NOT NULL,
  KEY `FK5yjwxw2gvfyu76j3rgqwo685u` (`privilege_id`),
  KEY `FK9h2vewsqh8luhfq71xokh4who` (`role_id`),
  CONSTRAINT `FK5yjwxw2gvfyu76j3rgqwo685u` FOREIGN KEY (`privilege_id`) REFERENCES `privilege` (`id`),
  CONSTRAINT `FK9h2vewsqh8luhfq71xokh4who` FOREIGN KEY (`role_id`) REFERENCES `role` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `shop` (
  `id` binary(16) NOT NULL,
  `access_token` varchar(255) NOT NULL,
  `created_on` datetime(6) DEFAULT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `platform_id` int NOT NULL,
  `shop_name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `size_chart` (
  `id` binary(16) NOT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `name` varchar(36) DEFAULT NULL,
  `retailer_account_id` binary(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK6buqlsv857d46j1jse6e3bhup` (`retailer_account_id`),
  CONSTRAINT `FK6buqlsv857d46j1jse6e3bhup` FOREIGN KEY (`retailer_account_id`) REFERENCES `retailer_account` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `size_chart_size_group` (
  `size_chart_id` binary(16) NOT NULL,
  `size_group_id` binary(16) NOT NULL,
  `created_on` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`size_chart_id`,`size_group_id`),
  KEY `FK78fji17xmyku4s8xde6pwmxst` (`size_group_id`),
  CONSTRAINT `FK78fji17xmyku4s8xde6pwmxst` FOREIGN KEY (`size_group_id`) REFERENCES `size_group` (`id`),
  CONSTRAINT `FKpegyasefplq4krkoylq7ng8jb` FOREIGN KEY (`size_chart_id`) REFERENCES `size_chart` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `size_group` (
  `id` binary(16) NOT NULL,
  `created_on` datetime(6) DEFAULT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `metric` json DEFAULT NULL,
  `size_label` varchar(16) DEFAULT NULL,
  `size_label_id` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `size_label` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(12) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `tolerance` (
  `id` binary(16) NOT NULL,
  `height` float NOT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `maxBackLength` float NOT NULL,
  `maxCalf` float NOT NULL,
  `maxChest` float NOT NULL,
  `maxFrontLength` float NOT NULL,
  `maxFullShoulder` float NOT NULL,
  `maxHalfShoulder` float NOT NULL,
  `maxHip` float NOT NULL,
  `maxNeck` float NOT NULL,
  `maxPantInseam` float NOT NULL,
  `maxPantOutseam` float NOT NULL,
  `maxSleeve` float NOT NULL,
  `maxThigh` float NOT NULL,
  `maxWaist` float NOT NULL,
  `minBackLength` float NOT NULL,
  `minCalf` float NOT NULL,
  `minChest` float NOT NULL,
  `minFrontLength` float NOT NULL,
  `minFullShoulder` float NOT NULL,
  `minHalfShoulder` float NOT NULL,
  `minHip` float NOT NULL,
  `minNeck` float NOT NULL,
  `minPantInseam` float NOT NULL,
  `minPantOutseam` float NOT NULL,
  `minSleeve` float NOT NULL,
  `minThigh` float NOT NULL,
  `minWaist` float NOT NULL,
  `profile_id` binary(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKo9cj6phvek715a2y8j3mcdoh0` (`profile_id`),
  CONSTRAINT `FKo9cj6phvek715a2y8j3mcdoh0` FOREIGN KEY (`profile_id`) REFERENCES `profile` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `user` (
  `id` binary(16) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `enabled` bit(1) NOT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `password` varchar(255) DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `user_metrics` (
  `id` binary(16) NOT NULL,
  `backLength` float NOT NULL,
  `bodyShape` varchar(255) DEFAULT NULL,
  `calf` float NOT NULL,
  `chest` float NOT NULL,
  `frontLength` float NOT NULL,
  `fullShoulder` float NOT NULL,
  `halfShoulder` float NOT NULL,
  `height` float NOT NULL,
  `hip` float NOT NULL,
  `id_text` varchar(36) GENERATED ALWAYS AS (insert(insert(insert(insert(hex(`id`),9,0,'-'),14,0,'-'),19,0,'-'),24,0,'-')) VIRTUAL,
  `mens` tinyint(1) NOT NULL DEFAULT '0',
  `neck` float NOT NULL,
  `pantInseam` float NOT NULL,
  `pantOutseam` float NOT NULL,
  `sleeve` float NOT NULL,
  `thigh` float NOT NULL,
  `waist` float NOT NULL,
  `womens` tinyint(1) NOT NULL DEFAULT '0',
  `profile_id` binary(16) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKbaacuythh00sj0risj313w40e` (`profile_id`),
  CONSTRAINT `FKbaacuythh00sj0risj313w40e` FOREIGN KEY (`profile_id`) REFERENCES `profile` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `user_password_verification_token` (
  `id` binary(16) NOT NULL,
  `expiry_date` datetime(6) DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `user_id` binary(16) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKptajsxrs17bjx8g7x71l097iv` (`user_id`),
  CONSTRAINT `FKptajsxrs17bjx8g7x71l097iv` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `user_verification_token` (
  `id` binary(16) NOT NULL,
  `expiry_date` datetime(6) DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `user_id` binary(16) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK9lu98gs6yf15w4o4r9w4w0qum` (`user_id`),
  CONSTRAINT `FK9lu98gs6yf15w4o4r9w4w0qum` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `users_roles` (
  `user_id` binary(16) NOT NULL,
  `role_id` bigint NOT NULL,
  KEY `FKt4v0rrweyk393bdgt107vdx0x` (`role_id`),
  KEY `FKgd3iendaoyh04b95ykqise6qh` (`user_id`),
  CONSTRAINT `FKgd3iendaoyh04b95ykqise6qh` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `FKt4v0rrweyk393bdgt107vdx0x` FOREIGN KEY (`role_id`) REFERENCES `role` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `hibernate_sequence` VALUES (1);

-- 8 is the id the backend falls back to when an item has no apparel type.
INSERT INTO `apparel_type` (`id`, `name`, `icon_name`) VALUES
  (1, 'jacket', 'TypeJacket'),
  (2, 'pants', 'TypePants'),
  (3, 'shorts', 'TypeShorts'),
  (4, 'shirt', 'TypeShirtLong'),
  (5, 'T-shirt', 'TypeShirtT'),
  (6, 'skirt', 'TypeSkirt'),
  (7, 'dress', 'TypeDress'),
  (8, 'other', 'TypeUnknown');

INSERT INTO `size_label` (`id`, `name`) VALUES
  (1, 'XS'), (2, 'S'), (3, 'M'), (4, 'L'), (5, 'XL'), (6, 'XXL');

SET FOREIGN_KEY_CHECKS = 1;
