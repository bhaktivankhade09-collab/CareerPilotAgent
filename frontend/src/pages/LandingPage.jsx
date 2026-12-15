import { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import SkillGraphCanvas from '../components/SkillGraphCanvas';
import { useCareerPilot } from '../context/CareerPilotContext';

const WORKFLOW_STEPS = [
  {
    step: 'STEP 01',
    icon: 'explore',
    title: 'Choose Your Career',
    description:
      'Select a target engineering role such as AI/ML Engineer, Data Analyst, or Full Stack Developer.',
  },
  {
    step: 'STEP 02',
    icon: 'checklist',
    title: 'Assess Your Skills',
    description:
      'Log your current proficiency levels and separate self-reported skills from project-backed evidence.',
  },
  {
    step: 'STEP 03',
    icon: 'document_scanner',
    title: 'Analyze Real Job Descriptions',
    description:
      'Paste actual company postings to extract mandatory, preferred, and tooling requirements.',
  },
  {
    step: 'STEP 04',
    icon: 'analytics',
    title: 'Discover Your Skill Gaps',
    description:
      'Review transparent priority rankings based on job frequency, proficiency delta, and criticality.',
  },
  {
    step: 'STEP 05',
    icon: 'route',
    title: 'Follow Your Personalized Roadmap',
    description:
      'Work through monthly milestones and weekly tasks calibrated to your available study hours.',
  },
  {
    step: 'STEP 06',
    icon: 'deployed_code',
    title: 'Demonstrate Your Skills',
    description:
      'Build recommended projects, attach repositories, and export your career readiness report.',
  },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { authUser } = useCareerPilot();

  return (
    <div className="bg-surface text-on-surface font-body antialiased selection:bg-primary selection:text-on-primary">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant">
        <div className="max-w-[1320px] mx-auto px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <BrandLogo to="/" size={28} animated />

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-xl">
            <a
              href="#home"
              className="font-body text-label-lg text-on-surface transition-colors duration-state-change hover:text-secondary"
            >
              Home
            </a>
            <a
              href="#how-it-works"
              className="font-body text-label-lg text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
            >
              How It Works
            </a>
            <a
              href="#features"
              className="font-body text-label-lg text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
            >
              Features
            </a>
            <a
              href="#about"
              className="font-body text-label-lg text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
            >
              About
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-gutter-sm">
            {authUser ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-primary text-on-primary font-body text-label-lg transition-colors duration-state-change hover:bg-secondary"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/sign-in"
                  className="inline-flex items-center justify-center px-gutter-md py-2 rounded text-on-surface-variant font-body text-label-lg transition-colors duration-state-change hover:text-on-surface hover:bg-surface-container-low"
                >
                  Sign In
                </Link>
                <Link
                  to="/create-account"
                  className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-primary text-on-primary font-body text-label-lg transition-colors duration-state-change hover:bg-secondary"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container border border-outline text-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-surface-container-low border-t border-outline px-gutter-lg py-gutter-md">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-sm">
              <a
                href="#home"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 font-body text-body-md text-on-surface"
              >
                Home
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 font-body text-body-md text-on-surface-variant"
              >
                How It Works
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 font-body text-body-md text-on-surface-variant"
              >
                Features
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 font-body text-body-md text-on-surface-variant"
              >
                About
              </a>
              <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-sm">
                {authUser ? (
                  <Link
                    to="/dashboard"
                    className="w-full text-center py-2.5 rounded bg-primary text-on-primary font-body text-label-lg"
                  >
                    Open Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/sign-in"
                      className="w-full text-center py-2.5 rounded bg-surface-container border border-outline text-on-surface font-body text-label-lg"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/create-account"
                      className="w-full text-center py-2.5 rounded bg-primary text-on-primary font-body text-label-lg"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section id="home" className="relative overflow-hidden border-b border-outline-variant">
          <div className="max-w-[1320px] mx-auto px-gutter-lg py-16 md:py-24 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center min-h-[78vh]">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg z-10">
              <h1 className="hero-enter font-headline text-display-xl-mobile md:text-display-xl text-on-surface uppercase tracking-tight text-balance">
                KNOW WHAT THE INDUSTRY EXPECTS.
              </h1>
              <p className="hero-enter-delay-1 font-body text-body-lg text-on-surface-variant max-w-xl text-pretty">
                Compare your skills with real job requirements, identify what you&apos;re missing, and
                build a learning roadmap based on the career you want.
              </p>
              <div className="hero-enter-delay-2 flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
                <Link
                  to={authUser ? '/dashboard' : '/create-account'}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded bg-primary text-on-primary font-body text-label-lg transition-colors duration-state-change hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                >
                  {authUser ? 'Open My Workspace' : 'Build My Career Profile'}
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded bg-surface-container border border-outline text-on-surface font-body text-label-lg transition-colors duration-state-change hover:bg-surface-container-high hover:border-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Explore How It Works
                </a>
              </div>
            </div>

            {/* Abstract 3D Skill Network Visual */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="w-full max-w-[480px] aspect-square relative rounded-lg bg-surface-container-low border border-outline-variant overflow-hidden">
                <SkillGraphCanvas />
                <div className="absolute bottom-gutter-md left-gutter-md right-gutter-md flex items-center justify-between text-on-surface-variant pointer-events-none">
                  <span className="font-mono text-mono-sm text-secondary">SKILL-GRAPH ENGINE</span>
                  <span className="font-mono text-mono-sm">LIVE TOPOLOGY</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* A. Problem Section */}
        <section id="about" className="border-b border-outline-variant bg-surface-container-low">
          <div className="max-w-[1320px] mx-auto px-gutter-lg py-20 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
            <div className="lg:col-span-5 flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-lg text-on-surface uppercase text-balance">
                YOUR TARGET ROLE HAS REQUIREMENTS. DO YOU KNOW WHERE YOU STAND?
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-md">
                Engineering students often know what courses they have completed, yet remain
                uncertain whether their actual skills match what hiring teams ask for in production
                roles.
              </p>
            </div>

            <div className="lg:col-span-7 flex flex-col divide-y divide-outline">
              <div className="pb-gutter-lg grid grid-cols-1 sm:grid-cols-12 gap-gutter-md items-center">
                <span className="sm:col-span-3 font-mono text-mono-md text-secondary">
                  01 / EXPECTATIONS
                </span>
                <div className="sm:col-span-9 flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-lg text-on-surface">
                    Unclear industry expectations
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Job descriptions vary wildly across companies, hiding which core technical
                    competencies are truly mandatory.
                  </p>
                </div>
              </div>

              <div className="py-gutter-lg grid grid-cols-1 sm:grid-cols-12 gap-gutter-md items-center">
                <span className="sm:col-span-3 font-mono text-mono-md text-secondary">
                  02 / BLIND SPOTS
                </span>
                <div className="sm:col-span-9 flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Invisible skill gaps</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Self-assessed familiarity with a language or tool rarely reflects the depth
                    expected in technical interviews.
                  </p>
                </div>
              </div>

              <div className="pt-gutter-lg grid grid-cols-1 sm:grid-cols-12 gap-gutter-md items-center">
                <span className="sm:col-span-3 font-mono text-mono-md text-secondary">
                  03 / EXECUTION
                </span>
                <div className="sm:col-span-9 flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-lg text-on-surface">
                    No structured preparation strategy
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Without prioritized milestones tied to real role gaps, study hours get spent on
                    low-impact tutorials.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* B. How It Works */}
        <section id="how-it-works" className="border-b border-outline-variant">
          <div className="max-w-[1320px] mx-auto px-gutter-lg py-20 md:py-24 flex flex-col gap-gutter-xl">
            <div className="max-w-2xl flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-secondary uppercase tracking-wider">
                Workflow Architecture
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                Six steps from coursework to role readiness
              </h2>
            </div>

            <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
              {WORKFLOW_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-secondary">{item.step}</span>
                    <span
                      className="material-symbols-outlined text-[20px] text-primary"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* C. Job Description Intelligence Preview */}
        <section id="features" className="border-b border-outline-variant bg-surface-container-low">
          <div className="max-w-[1320px] mx-auto px-gutter-lg py-20 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-5 flex flex-col gap-gutter-md">
              <span className="font-mono text-mono-sm text-secondary uppercase tracking-wider">
                Job Description Intelligence
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                Extract structured requirements from real postings
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Paste any engineering job description. CareerPilot separates mandatory technical
                skills from preferred tools, programming languages, experience expectations, and
                soft skills. Edit any extracted item before saving and comparing across companies.
              </p>
            </div>

            <div className="lg:col-span-7 bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
                <span className="font-label text-label-md text-on-surface">
                  Structured Requirement Extraction
                </span>
                <span className="font-mono text-mono-sm text-secondary">Editable Output</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-md text-on-surface">
                    Mandatory Technical Skills
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-1 rounded bg-primary-container text-on-primary-container font-label text-label-sm">
                      SQL
                    </span>
                    <span className="px-2 py-1 rounded bg-primary-container text-on-primary-container font-label text-label-sm">
                      Python
                    </span>
                    <span className="px-2 py-1 rounded bg-primary-container text-on-primary-container font-label text-label-sm">
                      Data Modeling
                    </span>
                  </div>
                </div>

                <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-md text-on-surface">
                    Preferred Technical Skills
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-1 rounded bg-surface-container-high text-on-surface-variant font-label text-label-sm">
                      dbt
                    </span>
                    <span className="px-2 py-1 rounded bg-surface-container-high text-on-surface-variant font-label text-label-sm">
                      Airflow
                    </span>
                    <span className="px-2 py-1 rounded bg-surface-container-high text-on-surface-variant font-label text-label-sm">
                      A/B Testing
                    </span>
                  </div>
                </div>

                <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-md text-on-surface">
                    Frameworks &amp; Tools
                  </span>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    PostgreSQL, Pandas, Tableau, Git
                  </p>
                </div>

                <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-md text-on-surface">
                    Qualifications &amp; Soft Skills
                  </span>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    B.Tech / B.E., 0 to 2 years, stakeholder communication
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* D. Explainable Skill-Gap Analysis */}
        <section className="border-b border-outline-variant">
          <div className="max-w-[1320px] mx-auto px-gutter-lg py-20 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-7 bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md order-2 lg:order-1">
              <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
                <span className="font-title text-title-md text-on-surface">
                  Skill Gap Breakdown
                </span>
                <span className="px-2.5 py-1 rounded bg-error-container text-on-error-container font-label text-label-md">
                  Priority: High
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
                  <span className="font-label text-label-sm text-on-surface-variant block mb-1">
                    Skill
                  </span>
                  <span className="font-title text-title-lg text-on-surface">SQL</span>
                </div>
                <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
                  <span className="font-label text-label-sm text-on-surface-variant block mb-1">
                    Classification
                  </span>
                  <span className="font-title text-title-md text-secondary">Mandatory</span>
                </div>
                <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
                  <span className="font-label text-label-sm text-on-surface-variant block mb-1">
                    Evidence Status
                  </span>
                  <span className="font-title text-title-md text-on-surface">Self-Reported</span>
                </div>
              </div>

              <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
                <span className="font-label text-label-md text-on-surface block mb-1">
                  Why this skill matters
                </span>
                <p className="font-body text-body-md text-on-surface-variant">
                  Every skill recommendation traces directly back to mandatory requirements,
                  frequency across your saved job descriptions, and whether project evidence exists.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-gutter-md order-1 lg:order-2">
              <span className="font-mono text-mono-sm text-secondary uppercase tracking-wider">
                Explainable Analysis
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                Transparent priorities, never arbitrary scores
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Every priority rank is calculated from observable signals: how often a skill
                appears across your saved job descriptions, whether it is mandatory or preferred,
                and the gap between your evidenced proficiency and the role expectation.
              </p>
            </div>
          </div>
        </section>

        {/* E. Personalized Roadmap & F. Multi-Company Comparison */}
        <section className="border-b border-outline-variant bg-surface-container-low">
          <div className="max-w-[1320px] mx-auto px-gutter-lg py-20 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl">
            <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-secondary">ADAPTIVE ROADMAP</span>
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  Timeline Calibrated
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-on-surface">
                Personalized Learning Roadmap
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant">
                Adapts dynamically to your existing knowledge, target role, preparation duration,
                available hours, and prerequisite skill dependencies.
              </p>
              <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
                <div className="p-gutter-md rounded bg-surface-container-low border border-outline-variant flex items-center justify-between gap-gutter-md">
                  <div>
                    <span className="font-label text-label-md text-on-surface block">
                      Phase 1: Core Foundations &amp; Querying
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      Topics, practical exercises, and completion criteria
                    </span>
                  </div>
                  <span className="px-2 py-1 rounded bg-primary-container text-on-primary-container font-label text-label-sm">
                    Sequenced
                  </span>
                </div>
                <div className="p-gutter-md rounded bg-surface-container-low border border-outline-variant flex items-center justify-between gap-gutter-md">
                  <div>
                    <span className="font-label text-label-md text-on-surface block">
                      Phase 2: Applied Systems &amp; Portfolio Proof
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      Project milestones tied directly to missing job requirements
                    </span>
                  </div>
                  <span className="px-2 py-1 rounded bg-surface-container-high text-on-surface-variant font-label text-label-sm">
                    Milestone
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-secondary">COMPANY MATRIX</span>
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  Side-by-Side View
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-on-surface">
                Multi-Company Comparison
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant">
                Compare overlapping and unique skills across target companies to focus on
                high-leverage preparation areas first.
              </p>
              <div className="overflow-x-auto border border-outline-variant rounded">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-outline-variant">
                      <th className="px-gutter-md py-2.5 font-label text-label-sm text-on-surface-variant">
                        Skill
                      </th>
                      <th className="px-gutter-md py-2.5 font-label text-label-sm text-on-surface-variant">
                        Company A
                      </th>
                      <th className="px-gutter-md py-2.5 font-label text-label-sm text-on-surface-variant">
                        Company B
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant font-body text-body-sm">
                    <tr>
                      <td className="px-gutter-md py-2.5 text-on-surface">Python &amp; SQL</td>
                      <td className="px-gutter-md py-2.5 text-secondary">Mandatory</td>
                      <td className="px-gutter-md py-2.5 text-secondary">Mandatory</td>
                    </tr>
                    <tr>
                      <td className="px-gutter-md py-2.5 text-on-surface">PyTorch</td>
                      <td className="px-gutter-md py-2.5 text-secondary">Mandatory</td>
                      <td className="px-gutter-md py-2.5 text-on-surface-variant">Preferred</td>
                    </tr>
                    <tr>
                      <td className="px-gutter-md py-2.5 text-on-surface">Docker</td>
                      <td className="px-gutter-md py-2.5 text-on-surface-variant">Preferred</td>
                      <td className="px-gutter-md py-2.5 text-on-surface-variant">Not Listed</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* G. Final CTA */}
        <section className="border-b border-outline-variant">
          <div className="max-w-[1320px] mx-auto px-gutter-lg py-24 md:py-32 flex flex-col items-start gap-gutter-lg">
            <h2 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface uppercase max-w-3xl text-balance">
              STOP GUESSING. START PREPARING.
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant max-w-xl">
              Build a career plan based on the skills employers actually ask for.
            </p>
            <Link
              to={authUser ? '/dashboard' : '/create-account'}
              className="inline-flex items-center justify-center px-gutter-xl py-4 rounded bg-primary text-on-primary font-body text-label-lg transition-colors duration-state-change hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              {authUser ? 'Go to Dashboard' : 'Create Your Career Profile'}
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-low">
        <div className="max-w-[1320px] mx-auto px-gutter-lg py-gutter-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-headline text-label-lg text-on-surface">CAREERPILOT</span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Student Career Intelligence Platform
            </span>
          </div>
          <div className="flex items-center gap-gutter-lg font-body text-body-sm text-on-surface-variant">
            <Link
              to="/privacy-policy"
              className="hover:text-on-surface transition-colors duration-state-change"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="hover:text-on-surface transition-colors duration-state-change"
            >
              Terms and Conditions
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
