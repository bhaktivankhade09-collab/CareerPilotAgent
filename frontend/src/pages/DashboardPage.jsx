import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { useCareerPilot } from '../context/CareerPilotContext';

export default function DashboardPage() {
  const {
    workspaceLoading,
    workspaceError,
    profile,
    jds,
    projects,
    roadmap,
    latestAnalysis,
    studentDisplay,
  } = useCareerPilot();

  const headerAction = (
    <Link
      to="/jd-analyzer"
      className="hidden sm:inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        add
      </span>
      <span>Analyze Job Description</span>
    </Link>
  );

  if (workspaceLoading) {
    return (
      <WorkspaceLayout title="Overview" headerAction={headerAction}>
        <main className="flex-1 p-gutter-lg md:p-gutter-xl max-w-[1200px] w-full mx-auto">
          <LoadingSkeleton lines={4} />
        </main>
      </WorkspaceLayout>
    );
  }

  if (!jds.length) {
    return (
      <WorkspaceLayout title="Overview" headerAction={headerAction}>
        <EmptyState
          icon="explore"
          title={
            studentDisplay.firstName
              ? `Welcome to CareerPilot, ${studentDisplay.firstName}`
              : 'Welcome to your CareerPilot dashboard'
          }
          description="Start building your career path by choosing your target role and analyzing real job descriptions."
          action={
            <Link
              to="/jd-analyzer"
              className="px-gutter-lg py-3 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary"
            >
              Analyze Job Description
            </Link>
          }
          secondaryAction={
            <Link
              to={profile.targetRole ? '/profile' : '/onboarding'}
              className="px-gutter-lg py-3 rounded bg-surface-container border border-outline text-on-surface font-body text-label-lg hover:border-secondary"
            >
              {profile.targetRole ? 'Review Career Profile' : 'Complete Your Profile'}
            </Link>
          }
        />
      </WorkspaceLayout>
    );
  }

  const companiesCount = new Set(
    jds.map((j) => (j.company || '').trim().toLowerCase()).filter(Boolean)
  ).size;

  const roadmapTasks = roadmap?.tasks || [];
  const doneCount = roadmapTasks.filter((t) => t.done).length;
  const roadmapPct = roadmapTasks.length ? Math.round((doneCount / roadmapTasks.length) * 100) : 0;

  const gapItems = latestAnalysis?.items || [];
  const topGaps = gapItems
    .filter((item) => item.priority === 'High' || item.priority === 'Moderate')
    .slice(0, 3);
  const highGaps = gapItems.filter((item) => item.priority === 'High');

  const upcomingMilestones = roadmapTasks.filter((t) => !t.done).slice(0, 2);

  return (
    <WorkspaceLayout title="Overview" headerAction={headerAction}>
      <main className="flex-1 p-gutter-lg md:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-xl">
        {workspaceError && (
          <div
            role="alert"
            className="p-gutter-md rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
          >
            {workspaceError}
          </div>
        )}

        <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md border-b border-outline-variant pb-gutter-lg">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface mb-1">
              {studentDisplay.firstName
                ? `Welcome back, ${studentDisplay.firstName}`
                : 'Career Overview'}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Target career:{' '}
              <strong className="text-on-surface">
                {profile.targetRole || 'Not selected'}
              </strong>
              {profile.targetTimeline && profile.availableStudyHours
                ? ` (${profile.targetTimeline}, ${profile.availableStudyHours})`
                : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Link
              to="/jd-analyzer"
              className="inline-flex items-center gap-2 px-gutter-md py-2.5 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                document_scanner
              </span>
              <span>Analyze Job Description</span>
            </Link>
            <Link
              to="/reports"
              className="inline-flex items-center gap-2 px-gutter-md py-2.5 rounded bg-surface-container border border-outline text-on-surface font-body text-label-lg hover:border-secondary"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                description
              </span>
              <span>View Report</span>
            </Link>
          </div>
        </section>

        <section
          aria-label="Career readiness summary"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md"
        >
          <article className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">
              Preparation Status
            </span>
            <span className="font-headline text-headline-md text-on-surface">
              {roadmapTasks.length
                ? doneCount === roadmapTasks.length
                  ? 'Completed'
                  : 'In Progress'
                : 'Active Profile'}
            </span>
            <span className="font-body text-body-sm text-secondary">
              {roadmap?.duration ? `${roadmap.duration} plan` : 'Ready for roadmap'}
            </span>
          </article>

          <article className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">
              Roadmap Progress
            </span>
            <span className="font-mono text-headline-md text-on-surface tabular-nums">
              {roadmapPct}%
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              {roadmapTasks.length
                ? `${doneCount} of ${roadmapTasks.length} tasks done`
                : 'No roadmap generated yet'}
            </span>
          </article>

          <article className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">
              Analyzed Job Descriptions
            </span>
            <span className="font-mono text-headline-md text-on-surface tabular-nums">
              {jds.length}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Across {companiesCount} {companiesCount === 1 ? 'target company' : 'target companies'}
            </span>
          </article>

          <article className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">
              High-Priority Skill Gaps
            </span>
            <span className="font-mono text-headline-md text-error tabular-nums">
              {highGaps.length}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant truncate">
              {highGaps.length
                ? highGaps
                    .slice(0, 3)
                    .map((g) => g.skill)
                    .join(', ')
                : latestAnalysis
                  ? 'No critical gaps detected'
                  : 'Run skill gap sync to evaluate'}
            </span>
          </article>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          <div className="lg:col-span-7 bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">
                Highest-Priority Skill Gaps
              </h2>
              <Link to="/skill-gap" className="font-body text-label-md text-secondary hover:underline">
                View full analysis
              </Link>
            </div>
            <div className="flex flex-col divide-y divide-outline-variant">
              {!latestAnalysis ? (
                <p className="py-3 font-body text-body-sm text-on-surface-variant">
                  Open{' '}
                  <Link to="/skill-gap" className="text-secondary hover:underline">
                    Skill Gap Analysis
                  </Link>{' '}
                  to run the requirement comparison across your saved job descriptions.
                </p>
              ) : !topGaps.length ? (
                <p className="py-3 font-body text-body-sm text-on-surface-variant">
                  Your logged skills match the requirements extracted from your saved job
                  descriptions.
                </p>
              ) : (
                topGaps.map((g) => (
                  <div
                    key={g.skill}
                    className="py-3 flex items-center justify-between gap-gutter-md"
                  >
                    <div>
                      <p className="font-title text-title-md text-on-surface">{g.skill}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Status: {g.category} | Current: {g.current_proficiency} |{' '}
                        {g.frequency_label}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded font-label text-label-sm shrink-0 ${
                        g.priority === 'High'
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {g.priority} Gap
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">Upcoming Milestones</h2>
              <Link to="/roadmap" className="font-body text-label-md text-secondary hover:underline">
                Open roadmap
              </Link>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {roadmapTasks.length ? (
                upcomingMilestones.length ? (
                  upcomingMilestones.map((t) => (
                    <div
                      key={t.id}
                      className="p-gutter-md rounded bg-surface-container-low border border-outline-variant"
                    >
                      <span className="font-mono text-mono-sm text-secondary block mb-1">
                        {t.phase_label || 'MILESTONE'}
                      </span>
                      <p className="font-title text-title-md text-on-surface">{t.title}</p>
                    </div>
                  ))
                ) : (
                  <p className="font-body text-body-sm text-success">
                    All current roadmap milestones are completed.
                  </p>
                )
              ) : (
                <div className="p-gutter-md rounded bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Generate a personalized roadmap based on your target role and skill gaps.
                  </p>
                  <Link
                    to="/roadmap"
                    className="font-body text-label-md text-secondary hover:underline"
                  >
                    Generate Roadmap
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          <div className="lg:col-span-6 bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">
                Recently Analyzed Job Descriptions
              </h2>
              <Link
                to="/jd-analyzer"
                className="font-body text-label-md text-secondary hover:underline"
              >
                Manage JDs
              </Link>
            </div>
            <ul className="flex flex-col divide-y divide-outline-variant">
              {jds.slice(0, 3).map((jd) => {
                const mCount =
                  jd.extractedRequirements?.mandatory_technical_skills?.length || 0;
                const pCount =
                  jd.extractedRequirements?.preferred_technical_skills?.length || 0;
                return (
                  <li key={jd.id} className="py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-title text-title-md text-on-surface">
                        {jd.jobTitle} - {jd.company}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {mCount} mandatory skills, {pCount} preferred skills
                      </p>
                    </div>
                    <span className="font-mono text-mono-sm text-on-surface-variant shrink-0">
                      {jd.dateLabel || 'Saved'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-6 bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">Projects &amp; Evidence</h2>
              <Link
                to="/projects"
                className="font-body text-label-md text-secondary hover:underline"
              >
                Manage projects
              </Link>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {projects.length ? (
                projects.slice(0, 2).map((p) => (
                  <div
                    key={p.id}
                    className="p-gutter-md rounded bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs"
                  >
                    <p className="font-title text-title-md text-on-surface">{p.projectName}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {p.description}
                    </p>
                  </div>
                ))
              ) : (
                <div className="p-gutter-md rounded bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
                  <p className="font-title text-title-md text-on-surface">
                    No projects documented yet
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Add your projects to build practical evidence for your target role.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </WorkspaceLayout>
  );
}
