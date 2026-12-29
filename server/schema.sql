CREATE TABLE IF NOT EXISTS kalo_catalog(id text primary key,record jsonb not null);
CREATE TABLE IF NOT EXISTS kalo_users(id uuid primary key default gen_random_uuid(),email text unique not null,password_hash text not null);
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid='kalo_users'::regclass AND attname='zalo_id' AND NOT attisdropped) THEN
    ALTER TABLE kalo_users
      ADD COLUMN zalo_id text UNIQUE,
      ALTER COLUMN email DROP NOT NULL,
      ALTER COLUMN password_hash DROP NOT NULL,
      ADD CONSTRAINT kalo_user_identity CHECK (
        (zalo_id IS NULL AND email IS NOT NULL AND password_hash IS NOT NULL) OR
        (zalo_id IS NOT NULL AND email IS NULL AND password_hash IS NULL)
      );
  END IF;
END $$;
CREATE TABLE IF NOT EXISTS kalo_sessions(token text primary key,account uuid references kalo_users on delete cascade,expires timestamptz not null default now()+interval '30 days');
CREATE TABLE IF NOT EXISTS kalo_meals(id uuid primary key default gen_random_uuid(),account uuid not null references kalo_users on delete cascade,
name text not null,day date,slot integer not null,zone text not null,items jsonb not null,total float8 not null,created timestamptz default now());
CREATE INDEX IF NOT EXISTS kalo_meals_account ON kalo_meals(account,created desc);
ALTER TABLE kalo_meals ADD COLUMN IF NOT EXISTS completed_at timestamptz;
CREATE TABLE IF NOT EXISTS kalo_reviews(food text references kalo_catalog,reviewer uuid references kalo_users on delete cascade,record jsonb not null,accepted boolean not null,created timestamptz default now());
CREATE TABLE IF NOT EXISTS kalo_attempts(email text primary key,started timestamptz default now(),tries int default 1);
