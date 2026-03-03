-- Fix: Remove duplicate roles (lowercase versions)
-- The system uses role_id 1,2,3 which map to 'student','teacher','admin' (lowercase)
-- Rows 4,5,6 ('Student','Teacher','Admin') are duplicates from update_schema.sql seeding

-- First, check if any users reference the duplicate role IDs (4,5,6)
-- UPDATE users SET role_id = 1 WHERE role_id = 4;
-- UPDATE users SET role_id = 2 WHERE role_id = 5;
-- UPDATE users SET role_id = 3 WHERE role_id = 6;

-- Then remove duplicates
DELETE FROM roles WHERE id IN (4, 5, 6);

-- Verify
SELECT * FROM roles ORDER BY id;
