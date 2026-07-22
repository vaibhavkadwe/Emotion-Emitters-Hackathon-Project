const API_BASE = '/api';

export const fetchDashboardData = async () => {
  const res = await fetch(`${API_BASE}/dashboard`);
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

export const fetchTestPlan = async () => {
  const res = await fetch(`${API_BASE}/test-plan`);
  if (!res.ok) throw new Error(`Failed to fetch test plan: ${res.statusText}`);
  return await res.json();
};

export const fetchTestPlanState = async () => {
  const res = await fetch(`${API_BASE}/test-plan/state`);
  if (!res.ok) throw new Error(`Failed to fetch test plan state: ${res.statusText}`);
  return await res.json();
};

export const executeTest = async (testId, result, notes) => {
  const res = await fetch(`${API_BASE}/test-plan/execute/${testId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ test_id: testId, result, notes })
  });
  if (!res.ok) throw new Error(`Failed to execute test: ${res.statusText}`);
  return await res.json();
};

export const fetchReport = async () => {
  const res = await fetch(`${API_BASE}/report`);
  if (!res.ok) throw new Error(`Failed to fetch report: ${res.statusText}`);
  return await res.json();
};

export const fetchMetrics = async () => {
  const res = await fetch(`${API_BASE}/ground-truth/metrics`);
  if (!res.ok) throw new Error(`Failed to fetch metrics: ${res.statusText}`);
  return await res.json();
};
