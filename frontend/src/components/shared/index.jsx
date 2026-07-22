import React from 'react';
import { AlertCircle, CheckCircle, Clock, Info, ShieldAlert } from 'lucide-react';

// SeverityBadge — colored pill + label
export const SeverityBadge = ({ level = 'low' }) => {
  const colors = {
    critical: 'bg-[var(--color-risk-critical)] text-white',
    high: 'bg-[var(--color-risk-high)] text-white',
    medium: 'bg-[var(--color-risk-medium)] text-white',
    low: 'bg-[var(--color-risk-low)] text-white'
  };
  
  const labels = {
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low'
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors[level] || colors.low}`}>
      {labels[level] || 'Low'}
    </span>
  );
};

// LeadTimeTag — e.g. "18 days ahead"
export const LeadTimeTag = ({ days }) => {
  if (days === undefined) return null;
  
  return (
    <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--color-text-secondary)]">
      <Clock size={12} />
      {days} {days === 1 ? 'day' : 'days'} ahead
    </span>
  );
};

// StatusPill — Pass / Fail / Pending / Non-conformance
export const StatusPill = ({ status = 'pending' }) => {
  const styles = {
    pass: { bg: 'bg-[var(--color-status-pass)]', text: 'text-white', icon: CheckCircle, label: 'Pass' },
    fail: { bg: 'bg-[var(--color-status-fail)]', text: 'text-white', icon: AlertCircle, label: 'Fail' },
    nonconformance: { bg: 'bg-[var(--color-status-fail)]', text: 'text-white', icon: ShieldAlert, label: 'Non-conformance' },
    pending: { bg: 'bg-[var(--color-status-pending)]', text: 'text-white', icon: Clock, label: 'Pending' }
  };
  
  const config = styles[status] || styles.pending;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      <Icon size={12} />
      {config.label}
    </span>
  );
};

// MetricCard — big number + label + optional delta
export const MetricCard = ({ value, label, delta, deltaType = 'neutral' }) => {
  const deltaColors = {
    positive: 'text-[var(--color-status-pass)]',
    negative: 'text-[var(--color-status-fail)]',
    neutral: 'text-[var(--color-text-secondary)]'
  };

  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-6 shadow-sm">
      <div className="flex flex-col gap-1">
        <span className="text-sm text-[var(--color-text-secondary)]">{label}</span>
        <div className="flex items-baseline gap-3">
          <span className="text-3xl font-display font-semibold">{value}</span>
          {delta && (
            <span className={`text-sm font-medium ${deltaColors[deltaType]}`}>
              {delta}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

// EmptyState — icon + one-line explanation + one action
export const EmptyState = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center p-8 text-center bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg">
    <div className="text-[var(--color-text-muted)] mb-3">
      <CheckCircle size={32} />
    </div>
    <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-1">{title}</h3>
    <p className="text-sm text-[var(--color-text-secondary)] mb-4 max-w-md">{description}</p>
    {action && (
      <button 
        onClick={action.onClick}
        className="px-4 py-2 bg-[var(--color-surface-sunken)] hover:bg-[var(--color-border)] text-[var(--color-text-primary)] text-sm font-medium rounded-lg transition-colors border border-[var(--color-border)]"
      >
        {action.label}
      </button>
    )}
  </div>
);

// Card wrapper for layout consistency
export const Card = ({ children, className = '' }) => (
  <div className={`bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg shadow-[0_1px_2px_rgba(42,36,28,0.06),0_2px_8px_rgba(42,36,28,0.04)] ${className}`}>
    {children}
  </div>
);
