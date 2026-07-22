import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Shield, ClipboardCheck, FileText, CheckCircle2 } from 'lucide-react';

export const TopNav = ({ projectName = "Mumbai DC-1", lastSynced = "Just now" }) => (
  <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 shadow-sm">
    <div className="flex items-center gap-3 font-display font-bold text-lg text-[var(--color-text-primary)]">
      <Shield className="h-7 w-7 text-[var(--color-accent)]" />
      <span>PathSentinel</span>
    </div>
    
    <div className="flex items-center gap-4">
        <span className="text-xs font-medium text-[var(--color-text-secondary)]">
          {projectName}
        </span>
        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20" role="status">
        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
        FastAPI Connected
        </div>
    </div>
  </header>
);

export const Sidebar = () => {
  const navItems = [
    { to: "/", icon: Shield, label: "Risk Dashboard" },
    { to: "/commissioning", icon: ClipboardCheck, label: "Commissioning" },
    { to: "/report", icon: FileText, label: "Report" }
  ];

  return (
    <nav className="fixed bottom-0 z-20 flex h-16 w-full border-t border-[var(--color-border)] bg-[var(--color-surface)] md:relative md:h-[calc(100vh-4rem)] md:w-64 md:flex-col md:border-r md:border-t-0 md:pt-4">
      <ul className="flex w-full items-center justify-around px-2 md:flex-col md:items-stretch md:justify-start md:gap-1 md:px-3">
        {navItems.map(({ to, icon: Icon, label }) => (
          <li key={to} className="flex-1 md:flex-none">
            <NavLink
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-2 text-xs font-medium md:flex-row md:justify-start md:gap-3 md:rounded-lg md:px-3 md:py-3 md:text-sm transition-all ${
                  isActive
                    ? 'text-[var(--color-accent)] bg-[var(--color-accent-soft)] border-l-4 border-l-[var(--color-accent)] md:rounded-l-none'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-sunken)] hover:text-[var(--color-text-primary)]'
                }`
              }
            >
              <Icon size={20} className="md:h-5 md:w-5" />
              <span>{label}</span>
            </NavLink>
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
      <main className="flex-1 pb-20 md:pb-0 overflow-y-auto">
        <div className="mx-auto max-w-7xl p-6 md:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  </div>
);

export const PageHeader = ({ title, children }) => (
  <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">{title}</h1>
    {children && <div className="flex items-center gap-3">{children}</div>}
  </div>
);
