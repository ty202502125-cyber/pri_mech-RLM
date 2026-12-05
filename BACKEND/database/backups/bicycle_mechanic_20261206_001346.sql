-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: bicycle_mechanic
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `bicycle_mechanic`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `bicycle_mechanic` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `bicycle_mechanic`;

--
-- Table structure for table `announcements`
--

DROP TABLE IF EXISTS `announcements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `announcements` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(160) NOT NULL,
  `body` text NOT NULL,
  `event_at` datetime DEFAULT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_announcements_published` (`is_published`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `announcements`
--

LOCK TABLES `announcements` WRITE;
/*!40000 ALTER TABLE `announcements` DISABLE KEYS */;
/*!40000 ALTER TABLE `announcements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `app_settings`
--

DROP TABLE IF EXISTS `app_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `app_settings` (
  `setting_key` varchar(80) NOT NULL,
  `setting_value` text,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `app_settings`
--

LOCK TABLES `app_settings` WRITE;
/*!40000 ALTER TABLE `app_settings` DISABLE KEYS */;
INSERT INTO `app_settings` VALUES ('booking_enabled','true','2026-11-05 09:28:13'),('emergency_pin_hash',NULL,'2026-11-05 09:28:13'),('workshop_address','Testing Strt, La Purisima hallway Brgy, Static Web','2026-11-10 10:38:14');
/*!40000 ALTER TABLE `app_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `actor_user_id` int unsigned DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `entity_type` varchar(80) NOT NULL,
  `entity_id` varchar(80) DEFAULT NULL,
  `details` json DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_actor_created` (`actor_user_id`,`created_at`),
  KEY `idx_audit_entity` (`entity_type`,`entity_id`,`created_at`),
  CONSTRAINT `fk_audit_actor` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=688 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (6,1,'availability.schedule_updated','availability_schedule','6',NULL,NULL,'2026-11-05 17:18:36'),(8,1,'availability.schedule_updated','availability_schedule','6',NULL,NULL,'2026-11-05 17:19:06'),(12,1,'availability.schedule_updated','availability_schedule','3',NULL,NULL,'2026-11-05 17:20:26'),(18,1,'availability.schedule_updated','availability_schedule','3',NULL,NULL,'2026-11-05 17:26:06'),(24,1,'availability.schedule_updated','availability_schedule','3',NULL,NULL,'2026-11-05 17:27:39'),(30,1,'repair.created','repair','1',NULL,NULL,'2026-11-05 17:27:39'),(31,1,'repair.inspection','repair','1','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-05 17:27:39'),(32,1,'repair.awaiting_customer_approval','repair','1','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": 500}',NULL,'2026-11-05 17:27:39'),(33,1,'repair.quality_check','repair','1','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-05 17:27:39'),(34,1,'repair.ready_for_pickup','repair','1','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-05 17:27:39'),(35,1,'repair.completed','repair','1','{\"note\": null, \"finalAmount\": 450, \"estimateAmount\": null}',NULL,'2026-11-05 17:27:39'),(37,NULL,'payment.submitted','payment_transaction','1',NULL,NULL,'2026-11-05 17:27:39'),(38,1,'payment.verified','payment_transaction','1',NULL,NULL,'2026-11-05 17:27:39'),(39,1,'payment.refunded','payment_transaction','1','{\"note\": \"Smoke test full refund\", \"amount\": \"450.00\"}',NULL,'2026-11-05 17:27:39'),(42,1,'availability.schedule_updated','availability_schedule','3',NULL,NULL,'2026-11-05 17:29:00'),(48,1,'repair.created','repair','2',NULL,NULL,'2026-11-05 17:29:00'),(49,1,'repair.inspection','repair','2','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-05 17:29:00'),(50,1,'repair.awaiting_customer_approval','repair','2','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": 500}',NULL,'2026-11-05 17:29:00'),(51,1,'repair.quality_check','repair','2','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-05 17:29:00'),(52,1,'repair.ready_for_pickup','repair','2','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-05 17:29:00'),(53,1,'repair.completed','repair','2','{\"note\": null, \"finalAmount\": 450, \"estimateAmount\": null}',NULL,'2026-11-05 17:29:00'),(55,NULL,'payment.submitted','payment_transaction','3',NULL,NULL,'2026-11-05 17:29:00'),(56,1,'payment.verified','payment_transaction','3',NULL,NULL,'2026-11-05 17:29:00'),(57,1,'payment.refunded','payment_transaction','3','{\"note\": \"Smoke test full refund\", \"amount\": \"450.00\"}',NULL,'2026-11-05 17:29:00'),(60,1,'availability.schedule_updated','availability_schedule','3',NULL,NULL,'2026-11-05 17:29:24'),(66,1,'repair.created','repair','3',NULL,NULL,'2026-11-05 17:29:24'),(67,1,'repair.inspection','repair','3','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-05 17:29:24'),(68,1,'repair.awaiting_customer_approval','repair','3','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": 500}',NULL,'2026-11-05 17:29:24'),(69,1,'repair.quality_check','repair','3','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-05 17:29:24'),(70,1,'repair.ready_for_pickup','repair','3','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-05 17:29:24'),(71,1,'repair.completed','repair','3','{\"note\": null, \"finalAmount\": 450, \"estimateAmount\": null}',NULL,'2026-11-05 17:29:24'),(73,NULL,'payment.submitted','payment_transaction','5',NULL,NULL,'2026-11-05 17:29:24'),(74,1,'payment.verified','payment_transaction','5',NULL,NULL,'2026-11-05 17:29:24'),(75,1,'payment.refunded','payment_transaction','5','{\"note\": \"Smoke test full refund\", \"amount\": \"450.00\"}',NULL,'2026-11-05 17:29:24'),(78,1,'availability.schedule_updated','availability_schedule','3',NULL,NULL,'2026-11-05 17:31:32'),(327,1,'booking.rejected','booking','3','{\"to\": \"rejected\", \"from\": \"pending_review\", \"note\": null}',NULL,'2026-11-06 14:35:06'),(328,1,'workshop.location_updated','app_setting','workshop_address',NULL,NULL,'2026-11-06 15:30:28'),(329,1,'availability.schedule_updated','availability_schedule','4',NULL,NULL,'2026-11-06 15:30:28'),(468,1,'availability.schedule_updated','availability_schedule','0',NULL,NULL,'2026-11-06 15:56:11'),(469,1,'availability.schedule_updated','availability_schedule','0',NULL,NULL,'2026-11-06 15:56:13'),(470,1,'availability.schedule_updated','availability_schedule','1',NULL,NULL,'2026-11-06 15:57:47'),(471,1,'availability.schedule_updated','availability_schedule','2',NULL,NULL,'2026-11-06 15:58:14'),(472,1,'availability.schedule_updated','availability_schedule','1',NULL,NULL,'2026-11-06 16:07:43'),(473,1,'availability.schedule_updated','availability_schedule','2',NULL,NULL,'2026-11-07 15:56:05'),(474,1,'availability.schedule_updated','availability_schedule','0',NULL,NULL,'2026-11-07 16:06:57'),(475,1,'availability.schedule_updated','availability_schedule','3',NULL,NULL,'2026-11-07 16:07:40'),(476,1,'availability.schedule_updated','availability_schedule','4',NULL,NULL,'2026-11-07 16:07:41'),(477,1,'availability.schedule_updated','availability_schedule','0',NULL,NULL,'2026-11-07 16:08:03'),(478,1,'booking.awaiting_payment','booking','120','{\"to\": \"awaiting_payment\", \"from\": \"pending_review\", \"note\": null}',NULL,'2026-11-07 16:36:30'),(479,1,'booking.rejected','booking','121','{\"to\": \"rejected\", \"from\": \"pending_review\", \"note\": null}',NULL,'2026-11-07 16:36:36'),(483,1,'booking.awaiting_payment','booking','122','{\"to\": \"awaiting_payment\", \"from\": \"pending_review\", \"note\": null}',NULL,'2026-11-07 16:39:48'),(484,4,'payment.submitted','payment_transaction','69',NULL,NULL,'2026-11-07 16:42:37'),(485,1,'booking.confirmed','booking','122','{\"to\": \"confirmed\", \"from\": \"payment_submitted\", \"note\": \"Payment verified; appointment confirmed.\"}',NULL,'2026-11-07 16:42:58'),(486,1,'payment.verified','payment_transaction','69',NULL,NULL,'2026-11-07 16:42:58'),(565,NULL,'booking.payment_reservation_expired','booking','120','{\"releasedCapacity\": true}',NULL,'2026-11-07 18:37:29'),(644,1,'booking.in_progress','booking','122','{\"to\": \"in_progress\", \"from\": \"confirmed\", \"note\": null}',NULL,'2026-11-09 03:19:40'),(645,1,'repair.created','repair','23',NULL,NULL,'2026-11-09 03:20:06'),(646,1,'repair.inspection','repair','23','{\"note\": \"Inspection started.\", \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-09 03:20:11'),(647,1,'repair.inspection','repair','23','{\"note\": null, \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-09 11:26:23'),(648,1,'repair.in_progress','repair','23','{\"note\": \"Repair work started.\", \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-09 13:21:39'),(649,1,'repair.quality_check','repair','23','{\"note\": \"Repair moved to quality check.\", \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-09 13:22:22'),(650,1,'repair.in_progress','repair','23','{\"note\": \"Returned to repair work after quality check.\", \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-09 13:23:00'),(651,1,'repair.quality_check','repair','23','{\"note\": \"Repair moved to quality check.\", \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-09 13:23:11'),(652,1,'repair.ready_for_pickup','repair','23','{\"note\": \"Quality check passed; final cost recorded and ready for pickup.\", \"finalAmount\": 10000, \"estimateAmount\": null}',NULL,'2026-11-10 03:37:42'),(653,4,'payment.submitted','payment_transaction','102',NULL,NULL,'2026-11-10 10:02:59'),(654,1,'repair.ready_for_pickup','repair','23','{\"note\": \"Final cost and completion details recorded.\", \"finalAmount\": 10000, \"estimateAmount\": null}',NULL,'2026-11-10 10:03:46'),(655,1,'repair.ready_for_pickup','repair','23','{\"note\": \"Final cost and completion details recorded.\", \"finalAmount\": 10000, \"estimateAmount\": null}',NULL,'2026-11-10 10:03:55'),(656,1,'repair.ready_for_pickup','repair','23','{\"note\": \"Final cost and completion details recorded.\", \"finalAmount\": 10000, \"estimateAmount\": null}',NULL,'2026-11-10 10:06:06'),(657,1,'payment.verified','payment_transaction','102',NULL,NULL,'2026-11-10 10:06:26'),(658,1,'booking.completed','booking','122','{\"to\": \"completed\", \"from\": \"in_progress\", \"note\": \"You can now pick it up\"}',NULL,'2026-11-10 10:08:18'),(659,1,'repair.picked_up','repair','23','{\"note\": \"You can now pick it up\", \"bookingId\": 122}',NULL,'2026-11-10 10:08:18'),(660,1,'booking.in_progress','booking','2','{\"to\": \"in_progress\", \"from\": \"confirmed\", \"note\": null}',NULL,'2026-11-10 10:15:27'),(661,1,'repair.created','repair','24',NULL,NULL,'2026-11-10 10:15:41'),(662,1,'repair.inspection','repair','24','{\"note\": \"Inspection started.\", \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-10 10:15:56'),(663,1,'repair.in_progress','repair','24','{\"note\": \"Repair work started.\", \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-10 10:16:05'),(664,1,'repair.quality_check','repair','24','{\"note\": \"Repair moved to quality check.\", \"finalAmount\": null, \"estimateAmount\": null}',NULL,'2026-11-10 10:16:09'),(665,1,'repair.ready_for_pickup','repair','24','{\"note\": \"Quality check passed; final cost recorded and ready for pickup.\", \"finalAmount\": 1000, \"estimateAmount\": null}',NULL,'2026-11-10 10:17:00'),(666,1,'repair.ready_for_pickup','repair','24','{\"note\": \"Final cost and completion details recorded.\", \"finalAmount\": 1000, \"estimateAmount\": null}',NULL,'2026-11-10 10:17:05'),(667,1,'repair.ready_for_pickup','repair','24','{\"note\": \"Final cost and completion details recorded.\", \"finalAmount\": 1000, \"estimateAmount\": null}',NULL,'2026-11-10 10:17:15'),(668,1,'repair.ready_for_pickup','repair','24','{\"note\": \"Final cost and completion details recorded.\", \"finalAmount\": 1000, \"estimateAmount\": null}',NULL,'2026-11-10 10:17:19'),(669,1,'repair.ready_for_pickup','repair','24','{\"note\": \"Final cost and completion details recorded.\", \"finalAmount\": 0, \"estimateAmount\": null}',NULL,'2026-11-10 10:18:07'),(670,1,'repair.ready_for_pickup','repair','24','{\"note\": \"Final cost and completion details recorded.\", \"finalAmount\": 100, \"estimateAmount\": null}',NULL,'2026-11-10 10:20:31'),(671,4,'payment.submitted','payment_transaction','103',NULL,NULL,'2026-11-10 10:20:59'),(672,1,'payment.verified','payment_transaction','103',NULL,NULL,'2026-11-10 10:21:07'),(673,1,'booking.completed','booking','2','{\"to\": \"completed\", \"from\": \"in_progress\", \"note\": \"finish already\"}',NULL,'2026-11-10 10:21:21'),(674,1,'repair.picked_up','repair','24','{\"note\": \"finish already\", \"bookingId\": 2}',NULL,'2026-11-10 10:21:21'),(675,1,'availability.schedule_updated','availability_schedule','1',NULL,NULL,'2026-11-10 10:36:45'),(676,1,'availability.schedule_updated','availability_schedule','3',NULL,NULL,'2026-11-10 10:36:47'),(677,1,'availability.schedule_updated','availability_schedule','4',NULL,NULL,'2026-11-10 10:36:48'),(678,1,'availability.schedule_updated','availability_schedule','0',NULL,NULL,'2026-11-10 10:36:59'),(679,1,'availability.schedule_updated','availability_schedule','3',NULL,NULL,'2026-11-10 10:37:32'),(680,1,'availability.schedule_updated','availability_schedule','2',NULL,NULL,'2026-11-10 10:37:33'),(681,1,'availability.schedule_updated','availability_schedule','1',NULL,NULL,'2026-11-10 10:37:34'),(682,1,'workshop.location_updated','app_setting','workshop_address',NULL,NULL,'2026-11-10 10:38:14'),(683,1,'mechanic_profile.updated','mechanic_profile','1',NULL,NULL,'2026-11-10 10:38:55'),(684,1,'mechanic_profile.updated','mechanic_profile','1',NULL,NULL,'2026-11-10 10:39:26'),(685,1,'mechanic_profile.updated','mechanic_profile','1',NULL,NULL,'2026-11-10 10:39:27'),(686,1,'mechanic_profile.updated','mechanic_profile','1',NULL,NULL,'2026-11-10 10:40:51'),(687,1,'mechanic_profile.updated','mechanic_profile','1',NULL,NULL,'2026-11-10 10:40:52');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `availability_schedules`
--

DROP TABLE IF EXISTS `availability_schedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `availability_schedules` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `day_of_week` tinyint unsigned NOT NULL,
  `is_working_day` tinyint(1) NOT NULL DEFAULT '1',
  `opens_at` time DEFAULT NULL,
  `closes_at` time DEFAULT NULL,
  `break_starts_at` time DEFAULT NULL,
  `break_ends_at` time DEFAULT NULL,
  `slot_minutes` smallint unsigned NOT NULL DEFAULT '60',
  `daily_capacity_minutes` smallint unsigned NOT NULL DEFAULT '600',
  `max_dropoffs_per_slot` smallint unsigned NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_availability_day` (`day_of_week`),
  CONSTRAINT `chk_availability_day` CHECK ((`day_of_week` between 0 and 6)),
  CONSTRAINT `chk_availability_slot` CHECK ((`slot_minutes` between 15 and 1440))
) ENGINE=InnoDB AUTO_INCREMENT=106 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `availability_schedules`
--

LOCK TABLES `availability_schedules` WRITE;
/*!40000 ALTER TABLE `availability_schedules` DISABLE KEYS */;
INSERT INTO `availability_schedules` VALUES (1,0,0,'11:00:00','15:00:00',NULL,NULL,30,120,2,'2026-11-05 17:18:34','2026-11-10 10:36:59'),(2,1,1,'10:00:00','20:00:00','12:00:00','13:00:00',30,60,2,'2026-11-05 17:18:34','2026-11-10 10:37:34'),(3,2,1,'10:00:00','20:00:00','12:00:00','13:00:00',15,480,2,'2026-11-05 17:18:34','2026-11-07 15:56:05'),(4,3,1,'10:00:00','20:00:00','12:00:00','13:00:00',30,480,2,'2026-11-05 17:18:34','2026-11-10 10:37:32'),(5,4,0,'09:00:00','17:00:00','12:00:00','13:00:00',30,420,1,'2026-11-05 17:18:34','2026-11-10 10:36:48'),(6,5,0,NULL,NULL,NULL,NULL,60,600,1,'2026-11-05 17:18:34','2026-11-05 17:18:34'),(7,6,0,NULL,NULL,NULL,NULL,60,600,1,'2026-11-05 17:18:34','2026-11-08 13:08:49');
/*!40000 ALTER TABLE `availability_schedules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bicycles`
--

DROP TABLE IF EXISTS `bicycles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bicycles` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `customer_id` int unsigned NOT NULL,
  `brand` varchar(100) DEFAULT NULL,
  `model` varchar(100) DEFAULT NULL,
  `category` varchar(80) NOT NULL,
  `frame_details` varchar(160) DEFAULT NULL,
  `description` varchar(1000) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_bicycles_customer` (`customer_id`,`is_active`),
  CONSTRAINT `fk_bicycles_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bicycles`
--

LOCK TABLES `bicycles` WRITE;
/*!40000 ALTER TABLE `bicycles` DISABLE KEYS */;
/*!40000 ALTER TABLE `bicycles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_completion_photos`
--

DROP TABLE IF EXISTS `booking_completion_photos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_completion_photos` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `booking_id` int unsigned NOT NULL,
  `uploaded_by` int unsigned DEFAULT NULL,
  `file_name` varchar(255) NOT NULL,
  `content_type` enum('image/jpeg','image/png','image/webp') NOT NULL,
  `file_size` int unsigned NOT NULL,
  `caption` varchar(180) DEFAULT NULL,
  `is_public` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_completion_photos_booking` (`booking_id`),
  KEY `idx_completion_photos_public` (`is_public`,`created_at`),
  KEY `fk_completion_photos_uploader` (`uploaded_by`),
  CONSTRAINT `fk_completion_photos_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_completion_photos_uploader` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_completion_photos`
--

LOCK TABLES `booking_completion_photos` WRITE;
/*!40000 ALTER TABLE `booking_completion_photos` DISABLE KEYS */;
/*!40000 ALTER TABLE `booking_completion_photos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_group_payments`
--

DROP TABLE IF EXISTS `booking_group_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_group_payments` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `group_id` int unsigned NOT NULL,
  `method` enum('gcash','bank_transfer') NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `transaction_ref` varchar(160) NOT NULL,
  `proof_path` varchar(255) NOT NULL,
  `status` enum('submitted','verified','rejected') NOT NULL DEFAULT 'submitted',
  `admin_note` varchar(1000) DEFAULT NULL,
  `verified_by` int unsigned DEFAULT NULL,
  `verified_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_booking_group_payment_ref` (`transaction_ref`),
  KEY `idx_booking_group_payment_status` (`group_id`,`status`,`created_at`),
  KEY `fk_booking_group_payment_verifier` (`verified_by`),
  CONSTRAINT `fk_booking_group_payment_group` FOREIGN KEY (`group_id`) REFERENCES `booking_groups` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_booking_group_payment_verifier` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_booking_group_payment_amount` CHECK ((`amount` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_group_payments`
--

LOCK TABLES `booking_group_payments` WRITE;
/*!40000 ALTER TABLE `booking_group_payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `booking_group_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_groups`
--

DROP TABLE IF EXISTS `booking_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_groups` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `group_ref` varchar(24) NOT NULL,
  `customer_id` int unsigned NOT NULL,
  `payment_choice` enum('together','separate') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_booking_groups_ref` (`group_ref`),
  KEY `idx_booking_groups_customer` (`customer_id`,`created_at`),
  CONSTRAINT `fk_booking_groups_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_groups`
--

LOCK TABLES `booking_groups` WRITE;
/*!40000 ALTER TABLE `booking_groups` DISABLE KEYS */;
/*!40000 ALTER TABLE `booking_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_photos`
--

DROP TABLE IF EXISTS `booking_photos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_photos` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `booking_id` int unsigned NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `content_type` enum('image/jpeg','image/png','image/webp') NOT NULL,
  `file_size` int unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_booking_photos_booking` (`booking_id`,`created_at`),
  CONSTRAINT `fk_booking_photos_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_photos`
--

LOCK TABLES `booking_photos` WRITE;
/*!40000 ALTER TABLE `booking_photos` DISABLE KEYS */;
/*!40000 ALTER TABLE `booking_photos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_reschedules`
--

DROP TABLE IF EXISTS `booking_reschedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_reschedules` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `booking_id` int unsigned NOT NULL,
  `proposed_by` int unsigned NOT NULL,
  `previous_booking_status` varchar(40) DEFAULT NULL,
  `proposed_at` datetime NOT NULL,
  `response` enum('pending','accepted','declined') NOT NULL DEFAULT 'pending',
  `response_note` varchar(1000) DEFAULT NULL,
  `responded_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reschedule_booking` (`booking_id`,`response`,`created_at`),
  KEY `fk_reschedule_admin` (`proposed_by`),
  CONSTRAINT `fk_reschedule_admin` FOREIGN KEY (`proposed_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_reschedule_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_reschedules`
--

LOCK TABLES `booking_reschedules` WRITE;
/*!40000 ALTER TABLE `booking_reschedules` DISABLE KEYS */;
/*!40000 ALTER TABLE `booking_reschedules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_services`
--

DROP TABLE IF EXISTS `booking_services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_services` (
  `booking_id` int unsigned NOT NULL,
  `service_id` int unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `service_name_snapshot` varchar(120) NOT NULL DEFAULT '',
  `unit_price_snapshot` decimal(10,2) NOT NULL DEFAULT '0.00',
  `duration_snapshot` smallint unsigned NOT NULL DEFAULT '60',
  PRIMARY KEY (`booking_id`,`service_id`),
  KEY `idx_booking_services_service` (`service_id`),
  CONSTRAINT `fk_booking_services_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_booking_services_service` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_services`
--

LOCK TABLES `booking_services` WRITE;
/*!40000 ALTER TABLE `booking_services` DISABLE KEYS */;
/*!40000 ALTER TABLE `booking_services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_status_history`
--

DROP TABLE IF EXISTS `booking_status_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_status_history` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `booking_id` int unsigned NOT NULL,
  `previous_status` varchar(40) DEFAULT NULL,
  `new_status` varchar(40) NOT NULL,
  `note` varchar(1000) DEFAULT NULL,
  `changed_by` int unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_booking_history` (`booking_id`,`created_at`),
  KEY `fk_booking_history_actor` (`changed_by`),
  CONSTRAINT `fk_booking_history_actor` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_booking_history_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=538 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_status_history`
--

LOCK TABLES `booking_status_history` WRITE;
/*!40000 ALTER TABLE `booking_status_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `booking_status_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `booking_ref` varchar(20) NOT NULL,
  `customer_id` int unsigned NOT NULL,
  `booking_group_id` int unsigned DEFAULT NULL,
  `bicycle_id` int unsigned DEFAULT NULL,
  `service_id` int unsigned NOT NULL,
  `bicycle_type` varchar(80) NOT NULL,
  `bicycle_brand` varchar(100) DEFAULT NULL,
  `bicycle_model` varchar(100) DEFAULT NULL,
  `problem_description` varchar(2000) NOT NULL,
  `customer_response` varchar(1000) DEFAULT NULL,
  `preferred_at` datetime NOT NULL,
  `scheduled_at` datetime DEFAULT NULL,
  `status` enum('pending_review','confirmed','awaiting_customer','rescheduled','awaiting_customer_response','awaiting_payment','payment_submitted','payment_rejected','in_progress','completed','rejected','cancelled','no_show') NOT NULL DEFAULT 'pending_review',
  `admin_note` varchar(1000) DEFAULT NULL,
  `reservation_expires_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `confirmed_slot` datetime GENERATED ALWAYS AS ((case when (`status` = _utf8mb4'confirmed') then `scheduled_at` else NULL end)) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_bookings_ref` (`booking_ref`),
  KEY `idx_bookings_customer_created` (`customer_id`,`created_at`),
  KEY `idx_bookings_status_preferred` (`status`,`preferred_at`),
  KEY `fk_bookings_service` (`service_id`),
  KEY `idx_bookings_bicycle` (`bicycle_id`),
  KEY `fk_bookings_group` (`booking_group_id`),
  KEY `idx_bookings_confirmed_slot` (`confirmed_slot`),
  CONSTRAINT `fk_bookings_bicycle` FOREIGN KEY (`bicycle_id`) REFERENCES `bicycles` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_bookings_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_bookings_group` FOREIGN KEY (`booking_group_id`) REFERENCES `booking_groups` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_bookings_service` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=159 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` (`id`, `booking_ref`, `customer_id`, `booking_group_id`, `bicycle_id`, `service_id`, `bicycle_type`, `bicycle_brand`, `bicycle_model`, `problem_description`, `customer_response`, `preferred_at`, `scheduled_at`, `status`, `admin_note`, `reservation_expires_at`, `created_at`, `updated_at`) VALUES (1,'BM-3B782662C7',4,NULL,NULL,2,'Mountain bike',NULL,NULL,'this is just testing',NULL,'2026-11-06 09:47:00','2026-11-06 09:48:00','confirmed','Testing 123',NULL,'2026-11-05 09:47:41','2026-11-05 09:48:35'),(2,'BM-981D36D688',4,NULL,NULL,2,'Mountain bike',NULL,NULL,'testing description 123',NULL,'2026-11-06 10:09:00','2026-11-05 10:09:00','completed',NULL,NULL,'2026-11-05 10:07:27','2026-11-10 10:21:21'),(3,'BM-89497A33BA',4,NULL,NULL,2,'Road bike',NULL,NULL,'testign 123',NULL,'2026-11-06 10:17:00',NULL,'rejected',NULL,NULL,'2026-11-05 10:17:35','2026-11-06 14:35:06'),(120,'BM-D609507BEB',4,NULL,NULL,2,'Road bike',NULL,NULL,'I THINK I NEED TO FIX THING TESTING 123',NULL,'2026-11-09 03:00:00','2026-11-09 03:00:00','cancelled',NULL,NULL,'2026-11-07 16:24:35','2026-11-07 18:37:29'),(122,'BM-77E5F15296',4,NULL,NULL,2,'Road bike',NULL,NULL,'TESTING 123 AGAIN',NULL,'2026-11-08 03:00:00','2026-11-08 03:00:00','completed',NULL,NULL,'2026-11-07 16:38:49','2026-11-10 10:08:18');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer_profiles`
--

DROP TABLE IF EXISTS `customer_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customer_profiles` (
  `user_id` int unsigned NOT NULL,
  `phone` varchar(32) DEFAULT NULL,
  `address` varchar(500) DEFAULT NULL,
  `profile_image_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_customer_profiles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_profiles`
--

LOCK TABLES `customer_profiles` WRITE;
/*!40000 ALTER TABLE `customer_profiles` DISABLE KEYS */;
/*!40000 ALTER TABLE `customer_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer_reviews`
--

DROP TABLE IF EXISTS `customer_reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customer_reviews` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `booking_id` int unsigned NOT NULL,
  `customer_id` int unsigned NOT NULL,
  `rating` tinyint unsigned NOT NULL,
  `comment` varchar(1500) NOT NULL,
  `is_anonymous` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_review_booking` (`booking_id`),
  KEY `idx_reviews_created` (`created_at`),
  KEY `fk_review_customer` (`customer_id`),
  CONSTRAINT `fk_review_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_review_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_review_rating` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_reviews`
--

LOCK TABLES `customer_reviews` WRITE;
/*!40000 ALTER TABLE `customer_reviews` DISABLE KEYS */;
/*!40000 ALTER TABLE `customer_reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `email_verification_tokens`
--

DROP TABLE IF EXISTS `email_verification_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `email_verification_tokens` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int unsigned NOT NULL,
  `token_hash` char(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_email_verification_token` (`token_hash`),
  KEY `idx_email_verification_user` (`user_id`),
  CONSTRAINT `fk_email_verification_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `email_verification_tokens`
--

LOCK TABLES `email_verification_tokens` WRITE;
/*!40000 ALTER TABLE `email_verification_tokens` DISABLE KEYS */;
INSERT INTO `email_verification_tokens` VALUES (1,43,'cce16e0f867b018e6c08829482af46a79f3f2f3b205c479dcd64885d29a5c1da','2026-12-02 17:07:39',NULL,'2026-12-02 16:07:39');
/*!40000 ALTER TABLE `email_verification_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `maintenance_reminders`
--

DROP TABLE IF EXISTS `maintenance_reminders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `maintenance_reminders` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `customer_id` int unsigned NOT NULL,
  `bicycle_id` int unsigned DEFAULT NULL,
  `booking_id` int unsigned DEFAULT NULL,
  `title` varchar(160) NOT NULL,
  `message` varchar(1000) NOT NULL,
  `due_at` datetime NOT NULL,
  `sent_at` datetime DEFAULT NULL,
  `dismissed_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_maintenance_reminders_due` (`due_at`,`sent_at`,`dismissed_at`),
  KEY `idx_maintenance_reminders_customer` (`customer_id`,`due_at`),
  KEY `fk_maintenance_reminders_bicycle` (`bicycle_id`),
  KEY `fk_maintenance_reminders_booking` (`booking_id`),
  CONSTRAINT `fk_maintenance_reminders_bicycle` FOREIGN KEY (`bicycle_id`) REFERENCES `bicycles` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_maintenance_reminders_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_maintenance_reminders_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `maintenance_reminders`
--

LOCK TABLES `maintenance_reminders` WRITE;
/*!40000 ALTER TABLE `maintenance_reminders` DISABLE KEYS */;
/*!40000 ALTER TABLE `maintenance_reminders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mechanic_builds`
--

DROP TABLE IF EXISTS `mechanic_builds`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mechanic_builds` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(140) NOT NULL,
  `image_url` varchar(255) NOT NULL,
  `owner_name` varchar(120) NOT NULL,
  `social_url` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_builds_created` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mechanic_builds`
--

LOCK TABLES `mechanic_builds` WRITE;
/*!40000 ALTER TABLE `mechanic_builds` DISABLE KEYS */;
INSERT INTO `mechanic_builds` VALUES (6,'XC TB','/uploads/profile/builds/005455b7-a1d4-45a9-a51d-403f2d4e8034.jpg','WEng2@','https://www.facebook.com/legends.hub.7','2026-12-03 05:05:03'),(7,'Xc Build','/uploads/profile/builds/938d1b70-b3c8-494c-9fc1-c3a0a0559690.jpg','moneks#','https://www.facebook.com/legends.hub.7','2026-12-03 23:32:41');
/*!40000 ALTER TABLE `mechanic_builds` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mechanic_certifications`
--

DROP TABLE IF EXISTS `mechanic_certifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mechanic_certifications` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `body` varchar(80) NOT NULL,
  `title` varchar(180) NOT NULL,
  `year` varchar(20) NOT NULL,
  `image_url` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_certifications_created` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mechanic_certifications`
--

LOCK TABLES `mechanic_certifications` WRITE;
/*!40000 ALTER TABLE `mechanic_certifications` DISABLE KEYS */;
INSERT INTO `mechanic_certifications` VALUES (1,'Shimano Services Center Inc.','Shimano Hands-ons Mechanical Training','2018','/uploads/profile/certifications/bb535062-8f2e-413e-810c-b99c63615b9f.jpg','2026-11-05 09:44:20','2026-12-04 18:49:41'),(2,'SRAM USA Inc.','Sram Mechanical Trainings Hands On','2016','/uploads/profile/certifications/445fdaae-eeb3-48c9-aa02-66e255398b40.jpg','2026-11-05 10:09:43','2026-12-04 18:49:55'),(3,'Rockshox Suspension Inc.','Hands on suspension tuning and services','2015','/uploads/profile/certifications/b8580f74-689c-45eb-854c-a93562bd4b36.jpg','2026-11-10 10:42:11','2026-11-30 04:31:59');
/*!40000 ALTER TABLE `mechanic_certifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mechanic_profile`
--

DROP TABLE IF EXISTS `mechanic_profile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mechanic_profile` (
  `id` tinyint unsigned NOT NULL DEFAULT '1',
  `full_name` varchar(120) NOT NULL,
  `role` varchar(160) NOT NULL,
  `bio` text NOT NULL,
  `highlights` json NOT NULL,
  `expertise` json NOT NULL,
  `licences` json NOT NULL,
  `agreements` json NOT NULL DEFAULT (json_array()),
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_mechanic_profile_singleton` CHECK ((`id` = 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mechanic_profile`
--

LOCK TABLES `mechanic_profile` WRITE;
/*!40000 ALTER TABLE `mechanic_profile` DISABLE KEYS */;
INSERT INTO `mechanic_profile` VALUES (1,'Palluh, Abdallah J.','Head Mechanic & Student','For more than four years, I have worked on road bikes, mountain bikes, fixed-gear builds, and everyday commuters. I provide practical tune-ups, drivetrain troubleshooting, wheel and tyre work, brake adjustments, and upgrades for different riding styles. Every rider deserves careful attention, clear repair options, and recommendations that fit the bike and the way they ride.','[{\"sub\": \"Professional experience\", \"val\": \"4+ years\", \"icon\": \"wrench\", \"iconImage\": \"/uploads/profile/mechanic/32a4a5a3-181e-4117-8b79-52a57cd41eec.png\"}, {\"sub\": \"Bicycles serviced\", \"val\": \"2\", \"icon\": \"bike\"}, {\"sub\": \"Service specialties\", \"val\": \"6\", \"icon\": \"tools\"}, {\"sub\": \"Based locally\", \"val\": \"Zamboanga City\", \"icon\": \"pin\"}]','[{\"area\": \"Road & gravel\", \"image\": \"/uploads/profile/mechanic/33ce96d4-0ad8-4363-845c-4d02b167d22f.jpg\", \"detail\": \"Race-ready tune-ups, fit adjustments, shifting checks, and reliable long-distance setups.\"}, {\"area\": \"Mountain bike\", \"image\": \"/uploads/profile/mechanic/1142baf3-051d-4a9f-82db-7ef227d89000.jpg\", \"detail\": \"Suspension checks, dropper posts, tubeless conversions, and trail-focused tuning.\"}, {\"area\": \"Drivetrain & gears\", \"image\": \"/uploads/profile/mechanic/de511bda-8a72-4963-87a3-2c1a9f250f21.jpg\", \"detail\": \"Accurate indexing, cable tension, derailleur alignment, and Di2 or AXS setup checks.\"}, {\"area\": \"Wheels & tyres\", \"image\": \"/uploads/profile/mechanic/a0cdfde7-a4ff-4c9c-a216-d96414d16bb4.jpg\", \"detail\": \"Wheel truing, spoke replacement, hub bearings, punctures, and tubeless setup.\"}, {\"area\": \"Brakes\", \"image\": \"/uploads/profile/mechanic/40439548-1902-4bf1-b138-3b83973b4bde.jpg\", \"detail\": \"Hydraulic bleeding, rotor alignment, pad replacement, and rim-brake adjustment.\"}, {\"area\": \"City & commuter\", \"image\": \"/uploads/profile/mechanic/7d2941da-4ad4-4a34-b027-927d3d6bd913.jpg\", \"detail\": \"Practical lighting, racks, fenders, drivetrain care, and dependable daily-bike setup.\"}]','[{\"image\": null, \"title\": \"DTI-Registered Business — Zamboanga City\"}, {\"image\": null, \"title\": \"BIR Certificate of Registration\"}, {\"image\": null, \"title\": \"Barangay Business Permit — current year\"}]','[{\"image\": \"/uploads/profile/mechanic/da08302b-bce4-4334-8f58-9e6d575026a6.jpg\", \"title\": \"Testing this agreement 1234\"}]','2026-12-05 06:12:28');
/*!40000 ALTER TABLE `mechanic_profile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int unsigned NOT NULL,
  `type` varchar(60) NOT NULL,
  `title` varchar(160) NOT NULL,
  `body` varchar(1000) NOT NULL,
  `related_booking_id` int unsigned DEFAULT NULL,
  `read_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_user_unread` (`user_id`,`read_at`,`created_at`),
  KEY `fk_notifications_booking` (`related_booking_id`),
  CONSTRAINT `fk_notifications_booking` FOREIGN KEY (`related_booking_id`) REFERENCES `bookings` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=843 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (415,4,'booking_rejected','Booking request declined','The mechanic declined your booking request.',3,NULL,'2026-11-06 14:35:06'),(602,1,'new_booking','New multi-bicycle booking request','A customer submitted request BG-EC20B93228 for 2 bicycles.',120,NULL,'2026-11-07 16:24:35'),(603,4,'payment_instructions','Booking approved — payment needed','Your booking is approved. Submit payment within two hours to keep the reservation.',120,NULL,'2026-11-07 16:36:30'),(604,4,'booking_rejected','Booking request declined','The mechanic declined your booking request.',NULL,NULL,'2026-11-07 16:36:36'),(605,1,'new_booking','New multi-bicycle booking request','A customer submitted request BG-503BCF7821 for 1 bicycles.',122,NULL,'2026-11-07 16:38:49'),(609,4,'payment_instructions','Booking approved — payment needed','Your booking is approved. Submit payment within two hours to keep the reservation.',122,NULL,'2026-11-07 16:39:48'),(610,1,'customer_booking_update','Customer updated a booking','Booking #122 was payment_submitted.',122,NULL,'2026-11-07 16:42:37'),(611,1,'payment_submitted','Payment proof submitted','A customer submitted payment proof for booking 122.',122,NULL,'2026-11-07 16:42:37'),(612,4,'booking_confirmed','Appointment confirmed','Payment verified; appointment confirmed.',122,NULL,'2026-11-07 16:42:58'),(613,4,'payment_verified','Payment verified','The mechanic verified your payment.',122,NULL,'2026-11-07 16:42:58'),(718,4,'booking_cancelled','Booking cancelled','The two-hour payment window expired. The reserved capacity is available again.',120,NULL,'2026-11-07 18:37:29'),(823,4,'repair_started','Repair started','Work on your bicycle has started.',122,NULL,'2026-11-09 03:19:40'),(824,4,'repair_progress','Repair progress updated','Inspection started.',122,NULL,'2026-11-09 03:20:11'),(825,4,'repair_progress','Repair progress updated','Repair work started.',122,NULL,'2026-11-09 13:21:39'),(826,4,'repair_progress','Repair progress updated','Repair moved to quality check.',122,NULL,'2026-11-09 13:22:22'),(827,4,'repair_progress','Repair progress updated','Returned to repair work after quality check.',122,NULL,'2026-11-09 13:23:00'),(828,4,'repair_progress','Repair progress updated','Repair moved to quality check.',122,NULL,'2026-11-09 13:23:11'),(829,4,'repair_progress','Repair progress updated','Quality check passed; final cost recorded and ready for pickup.',122,NULL,'2026-11-10 03:37:42'),(830,1,'payment_submitted','Payment proof submitted','A customer submitted payment proof for booking 122.',122,NULL,'2026-11-10 10:02:59'),(831,4,'payment_verified','Payment verified','The mechanic verified your payment.',122,NULL,'2026-11-10 10:06:26'),(832,4,'repair_completed','Repair completed','You can now pick it up',122,NULL,'2026-11-10 10:08:18'),(833,4,'bicycle_picked_up','Bicycle handover recorded','The mechanic recorded your bicycle as collected. You can now leave a service review.',122,NULL,'2026-11-10 10:08:18'),(834,4,'repair_started','Repair started','Work on your bicycle has started.',2,NULL,'2026-11-10 10:15:27'),(835,4,'repair_progress','Repair progress updated','Inspection started.',2,NULL,'2026-11-10 10:15:56'),(836,4,'repair_progress','Repair progress updated','Repair work started.',2,NULL,'2026-11-10 10:16:05'),(837,4,'repair_progress','Repair progress updated','Repair moved to quality check.',2,NULL,'2026-11-10 10:16:09'),(838,4,'repair_progress','Repair progress updated','Quality check passed; final cost recorded and ready for pickup.',2,NULL,'2026-11-10 10:17:00'),(839,1,'payment_submitted','Payment proof submitted','A customer submitted payment proof for booking 2.',2,NULL,'2026-11-10 10:20:59'),(840,4,'payment_verified','Payment verified','The mechanic verified your payment.',2,NULL,'2026-11-10 10:21:07'),(841,4,'repair_completed','Repair completed','finish already',2,NULL,'2026-11-10 10:21:21'),(842,4,'bicycle_picked_up','Bicycle handover recorded','The mechanic recorded your bicycle as collected. You can now leave a service review.',2,NULL,'2026-11-10 10:21:21');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int unsigned NOT NULL,
  `token_hash` char(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_password_reset_token_hash` (`token_hash`),
  KEY `idx_password_reset_user` (`user_id`,`expires_at`),
  CONSTRAINT `fk_password_reset_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
INSERT INTO `password_reset_tokens` VALUES (3,4,'4d53a17a009358ce03b4353f3c63b5ee203722b6d32c4ee728aa207940e90a0e','2026-11-26 08:37:12',NULL,'2026-11-26 00:07:12'),(7,1,'362d46bca208f912d375011a2a919e1f565461e972377a74d6fa64b237db0530','2026-12-03 13:14:13','2026-12-03 12:45:00','2026-12-03 04:44:13');
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_transactions`
--

DROP TABLE IF EXISTS `payment_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment_transactions` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `payment_id` int unsigned NOT NULL,
  `booking_group_payment_id` int unsigned DEFAULT NULL,
  `method` enum('cash','gcash','bank_transfer') NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `transaction_ref` varchar(160) DEFAULT NULL,
  `proof_path` varchar(255) DEFAULT NULL,
  `status` enum('pending','submitted','verified','rejected','refunded') NOT NULL DEFAULT 'pending',
  `admin_note` varchar(1000) DEFAULT NULL,
  `verified_by` int unsigned DEFAULT NULL,
  `verified_at` datetime DEFAULT NULL,
  `review_reminder_count` tinyint unsigned NOT NULL DEFAULT '0',
  `review_reminded_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payment_transaction_ref` (`transaction_ref`),
  KEY `idx_payment_transactions` (`payment_id`,`created_at`),
  KEY `fk_payment_transaction_verifier` (`verified_by`),
  KEY `fk_payment_transaction_group_payment` (`booking_group_payment_id`),
  CONSTRAINT `fk_payment_transaction_group_payment` FOREIGN KEY (`booking_group_payment_id`) REFERENCES `booking_group_payments` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_payment_transaction_payment` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_payment_transaction_verifier` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_payment_transaction_amount` CHECK ((`amount` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=104 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_transactions`
--

LOCK TABLES `payment_transactions` WRITE;
/*!40000 ALTER TABLE `payment_transactions` DISABLE KEYS */;
INSERT INTO `payment_transactions` VALUES (69,87,NULL,'gcash',250.00,'PAY-20261108-000125','e5b253e7-2e03-4159-9c67-9b91d80806ec.jpg','verified',NULL,1,'2026-11-07 16:42:58',0,NULL,'2026-11-07 16:42:37','2026-11-07 16:42:58'),(102,87,NULL,'gcash',9750.00,'123456789','34efefc3-feb9-4b0d-8828-787bf78a577b.png','verified',NULL,1,'2026-11-10 10:06:26',0,NULL,'2026-11-10 10:02:59','2026-11-10 10:06:26'),(103,128,NULL,'gcash',100.00,'12345678919','5ba5fba4-b066-4b44-bbd4-efb1ccc0c6dd.jpg','verified',NULL,1,'2026-11-10 10:21:07',0,NULL,'2026-11-10 10:20:59','2026-11-10 10:21:07');
/*!40000 ALTER TABLE `payment_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `booking_id` int unsigned NOT NULL,
  `estimated_amount` decimal(10,2) DEFAULT NULL,
  `final_amount` decimal(10,2) DEFAULT NULL,
  `status` enum('pending','partially_paid','paid','refunded','expired') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payment_booking` (`booking_id`),
  CONSTRAINT `fk_payment_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `chk_payment_estimated` CHECK (((`estimated_amount` is null) or (`estimated_amount` >= 0))),
  CONSTRAINT `chk_payment_final` CHECK (((`final_amount` is null) or (`final_amount` >= 0)))
) ENGINE=InnoDB AUTO_INCREMENT=134 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (86,120,250.00,NULL,'expired','2026-11-07 16:36:30','2026-11-07 18:37:29'),(87,122,250.00,10000.00,'paid','2026-11-07 16:39:48','2026-11-10 10:06:26'),(128,2,NULL,100.00,'paid','2026-11-10 10:17:00','2026-11-10 10:21:07');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `repair_parts`
--

DROP TABLE IF EXISTS `repair_parts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `repair_parts` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `repair_id` int unsigned NOT NULL,
  `part_name` varchar(160) NOT NULL,
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit_cost` decimal(10,2) NOT NULL DEFAULT '0.00',
  `notes` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_repair_parts_repair` (`repair_id`),
  CONSTRAINT `fk_repair_parts_record` FOREIGN KEY (`repair_id`) REFERENCES `repair_records` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_repair_part_cost` CHECK ((`unit_cost` >= 0)),
  CONSTRAINT `chk_repair_part_quantity` CHECK ((`quantity` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `repair_parts`
--

LOCK TABLES `repair_parts` WRITE;
/*!40000 ALTER TABLE `repair_parts` DISABLE KEYS */;
/*!40000 ALTER TABLE `repair_parts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `repair_records`
--

DROP TABLE IF EXISTS `repair_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `repair_records` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `booking_id` int unsigned NOT NULL,
  `status` enum('bicycle_received','inspection','awaiting_customer_approval','in_progress','quality_check','ready_for_pickup','completed') NOT NULL DEFAULT 'bicycle_received',
  `inspection_notes` text,
  `estimate_amount` decimal(10,2) DEFAULT NULL,
  `estimate_status` enum('not_required','pending','approved','declined') NOT NULL DEFAULT 'not_required',
  `final_amount` decimal(10,2) DEFAULT NULL,
  `completion_notes` text,
  `picked_up_at` datetime DEFAULT NULL,
  `warranty_until` date DEFAULT NULL,
  `updated_by` int unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_repair_booking` (`booking_id`),
  KEY `fk_repair_updated_by` (`updated_by`),
  CONSTRAINT `fk_repair_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_repair_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_repair_estimate` CHECK (((`estimate_amount` is null) or (`estimate_amount` >= 0))),
  CONSTRAINT `chk_repair_final` CHECK (((`final_amount` is null) or (`final_amount` >= 0)))
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `repair_records`
--

LOCK TABLES `repair_records` WRITE;
/*!40000 ALTER TABLE `repair_records` DISABLE KEYS */;
/*!40000 ALTER TABLE `repair_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `repair_status_history`
--

DROP TABLE IF EXISTS `repair_status_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `repair_status_history` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `repair_id` int unsigned NOT NULL,
  `previous_status` varchar(40) DEFAULT NULL,
  `new_status` varchar(40) NOT NULL,
  `note` varchar(1000) DEFAULT NULL,
  `changed_by` int unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_repair_history` (`repair_id`,`created_at`),
  KEY `fk_repair_history_actor` (`changed_by`),
  CONSTRAINT `fk_repair_history_actor` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_repair_history_record` FOREIGN KEY (`repair_id`) REFERENCES `repair_records` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=169 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `repair_status_history`
--

LOCK TABLES `repair_status_history` WRITE;
/*!40000 ALTER TABLE `repair_status_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `repair_status_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `description` text NOT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `starting_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `estimated_minutes` smallint unsigned NOT NULL DEFAULT '60',
  `requires_inspection` tinyint(1) NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_services_active` (`is_active`,`name`),
  CONSTRAINT `chk_services_duration` CHECK ((`estimated_minutes` > 0)),
  CONSTRAINT `chk_services_price` CHECK ((`starting_price` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (1,'Safety check','Basic inspection of brakes, tires, drivetrain, and fasteners.','/uploads/services/7651b102-3368-41f6-bae1-6d8f6da0bb41.jpg',350.00,45,0,1,'2026-11-05 09:28:13','2026-12-04 12:11:58'),(2,'Flat tire repair','Tube or tire replacement. Final parts cost depends on the bicycle.','/uploads/services/2dfde485-6764-49b1-95a1-19148d9f4c05.jpg',250.00,30,0,1,'2026-11-05 09:28:13','2026-12-04 12:07:22'),(3,'Full tune-up','Adjustment and inspection of key bicycle systems; may require inspection.','/uploads/services/5e8b8685-976c-4ddc-9989-09c903121e9e.jpg',1200.00,120,1,1,'2026-11-05 09:28:13','2026-12-04 12:11:09'),(4,'Suspension Services','testing 123','/uploads/services/5f16ca75-6586-486f-83fd-6be6bbdedb98.jpg',1500.00,120,0,1,'2026-11-05 10:16:03','2026-12-04 12:12:28');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `unavailable_dates`
--

DROP TABLE IF EXISTS `unavailable_dates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `unavailable_dates` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `starts_at` datetime NOT NULL,
  `ends_at` datetime NOT NULL,
  `reason` varchar(500) DEFAULT NULL,
  `created_by` int unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_unavailable_dates` (`starts_at`,`ends_at`),
  KEY `fk_unavailable_dates_admin` (`created_by`),
  CONSTRAINT `fk_unavailable_dates_admin` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_unavailable_range` CHECK ((`ends_at` > `starts_at`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `unavailable_dates`
--

LOCK TABLES `unavailable_dates` WRITE;
/*!40000 ALTER TABLE `unavailable_dates` DISABLE KEYS */;
/*!40000 ALTER TABLE `unavailable_dates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(120) NOT NULL,
  `email` varchar(254) NOT NULL,
  `password_hash` varchar(100) NOT NULL,
  `role` enum('customer','admin') NOT NULL DEFAULT 'customer',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `email_verified_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role_active` (`role`,`is_active`)
) ENGINE=InnoDB AUTO_INCREMENT=44 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Mechanic Administrator','abdallahpalluh@gmail.com','$2y$12$nKemzFauVuAskQjoUk4NE.GEynNct.eMzQYmc.MieASPn8l33ybG2','admin',1,'2026-11-27 01:56:29','2026-11-05 09:37:11','2026-12-03 12:45:00'),(4,'Abdallah Palluh','ty202502125@wmsu.edu.ph','$2a$12$cnqtYU4LUN5D/sAtaMVJBejxpEAXeJha5BjnzO0BC6wjUCD9p0k2K','customer',1,'2026-11-27 01:42:42','2026-11-05 09:45:51','2026-11-26 17:42:42'),(43,'Abdllh','hcb600.1000@gmail.com','$2y$12$KzVwjaePmNCefvTM9.6Usu93b0BCNgQMawZmqZ3SE2e5Ed18Jajia','customer',1,NULL,'2026-12-02 08:07:39','2026-12-02 08:07:39');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `work_sessions`
--

DROP TABLE IF EXISTS `work_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `work_sessions` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `started_at` datetime NOT NULL,
  `ended_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_work_sessions_started` (`started_at`,`ended_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `work_sessions`
--

LOCK TABLES `work_sessions` WRITE;
/*!40000 ALTER TABLE `work_sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `work_sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'bicycle_mechanic'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-06  0:13:47
