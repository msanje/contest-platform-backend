CREATE TABLE mcq_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    question_id UUID NOT NULL REFERENCES mcq_questions(id),
    is_correct BOOLEAN DEFAULT FALSE,
    points_earned INT NOT NULL DEFAULT 0,
    submited_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, question_id)
);
