import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-surface text-on-surface font-body antialiased min-h-screen flex flex-col">
      <header className="border-b border-outline-variant bg-surface">
        <div className="max-w-4xl mx-auto px-gutter-lg h-16 flex items-center justify-between">
          <BrandLogo to="/" size={24} />
          <Link to="/" className="font-body text-body-sm text-secondary hover:underline">
            Back to Home
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-lg py-16 flex flex-col gap-gutter-lg">
        <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-on-surface">
          Privacy Policy
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          CareerPilot AI collects only the student profile, skill inventory, job description text,
          and project link information you explicitly provide to generate your career readiness
          analysis.
        </p>

        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg text-on-surface">1. Data Collected</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Account credentials (managed via Firebase Authentication), academic details, target
            career roles, self-reported skills, saved job descriptions, generated learning roadmaps,
            and submitted project repository URLs.
          </p>
        </section>

        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg text-on-surface">2. Student-Only Access</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Your workspace data is isolated to your authenticated student account. CareerPilot does
            not provide college administrator dashboards, faculty tracking portals, or institutional
            access to your personal records.
          </p>
        </section>

        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg text-on-surface">3. AI Processing &amp; Security</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Job descriptions and roadmap generation inputs are processed through authenticated
            server-side endpoints. Your personal workspace records are protected by Firebase
            Authentication and strict per-user database rules.
          </p>
        </section>

        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg text-on-surface">4. Account Deletion</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            You may permanently delete your account and associated workspace records at any time from
            Settings.
          </p>
        </section>
      </main>

      <footer className="border-t border-outline-variant bg-surface-container-low">
        <div className="max-w-4xl mx-auto px-gutter-lg py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md text-body-sm text-on-surface-variant">
          <span>CAREERPILOT Student Workspace</span>
          <div className="flex items-center gap-gutter-lg">
            <Link to="/terms" className="hover:text-on-surface">
              Terms and Conditions
            </Link>
            <Link to="/sign-in" className="hover:text-on-surface">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
