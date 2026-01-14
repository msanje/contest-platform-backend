CREATE TABLE dsa_problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contest_id UUID NOT NULL REFERENCES contests(id),
    title TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    tags JSONB NOT NULL,
    points INT DEFAULT 100,
    time_limit INT DEFAULT 2000,
    memory_limit INT DEFAULT 256,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)
