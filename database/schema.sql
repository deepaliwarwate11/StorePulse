-- StorePulse Relational Database Schema (PostgreSQL)
-- Target database: storepulse_db
-- Normalization: Third Normal Form (3NF)

-- Clean reset helper for fresh initialization (safe order respecting foreign keys)
DROP TABLE IF EXISTS ratings;
DROP TABLE IF EXISTS stores;
DROP TABLE IF EXISTS users;
DROP FUNCTION IF EXISTS set_updated_at();

-- Trigger function to automatically maintain updated_at timestamps on row updates
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Users table (ADMIN, USER, STORE_OWNER)
CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    address VARCHAR(400) NOT NULL,
    role VARCHAR(20) NOT NULL,
    token_version INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT chk_users_name_length CHECK (CHAR_LENGTH(BTRIM(name)) BETWEEN 20 AND 60),
    CONSTRAINT chk_users_address_length CHECK (CHAR_LENGTH(BTRIM(address)) BETWEEN 1 AND 400),
    CONSTRAINT chk_users_email_normalized CHECK (email = LOWER(BTRIM(email)) AND POSITION('@' IN email) > 1),
    CONSTRAINT chk_users_role CHECK (role IN ('ADMIN', 'USER', 'STORE_OWNER')),
    CONSTRAINT chk_users_token_version CHECK (token_version >= 0)
);

CREATE INDEX idx_users_role ON users (role);

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

-- 2. Stores table (1:1 relationship with STORE_OWNER via UNIQUE owner_id)
CREATE TABLE stores (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    email VARCHAR(254) NOT NULL,
    address VARCHAR(400) NOT NULL,
    owner_id INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_stores_owner_id UNIQUE (owner_id),
    CONSTRAINT fk_stores_owner FOREIGN KEY (owner_id)
        REFERENCES users (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT chk_stores_name_length CHECK (CHAR_LENGTH(BTRIM(name)) BETWEEN 20 AND 60),
    CONSTRAINT chk_stores_address_length CHECK (CHAR_LENGTH(BTRIM(address)) BETWEEN 1 AND 400),
    CONSTRAINT chk_stores_email_normalized CHECK (email = LOWER(BTRIM(email)) AND POSITION('@' IN email) > 1)
);

CREATE INDEX idx_stores_name ON stores (name);

CREATE TRIGGER trg_stores_updated_at
    BEFORE UPDATE ON stores
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

-- 3. Ratings table (one rating per user per store, 1..5 integer)
CREATE TABLE ratings (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL,
    store_id INTEGER NOT NULL,
    rating SMALLINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_ratings_user_store UNIQUE (user_id, store_id),
    CONSTRAINT fk_ratings_user FOREIGN KEY (user_id)
        REFERENCES users (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_ratings_store FOREIGN KEY (store_id)
        REFERENCES stores (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT chk_ratings_range CHECK (rating BETWEEN 1 AND 5)
);

CREATE INDEX idx_ratings_store_id ON ratings (store_id);

CREATE TRIGGER trg_ratings_updated_at
    BEFORE UPDATE ON ratings
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();
