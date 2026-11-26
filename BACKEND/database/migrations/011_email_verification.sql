-- Additive email verification: one-time verification links and account timestamps.
-- Existing accounts are treated as verified when the column is first added, so
-- current customers are not locked out. New registrations must verify their address.
DELIMITER //
CREATE PROCEDURE apply_email_verification_schema()
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'users' AND column_name = 'email_verified_at'
  ) THEN
    ALTER TABLE users ADD COLUMN email_verified_at DATETIME NULL AFTER is_active;
    UPDATE users SET email_verified_at = CURRENT_TIMESTAMP WHERE email_verified_at IS NULL;
  END IF;
END//
DELIMITER ;

CALL apply_email_verification_schema();
DROP PROCEDURE apply_email_verification_schema;

CREATE TABLE IF NOT EXISTS email_verification_tokens (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_email_verification_token (token_hash),
  KEY idx_email_verification_user (user_id),
  CONSTRAINT fk_email_verification_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
