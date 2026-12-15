import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import Toast from './Toast';
import { useCareerPilot } from '../context/CareerPilotContext';

const NAV_ITEMS = [
  { to: '/dashboard', icon: 'dashboard', label: 'Overview' },
  { to: '/profile', icon: 'person', label: 'My Career Profile' },
  { to: '/jd-analyzer', icon: 'document_scanner', label: 'Job Description Analyzer' },
  { to: '/skill-gap', icon: 'analytics', label: 'Skill Gap Analysis' },
  { to: '/roadmap', icon: 'route', label: 'Learning Roadmap' },
  { to: '/projects', icon: 'folder_code', label: 'Projects & Evidence' },
  { to: '/compare', icon: 'compare_arrows', label: 'Company Comparison' },
  { to: '/reports', icon: 'description', label: 'Reports' },
  { to: '/career-assistant', icon: 'forum', label: 'Career Assistant' },
  { to: '/interview-coach', icon: 'psychology', label: 'Interview Coach' },
  { to: '/settings', icon: 'settings', label: 'Settings' },
];

export default function WorkspaceLayout({
  title,
  headerAction,
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { studentDisplay, logoutStudent, toastMessage, clearToast } = useCareerPilot();
  const navigate = useNavigate();

  async function handleSignOut() {
    await logoutStudent();
    navigate('/sign-in', { replace: true });
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 bg-surface-container-low border-r border-outline-variant flex-col justify-between min-h-screen no-print">
        <div className="p-gutter-lg flex flex-col gap-gutter-xl">
          <BrandLogo to="/" size={24} />

          <nav aria-label="Student workspace navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? 'flex items-center gap-3 px-3 py-2.5 rounded bg-surface-container text-on-surface font-body text-label-lg border border-outline'
                    : 'flex items-center gap-3 px-3 py-2.5 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-body text-label-lg transition-colors duration-state-change'
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`material-symbols-outlined text-[18px] ${isActive ? 'text-primary' : ''}`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-gutter-lg border-t border-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-label-lg shrink-0">
              {studentDisplay.initials}
            </div>
            <div className="min-w-0">
              <p className="font-body text-label-md text-on-surface truncate">
                {studentDisplay.fullName}
              </p>
              <p className="font-body text-body-sm text-on-surface-variant truncate">
                {studentDisplay.meta}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2 px-3 py-2 rounded border border-outline bg-surface-container text-on-surface-variant hover:text-on-surface hover:border-secondary font-body text-label-md transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              logout
            </span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-outline-variant bg-surface px-gutter-lg flex items-center justify-between gap-gutter-md no-print">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open workspace menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container border border-outline text-on-surface shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                menu
              </span>
            </button>
            <span className="font-title text-title-md text-on-surface truncate">{title}</span>
          </div>
          {headerAction && <div className="flex items-center gap-gutter-sm shrink-0">{headerAction}</div>}
        </header>

        {children}
      </div>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-surface/80"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] bg-surface-container-low border-r border-outline min-h-screen p-gutter-lg flex flex-col justify-between gap-gutter-lg z-10 overflow-y-auto">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between">
                <span className="font-headline text-label-lg text-on-surface">CAREERPILOT</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="text-on-surface-variant hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              <nav aria-label="Mobile workspace navigation" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      isActive
                        ? 'px-3 py-2.5 rounded bg-surface-container text-on-surface font-body text-label-lg'
                        : 'px-3 py-2.5 rounded text-on-surface-variant font-body text-label-lg hover:text-on-surface'
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                handleSignOut();
              }}
              className="flex items-center gap-2 px-3 py-2 rounded border border-outline bg-surface-container text-on-surface-variant hover:text-on-surface font-body text-label-md"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                logout
              </span>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      <Toast message={toastMessage} onClose={clearToast} />
    </div>
  );
}
