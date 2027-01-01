-- Apply once after 0004. Existing participants have not opted into this group.
ALTER TABLE peers_2026 ADD COLUMN high_pct INTEGER;
ALTER TABLE peers_2026 ADD COLUMN kind_count INTEGER;
ALTER TABLE peers_2026 ADD COLUMN profile_count INTEGER CHECK (
    (high_pct IS NULL AND kind_count IS NULL AND profile_count IS NULL) OR (
        typeof(high_pct) = 'integer' AND high_pct BETWEEN 0 AND 100 AND
        typeof(kind_count) = 'integer' AND kind_count BETWEEN 1 AND 12 AND
        typeof(profile_count) = 'integer' AND profile_count BETWEEN 20 AND 10000000
    )
);
