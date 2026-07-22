const API_BASE = 'http://127.0.0.1:8000/api';

// ── Project context ──────────────────────────────────────────────────────────
// Stores the active project ID. Falls back to legacy unscoped routes if null.
let _activeProjectId = null;

export const setActiveProjectId = (id) => { _activeProjectId = id; };
export const getActiveProjectId = () => _activeProjectId;

/**
 * Build API path. If a projectId is active, use project-scoped routes.
 * Otherwise fall back to legacy unscoped routes for backward compatibility.
 */
const projectPath = (path) => {
  if (_activeProjectId) {
    return `${API_BASE}/projects/${_activeProjectId}${path}`;
  }
  return `${API_BASE}${path}`;
};


// ── Dashboard & Risks ────────────────────────────────────────────────────────

export const fetchDashboardData = async () => {
  const res = await fetch(projectPath('/dashboard'));
  if (!res.ok) {
    throw new Error(`Failed to fetch dashboard data: ${res.statusText}`);
  }
  return await res.json();
};

export const fetchRisks = async () => {
  const data = await fetchDashboardData();
  return (data.ranked_risks || []).map((r) => ({
    id: r.flag_id,
    source: r.source ? r.source.charAt(0).toUpperCase() + r.source.slice(1) : 'Risk',
    title: r.summary,
    severity: r.severity ? r.severity.toLowerCase() : 'medium',
    leadTimeDays: r.predicted_lead_time_days || 0,
    isCriticalPath: Boolean(r.on_critical_path),
    taskId: r.linked_task_id,
    taskName: r.linked_task_name,
    daysAddedToFinish: r.days_added_to_finish,
    acceptedReason: r.accepted_reason,
    detail: r.detail,
    mitigationOptions: (r.mitigations || []).map((m, idx) => ({
      id: `${r.flag_id}-m${idx}`,
      description: m.description ? `${m.label}: ${m.description}` : m.label,
      dayImpact: m.estimated_days_saved > 0 ? `-${m.estimated_days_saved} days` : '0 days',
      costImpact: m.estimated_cost_usd > 0 ? `+$${(m.estimated_cost_usd / 1000).toFixed(0)}k` : '$0',
      active: idx === 0
    }))
  }));
};

export const acknowledgeRisk = async (riskId, optionId) => {
  // No endpoint in backend, no-op for now
  return { success: true };
};


// ── Commissioning Console ────────────────────────────────────────────────────

export const fetchTestPlan = async () => {
  const res = await fetch(projectPath('/test-plan'));
  if (!res.ok) throw new Error(`Failed to fetch test plan: ${res.statusText}`);
  return await res.json();
};

export const fetchTestPlanState = async () => {
  const res = await fetch(projectPath('/test-plan/state'));
  if (!res.ok) throw new Error(`Failed to fetch test plan state: ${res.statusText}`);
  return await res.json();
};

export const executeTest = async (testId, result, notes) => {
  const res = await fetch(projectPath(`/test-plan/execute/${testId}`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ test_id: testId, result, notes })
  });
  if (!res.ok) throw new Error(`Failed to execute test: ${res.statusText}`);
  return await res.json();
};


// ── Report & Metrics ─────────────────────────────────────────────────────────

export const fetchReport = async () => {
  const res = await fetch(projectPath('/report'));
  if (!res.ok) throw new Error(`Failed to fetch report: ${res.statusText}`);
  return await res.json();
};

export const fetchMetrics = async () => {
  const res = await fetch(projectPath('/ground-truth/metrics'));
  if (!res.ok) throw new Error(`Failed to fetch metrics: ${res.statusText}`);
  return await res.json();
};


// ── Client & Project CRUD ────────────────────────────────────────────────────

export const fetchClients = async () => {
  const res = await fetch(`${API_BASE}/clients`);
  if (!res.ok) throw new Error(`Failed to fetch clients: ${res.statusText}`);
  return await res.json();
};

export const createClient = async (name) => {
  const res = await fetch(`${API_BASE}/clients`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name })
  });
  if (!res.ok) throw new Error(`Failed to create client: ${res.statusText}`);
  return await res.json();
};

export const fetchProjects = async (clientId) => {
  const res = await fetch(`${API_BASE}/clients/${clientId}/projects`);
  if (!res.ok) throw new Error(`Failed to fetch projects: ${res.statusText}`);
  return await res.json();
};

export const createProject = async (clientId, data) => {
  const res = await fetch(`${API_BASE}/clients/${clientId}/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error(`Failed to create project: ${res.statusText}`);
  return await res.json();
};

export const fetchProject = async (projectId) => {
  const res = await fetch(`${API_BASE}/projects/${projectId}`);
  if (!res.ok) throw new Error(`Failed to fetch project: ${res.statusText}`);
  return await res.json();
};
