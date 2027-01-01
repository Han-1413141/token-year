-- A board entry has either a pending challenge or a public login. No row means anonymous.
CREATE TABLE IF NOT EXISTS board_identity_2026 (
    digest TEXT PRIMARY KEY NOT NULL REFERENCES board_2026(digest) ON DELETE CASCADE,
    login TEXT COLLATE NOCASE UNIQUE,
    challenge_hash TEXT UNIQUE,
    expires_at INTEGER,
    CHECK (
        (login IS NULL AND challenge_hash IS NOT NULL AND length(challenge_hash) = 64
            AND typeof(expires_at) = 'integer')
        OR (login IS NOT NULL AND length(login) BETWEEN 1 AND 39
            AND challenge_hash IS NULL AND expires_at IS NULL)
    )
);

CREATE INDEX IF NOT EXISTS board_identity_2026_expiry
    ON board_identity_2026(expires_at) WHERE expires_at IS NOT NULL;
