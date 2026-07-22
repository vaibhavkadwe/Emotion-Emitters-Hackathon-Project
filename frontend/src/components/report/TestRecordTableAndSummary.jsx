import React from 'react';
import { Card, StatusPill } from '../shared';

export const TestRecordTable = ({ records }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left border-collapse">
      <thead>
        <tr className="border-b-2 border-[var(--color-border)]">
          <th className="py-3 px-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider whitespace-nowrap">ID / Ref</th>
          <th className="py-3 px-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider min-w-[200px]">Test Description</th>
          <th className="py-3 px-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">Logged Result</th>
          <th className="py-3 px-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">Timestamp</th>
          <th className="py-3 px-4 text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">Status</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-[var(--color-border)]">
        {records.map((row) => (
          <tr key={row.id} className="hover:bg-[var(--color-surface-sunken)] transition-colors group">
            <td className="py-3 px-4">
              <div className="text-xs font-mono text-[var(--color-text-primary)]">{row.id}</div>
              <div className="text-xs text-[var(--color-text-muted)]">{row.ref}</div>
            </td>
            <td className="py-3 px-4 text-sm font-medium text-[var(--color-text-primary)]">{row.name}</td>
            <td className="py-3 px-4">
              <span className="font-mono text-sm bg-[var(--color-surface)] border border-[var(--color-border)] px-2 py-0.5 rounded">
                {row.result}
              </span>
            </td>
            <td className="py-3 px-4 text-xs font-mono text-[var(--color-text-secondary)]">{row.time}</td>
            <td className="py-3 px-4">
              <StatusPill status={row.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const NonConformanceSummary = ({ failures }) => (
  <div className="mt-8">
    <h3 className="text-lg font-display font-semibold mb-4 text-[var(--color-text-primary)]">Non-Conformance Impact Summary</h3>
    {failures.length === 0 ? (
      <div className="p-4 bg-[var(--color-surface-sunken)] rounded-lg text-sm text-[var(--color-text-muted)] italic">
        No active non-conformances detected in current report.
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {failures.map(f => (
          <Card key={f.id} className="p-4 border-l-4 border-l-[var(--color-risk-critical)]">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-mono font-medium text-[var(--color-text-secondary)]">{f.id}</span>
              <span className="text-xs font-medium bg-[#FFF4F2] text-[#8C1D18] px-2 py-0.5 rounded border border-[#F9DEDC]">
                Schedule Impact: Critical Path Linked
              </span>
            </div>
            <h4 className="text-sm font-semibold mb-1 text-[var(--color-text-primary)]">{f.name}</h4>
            <p className="text-sm text-[var(--color-text-secondary)]">
              {f.nc_reason || 'Linked to Module A risk engine. RFI generated.'}
            </p>
          </Card>
        ))}
      </div>
    )}
  </div>
);
