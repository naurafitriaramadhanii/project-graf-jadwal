import React, { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { KrsPage } from './pages/KrsPage';
import { SchedulePage } from './pages/SchedulePage';
import { SettingsPage } from './pages/SettingsPage';
import { PlannerProvider } from './store/plannerStore';
import type { NavPage } from './types/planner';

const VALID_PAGES: NavPage[] = ['dashboard', 'krs', 'schedule', 'settings'];

function getInitialPageFromHash(): NavPage {
  const hash = window.location.hash.replace(/^#\/?/, '') as NavPage;
  return VALID_PAGES.includes(hash) ? hash : 'dashboard';
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#EEF5E4]">
          <div className="max-w-md w-full flat-card p-6 text-center space-y-3">
            <h1 className="font-display text-xl font-extrabold text-[#181B18]">
              Terjadi kendala tampilan
            </h1>
            <p className="text-xs text-[#6C766A]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-full bg-[#181B18] text-[#A2CA56] text-xs font-extrabold cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function PlannerShell() {
  const [page, setPage] = useState<NavPage>(getInitialPageFromHash);

  const handleNavigate = (next: NavPage) => {
    setPage(next);
    if (window.location.hash !== `#${next}`) {
      window.history.replaceState(null, '', `#${next}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHashChange = () => setPage(getInitialPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'krs':
        return <KrsPage />;
      case 'schedule':
        return <SchedulePage onNavigate={handleNavigate} />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <Layout currentPage={page} onNavigate={handleNavigate}>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PlannerProvider>
        <PlannerShell />
      </PlannerProvider>
    </ErrorBoundary>
  );
}
