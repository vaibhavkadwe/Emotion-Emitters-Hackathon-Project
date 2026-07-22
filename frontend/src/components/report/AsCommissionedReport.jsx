import React, { useState, useEffect } from 'react';
import { Card, StatusPill } from '../shared';
import { fetchReport } from '../../lib/api';
import { TestRecordTable, NonConformanceSummary } from './TestRecordTableAndSummary';
import { ExportBar } from './ExportBar';

export const AsCommissionedReport = () => {
  const [reportData, setReportData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadReport = async () => {
      try {
        setIsLoading(true);
        const data = await fetchReport();
        setReportData(data);
      } catch (err) {
        console.error("Failed to load report", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    loadReport();
  }, []);

  if (isLoading || !reportData) {
    return (
      <Card className="p-8 text-center text-[var(--color-text-muted)] animate-pulse">
        Loading As-Commissioned Report...
      </Card>
    );
  }

  const statusMap = {
    'PASS': 'pass',
    'FAIL': 'nonconformance',
    'NOT RUN': 'pending'
  };

  const records = (reportData.tests || []).map(t => ({
    id: t.test_id,
    ref: t.phase || 'Commissioning',
    name: t.name,
    result: t.result || (t.status === 'NOT RUN' ? 'Pending' : t.status),
    status: statusMap[t.status] || (t.status ? t.status.toLowerCase() : 'pending'),
    time: t.timestamp ? (t.timestamp.includes('T') ? t.timestamp.split('T')[1].slice(0, 8) : t.timestamp) : '—',
    nc_reason: t.nc_reason
  }));

  const failures = records.filter(r => r.status === 'nonconformance');
  const summary = reportData.summary || {};
  const project = reportData.project || {};

  return (
    <Card className="overflow-hidden relative pb-16 md:pb-0">
      <div className="p-6 md:p-8 border-b border-[var(--color-border)] bg-[var(--color-surface-sunken)] bg-opacity-30">
        <div className="flex flex-wrap gap-6 justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-display font-bold text-[var(--color-text-primary)] mb-1">As-Commissioned Package</h2>
            <p className="text-[var(--color-text-secondary)] font-mono text-sm">
              Site: {project.name || 'Mumbai DC-1'} ({project.location || 'Mumbai, IN'}) / Date: {reportData.generated_at || '2026-07-22'}
            </p>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EDF4ED] text-[var(--color-status-pass)] border border-[#C5E1A5] rounded-full text-sm font-medium">
              Auto-verified
            </span>
          </div>
        </div>
        
        <div className="flex gap-8">
          <div>
            <div className="text-sm text-[var(--color-text-secondary)] font-medium">Total Tests</div>
            <div className="text-2xl font-display font-semibold">{summary.total_tests ?? records.length}</div>
          </div>
          <div>
            <div className="text-sm text-[var(--color-text-secondary)] font-medium">Executed</div>
            <div className="text-2xl font-display font-semibold text-[var(--color-text-primary)]">
              {summary.executed ?? records.filter(r => r.status !== 'pending').length}
            </div>
          </div>
          <div>
            <div className="text-sm text-[var(--color-text-secondary)] font-medium">Passed</div>
            <div className="text-2xl font-display font-semibold text-[var(--color-status-pass)]">
              {summary.passed ?? records.filter(r => r.status === 'pass').length}
            </div>
          </div>
          <div>
            <div className="text-sm text-[var(--color-text-secondary)] font-medium">Non-conformance</div>
            <div className="text-2xl font-display font-semibold text-[var(--color-status-fail)]">
              {summary.failed ?? failures.length}
            </div>
          </div>
        </div>
      </div>

      <TestRecordTable records={records} />
      
      <div className="p-6 md:p-8 border-t border-[var(--color-border)]">
        <NonConformanceSummary failures={failures} />
      </div>

      <ExportBar reportData={reportData} />
    </Card>
  );
};
