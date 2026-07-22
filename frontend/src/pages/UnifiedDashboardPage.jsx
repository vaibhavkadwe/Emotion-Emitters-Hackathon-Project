import React, { useState } from 'react';
import { CriticalPathTimeline } from '../components/dashboard/CriticalPathTimeline';
import { RiskFeed } from '../components/dashboard/RiskFeed';
import { TestChecklist } from '../components/commissioning/TestChecklist';
import { ResultLogger } from '../components/commissioning/ResultLogger';
import { AsCommissionedReport } from '../components/report/AsCommissionedReport';
import { MetricsPanel } from '../components/metrics/MetricsPanel';
import { useDashboard } from '../hooks/useDashboard';
import { useCommissioning } from '../hooks/useCommissioning';
import { useMetrics } from '../hooks/useMetrics';
import { format, differenceInDays } from 'date-fns';
import { Shield, ClipboardCheck, FileText, RefreshCw } from 'lucide-react';

export const UnifiedDashboardPage = () => {
  const { dashboardData, risks, acknowledgedRisks, isLoading: isDashboardLoading, acknowledge, undo, refresh: refreshDashboard } = useDashboard();
  const { tests, currentTest, currentIndex, isLoading: isCommissioningLoading, logResult, nextTest, jumpToTest } = useCommissioning();
  const { metrics, isLoading: isMetricsLoading } = useMetrics();
  const [reportKey, setReportKey] = useState(0);

  const handleLogResult = async (id, resultData) => {
    await logResult(id, resultData);
    // Refresh risk dashboard and force report update
    refreshDashboard();
    setReportKey(prev => prev + 1);
  };

  // Sort risks
  const sortedRisks = [...risks].sort((a, b) => {
    if (a.isCriticalPath !== b.isCriticalPath) return a.isCriticalPath ? -1 : 1;
    const severityScore = { critical: 4, high: 3, medium: 2, low: 1 };
    if (severityScore[a.severity] !== severityScore[b.severity]) {
      return severityScore[b.severity] - severityScore[a.severity];
    }
    return a.leadTimeDays - b.leadTimeDays;
  });

  // Calculate delta finish date
  let projectedFinish = "Calculating...";
  let deltaDays = 0;
  
  if (dashboardData && dashboardData.baseline_finish && dashboardData.projected_finish) {
    const baselineDate = new Date(dashboardData.baseline_finish);
    const projectedDate = new Date(dashboardData.projected_finish);
    projectedFinish = format(projectedDate, 'MMM d, yyyy');
    deltaDays = differenceInDays(projectedDate, baselineDate);
  }

  // Create CPM lookup map
  const cpmTasks = {};
  if (dashboardData && dashboardData.cpm) {
    dashboardData.cpm.forEach(task => {
      cpmTasks[task.task_id] = task;
    });
  }

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-12 pb-12">
      {/* Top Banner Header */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-accent)] uppercase tracking-wider mb-1">
              <Shield size={16} /> Single Unified Command Center
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--color-text-primary)]">
              PathSentinel Prototype
            </h1>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              Predictive Schedule Risk Engine + Commissioning QA Copilot
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 bg-[var(--color-surface-sunken)] p-4 rounded-lg border border-[var(--color-border)]">
            <div className="flex flex-col">
              <span className="text-xs font-medium text-[var(--color-text-secondary)]">Forecast Completion</span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-display font-semibold">
                  {isDashboardLoading ? '...' : projectedFinish}
                </span>
                {!isDashboardLoading && deltaDays > 0 && (
                  <span className="text-xs font-medium text-[var(--color-status-fail)] bg-[#FFF4F2] px-2 py-0.5 rounded border border-[#F9DEDC]">
                    +{deltaDays}d delay
                  </span>
                )}
                {!isDashboardLoading && deltaDays <= 0 && (
                  <span className="text-xs font-medium text-[var(--color-status-pass)] bg-[#EDF4ED] px-2 py-0.5 rounded border border-[#C5E1A5]">
                    On Schedule
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={() => { refreshDashboard(); setReportKey(k => k + 1); }}
              className="p-2 hover:bg-[var(--color-surface)] rounded-lg transition-colors border border-[var(--color-border)] text-[var(--color-text-secondary)]"
              title="Refresh Data"
            >
              <RefreshCw size={16} className={isDashboardLoading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Quick Nav Anchors */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-[var(--color-border)]">
          <button
            onClick={() => scrollToSection('risk-engine')}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)] hover:bg-amber-100 transition-colors"
          >
            <Shield size={14} /> 1. Predictive Risk Engine & Timeline
          </button>
          <button
            onClick={() => scrollToSection('commissioning-console')}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-[var(--color-surface-sunken)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            <ClipboardCheck size={14} /> 2. Commissioning QA Console
          </button>
          <button
            onClick={() => scrollToSection('as-commissioned-report')}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-[var(--color-surface-sunken)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            <FileText size={14} /> 3. As-Commissioned Package
          </button>
        </div>
      </div>

      {/* SECTION 1: Predictive Risk Engine & Critical Path */}
      <section id="risk-engine" className="space-y-6 scroll-mt-20">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <h2 className="text-xl font-display font-bold flex items-center gap-2">
            <Shield className="text-[var(--color-accent)]" size={20} />
            1. Predictive Schedule Risk Engine
          </h2>
          <span className="text-xs text-[var(--color-text-muted)] font-mono">Module A Engine</span>
        </div>

        {/* Impact / Automation Metrics Banner */}
        <MetricsPanel metrics={metrics} isLoading={isMetricsLoading} />

        {/* Critical Path Visualizer */}
        {!isDashboardLoading && dashboardData && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">
              Critical Path Sequence
            </h3>
            <CriticalPathTimeline 
              cpChain={dashboardData.cp_chain} 
              tasks={cpmTasks}
              risks={risks}
            />
          </div>
        )}

        {/* Ranked Risk Feed */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">
              Ranked Critical-Path Threats & AI Mitigations
            </h3>
            <span className="text-xs text-[var(--color-text-secondary)] font-mono">
              {isDashboardLoading ? 'Scanning...' : `${sortedRisks.length} Active Flags`}
            </span>
          </div>
          <RiskFeed 
            risks={sortedRisks} 
            acknowledgedRisks={acknowledgedRisks}
            isLoading={isDashboardLoading}
            onAcknowledge={acknowledge}
            onUndo={undo}
          />
        </div>
      </section>

      {/* SECTION 2: Commissioning QA Console */}
      <section id="commissioning-console" className="space-y-6 scroll-mt-20 pt-6">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <h2 className="text-xl font-display font-bold flex items-center gap-2">
            <ClipboardCheck className="text-[var(--color-accent)]" size={20} />
            2. Commissioning QA Copilot Console
          </h2>
          <span className="text-xs text-[var(--color-text-muted)] font-mono">Module B Execution</span>
        </div>

        {!isCommissioningLoading && tests.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4">
              <TestChecklist
                tests={tests}
                currentIndex={currentIndex}
                onJump={jumpToTest}
              />
            </div>
            <div className="md:col-span-8">
              {currentTest && (
                <ResultLogger
                  test={currentTest}
                  onLog={handleLogResult}
                  onNext={nextTest}
                />
              )}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 3: As-Commissioned Package */}
      <section id="as-commissioned-report" className="space-y-6 scroll-mt-20 pt-6">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <h2 className="text-xl font-display font-bold flex items-center gap-2">
            <FileText className="text-[var(--color-accent)]" size={20} />
            3. As-Commissioned Handover Package
          </h2>
          <span className="text-xs text-[var(--color-text-muted)] font-mono">Module C QA Package</span>
        </div>

        <AsCommissionedReport key={reportKey} />
      </section>
    </div>
  );
};
