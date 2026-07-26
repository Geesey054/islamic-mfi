-- ============================================================
-- Fix admin passwords
-- Run this in MySQL after migration if login fails
-- Password for all users: Admin@1234
-- ============================================================
USE islamic_mfi;

UPDATE users SET password_hash = '6c812ea0e3f496f8d8140051f8ce3ca1c663e1ec18fc6fc0428b9483f06f398f'
WHERE username IN ('admin', 'ahmed.manager', 'faadumo.co', 'axmed.teller');

SELECT username, 
       CASE WHEN password_hash = '6c812ea0e3f496f8d8140051f8ce3ca1c663e1ec18fc6fc0428b9483f06f398f' 
            THEN '✅ OK' ELSE '❌ Wrong' END AS status
FROM users;
