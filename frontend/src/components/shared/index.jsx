import React from 'react';
import { AlertCircle, CheckCircle, Clock, Info, ShieldAlert } from 'lucide-react';

export const SeverityBadge = ({ level = 'low' }) => {
  const colors = {
    critical: 'bg-red-500/20 text-red-400 border border-red-500/30',
    high: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
    medium: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
    low: 'bg-lime-500/20 text-lime-400 border border-lime-500/30'
  };
  
  const labels = {
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low'
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors[level] || colors.low}`}>
      {labels[level] || 'Low'}
    </span>
  );
};

export const LeadTimeTag = ({ days }) => {
  if (days === undefined) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--color-text-secondary)]">
      <Clock size={12} />
      {days} {days === 1 ? 'day' : 'days'} lead
    </span>
  );
};

export const StatusPill = ({ status = 'pending' }) => {
  const styles = {
    pass: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30', icon: CheckCircle, label: 'Pass' },
    fail: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30', icon: AlertCircle, label: 'Fail' },
    nonconformance: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30', icon: ShieldAlert, label: 'Non-conformance' },
    pending: { bg: 'bg-slate-500/20', text: 'text-slate-400', border: 'border-slate-500/30', icon: Clock, label: 'Pending' }
  };
  
  const config = styles[status] || styles.pending;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}>
      <Icon size={12} />
      {config.label}
    </span>
  );
};

export const MetricCard = ({ value, label, delta, deltaType = 'neutral', color = 'amber' }) => {
  const colors = {
    amber: 'border-t-amber-500',
    blue: 'border-t-blue-500',
    green: 'border-t-emerald-500',
    purple: 'border-t-purple-500'
  };

  return (
    <div className={`bg-[var(--color-surface)] border border-[var(--color-border)] border-t-4 ${colors[color]} rounded-lg p-6 shadow-lg`}>
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-[var(--color-text-secondary)]">{label}</span>
        <div className="flex items-baseline gap-3">
          <span className="text-4xl font-display font-bold text-[var(--color-text-primary)]">{value}</span>
        </div>
      </div>
    </div>
  );
};

export const EmptyState = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center p-8 text-center bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg">
    <div className="text-[var(--color-text-muted)] mb-3">
      <CheckCircle size={32} />
    </div>
    <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-1">{title}</h3>
    <p className="text-sm text-[var(--color-text-secondary)] mb-4 max-w-md">{description}</p>
  </div>
);

export const Card = ({ children, className = '' }) => (
  <div className={`bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg shadow-sm ${className}`}>
    {children}
  </div>
);
