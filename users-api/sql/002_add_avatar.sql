-- Avatar info (version + the three WebP URLs) stored as JSON. NULL when the user has no avatar.
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar JSONB;
