import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';

export default function TermsPage() {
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
          Terms and Conditions
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          By creating a CareerPilot student account, you agree to use the platform for personal
          career preparation and skill-gap analysis.
        </p>

        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg text-on-surface">
            1. Advisory Nature of Roadmaps &amp; Analysis
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Skill-gap rankings, requirement coverage summaries, and learning roadmaps are
            decision-support tools derived from job descriptions you supply and do not guarantee
            employment or interview outcomes.
          </p>
        </section>

        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg text-on-surface">2. Student-Only Accounts</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            CareerPilot accounts are intended exclusively for individual students managing their own
            learning and career preparation.
          </p>
        </section>

        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg text-on-surface">3. User-Submitted Content</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            You retain ownership of your project descriptions, study notes, and uploaded career data.
          </p>
        </section>
      </main>

      <footer className="border-t border-outline-variant bg-surface-container-low">
        <div className="max-w-4xl mx-auto px-gutter-lg py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md text-body-sm text-on-surface-variant">
          <span>CAREERPILOT Student Workspace</span>
          <div className="flex items-center gap-gutter-lg">
            <Link to="/privacy-policy" className="hover:text-on-surface">
              Privacy Policy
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
