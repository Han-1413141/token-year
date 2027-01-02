-- Large v2 submissions keep the statistics in research_contributions.
-- Concatenate these arrays in part order to recover the complete briefs.
-- Only part zero carries the byte count of the original, compact document.
CREATE TABLE IF NOT EXISTS research_brief_parts (
    digest TEXT NOT NULL REFERENCES research_contributions(digest) ON DELETE CASCADE,
    part INTEGER NOT NULL CHECK (part >= 0),
    payload_bytes INTEGER CHECK (
        (part = 0 AND payload_bytes IS NOT NULL AND payload_bytes BETWEEN 262145 AND 8388608)
        OR (part > 0 AND payload_bytes IS NULL)
    ),
    briefs TEXT NOT NULL CHECK (
        length(CAST(briefs AS BLOB)) BETWEEN 3 AND 786432 AND json_valid(briefs)
        AND json_type(briefs) = 'array' AND json_array_length(briefs) > 0
    ),
    PRIMARY KEY (digest, part)
) STRICT, WITHOUT ROWID;
