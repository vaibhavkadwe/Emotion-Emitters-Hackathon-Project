import React from 'react';
import { Card } from '../shared';

export const CriticalPathTimeline = ({ cpChain, tasks, risks }) => {
  if (!cpChain || cpChain.length === 0) return null;

  // Build timeline data using the critical path chain provided by backend
  // Map task properties based on the CP_CHAIN order
  const timelineTasks = cpChain.map(taskId => {
    // Find the task object from the SCHEDULE (if we had it, but we can also use cpm dict)
    const taskDetails = tasks && tasks[taskId] ? tasks[taskId] : { task_id: taskId, name: taskId };
    
    // Check if this task has an active risk
    const linkedRisk = risks ? risks.find(r => r.taskId === taskId) : null;
    
    return {
      id: taskId,
      name: taskDetails.name || taskId,
      status: 'pending', // Could be determined by current date
      critical: true,
      riskId: linkedRisk ? linkedRisk.id : null
    };
  });

  return (
    <Card className="p-4 md:p-6 overflow-hidden">
      <h3 className="text-sm font-semibold mb-6">Critical Path Sequence</h3>
      
      <div className="relative flex items-center min-w-max pb-4 overflow-x-auto no-print">
        {/* Connecting line */}
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-[var(--color-border)] -translate-y-1/2 -z-10"></div>
        
        {timelineTasks.map((task, idx) => (
          <div key={task.id} className="relative flex flex-col items-center group cursor-pointer" style={{ width: '140px' }}>
            
            {/* Critical path highlight line */}
            {task.critical && (
              <div className="absolute top-1/2 left-0 w-full h-1 bg-[var(--color-accent)] opacity-20 -translate-y-1/2 -z-10"></div>
            )}
            
            {/* Node */}
            <div className={`w-4 h-4 rounded-full border-2 bg-[var(--color-surface)] z-10 transition-colors
              ${task.status === 'done' ? 'border-[var(--color-status-pass)] bg-[var(--color-status-pass)]' : 
                task.status === 'active' ? 'border-[var(--color-accent)] ring-4 ring-[var(--color-accent-soft)]' : 
                'border-[var(--color-text-muted)]'}
            `}></div>
            
            {/* Risk Indicator Pip */}
            {task.riskId && (
              <div className="absolute top-1/2 -mt-6 z-20">
                <div className="w-2.5 h-2.5 bg-[var(--color-risk-critical)] rounded-full animate-pulse shadow-sm"></div>
              </div>
            )}
            
            {/* Label */}
            <div className="mt-3 text-center">
              <span className={`block text-xs font-medium ${task.critical ? 'text-[var(--color-text-primary)] font-semibold' : 'text-[var(--color-text-secondary)]'}`}>
                {task.name}
              </span>
            </div>

            {/* Hover tooltip for dependencies/risks */}
            <div className="absolute top-full mt-2 w-48 p-3 bg-[var(--color-surface)] border border-[var(--color-border)] shadow-md rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-30">
              <div className="text-xs font-mono text-[var(--color-text-muted)] mb-1">{task.id}</div>
              <div className="text-sm font-medium mb-2">{task.name}</div>
              {task.critical && <div className="text-xs text-[var(--color-accent)] mb-2">On Critical Path</div>}
              {task.riskId && (
                <div className="mt-2 pt-2 border-t border-[var(--color-border)] text-xs text-[var(--color-risk-critical)] font-medium">
                  Linked Risk: {task.riskId}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
