USE bicycle_mechanic;

ALTER TABLE services ADD COLUMN image_url VARCHAR(255) NULL AFTER description;
