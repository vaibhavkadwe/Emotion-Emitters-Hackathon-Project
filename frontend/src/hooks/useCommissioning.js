import { useState, useEffect, useCallback } from 'react';

const API_BASE = '/api';

export const useCommissioning = () => {
  const [testPlan, setTestPlan] = useState(null);
  const [testState, setTestState] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      // Fetch test plan and current state in parallel
      const [planRes, stateRes] = await Promise.all([
        fetch(`${API_BASE}/test-plan`),
        fetch(`${API_BASE}/test-plan/state`)
      ]);

      if (!planRes.ok || !stateRes.ok) {
        throw new Error('Failed to fetch commissioning data');
      }

      const planData = await planRes.json();
      const stateData = await stateRes.json();

      setTestPlan(planData);
      setTestState(stateData);
      
      // Auto-advance to the first unexecuted test
      if (stateData.executed && stateData.executed.length > 0 && planData.tests) {
        const firstPendingIndex = planData.tests.findIndex(
          t => !stateData.executed.includes(t.test_id)
        );
        if (firstPendingIndex > -1) {
          setCurrentIndex(firstPendingIndex);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Map backend test plan + state to frontend test objects
  const getMappedTests = () => {
    if (!testPlan || !testPlan.tests || !testState) return [];

    return testPlan.tests.map(t => {
      const isExecuted = testState.executed.includes(t.test_id);
      const resultData = testState.results[t.test_id];
      
      let status = 'pending';
      let result = null;
      let notes = '';
      
      if (isExecuted && resultData) {
        status = resultData.is_nc ? 'nonconformance' : 'pass';
        result = resultData.result;
        notes = resultData.notes || '';
      }

      return {
        id: t.test_id,
        reference: t.phase,
        name: t.name,
        criteria: t.acceptance_criteria,
        type: t.acceptance_criteria.toLowerCase().includes('pass') ? 'binary' : 'numeric',
        unit: '',
        status,
        result,
        notes,
        nc_reason: resultData?.nc_reason || ''
      };
    });
  };

  const tests = getMappedTests();
  const currentTest = tests.length > 0 ? tests[currentIndex] : null;
  
  const logResult = async (id, resultData, onSuccess) => {
    try {
      const res = await fetch(`${API_BASE}/test-plan/execute/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          test_id: id,
          result: resultData.value,
          notes: resultData.notes || ''
        })
      });

      if (!res.ok) throw new Error('Failed to log test result');
      
      const responseData = await res.json();
      
      // Re-fetch state to keep synced
      const stateRes = await fetch(`${API_BASE}/test-plan/state`);
      const newStateData = await stateRes.json();
      setTestState(newStateData);

      if (onSuccess) {
        onSuccess(responseData);
      }
      return responseData;
    } catch (err) {
      console.error("Failed to log result", err);
    }
  };

  const nextTest = () => {
    if (currentIndex < tests.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const jumpToTest = (index) => {
    setCurrentIndex(index);
  };

  return {
    tests,
    currentTest,
    currentIndex,
    totalTests: tests.length,
    isLoading,
    error,
    logResult,
    nextTest,
    jumpToTest,
    refresh: loadData
  };
};
