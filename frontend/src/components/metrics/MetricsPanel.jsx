import React from 'react';
import { Card } from '../shared';

const MetricBlock = ({ label, value, description }) => (
  <div className="flex flex-col gap-1 p-4 md:p-6">
    <span className="text-sm font-medium text-[var(--color-text-secondary)]">{label}</span>
    <span className="text-3xl md:text-4xl font-display font-semibold text-[var(--color-text-primary)]">{value}</span>
    <span className="text-sm text-[var(--color-text-muted)] mt-1">{description}</span>
  </div>
);

export const MetricsPanel = ({ metrics, isLoading }) => {
  if (isLoading || !metrics) {
    return (
      <Card className="animate-pulse flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-[var(--color-border)]">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex-1 p-4 md:p-6">
            <div className="h-4 bg-[var(--color-surface-sunken)] rounded w-1/2 mb-2"></div>
            <div className="h-8 bg-[var(--color-surface-sunken)] rounded w-3/4 mb-3"></div>
            <div className="h-3 bg-[var(--color-surface-sunken)] rounded w-full"></div>
          </div>
        ))}
      </Card>
    );
  }

  return (
    <Card className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-[var(--color-border)]">
      <div className="flex-1">
        <MetricBlock 
          label={metrics.leadTime.label} 
          value={metrics.leadTime.value} 
          description={metrics.leadTime.description} 
        />
      </div>
      <div className="flex-1 bg-[var(--color-surface-sunken)] bg-opacity-30">
        <MetricBlock 
          label={metrics.coverage.label} 
          value={metrics.coverage.value} 
          description={metrics.coverage.description} 
        />
      </div>
      <div className="flex-1">
        <MetricBlock 
          label={metrics.accuracy.label} 
          value={metrics.accuracy.value} 
          description={metrics.accuracy.description} 
        />
      </div>
      <div className="flex-1 bg-[var(--color-surface-sunken)] bg-opacity-30">
        <MetricBlock 
          label={metrics.effort.label} 
          value={metrics.effort.value} 
          description={metrics.effort.description} 
        />
      </div>
    </Card>
  );
};
