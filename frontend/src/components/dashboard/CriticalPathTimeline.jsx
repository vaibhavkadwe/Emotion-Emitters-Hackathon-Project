import React from 'react';
import { Card } from '../shared';

export const CriticalPathTimeline = ({ cpChain, tasks, risks }) => {
  if (!cpChain || cpChain.length === 0) return null;

  const timelineTasks = cpChain.map(taskId => {
    const taskDetails = tasks && tasks[taskId] ? tasks[taskId] : { task_id: taskId, name: taskId };
    const linkedRisk = risks ? risks.find(r => r.taskId === taskId) : null;
    
    return {
      id: taskId,
      name: taskDetails.name || taskId,
      status: 'pending',
      critical: true,
      riskId: linkedRisk ? linkedRisk.id : null,
      severity: linkedRisk ? linkedRisk.severity : null
    };
  });

  return (
    <Card className="p-6 overflow-hidden">
      <h3 className="text-sm font-semibold mb-8 text-[var(--color-text-secondary)] uppercase tracking-wider">Critical Path Sequence</h3>
      
      <div className="relative flex items-center min-w-max pb-4 overflow-x-auto">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-[var(--color-border)] -translate-y-1/2 -z-10"></div>
        
        {timelineTasks.map((task) => (
          <div key={task.id} className="relative flex flex-col items-center group cursor-pointer" style={{ width: '150px' }}>
            
            <div className={`w-5 h-5 rounded-full border-4 bg-[var(--color-surface)] z-10 transition-all
              ${task.status === 'done' ? 'border-[var(--color-status-pass)] bg-[var(--color-status-pass)]' : 
                task.riskId ? 'border-[var(--color-risk-critical)] bg-[var(--color-risk-critical)] animate-pulse' : 
                'border-[var(--color-accent)] bg-[var(--color-accent)]'}
            `}></div>
            
            <div className="mt-4 text-center">
              <span className="block text-xs font-mono font-bold text-[var(--color-text-primary)] mb-1">
                {task.id}
              </span>
              <span className="block text-xs text-[var(--color-text-secondary)] font-medium">
                {task.name}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
