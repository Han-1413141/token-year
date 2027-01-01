-- Old entries keep NULL for all newly supported information.
ALTER TABLE board_2026 ADD COLUMN model_name TEXT CHECK (
    model_name IS NULL OR (model IS NOT NULL AND length(model_name) BETWEEN 1 AND 48)
);
ALTER TABLE board_2026 ADD COLUMN active_days INTEGER CHECK (
    active_days IS NULL OR (typeof(active_days) = 'integer' AND active_days BETWEEN 1 AND 365)
);
ALTER TABLE board_2026 ADD COLUMN codex_minutes INTEGER CHECK (
    codex_minutes IS NULL OR (active_days IS NOT NULL AND typeof(codex_minutes) = 'integer' AND codex_minutes BETWEEN 1 AND 150119987579)
);
