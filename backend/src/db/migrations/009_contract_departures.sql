ALTER TABLE contracts
    ADD COLUMN closure_kind TEXT,
    ADD COLUMN closure_date DATE,
    ADD COLUMN closure_reason TEXT,
    ADD COLUMN closed_at TIMESTAMPTZ,
    ADD COLUMN closed_by UUID REFERENCES app_user_profiles(user_id) ON DELETE RESTRICT;

ALTER TABLE contracts ADD CONSTRAINT contracts_closure_valid CHECK (
    (closure_kind IS NULL AND closure_date IS NULL AND closure_reason IS NULL
     AND closed_at IS NULL AND closed_by IS NULL)
    OR (closure_kind IS NOT NULL AND closure_kind IN ('saida', 'cancelamento') AND closure_date IS NOT NULL
        AND closure_reason IS NOT NULL AND CHAR_LENGTH(BTRIM(closure_reason)) BETWEEN 1 AND 500
        AND closed_at IS NOT NULL AND closed_by IS NOT NULL
        AND ((closure_kind = 'cancelamento' AND closure_date <= start_date)
             OR (closure_kind = 'saida' AND closure_date >= start_date AND closure_date <= end_date)))
);

ALTER TABLE tenants
    ADD COLUMN departure_date DATE,
    ADD COLUMN departure_reason TEXT,
    ADD COLUMN departure_recorded_at TIMESTAMPTZ,
    ADD COLUMN departure_recorded_by UUID REFERENCES app_user_profiles(user_id) ON DELETE RESTRICT;

ALTER TABLE tenants ADD CONSTRAINT tenants_departure_valid CHECK (
    (departure_date IS NULL AND departure_reason IS NULL
     AND departure_recorded_at IS NULL AND departure_recorded_by IS NULL)
    OR (active = FALSE AND departure_date IS NOT NULL AND departure_reason IS NOT NULL
        AND CHAR_LENGTH(BTRIM(departure_reason)) BETWEEN 1 AND 500
        AND departure_recorded_at IS NOT NULL AND departure_recorded_by IS NOT NULL)
);
