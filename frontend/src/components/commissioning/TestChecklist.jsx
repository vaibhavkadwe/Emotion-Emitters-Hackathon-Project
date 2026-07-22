import React from 'react';
import { StatusPill } from '../shared';

export const TestChecklist = ({ tests, currentIndex, onJump }) => {
  return (
    <div className="flex flex-col h-[500px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl w-full shadow-sm overflow-hidden">
      <div className="p-4 border-b border-[var(--color-border)] flex items-center justify-between bg-[var(--color-surface-sunken)]">
        <h3 className="font-semibold text-sm text-[var(--color-text-primary)]">QA/QC Procedures Checklist</h3>
        <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
          {tests.filter(t => t.status !== 'pending').length} / {tests.length} Done
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {tests.map((test, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={test.id}
              onClick={() => onJump(idx)}
              className={`w-full text-left p-3 rounded-lg flex items-start gap-3 transition-colors outline-none ${
                isActive 
                  ? 'bg-[var(--color-accent-soft)] border border-[var(--color-accent)]/40 text-[var(--color-text-primary)]' 
                  : 'hover:bg-[var(--color-surface-sunken)] border border-transparent text-[var(--color-text-secondary)]'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {test.status === 'pending' ? (
                  <div className={`w-4 h-4 rounded-full border-2 ${isActive ? 'border-[var(--color-accent)]' : 'border-[var(--color-text-muted)]'}`} />
                ) : (
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${test.status === 'pass' ? 'bg-[var(--color-status-pass)]' : 'bg-[var(--color-status-fail)]'}`}>
                    <CheckIcon />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-mono text-[var(--color-text-secondary)] mb-0.5">
                  {test.id} · <span className="text-[var(--color-accent)] font-medium">{test.reference}</span>
                </div>
                <div className={`text-sm truncate ${isActive ? 'font-semibold text-[var(--color-text-primary)]' : 'font-medium text-[var(--color-text-secondary)]'}`}>
                  {test.name}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-2.5 h-2.5">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);
