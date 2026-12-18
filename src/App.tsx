import React, { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { AcademicJourneyPage } from './pages/AcademicJourneyPage';
import { AssignmentsPage } from './pages/AssignmentsPage';
import { CoursesPage } from './pages/CoursesPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProgressPage } from './pages/ProgressPage';
import { SchedulePage } from './pages/SchedulePage';
import { SettingsPage } from './pages/SettingsPage';
import { StudyPlannerPage } from './pages/StudyPlannerPage';
import { PlannerProvider } from './store/plannerStore';
import type { NavPage } from './types/planner';

const VALID_PAGES: NavPage[] = [
  'dashboard',
  'schedule',
  'courses',
  'assignments',
  'study',
  'journey',
  'progress',
  'settings',
];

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
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="max-w-md w-full pastel-card rounded-3xl p-6 text-center space-y-3">
            <h1 className="font-display text-xl font-extrabold text-[#211D33]">
              Terjadi kendala tampilan
            </h1>
            <p className="text-xs text-[#6E6887]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-2xl bg-[#7C5CFA] text-white text-xs font-bold cursor-pointer"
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
      case 'schedule':
        return <SchedulePage />;
      case 'courses':
        return <CoursesPage />;
      case 'assignments':
        return <AssignmentsPage />;
      case 'study':
        return <StudyPlannerPage />;
      case 'journey':
        return <AcademicJourneyPage />;
      case 'progress':
        return <ProgressPage />;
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
