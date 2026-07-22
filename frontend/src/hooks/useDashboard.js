import { useState, useEffect, useCallback } from 'react';
import { fetchDashboardData, acknowledgeRisk } from '../lib/api';

export const useDashboard = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [acknowledgedRisks, setAcknowledgedRisks] = useState(new Set());

  const loadData = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setIsLoading(true);
      const fetchedData = await fetchDashboardData();
      setData(fetchedData);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(true);
  }, [loadData]);

  const handleAcknowledge = async (riskId, optionId) => {
    try {
      await acknowledgeRisk(riskId, optionId);
      setAcknowledgedRisks(prev => {
        const next = new Set(prev);
        next.add(riskId);
        return next;
      });
    } catch (err) {
      console.error("Failed to acknowledge risk", err);
    }
  };

  const handleUndo = (riskId) => {
    setAcknowledgedRisks(prev => {
      const next = new Set(prev);
      next.delete(riskId);
      return next;
    });
  };

  const getMappedRisks = () => {
    if (!data || !data.ranked_risks) return [];
    
    return data.ranked_risks.map(r => ({
      id: r.flag_id,
      source: r.source ? r.source.charAt(0).toUpperCase() + r.source.slice(1) : 'Risk',
      title: r.summary,
      severity: r.severity ? r.severity.toLowerCase() : 'medium',
      leadTimeDays: r.predicted_lead_time_days || 0,
      isCriticalPath: Boolean(r.on_critical_path),
      taskId: r.linked_task_id,
      taskName: r.linked_task_name,
      mitigationOptions: (r.mitigations || []).map((m, idx) => ({
        id: `${r.flag_id}-m${idx}`,
        description: m.description ? `${m.label}: ${m.description}` : m.label,
        dayImpact: m.estimated_days_saved > 0 ? `-${m.estimated_days_saved} days` : '0 days',
        costImpact: m.estimated_cost_usd > 0 ? `+$${(m.estimated_cost_usd / 1000).toFixed(0)}k` : '$0',
        active: idx === 0
      }))
    }));
  };

  const mappedRisks = getMappedRisks();

  return {
    dashboardData: data,
    risks: mappedRisks.filter(r => !acknowledgedRisks.has(r.id)),
    acknowledgedRisks: mappedRisks.filter(r => acknowledgedRisks.has(r.id)),
    isLoading,
    error,
    refresh: () => loadData(false),
    acknowledge: handleAcknowledge,
    undo: handleUndo
  };
};
