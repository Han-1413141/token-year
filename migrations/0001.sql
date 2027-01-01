CREATE TABLE board_2026 (
    digest TEXT PRIMARY KEY NOT NULL CHECK (length(digest) = 64),
    model TEXT,
    total INTEGER NOT NULL CHECK (
        typeof(total) = 'integer' AND total BETWEEN 1 AND 9007199254740991
    )
);

CREATE INDEX board_2026_leaders ON board_2026 (total DESC, digest ASC);
