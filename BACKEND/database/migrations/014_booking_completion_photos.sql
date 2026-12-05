-- Completion photo captured by the mechanic before bicycle pickup.
-- Run against the selected database (no USE statement) after approval.

CREATE TABLE IF NOT EXISTS booking_completion_photos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  booking_id INT UNSIGNED NOT NULL,
  uploaded_by INT UNSIGNED NULL,
  file_name VARCHAR(255) NOT NULL,
  content_type ENUM('image/jpeg', 'image/png', 'image/webp') NOT NULL,
  file_size INT UNSIGNED NOT NULL,
  caption VARCHAR(180) NULL,
  is_public TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_completion_photos_booking (booking_id),
  KEY idx_completion_photos_public (is_public, created_at),
  CONSTRAINT fk_completion_photos_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  CONSTRAINT fk_completion_photos_uploader FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;
