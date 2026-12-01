-- Выполнить один раз в базе cube_db (например, через phpMyAdmin / MySQL Workbench).
USE cube_db;

-- Временно сохраняем старые и новые значения ENUM, чтобы не потерять данные.
ALTER TABLE bookings
    MODIFY status ENUM('new','confirmed','cancelled','in_progress','accepted','rejected','completed') NOT NULL DEFAULT 'new';

-- Переносим старые значения в новые названия.
UPDATE bookings SET status = 'accepted' WHERE status = 'confirmed' AND id > 0;
UPDATE bookings SET status = 'rejected' WHERE status = 'cancelled' AND id > 0;

-- Теперь убираем устаревшие значения из ENUM.
ALTER TABLE bookings
    MODIFY status ENUM('new','in_progress','accepted','rejected','completed') NOT NULL DEFAULT 'new';

-- Причина отказа / внутренний комментарий администратора хранится отдельно
-- от comment, который оставляет клиент.
ALTER TABLE bookings
    ADD COLUMN admin_comment TEXT NULL AFTER comment;
