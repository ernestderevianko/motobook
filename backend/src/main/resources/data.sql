INSERT INTO users (email, password_hash, first_name, last_name, role, is_blocked, created_at)
SELECT 'admin@motobook.com', '$2a$10$8K1p/a0dURXAMbxYRb9wSuJk3JQhpKMzsUYYbXXd8gxwBH99XPZLW', 'Admin', 'MotoBook', 'ADMIN', false, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@motobook.com');

INSERT INTO service_slots (service_center_id, start_time, end_time, max_capacity, booked_count)
SELECT 1, '2026-08-15 09:00:00', '2026-08-15 10:00:00', 2, 0
    WHERE NOT EXISTS (SELECT 1 FROM service_slots WHERE service_center_id = 1 AND start_time = '2026-08-15 09:00:00');

INSERT INTO service_slots (service_center_id, start_time, end_time, max_capacity, booked_count)
SELECT 1, '2026-08-15 11:00:00', '2026-08-15 12:00:00', 1, 0
    WHERE NOT EXISTS (SELECT 1 FROM service_slots WHERE service_center_id = 1 AND start_time = '2026-08-15 11:00:00');