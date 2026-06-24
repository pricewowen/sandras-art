#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    SELECT 'CREATE DATABASE artwork_db' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'artwork_db')\gexec
    SELECT 'CREATE DATABASE commission_db' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'commission_db')\gexec
    SELECT 'CREATE DATABASE auth_db' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'auth_db')\gexec
    SELECT 'CREATE DATABASE order_db' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'order_db')\gexec
EOSQL
