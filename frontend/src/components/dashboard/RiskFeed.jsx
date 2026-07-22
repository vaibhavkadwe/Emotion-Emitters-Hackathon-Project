import React, { useState, useEffect } from 'react';
import { ChevronDown, Check, RotateCcw } from 'lucide-react';
import { Card, SeverityBadge, LeadTimeTag, EmptyState } from '../shared';
import { Highlight } from '../ui/Highlight';

const MitigationOption = ({ option, selected, onSelect }) => (
  <button 
    onClick={onSelect}
    className={`w-full flex items-center justify-between p-3 text-left border rounded-lg transition-colors focus-visible ${
      selected 
        ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]' 
        : 'border-[var(--color-border)] hover:bg-[var(--color-surface-sunken)]'
    }`}
  >
    <div className="flex items-center gap-3">
      <div className={`flex-shrink-0 w-4 h-4 rounded-full border flex items-center justify-center ${
        selected ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white' : 'border-[var(--color-text-muted)]'
      }`}>
        {selected && <Check size={10} strokeWidth={3} />}
      </div>
      <span className="text-sm font-medium text-[var(--color-text-primary)]">{option.description}</span>
    </div>
    <div className="flex gap-2">
      <span className="inline-flex px-2 py-0.5 rounded text-xs font-mono bg-[var(--color-surface)] border border-[var(--color-border)]">
        {option.dayImpact}
      </span>
      <span className="inline-flex px-2 py-0.5 rounded text-xs font-mono bg-[var(--color-surface)] border border-[var(--color-border)]">
        {option.costImpact}
      </span>
    </div>
  </button>
);

const RiskCard = ({ risk, onAcknowledge }) => {
  const [expanded, setExpanded] = useState(risk.severity === 'critical' || risk.severity === 'high');
  const [selectedOptionId, setSelectedOptionId] = useState(
    risk.mitigationOptions.find(o => o.active)?.id || risk.mitigationOptions[0]?.id
  );

  return (
    <Highlight trigger={risk.severity === 'critical'}>
    <Card className="overflow-hidden transition-all duration-200">
      <div 
        className="p-4 md:p-5 flex items-start gap-4 cursor-pointer hover:bg-[var(--color-surface-sunken)] transition-colors focus-visible outline-none"
        onClick={() => setExpanded(!expanded)}
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpanded(!expanded); } }}
      >
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">{risk.source}</span>
            <span className="text-xs text-[var(--color-border)]">•</span>
            <span className="text-xs font-mono text-[var(--color-text-muted)]">{risk.id}</span>
          </div>
          <h3 className="text-base font-medium text-[var(--color-text-primary)] leading-tight mb-2">
            {risk.title}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <SeverityBadge level={risk.severity} />
            {risk.leadTimeDays && <LeadTimeTag days={risk.leadTimeDays} />}
            {risk.isCriticalPath && (
              <span className="text-xs font-medium text-[var(--color-risk-critical)] bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
                Critical Path
              </span>
            )}
          </div>
        </div>
        <div className="flex-shrink-0 pt-1">
          <ChevronDown size={20} className={`text-[var(--color-text-muted)] transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
        </div>
      </div>

      {expanded && risk.mitigationOptions && risk.mitigationOptions.length > 0 && (
        <div className="border-t border-[var(--color-border)] p-4 md:p-5 bg-[var(--color-surface-sunken)] bg-opacity-50">
          <div className="text-sm font-medium text-[var(--color-text-secondary)] mb-3">Proposed Mitigations</div>
          <div className="space-y-2 mb-4">
            {risk.mitigationOptions.map(opt => (
              <MitigationOption 
                key={opt.id} 
                option={opt} 
                selected={selectedOptionId === opt.id}
                onSelect={() => setSelectedOptionId(opt.id)}
              />
            ))}
          </div>
          <div className="flex justify-end">
            <button 
              onClick={() => onAcknowledge(risk.id, selectedOptionId)}
              className="px-4 py-2 bg-[var(--color-accent)] hover:bg-[#9c5617] text-white text-sm font-medium rounded-lg shadow-sm transition-colors focus-visible"
            >
              Acknowledge & Act
            </button>
          </div>
        </div>
      )}
    </Card>
    </Highlight>
  );
};

const AcknowledgedRiskCard = ({ risk, onUndo }) => (
  <div className="flex items-center justify-between p-3 border border-[var(--color-border)] rounded-lg bg-[var(--color-surface-sunken)] opacity-60 hover:opacity-100 transition-opacity">
    <div className="flex items-center gap-3 min-w-0">
      <Check size={16} className="text-[var(--color-status-pass)] flex-shrink-0" />
      <span className="text-sm text-[var(--color-text-secondary)] truncate">
        Acknowledged: {risk.title}
      </span>
    </div>
    <button 
      onClick={() => onUndo(risk.id)}
      className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-border)] rounded transition-colors"
      aria-label="Undo acknowledgement"
    >
      <RotateCcw size={16} />
    </button>
  </div>
);

export const RiskFeed = ({ risks, acknowledgedRisks, isLoading, onAcknowledge, onUndo }) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <Card key={i} className="p-5 animate-pulse">
            <div className="h-4 bg-[var(--color-surface-sunken)] rounded w-1/4 mb-3"></div>
            <div className="h-5 bg-[var(--color-surface-sunken)] rounded w-3/4 mb-4"></div>
            <div className="flex gap-2">
              <div className="h-6 bg-[var(--color-surface-sunken)] rounded w-16"></div>
              <div className="h-6 bg-[var(--color-surface-sunken)] rounded w-24"></div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {risks.length === 0 ? (
        <EmptyState 
          title="No active risks on the critical path."
          description="All clear as of this morning's sync. The schedule is holding steady."
        />
      ) : (
        <div className="space-y-4" aria-live="polite">
          {risks.map(risk => (
            <RiskCard key={risk.id} risk={risk} onAcknowledge={onAcknowledge} />
          ))}
        </div>
      )}

      {acknowledgedRisks.length > 0 && (
        <div className="mt-8 pt-6 border-t border-[var(--color-border)]">
          <h4 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-4">
            Recently Acknowledged
          </h4>
          <div className="space-y-2">
            {acknowledgedRisks.map(risk => (
              <AcknowledgedRiskCard key={risk.id} risk={risk} onUndo={onUndo} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
