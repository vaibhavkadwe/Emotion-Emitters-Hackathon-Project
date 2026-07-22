import React from 'react';
import { Outlet } from 'react-router-dom';
import { Shield, ClipboardCheck, FileText, CheckCircle2 } from 'lucide-react';

export const TopNav = ({ projectName = "Mumbai DC-1 — 30MW Build", lastSynced = "Just now" }) => (
  <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 md:px-6 shadow-sm">
    <div className="flex items-center gap-2 font-display font-semibold">
      <Shield className="h-5 w-5 text-[var(--color-accent)]" />
      <span className="text-lg">PathSentinel</span>
      <span className="ml-2 hidden text-sm font-normal text-[var(--color-text-secondary)] md:inline-block">
        / {projectName}
      </span>
    </div>
    
    <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)] bg-[var(--color-surface-sunken)] px-3 py-1.5 rounded-full border border-[var(--color-border)]" role="status">
      <CheckCircle2 size={14} className="text-[var(--color-status-pass)]" />
      FastAPI Connected ({lastSynced})
    </div>
  </header>
);

export const Sidebar = () => {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navItems = [
    { sectionId: "risk-engine", icon: Shield, label: "1. Risk Engine" },
    { sectionId: "commissioning-console", icon: ClipboardCheck, label: "2. QA Console" },
    { sectionId: "as-commissioned-report", icon: FileText, label: "3. QA Package" }
  ];

  return (
    <nav className="fixed bottom-0 z-20 flex h-16 w-full border-t border-[var(--color-border)] bg-[var(--color-surface)] md:relative md:h-[calc(100vh-3.5rem)] md:w-64 md:flex-col md:border-r md:border-t-0 md:pt-4">
      <div className="px-4 pb-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] hidden md:block">
        Command Center
      </div>
      <ul className="flex w-full items-center justify-around px-2 md:flex-col md:items-stretch md:justify-start md:gap-1 md:px-3">
        {navItems.map(({ sectionId, icon: Icon, label }) => (
          <li key={sectionId} className="flex-1 md:flex-none">
            <button
              onClick={() => scrollTo(sectionId)}
              className="w-full flex flex-col items-center justify-center gap-1 py-2 text-xs font-medium md:flex-row md:justify-start md:gap-3 md:rounded-lg md:px-3 md:py-2.5 md:text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-sunken)] hover:text-[var(--color-text-primary)] transition-colors text-left"
            >
              <Icon size={18} className="text-[var(--color-accent)] shrink-0" />
              <span>{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export const AppShell = () => (
  <div className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-text-primary)] font-sans selection:bg-[var(--color-accent-soft)]">
    <TopNav />
    <div className="flex flex-1 flex-col md:flex-row">
      <Sidebar />
      <main className="flex-1 pb-16 md:pb-0 overflow-y-auto">
        <div className="mx-auto max-w-7xl p-4 md:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  </div>
);

export const PageHeader = ({ title, children }) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">{title}</h1>
    {children && <div className="flex items-center gap-3">{children}</div>}
  </div>
);
