import { useState, useEffect } from 'react';
import { fetchRisks, acknowledgeRisk } from '../lib/api';

export const useRiskFeed = () => {
  const [risks, setRisks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [acknowledgedRisks, setAcknowledgedRisks] = useState(new Set());

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const data = await fetchRisks();
        setRisks(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, []);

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

  return {
    risks: risks.filter(r => !acknowledgedRisks.has(r.id)),
    acknowledgedRisks: risks.filter(r => acknowledgedRisks.has(r.id)),
    isLoading,
    error,
    acknowledge: handleAcknowledge,
    undo: handleUndo
  };
};
