-- One-time setup of the MariaDB instance on the deployment server.
-- Mirrors the databases/users from .env.example and docker-compose.yml.
--
-- Run as root on the server:
--   sudo mariadb < server-init.sql
--
-- !! Replace 'app_password' with a strong password before running and use the
--    same value in DATABASE_URL in /home/<user>/app/.env on the server.
--
-- Safe to re-run: everything uses IF NOT EXISTS.

-- Databases -------------------------------------------------------------------
CREATE DATABASE IF NOT EXISTS registration
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Only needed for `prisma migrate dev`; `migrate deploy` (the pipeline) never uses it.
CREATE DATABASE IF NOT EXISTS registration_shadow
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Users -----------------------------------------------------------------------
-- The app and migration containers run with --network host and connect via
-- localhost. Depending on how "localhost" resolves, MariaDB sees the client as
-- 'localhost', '127.0.0.1' or '::1', so the user is created for all three.
CREATE USER IF NOT EXISTS 'app'@'localhost' IDENTIFIED BY 'app_password';
CREATE USER IF NOT EXISTS 'app'@'127.0.0.1' IDENTIFIED BY 'app_password';
CREATE USER IF NOT EXISTS 'app'@'::1'       IDENTIFIED BY 'app_password';

-- Privileges ------------------------------------------------------------------
-- ALL on its own databases: Prisma migrations need DDL (CREATE/ALTER/DROP/INDEX/REFERENCES).
GRANT ALL PRIVILEGES ON registration.*        TO 'app'@'localhost', 'app'@'127.0.0.1', 'app'@'::1';
GRANT ALL PRIVILEGES ON registration_shadow.* TO 'app'@'localhost', 'app'@'127.0.0.1', 'app'@'::1';

FLUSH PRIVILEGES;
