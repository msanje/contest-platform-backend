CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK (role IN ('creator', 'contestee')) DEFAULT 'contestee',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now() 
);
