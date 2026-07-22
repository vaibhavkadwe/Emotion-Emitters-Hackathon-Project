import React, { useState, useEffect, useRef } from 'react';
import { PageHeader } from '../components/layout';
import { CriticalPathTimeline } from '../components/dashboard/CriticalPathTimeline';
import { RiskFeed } from '../components/dashboard/RiskFeed';
import { useDashboard } from '../hooks/useDashboard';
import { format, differenceInDays } from 'date-fns';
import { Highlight } from '../components/ui/Highlight';

export const RiskDashboardPage = () => {
  const { dashboardData, risks, acknowledgedRisks, isLoading, acknowledge, undo } = useDashboard();
  const [prevFinish, setPrevFinish] = useState(null);
  const [triggerHighlight, setTriggerHighlight] = useState(false);

  useEffect(() => {
    if (dashboardData && dashboardData.projected_finish) {
      if (prevFinish && prevFinish !== dashboardData.projected_finish) {
        setTriggerHighlight(true);
      }
      setPrevFinish(dashboardData.projected_finish);
    }
  }, [dashboardData]);

  // Sort risks: critical path first, then severity (critical -> low), then lead time
  const sortedRisks = [...risks].sort((a, b) => {
    if (a.isCriticalPath !== b.isCriticalPath) return a.isCriticalPath ? -1 : 1;
    
    const severityScore = { critical: 4, high: 3, medium: 2, low: 1 };
    if (severityScore[a.severity] !== severityScore[b.severity]) {
      return severityScore[b.severity] - severityScore[a.severity];
    }
    
    return a.leadTimeDays - b.leadTimeDays;
  });

  // Calculate delta between baseline and projected finish dates
  let projectedFinish = "Calculating...";
  let deltaDays = 0;
  
  if (dashboardData && dashboardData.baseline_finish && dashboardData.projected_finish) {
    const baselineDate = new Date(dashboardData.baseline_finish);
    const projectedDate = new Date(dashboardData.projected_finish);
    
    projectedFinish = format(projectedDate, 'MMM d, yyyy');
    deltaDays = differenceInDays(projectedDate, baselineDate);
  }

  // Create task lookup map for timeline
  const cpmTasks = {};
  if (dashboardData && dashboardData.cpm) {
    dashboardData.cpm.forEach(task => {
      cpmTasks[task.task_id] = task;
    });
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Risk Dashboard">
        <div className="flex flex-col items-end">
          <span className="text-sm font-medium text-[var(--color-text-secondary)]">Forecast Completion</span>
          <div className="flex items-baseline gap-2">
            <Highlight trigger={triggerHighlight}>
                <span className="text-xl font-display font-semibold">
                  {isLoading ? '...' : projectedFinish}
                </span>
            </Highlight>
            {!isLoading && deltaDays > 0 && (
              <span className="text-xs font-medium text-[var(--color-status-fail)]">+{deltaDays}d delay</span>
            )}
            {!isLoading && deltaDays <= 0 && (
              <span className="text-xs font-medium text-[var(--color-status-pass)]">On Schedule</span>
            )}
          </div>
        </div>
      </PageHeader>
      
      {!isLoading && dashboardData && (
        <section>
          <CriticalPathTimeline 
            cpChain={dashboardData.cp_chain} 
            tasks={cpmTasks}
            risks={risks}
          />
        </section>
      )}

      <section className="max-w-3xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-display font-semibold">Active Threats</h2>
          <span className="text-sm text-[var(--color-text-secondary)]">
            {isLoading ? 'Scanning...' : `${sortedRisks.length} unacknowledged`}
          </span>
        </div>
        <RiskFeed 
          risks={sortedRisks} 
          acknowledgedRisks={acknowledgedRisks}
          isLoading={isLoading}
          onAcknowledge={(rId, oId) => { setTriggerHighlight(false); acknowledge(rId, oId); }}
          onUndo={undo}
        />
      </section>
    </div>
  );
};
