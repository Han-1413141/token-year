-- Self-reported research summaries have no link to the board, peers or logins.
CREATE TABLE IF NOT EXISTS research_contributions (
    digest TEXT PRIMARY KEY NOT NULL CHECK (length(digest) = 64 AND digest NOT GLOB '*[^0-9a-f]*'),
    payload TEXT NOT NULL CHECK (length(CAST(payload AS BLOB)) BETWEEN 1 AND 262144 AND json_valid(payload)),
    group_count INTEGER NOT NULL CHECK (group_count BETWEEN 1 AND 12),
    task_count INTEGER NOT NULL CHECK (task_count >= 10 * group_count AND task_count % 5 = 0),
    CHECK (json_extract(payload, '$.version') IN (1, 2) AND json_array_length(payload, '$.groups') IS group_count)
) STRICT;

-- Only the research API writes here. It adjusts this counter in the same
-- D1 batch transaction as the contribution. Reapplying preserves the budget.
CREATE TABLE IF NOT EXISTS research_capacity (
    singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
    records INTEGER NOT NULL CHECK (records BETWEEN 0 AND 4096),
    payload_bytes INTEGER NOT NULL CHECK (payload_bytes BETWEEN 0 AND 67108864)
) STRICT;
INSERT OR IGNORE INTO research_capacity VALUES (1, 0, 0);
