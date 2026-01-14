CREATE TABLE dsa_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    problem_id UUID NOT NULL REFERENCES dsa_problems(id),
    code TEXT NOT NULL,
    language VARCHAR(50),
    status VARCHAR(50),
    points_earned INT NOT NULL DEFAULT 0,
    test_cases_passed INT NOT NULL DEFAULT 0,
    total_test_cases INT NOT NULL DEFAULT 0,
    execution_time INT,
    submited_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
