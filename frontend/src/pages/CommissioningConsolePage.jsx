import React from 'react';
import { PageHeader } from '../components/layout';
import { TestChecklist } from '../components/commissioning/TestChecklist';
import { ResultLogger } from '../components/commissioning/ResultLogger';
import { useCommissioning } from '../hooks/useCommissioning';

export const CommissioningConsolePage = () => {
  const { tests, currentTest, currentIndex, totalTests, isLoading, logResult, nextTest, jumpToTest } = useCommissioning();

  if (isLoading) {
    return (
      <div className="h-full space-y-6">
        <PageHeader title="Commissioning Console" />
        <div className="animate-pulse space-y-6 max-w-3xl">
          <div className="h-20 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg w-full"></div>
          <div className="h-64 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg w-full"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <PageHeader title="Commissioning Console">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[var(--color-surface-sunken)] border border-[var(--color-border)] rounded-full text-sm font-medium text-[var(--color-text-secondary)]">
          Test {currentIndex + 1} of {totalTests}
        </div>
      </PageHeader>
      
      <div className="relative">
        <TestChecklist 
          tests={tests} 
          currentIndex={currentIndex} 
          onJump={jumpToTest} 
        />
        
        {currentTest && (
          <ResultLogger 
            test={currentTest} 
            onLog={logResult} 
            onNext={nextTest} 
          />
        )}
      </div>
    </div>
  );
};
