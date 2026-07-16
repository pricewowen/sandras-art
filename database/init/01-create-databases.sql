-- Runs once on first Postgres volume init (docker-entrypoint-initdb.d).
-- One statement per line; psql -f runs each in autocommit.
CREATE DATABASE artwork_db;
CREATE DATABASE commission_db;
CREATE DATABASE auth_db;
CREATE DATABASE order_db;
