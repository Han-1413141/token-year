-- Add before deploying the insert-only Worker. Keep legacy receipts and
-- summaries where they are. No copying or rewriting historical submissions.
CREATE TABLE IF NOT EXISTS research_archives (
    digest TEXT PRIMARY KEY NOT NULL CHECK (length(digest) = 64 AND digest NOT GLOB '*[^0-9a-f]*'),
    group_count INTEGER NOT NULL CHECK (group_count >= 1),
    task_count INTEGER NOT NULL CHECK (task_count >= 10 * group_count AND task_count % 5 = 0),
    payload_bytes INTEGER NOT NULL CHECK (payload_bytes BETWEEN 1 AND 8388608),
    proof BLOB NOT NULL CHECK (length(proof) = 32),
    payload BLOB NOT NULL CHECK (length(payload) BETWEEN 1 AND 524288 AND substr(payload, 1, 2) = x'1f8b')
) STRICT;

-- One gzip stream per submission. Its first block lives in the main row.
CREATE TABLE IF NOT EXISTS research_archive_parts (
    digest TEXT NOT NULL REFERENCES research_archives(digest) ON DELETE CASCADE,
    part INTEGER NOT NULL CHECK (part >= 1),
    payload BLOB NOT NULL CHECK (length(payload) BETWEEN 1 AND 524288),
    PRIMARY KEY (digest, part)
) STRICT, WITHOUT ROWID;

-- An older in-flight request can finish after the new Worker is live.
-- Guard the reverse order as well as the Worker's legacy-key check.
CREATE TRIGGER IF NOT EXISTS research_legacy_key_guard
BEFORE INSERT ON research_contributions
WHEN EXISTS (SELECT 1 FROM research_archives WHERE digest = NEW.digest)
BEGIN
    SELECT RAISE(ABORT, 'research credential already archived');
END;

-- For operators only. The Worker never queries this view or the obsolete
-- research_capacity counter, even when a client retries a submission.
CREATE VIEW IF NOT EXISTS research_usage AS
  SELECT count(*) AS records, coalesce(sum(bytes), 0) AS payload_bytes
  FROM (
    SELECT payload_bytes AS bytes FROM research_archives
    UNION ALL
    SELECT coalesce(p.payload_bytes, length(CAST(c.payload AS BLOB))) AS bytes
    FROM research_contributions AS c
    LEFT JOIN research_brief_parts AS p ON p.digest = c.digest AND p.part = 0
  );
