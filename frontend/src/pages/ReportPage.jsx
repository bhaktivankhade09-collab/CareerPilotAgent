import { useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { useCareerPilot } from '../context/CareerPilotContext';

export default function ReportPage() {
  const {
    profile,
    jds,
    projects,
    roadmap,
    latestAnalysis,
    settings,
    studentDisplay,
    downloadPdfReport,
  } = useCareerPilot();

  const [downloading, setDownloading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  async function handleDownloadPdf() {
    setError('');
    setStatusMessage('');
    setDownloading(true);
    try {
      await downloadPdfReport();
      setStatusMessage('Your career readiness report is ready to download.');
    } catch (err) {
      setError(err.message || 'Unable to generate your PDF report right now.');
    } finally {
      setDownloading(false);
    }
  }

  const headerAction = (
    <button
      type="button"
      disabled={!jds.length || downloading}
      onClick={handleDownloadPdf}
      className="inline-flex items-center gap-2 px-gutter-md py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary disabled:opacity-50"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        download
      </span>
      <span>{downloading ? 'Generating PDF...' : 'Download PDF Report'}</span>
    </button>
  );

  if (!jds.length) {
    return (
      <WorkspaceLayout title="Career Readiness Report" headerAction={headerAction}>
        <EmptyState
          icon="description"
          title="Your readiness report is not ready yet"
          description="Complete your career profile and analyze at least one job description to generate your downloadable PDF career readiness report."
          action={
            <Link
              to="/jd-analyzer"
              className="px-gutter-lg py-3 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary"
            >
              Analyze Job Description
            </Link>
          }
        />
      </WorkspaceLayout>
    );
  }

  const companies = Array.from(new Set(jds.map((j) => j.company).filter(Boolean)));
  const items = latestAnalysis?.items || [];
  const demonstratedSkills = items.filter((i) => i.category === 'Strongly matched');
  const priorityGaps = items.filter(
    (i) => i.category === 'Missing' || i.category === 'Partially matched' || i.category === 'Not yet verified'
  );
  const roadmapTasks = roadmap?.tasks || [];
  const doneCount = roadmapTasks.filter((t) => t.done).length;

  return (
    <WorkspaceLayout title="Career Readiness Report" headerAction={headerAction}>
      <main className="flex-1 p-gutter-lg md:p-gutter-xl max-w-[900px] w-full mx-auto flex flex-col gap-gutter-lg">
        {statusMessage && (
          <div
            role="status"
            className="p-gutter-md rounded bg-success-container border border-success text-on-success-container font-body text-body-sm"
          >
            {statusMessage}
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="p-gutter-md rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
          >
            {error}
          </div>
        )}

        <article className="bg-surface-container border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-xl">
          <header className="border-b border-outline pb-gutter-lg flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div>
              <span className="font-mono text-mono-sm text-secondary uppercase">
                CAREERPILOT READINESS REPORT
              </span>
              <h1 className="font-headline text-headline-lg text-on-surface mt-1">
                {studentDisplay.rawName || 'Student Profile'}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Target Role: {profile.targetRole || 'Not selected'}
                {profile.university ? ` | ${profile.university}` : ''}
                {profile.graduationYear ? ` (${profile.graduationYear})` : ''}
              </p>
            </div>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              Generated:{' '}
              {new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </header>

          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-lg text-on-surface">
              1. Analyzed Job Descriptions
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {jds.length} saved {jds.length === 1 ? 'posting' : 'postings'}
              {companies.length ? ` across ${companies.join(', ')}.` : '.'}
            </p>
          </section>

          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-lg text-on-surface">
              2. Demonstrated &amp; Verified Skills
            </h2>
            {!demonstratedSkills.length ? (
              <p className="font-body text-body-sm text-on-surface-variant">
                No skills have both target proficiency and linked project evidence yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {demonstratedSkills.map((s) => (
                  <span
                    key={s.skill}
                    className="px-2.5 py-1 rounded bg-success-container text-on-success-container font-label text-label-sm"
                  >
                    {s.skill} ({s.current_proficiency})
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-lg text-on-surface">
              3. Priority Skill Gaps &amp; Explanations
            </h2>
            <div className="flex flex-col gap-gutter-sm">
              {!latestAnalysis ? (
                <p className="font-body text-body-sm text-on-surface-variant">
                  Run Skill Gap Analysis before exporting to include detailed priority explanations.
                </p>
              ) : !priorityGaps.length ? (
                <p className="font-body text-body-sm text-on-surface-variant">
                  No missing or unverified skill gaps identified against your saved job descriptions.
                </p>
              ) : (
                priorityGaps.map((g) => (
                  <div
                    key={g.skill}
                    className="p-gutter-md rounded bg-surface-container-low border border-outline-variant flex flex-col gap-1"
                  >
                    <span className="font-title text-title-md text-on-surface">
                      {g.skill} ({g.category} · {g.priority} Priority)
                    </span>
                    <p className="font-body text-body-sm text-on-surface-variant">{g.reason}</p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-lg text-on-surface">
              4. Personalized Roadmap &amp; Project Evidence
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {roadmapTasks.length
                ? `${roadmap.duration || 'Active'} schedule at ${
                    roadmap.hours_per_day || 'custom pace'
                  }. ${doneCount} of ${roadmapTasks.length} tasks completed.`
                : 'No roadmap generated yet.'}
            </p>
            {settings.includeEvidenceInPdf !== false && (
              <p className="font-body text-body-sm text-on-surface-variant">
                {projects.length
                  ? `Documented projects: ${projects.map((p) => p.projectName).join(', ')}.`
                  : 'No projects documented yet.'}
              </p>
            )}
          </section>
        </article>
      </main>
    </WorkspaceLayout>
  );
}
