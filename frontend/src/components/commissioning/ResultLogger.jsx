import React, { useState, useEffect } from 'react';
import { ShieldAlert, ArrowRight } from 'lucide-react';
import { Card, StatusPill } from '../shared';

export const NonConformanceBanner = ({ duration, reason }) => (
  <div className="mt-6 p-4 rounded-lg bg-[#FFF4F2] border border-[#F9DEDC] flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
    <ShieldAlert className="text-[var(--color-risk-critical)] shrink-0 mt-0.5" size={20} />
    <div>
      <h4 className="font-semibold text-[#8C1D18] mb-1">Non-conformance Logged</h4>
      {reason && <p className="text-sm font-medium text-[#8C1D18] mb-1">{reason}</p>}
      <p className="text-sm text-[#8C1D18] mb-3">
        Sent to PathSentinel risk engine. Estimated schedule impact: <strong>{duration}</strong>.
      </p>
      <div className="flex gap-3">
        <button className="text-xs font-semibold text-[var(--color-risk-critical)] hover:underline">
          View generated RFI
        </button>
        <span className="text-[#F9DEDC]">|</span>
        <button className="text-xs font-semibold text-[var(--color-risk-critical)] hover:underline">
          Override with PM approval
        </button>
      </div>
    </div>
  </div>
);

export const ResultLogger = ({ test, onLog, onNext }) => {
  const [value, setValue] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset local state when test changes
  useEffect(() => {
    setValue(test.result || '');
    setNotes(test.notes || '');
    setIsSubmitting(false);
  }, [test.id, test.result, test.notes]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!value) return;
    
    setIsSubmitting(true);
    await onLog(test.id, { value, notes });
    setIsSubmitting(false);
  };

  const isComplete = test.status !== 'pending';
  const isFailed = test.status === 'nonconformance';

  return (
    <Card className="p-4 md:p-6">
      
      {/* Step Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex px-2 py-0.5 rounded text-xs font-mono bg-[var(--color-surface-sunken)] border border-[var(--color-border)] text-[var(--color-text-secondary)] mb-2">
            {test.reference}
          </span>
          <h2 className="text-xl font-display font-semibold text-[var(--color-text-primary)]">{test.name}</h2>
        </div>
        {isComplete && <StatusPill status={test.status} />}
      </div>

      {/* Acceptance Criteria */}
      <div className="bg-[var(--color-surface-sunken)] border-l-4 border-l-[var(--color-accent)] p-4 mb-8 rounded-r-lg">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-1">Acceptance Criteria</h3>
        <p className="text-base text-[var(--color-text-primary)]">{test.criteria}</p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-3">
            Recorded Result
          </label>
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={isComplete || isSubmitting}
            className="w-full max-w-md px-4 py-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent disabled:opacity-50 disabled:bg-[var(--color-surface-sunken)] text-lg"
            placeholder="Enter test result (e.g. 'PASS', '11.5s', 'Failed - leak detected')"
          />
        </div>

        <div>
          <label htmlFor="test-notes" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            Observations <span className="font-normal text-[var(--color-text-muted)]">(We'll check this against the criteria)</span>
          </label>
          <textarea
            id="test-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={isComplete || isSubmitting}
            rows={3}
            className="w-full p-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent disabled:opacity-50 disabled:bg-[var(--color-surface-sunken)] text-sm"
            placeholder="Describe any deviations, environmental factors, or anomalies..."
          />
        </div>

        {!isComplete ? (
          <button
            type="submit"
            disabled={!value || isSubmitting}
            className="w-full sm:w-auto px-6 py-3 bg-[var(--color-accent)] hover:bg-[#9c5617] disabled:bg-[var(--color-text-muted)] text-white font-medium rounded-lg transition-colors focus-visible"
          >
            {isSubmitting ? 'Logging...' : 'Log Result'}
          </button>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 border-t border-[var(--color-border)]">
            <button
              type="button"
              onClick={onNext}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-[var(--color-surface-sunken)] hover:bg-[var(--color-border)] text-[var(--color-text-primary)] border border-[var(--color-border)] font-medium rounded-lg transition-colors"
            >
              Continue to next test <ArrowRight size={18} />
            </button>
          </div>
        )}
      </form>

      {/* Conditional Failure Banner */}
      {isComplete && isFailed && (
        <div aria-live="polite">
          <NonConformanceBanner 
            duration="+1-3 days" 
            reason={test.nc_reason}
          />
        </div>
      )}
    </Card>
  );
};
