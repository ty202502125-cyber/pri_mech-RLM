-- Point the system administrator account (users.role = 'admin') at the registered Gmail.
-- There is no separate superadmin role; the lowest-id admin is selected.
-- Safe to re-run. Passwords and roles are not changed; the admin is marked verified
-- so password-reset links can be delivered to this address.
DELIMITER //
CREATE PROCEDURE set_superadmin_email()
BEGIN
  DECLARE target_admin_id INT UNSIGNED;
  DECLARE duplicate_owner_id INT UNSIGNED;

  SELECT id INTO target_admin_id
  FROM users
  WHERE role = 'admin'
  ORDER BY id
  LIMIT 1;

  IF target_admin_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No admin account found. Create the administrator account first.';
  END IF;

  SELECT id INTO duplicate_owner_id
  FROM users
  WHERE email = 'abdallahpalluh@gmail.com'
    AND id <> target_admin_id
  LIMIT 1;

  IF duplicate_owner_id IS NOT NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'The Gmail address is already registered to another account.';
  END IF;

  UPDATE users
  SET email = 'abdallahpalluh@gmail.com',
      email_verified_at = COALESCE(email_verified_at, CURRENT_TIMESTAMP),
      updated_at = CURRENT_TIMESTAMP
  WHERE id = target_admin_id;
END//
DELIMITER ;

CALL set_superadmin_email();
DROP PROCEDURE set_superadmin_email;
