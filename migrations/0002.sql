-- Optional usage of the single top model. Existing rows remain anonymous and unchanged.
ALTER TABLE board_2026 ADD COLUMN model_total INTEGER CHECK (
    model_total IS NULL OR (
        model IS NOT NULL AND typeof(model_total) = 'integer' AND model_total BETWEEN 1 AND total
    )
);
