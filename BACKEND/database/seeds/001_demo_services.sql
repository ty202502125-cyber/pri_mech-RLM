USE bicycle_mechanic;

-- Clearly labeled development examples. Replace prices and descriptions before launch.
INSERT INTO services (name, description, starting_price, estimated_minutes, requires_inspection)
SELECT 'Safety check', 'A focused inspection of brakes, tires, drivetrain, and key fasteners to help you ride with confidence.', 350.00, 45, FALSE
WHERE NOT EXISTS (SELECT 1 FROM services WHERE name = 'Safety check');

INSERT INTO services (name, description, starting_price, estimated_minutes, requires_inspection)
SELECT 'Flat tire repair', 'We’ll replace the tube or tire, check the cause of the puncture, and make sure the wheel is ready for the road. Parts are quoted separately.', 250.00, 30, FALSE
WHERE NOT EXISTS (SELECT 1 FROM services WHERE name = 'Flat tire repair');

INSERT INTO services (name, description, starting_price, estimated_minutes, requires_inspection)
SELECT 'Full tune-up', 'A complete adjustment of the bicycle’s key systems, including shifting, braking, drivetrain, wheels, and safety checks. Final recommendations follow inspection.', 1200.00, 120, TRUE
WHERE NOT EXISTS (SELECT 1 FROM services WHERE name = 'Full tune-up');
