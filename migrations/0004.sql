-- Opt-in 2026 comparisons have a separate credential namespace and no public rows.
CREATE TABLE IF NOT EXISTS peers_2026 (
    digest TEXT PRIMARY KEY NOT NULL CHECK (length(digest) = 64 AND digest NOT GLOB '*[^0-9a-f]*'),
    active_days INTEGER NOT NULL CHECK (typeof(active_days) = 'integer' AND active_days BETWEEN 1 AND 365),
    model_count INTEGER NOT NULL CHECK (typeof(model_count) = 'integer' AND model_count BETWEEN 1 AND 10000),
    top_pct INTEGER NOT NULL CHECK (typeof(top_pct) = 'integer' AND top_pct BETWEEN 0 AND 100),
    peak_pct INTEGER NOT NULL CHECK (typeof(peak_pct) = 'integer' AND peak_pct BETWEEN 1 AND 100),
    cache_pct INTEGER CHECK (cache_pct IS NULL OR (typeof(cache_pct) = 'integer' AND cache_pct BETWEEN 0 AND 100)),
    unit_milli_cny INTEGER,
    output_pct INTEGER,
    coverage_pct INTEGER,
    verify_pct INTEGER,
    request_count INTEGER,
    CHECK (
        (unit_milli_cny IS NULL AND output_pct IS NULL AND coverage_pct IS NULL) OR (
            typeof(unit_milli_cny) = 'integer' AND unit_milli_cny BETWEEN 0 AND 1000000000 AND
            typeof(output_pct) = 'integer' AND output_pct BETWEEN 0 AND 100 AND
            typeof(coverage_pct) = 'integer' AND coverage_pct BETWEEN 90 AND 100
        )
    ),
    CHECK (
        (verify_pct IS NULL AND request_count IS NULL) OR (
            typeof(verify_pct) = 'integer' AND verify_pct BETWEEN 0 AND 100 AND
            typeof(request_count) = 'integer' AND request_count BETWEEN 10 AND 10000000
        )
    )
);
