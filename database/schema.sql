-- Create database and least-privilege MySQL user for Mumbai Turf League (MTL)
CREATE DATABASE IF NOT EXISTS mtl CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Replace the placeholder before running these statements.
CREATE USER IF NOT EXISTS 'mtl_app'@'localhost'
  IDENTIFIED BY 'REPLACE_WITH_A_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON mtl.* TO 'mtl_app'@'localhost';

FLUSH PRIVILEGES;

-- Django creates the application tables with: python manage.py migrate
-- Tables created:
--   backend_tournament
--   backend_team
--   backend_player
--   backend_fixture
--   backend_contactmessage
--   backend_galleryitem
--   backend_announcement
--   plus Django authentication (auth_user, auth_group, etc.), sessions, and admin tables.
-- Seed sample data: python manage.py seed_db
