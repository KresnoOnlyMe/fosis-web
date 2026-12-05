-- =============================================================================
-- FOSIS (Field Operational Administration Integrated System)
-- Database: MySQL 8.0+ / MariaDB
-- Reference: SRS Bab III & Bab IV (PT NAP Info Lintas Nusa)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `fosis_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `fosis_db`;

SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------------------------------
-- 1. Table: users (Matriks RBAC 4-Level + Super Admin)
-- Level 1: Field Engineer (Teknisi)
-- Level 2: IC Service Operation / Maintenance (Team Leader)
-- Level 3: FE Admin (Administration Hub)
-- Level 4: Department Head (Eksekutif)
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `employee_id` VARCHAR(50) NULL,
    `name` VARCHAR(150) NOT NULL,
    `email` VARCHAR(150) NOT NULL UNIQUE,
    `role` VARCHAR(80) NOT NULL,
    `region` VARCHAR(100) NULL,
    `phone` VARCHAR(50) NULL,
    `password_pin` VARCHAR(100) NOT NULL DEFAULT '1234567890',
    `avatar` VARCHAR(255) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `can_create_ticket` BOOLEAN NOT NULL DEFAULT FALSE,
    `can_edit_ticket` BOOLEAN NOT NULL DEFAULT FALSE,
    `can_delete_ticket` BOOLEAN NOT NULL DEFAULT FALSE,
    `can_import_permit` BOOLEAN NOT NULL DEFAULT FALSE,
    `can_export_pdf` BOOLEAN NOT NULL DEFAULT TRUE,
    `remember_token` VARCHAR(100) NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. Table: tickets (Pilar 1: Tiket Troubleshoot & Maintenance)
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS `tickets`;
CREATE TABLE `tickets` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `ticket_no` VARCHAR(50) NOT NULL UNIQUE,
    `title` VARCHAR(255) NOT NULL,
    `type` VARCHAR(50) NOT NULL DEFAULT 'TROUBLESHOOT', -- 'TROUBLESHOOT' / 'MAINTENANCE' / 'ADMINISTRASI'
    `category` VARCHAR(100) NOT NULL DEFAULT 'Backbone Cable Cut',
    `location` VARCHAR(255) NOT NULL,
    `latitude` DECIMAL(10, 7) NULL,
    `longitude` DECIMAL(10, 7) NULL,
    `priority` ENUM('CRITICAL', 'HIGH', 'MEDIUM', 'LOW') NOT NULL DEFAULT 'HIGH',
    `status` VARCHAR(50) NOT NULL DEFAULT 'IN_PROGRESS', -- 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCEL', 'ON HOLD', 'DONE', 'CONTINUE'
    `workflow_status` VARCHAR(80) NOT NULL DEFAULT 'Pending IC Verification',
    -- Workflow Status values:
    -- 'Pending IC Verification'
    -- 'Rejected by IC (Revision Required)'
    -- 'Pending Admin Approval'
    -- 'Approved by Admin Hub'
    -- 'Approved by Dept. Head'
    `is_locked` BOOLEAN NOT NULL DEFAULT FALSE,
    `submitted_to_ic` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_by_id` VARCHAR(50) NOT NULL,
    `created_by_name` VARCHAR(150) NOT NULL,
    `verified_by` VARCHAR(150) NULL,
    `verified_role` VARCHAR(80) NULL,
    `verified_at` VARCHAR(50) NULL,
    `rejection_reason` TEXT NULL,
    `locked_by` VARCHAR(150) NULL,
    `locked_at` VARCHAR(50) NULL,
    `sla_minutes` INT NOT NULL DEFAULT 240,
    `actual_minutes` INT NOT NULL DEFAULT 160,
    `sla_status` VARCHAR(50) NOT NULL DEFAULT 'IN SLA', -- 'IN SLA', 'OVER SLA', 'ON HOLD', 'ON PROGRESS', 'CANCEL'
    `maintenance_status` VARCHAR(50) NOT NULL DEFAULT 'ON PROGRESS', -- 'DONE', 'ON PROGRESS', 'ON HOLD', 'CANCEL'
    `admin_status` VARCHAR(50) NOT NULL DEFAULT 'DONE', -- 'DONE', 'CONTINUE', 'ON HOLD', 'CANCEL'
    `infra_category` VARCHAR(100) NULL,
    `infra_activity` TEXT NULL,
    `impact` VARCHAR(100) NULL,
    `service_impact` VARCHAR(100) NULL,
    `cr_status` VARCHAR(50) NULL,
    `mitra` VARCHAR(100) NULL,
    `kegiatan` VARCHAR(100) NULL,
    `requestor` VARCHAR(100) NULL,
    `task_type` VARCHAR(50) NULL,
    `material_used` TEXT NULL,
    `otdr_attachments` LONGTEXT NULL,
    `secret_notes` TEXT NULL,
    `workflow_history_json` LONGTEXT NULL,
    `dept_head_comment` TEXT NULL,
    `dept_head_commented_by` VARCHAR(120) NULL,
    `dept_head_commented_at` DATETIME NULL,
    `admin_task` VARCHAR(100) NULL,
    `sub_task` VARCHAR(150) NULL,
    `sub_task1` VARCHAR(150) NULL,
    `via_channel` VARCHAR(80) NULL,
    `admin_status` VARCHAR(80) NULL,
    `admin_kategori` VARCHAR(80) NULL,
    `admin_activity` VARCHAR(100) NULL,
    `bulan` VARCHAR(30) NULL,
    `tahun` VARCHAR(20) NULL,
    `tanggal` VARCHAR(30) NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_ticket_status` (`status`),
    INDEX `idx_ticket_workflow` (`workflow_status`),
    INDEX `idx_ticket_locked` (`is_locked`),
    CONSTRAINT `fk_tickets_user` FOREIGN KEY (`created_by_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. Table: ticket_job_reports (Pilar 2: LHP / JRR Technical Result)
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS `ticket_job_reports`;
CREATE TABLE `ticket_job_reports` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `ticket_id` VARCHAR(50) NOT NULL UNIQUE,
    `initial_attenuation_dbm` DECIMAL(6, 2) NULL DEFAULT -34.50,
    `final_attenuation_dbm` DECIMAL(6, 2) NULL DEFAULT -18.20,
    `fiber_break_point` VARCHAR(150) NULL DEFAULT 'Pole #42 - Splicing Tray A (Core #08)',
    `link_status` VARCHAR(80) NULL DEFAULT 'RESTORED_NORMAL',
    `root_cause` TEXT NULL,
    `resolution_notes` TEXT NULL,
    `technician_signature` TEXT NULL,
    `supervisor_signature` TEXT NULL,
    `photo_before_url` LONGTEXT NULL,
    `photo_after_url` LONGTEXT NULL,
    `work_photos_json` LONGTEXT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_jrr_ticket` FOREIGN KEY (`ticket_id`) REFERENCES `tickets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. Table: materials (Pilar 4: Master Stok Inventaris Jaringan)
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS `materials`;
CREATE TABLE `materials` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(150) NOT NULL,
    `category` VARCHAR(80) NOT NULL,
    `stock` INT NOT NULL DEFAULT 0,
    `unit` VARCHAR(30) NOT NULL DEFAULT 'pcs',
    `min_stock` INT NOT NULL DEFAULT 5,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. Table: ticket_material_usages (Konsumsi Material per Tiket - Auto-Deduct)
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS `ticket_material_usages`;
CREATE TABLE `ticket_material_usages` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `ticket_id` VARCHAR(50) NOT NULL,
    `material_id` VARCHAR(50) NOT NULL,
    `material_name` VARCHAR(150) NOT NULL,
    `quantity` INT NOT NULL DEFAULT 1,
    `unit` VARCHAR(30) NOT NULL DEFAULT 'pcs',
    `is_deducted` BOOLEAN NOT NULL DEFAULT FALSE,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_tmu_ticket` FOREIGN KEY (`ticket_id`) REFERENCES `tickets` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_tmu_material` FOREIGN KEY (`material_id`) REFERENCES `materials` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. Table: vehicle_logs (Pilar 3: Pengendalian Armada & Odometer Logbook)
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS `vehicle_logs`;
CREATE TABLE `vehicle_logs` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `plat_kendaraan` VARCHAR(30) NOT NULL,
    `type_kendaraan` VARCHAR(50) NOT NULL, -- 'Toyota Hilux 4x4' / 'Honda CB150R'
    `pic` VARCHAR(150) NOT NULL,
    `team` VARCHAR(50) NOT NULL DEFAULT 'SO', -- 'SO' / 'SM'
    `tanggal` VARCHAR(50) NOT NULL,
    `time_out` VARCHAR(20) NOT NULL,
    `time_in` VARCHAR(20) NULL DEFAULT '-',
    `tanggal_kembali` VARCHAR(50) NULL,
    `odometer_out` INT NOT NULL DEFAULT 0,
    `odometer_in` INT NULL,
    `fuel_level` VARCHAR(20) NOT NULL DEFAULT 'Full',
    `fuel_level_in` VARCHAR(20) NULL,
    `ticket` VARCHAR(50) NULL,
    `ket_destination` VARCHAR(255) NOT NULL,
    `catatan_pinjam` TEXT NULL,
    `catatan_kembali` TEXT NULL,
    `status_armada` VARCHAR(50) NOT NULL DEFAULT 'DIPINJAM',
    -- 'DIPINJAM', 'MENUNGGU_ACC_KEMBALI', 'SELESAI', 'PERLU_PERBAIKAN_KEMBALI', 'DIABAIKAN'
    `acc_by` VARCHAR(150) NULL,
    `acc_role` VARCHAR(80) NULL,
    `acc_time` VARCHAR(50) NULL,
    `acc_notes` TEXT NULL,
    `rejected_by` VARCHAR(150) NULL,
    `rejection_reason` TEXT NULL,
    `borrower_user_id` VARCHAR(50) NULL,
    `borrower_username` VARCHAR(100) NULL,
    `borrower_name` VARCHAR(150) NULL,
    `latitude` DECIMAL(10,7) NULL DEFAULT -6.2322,
    `longitude` DECIMAL(10,7) NULL DEFAULT 106.8317,
    `is_motor` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_vlog_status` (`status_armada`),
    INDEX `idx_vlog_pic` (`pic`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample fleet vehicles for vehicle_logs
INSERT INTO `vehicle_logs` (`id`, `plat_kendaraan`, `type_kendaraan`, `pic`, `team`, `tanggal`, `time_out`, `time_in`, `tanggal_kembali`, `odometer_out`, `odometer_in`, `fuel_level`, `fuel_level_in`, `ticket`, `ket_destination`, `catatan_pinjam`, `catatan_kembali`, `status_armada`, `acc_by`, `acc_role`, `acc_time`, `acc_notes`, `latitude`, `longitude`, `is_motor`) VALUES
('veh-1', 'B 2924 SKN', 'Grandmax Van', 'Ahmad Ibrahim', 'SO', '10/09/2026', '10:38', '-', '-', '45,210 KM', '-', 'Full (90%)', '-', 'E/260909/0028', 'Cilandak Hub', 'Fleet vehicle dispatch for field emergency link troubleshooting', '-', 'DIPINJAM', '-', '-', '-', '-', -6.2922, 106.8041, 0),
('veh-2', 'B 4605 SOU', 'LEXY Motorcycle', 'Carlos & Syahril', 'SO', '10/09/2026', '09:15', '14:20', '10/09/2026', '18,440 KM', '18,485 KM', 'Full (85%)', '3/4 (70%)', 'E/260909/0033', 'Mid Plaza Site', 'Rack patchcord inspection and power meter audit', 'Motorcycle secured in parking bay, keys handed over to security post', 'MENUNGGU_ACC_KEMBALI', '-', '-', '-', '-', -6.2088, 106.8222, 1),
('veh-3', 'B 1241 U', 'AVANZA MPV', 'Yosep', 'SM', '09/09/2026', '08:30', '16:00', '09/09/2026', '62,100 KM', '62,145 KM', 'Full (90%)', 'Full (80%)', 'Storing', 'DurenTiga Station', 'Logistics transport for replacement OTB trays and backup joint closures', 'Vehicle exterior and cabin cleaned, fuel level replenished', 'SELESAI', 'Alqori Dewantara', 'IC Service Operation', '09/09/2026 16:30', 'Vehicle condition verified and physical keys received at depot.', -6.2514, 106.8372, 0),
('veh-4', 'B 4616 SOU', 'LEXY Motorcycle', 'Anil', 'SM', '09/09/2026', '13:00', '17:30', '09/09/2026', '12,320 KM', '12,350 KM', 'Full (95%)', '3/4 (75%)', 'Ring 7 Switch Activation', 'Sudirman Central', 'Distribution switch core splicing and cross-connect patching', 'Job completed successfully, unit returned to base parking', 'SELESAI', 'Nemi BR Ginting', 'IC Service Maintenance', '09/09/2026 17:45', 'Mission completed, odometer and condition logged cleanly.', -6.2155, 106.8166, 1),
('veh-5', 'B 9872 KBA', 'Grandmax Van', 'Carlos', 'SO', '08/09/2026', '11:10', '-', '-', '38,910 KM', '-', 'Full (85%)', '-', 'E/260909/0019', 'Cyber 1 Data Center (Mampang)', 'Troubleshoot backbone link outage and emergency splicing', '-', 'DIPINJAM', '-', '-', '-', '-', -6.2383, 106.8210, 0);

-- -----------------------------------------------------------------------------
-- 7. Table: permits (Surat Izin Kerja / SPK 5 Bagian Resmi)
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS `permits`;
CREATE TABLE `permits` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `permit_no` VARCHAR(50) NOT NULL UNIQUE,
    `pf_no` VARCHAR(50) NOT NULL,
    `applicant` VARCHAR(150) NOT NULL,
    `company` VARCHAR(150) NOT NULL,
    `customer_code` VARCHAR(50) NULL DEFAULT '-',
    `customer_type` VARCHAR(50) NULL DEFAULT 'Enterprise',
    `site` VARCHAR(255) NOT NULL,
    `work_type` VARCHAR(150) NOT NULL,
    `type_of_order` VARCHAR(100) NULL,
    `type_of_service` VARCHAR(100) NULL,
    `bandwidth` VARCHAR(80) NULL,
    `circuit_id` VARCHAR(80) NULL,
    `interface_type` VARCHAR(80) NULL,
    `equipment` TEXT NULL,
    `termination_1` VARCHAR(150) NULL,
    `termination_2` VARCHAR(150) NULL,
    `period` VARCHAR(100) NOT NULL,
    `latitude` DECIMAL(10, 7) NULL,
    `longitude` DECIMAL(10, 7) NULL,
    `status` VARCHAR(50) NOT NULL DEFAULT 'APPROVED', -- 'APPROVED', 'COMPLETED'
    `rejection_reason` TEXT NULL,
    `approved_by` VARCHAR(150) NULL,
    `approved_at` VARCHAR(50) NULL,
    `created_by` VARCHAR(150) NULL,
    `user_id` VARCHAR(100) NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 8. Table: admin_records (Pilar 5: Transparansi Beban Kerja Admin Hub)
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS `admin_records`;
CREATE TABLE `admin_records` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `tanggal` VARCHAR(30) NOT NULL,
    `bulan` VARCHAR(30) NOT NULL,
    `tahun` VARCHAR(20) NOT NULL,
    `admin_task` VARCHAR(100) NOT NULL,
    `sub_task` VARCHAR(150) NOT NULL,
    `sub_task1` VARCHAR(150) NOT NULL,
    `via_channel` VARCHAR(80) NOT NULL,
    `admin_status` VARCHAR(80) NOT NULL,
    `admin_kategori` VARCHAR(80) NOT NULL,
    `admin_activity` VARCHAR(100) NOT NULL,
    `ticket_no` VARCHAR(50) NULL,
    `site_location` VARCHAR(255) NULL,
    `is_urgent` BOOLEAN NOT NULL DEFAULT FALSE,
    `notes` TEXT NULL,
    `created_by` VARCHAR(150) NOT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 9. Table: chat_messages (Koordinasi Lapangan & Geolocation Sharing)
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS `chat_messages`;
CREATE TABLE `chat_messages` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `sender_id` VARCHAR(50) NOT NULL,
    `sender_name` VARCHAR(150) NOT NULL,
    `sender_role` VARCHAR(80) NOT NULL,
    `sender_email` VARCHAR(150) NULL,
    `message_type` ENUM('TEXT', 'LOCATION', 'ATTACHMENT') NOT NULL DEFAULT 'TEXT',
    `message_text` TEXT NULL,
    `latitude` DECIMAL(10, 7) NULL,
    `longitude` DECIMAL(10, 7) NULL,
    `location_address` VARCHAR(255) NULL,
    `attached_ticket_id` VARCHAR(50) NULL,
    `attached_form_title` VARCHAR(255) NULL,
    `attached_form_type` VARCHAR(80) NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_chat_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 10. Table: audit_logs (Jejak Keamanan Sesuai SRS Bab 4.1)
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS `audit_logs`;
CREATE TABLE `audit_logs` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` VARCHAR(50) NOT NULL,
    `user_name` VARCHAR(150) NOT NULL,
    `action` VARCHAR(100) NOT NULL, -- 'LOGIN', 'LOGOUT', 'LOCK_TICKET', 'VERIFY_IC', 'AUTO_PDF_EXPORT'
    `entity_type` VARCHAR(50) NOT NULL, -- 'TICKET', 'PERMIT', 'VEHICLE', 'USER'
    `entity_id` VARCHAR(50) NULL,
    `details` TEXT NULL,
    `ip_address` VARCHAR(45) NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================================
-- SEED DATA AWAL (Mapping dari src/data/mockData.js)
-- =============================================================================

INSERT INTO `users` (`id`, `employee_id`, `name`, `email`, `role`, `region`, `phone`, `password_pin`, `can_create_ticket`, `can_edit_ticket`, `can_delete_ticket`, `can_import_permit`, `can_export_pdf`) VALUES
('usr-001', 'EMP-001', 'Sanderlina Imelda', 'sanderlina.imelda@gmail.com', 'Super Admin', 'Operations HQ', '+6289665805758', '1234567890', 1, 1, 1, 1, 1),
('usr-002', 'EMP-002', 'Mas Rizki Firdaus', 'rizki.firdaus@fosis-ops.id', 'Department Head', 'Department Head', '+6281155556666', '1122334455', 1, 1, 0, 1, 1),
('usr-003', 'EMP-003', 'Alqori Dewantara', 'alqori.dewantara@fosis-ops.id', 'IC Service Operation', 'IC Service Operation', '+6281210010001', '9988776655', 1, 1, 0, 1, 1),
('usr-004', 'EMP-004', 'Nemi BR Ginting', 'nemi.ginting@fosis-ops.id', 'IC Service Maintenance', 'IC Service Maintenance', '+6281333334444', '5566778899', 1, 1, 0, 1, 1),
('usr-005', 'EMP-005', 'Ahmad Ibrahim', 'ahmad.ibrahim@fosis-ops.id', 'Field Engineer', 'Field Team', '+6281299887711', '123456', 1, 1, 0, 0, 0),
('usr-006', 'EMP-006', 'Operations Admin Staff', 'admin.ops@fosis-ops.id', 'Administration', 'Administration Hub', '+6281288889999', '1234567890', 1, 1, 1, 1, 1),
('usr-007', 'EMP-007', 'IT Admin Infra', 'it.admin@fosis-ops.id', 'IT Admin', 'IT Infrastructure', '+6281200000000', '1234567890', 0, 0, 0, 0, 0);

INSERT INTO `materials` (`id`, `code`, `name`, `category`, `stock`, `unit`, `min_stock`) VALUES
('mat-001', 'MAT-FO-01', 'Fiber Optic Cable Single Mode 24 Core', 'CABLE', 1250, 'meters', 200),
('mat-002', 'MAT-FO-02', 'Joint Closure 24-48 Core Waterproof', 'CLOSURE', 18, 'pcs', 5),
('mat-003', 'MAT-SFP-01', 'SFP Transceiver 1.25G 1310nm 20km', 'TRANSCEIVER', 32, 'pcs', 10),
('mat-004', 'MAT-PC-01', 'Patchcord SC-LC Duplex 3M Single Mode', 'PATCHCORD', 64, 'pcs', 15),
('mat-005', 'MAT-PS-01', 'Protection Sleeve 60mm', 'ACCESSORY', 450, 'pcs', 100);

