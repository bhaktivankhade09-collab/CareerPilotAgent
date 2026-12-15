import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export default function AuthLayout({ asideTitle, asideDescription, asideGraphic, children }) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface text-on-surface">
      <main className="lg:col-span-6 flex flex-col justify-between px-gutter-lg py-gutter-xl sm:px-12 lg:px-16">
        <header className="flex items-center justify-between">
          <BrandLogo to="/" size={26} />
          <Link
            to="/"
            className="font-body text-body-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
          >
            Back to Home
          </Link>
        </header>

        <div className="w-full max-w-md mx-auto my-12 flex flex-col gap-gutter-lg">
          {children}
        </div>

        <div className="text-center lg:text-left font-body text-body-sm text-on-surface-variant">
          Student Career Intelligence Platform
        </div>
      </main>

      <aside className="hidden lg:flex lg:col-span-6 bg-surface-container-low border-l border-outline-variant flex-col justify-between p-16 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="font-mono text-mono-sm text-on-surface-variant">CAREER INTELLIGENCE</span>
        </div>

        <div className="my-auto flex flex-col items-center justify-center z-10">
          {asideGraphic}
        </div>

        <div className="flex flex-col gap-gutter-xs z-10 max-w-md">
          <p className="font-title text-title-lg text-on-surface">{asideTitle}</p>
          <p className="font-body text-body-sm text-on-surface-variant">{asideDescription}</p>
        </div>
      </aside>
    </div>
  );
}
