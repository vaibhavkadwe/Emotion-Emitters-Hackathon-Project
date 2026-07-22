-- PathSentinel — Postgres schema for multi-tenant EPC risk management
-- Run once against Supabase: psql $DATABASE_URL -f schema.sql

-- 1. Clients (tenants)
CREATE TABLE IF NOT EXISTS clients (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        TEXT NOT NULL,
    created_at  TIMESTAMPTZ DEFAULT now()
);

-- 2. Projects (one client can have many)
CREATE TABLE IF NOT EXISTS projects (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id   UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    location    TEXT,
    latitude    DOUBLE PRECISION,
    longitude   DOUBLE PRECISION,
    tier        TEXT,
    start_date  DATE NOT NULL,
    data_today  DATE NOT NULL,
    created_at  TIMESTAMPTZ DEFAULT now()
);

-- 3. Tasks (schedule — feeds CPM engine)
CREATE TABLE IF NOT EXISTS tasks (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id        UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    task_id           TEXT NOT NULL,
    name              TEXT NOT NULL,
    phase             TEXT,
    duration_days     INTEGER NOT NULL,
    predecessors      TEXT[] DEFAULT '{}',
    crew_trade        TEXT,
    weather_sensitive BOOLEAN DEFAULT false,
    outdoor           BOOLEAN DEFAULT false,
    linked_equipment  TEXT[] DEFAULT '{}',
    required_by_date  DATE,
    UNIQUE (project_id, task_id)
);

-- 4. Procurement items
CREATE TABLE IF NOT EXISTS procurement_items (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id                  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    item_id                     TEXT NOT NULL,
    equipment                   TEXT NOT NULL,
    vendor                      TEXT,
    order_date                  DATE,
    contracted_lead_time_days   INTEGER,
    promised_delivery_date      DATE,
    linked_task_id              TEXT,
    seeded_actual_delivery_date DATE,
    UNIQUE (project_id, item_id)
);

-- 5. Workforce data (JSONB for flexibility — consumed as-is by the agent)
CREATE TABLE IF NOT EXISTS workforce_data (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    crews           JSONB NOT NULL,
    staffing_needs  JSONB NOT NULL,
    UNIQUE (project_id)
);

-- 6. Test plan items
CREATE TABLE IF NOT EXISTS test_plan_items (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id          UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    test_id             TEXT NOT NULL,
    name                TEXT NOT NULL,
    phase               TEXT,
    standard_reference  TEXT,
    linked_task_id      TEXT,
    duration_hours      DOUBLE PRECISION,
    criteria_type       TEXT,
    acceptance_criteria TEXT,
    seeded_result       TEXT,
    seeded_conformance  TEXT,
    UNIQUE (project_id, test_id)
);

-- 7. Test results (persisted — replaces in-memory state)
CREATE TABLE IF NOT EXISTS test_results (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    test_id         TEXT NOT NULL,
    result          TEXT NOT NULL,
    notes           TEXT DEFAULT '',
    is_nc           BOOLEAN,
    nc_reason       TEXT DEFAULT '',
    detection_tier  TEXT DEFAULT 'unknown',
    logged_at       TIMESTAMPTZ DEFAULT now(),
    UNIQUE (project_id, test_id)
);

-- 8. Risk events (commissioning-originated, persisted)
CREATE TABLE IF NOT EXISTS risk_events (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id              UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    event_id                TEXT NOT NULL,
    source_test_id          TEXT NOT NULL,
    linked_task_id          TEXT NOT NULL,
    estimated_delay_days    INTEGER NOT NULL,
    summary                 TEXT NOT NULL,
    detail                  TEXT,
    raised_at               DATE,
    UNIQUE (project_id, event_id)
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_projects_client ON projects(client_id);
CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_procurement_project ON procurement_items(project_id);
CREATE INDEX IF NOT EXISTS idx_test_plan_project ON test_plan_items(project_id);
CREATE INDEX IF NOT EXISTS idx_test_results_project ON test_results(project_id);
CREATE INDEX IF NOT EXISTS idx_risk_events_project ON risk_events(project_id);
