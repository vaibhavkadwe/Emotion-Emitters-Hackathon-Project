import React from 'react';
import { PageHeader } from '../components/layout';
import { AsCommissionedReport } from '../components/report/AsCommissionedReport';
import { MetricsPanel } from '../components/metrics/MetricsPanel';
import { useMetrics } from '../hooks/useMetrics';

export const AsCommissionedReportPage = () => {
  const { metrics, isLoading } = useMetrics();

  return (
    <div className="space-y-8">
      <PageHeader title="QA/QC Review" />
      
      <section className="no-print">
        <h2 className="text-sm font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider mb-3">
          Automation Impact
        </h2>
        <MetricsPanel metrics={metrics} isLoading={isLoading} />
      </section>

      <section>
        <AsCommissionedReport />
      </section>
    </div>
  );
};
