import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { useCareerPilot } from '../context/CareerPilotContext';

const STATUS_BADGE_MAP = {
  'Strongly matched': 'bg-success-container text-on-success-container',
  'Partially matched': 'bg-warning-container text-on-warning-container',
  'Not yet verified': 'bg-primary-container text-on-primary-container',
  Missing: 'bg-error-container text-on-error-container',
};

export default function ComparePage() {
  const { jds, profile, compareCompanies } = useCareerPilot();
  const [selectedIds, setSelectedIds] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [retryVersion, setRetryVersion] = useState(0);

  useEffect(() => {
    if (jds.length >= 2) {
      setSelectedIds(jds.map((j) => j.id));
    } else {
      setSelectedIds([]);
      setComparison(null);
    }
  }, [jds]);

  const selectedJds = useMemo(
    () => jds.filter((j) => selectedIds.includes(j.id)),
    [jds, selectedIds]
  );

  useEffect(() => {
    if (selectedJds.length < 2) {
      setComparison(null);
      setLoading(false);
      setError('');
      return;
    }
    let cancelled = false;
    async function run() {
      setLoading(true);
      setError('');
      setComparison(null);
      try {
        const res = await compareCompanies(selectedJds);
        if (!res || !Array.isArray(res.companies) || !Array.isArray(res.matrix)) {
          throw new Error('The comparison service returned an unexpected response. Please retry.');
        }
        if (!cancelled) setComparison({
          common_skills: Array.isArray(res.common_skills) ? res.common_skills : [],
          company_unique_skills: res.company_unique_skills || {},
          companies: res.companies,
          matrix: res.matrix,
        });
      } catch (err) {
        if (!cancelled) setError(err.message || 'Unable to compare selected companies.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [selectedJds, compareCompanies, retryVersion]);

  function toggleSelection(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  if (jds.length < 2) {
    return (
      <WorkspaceLayout title="Multi-Company Comparison">
        <EmptyState
          icon="compare_arrows"
          title="Compare target companies side by side"
          description="Save at least two job descriptions in the analyzer to compare required skills, tools, education, and experience expectations across companies."
          action={
            <Link
              to="/jd-analyzer"
              className="px-gutter-lg py-3 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary"
            >
              Analyze Job Descriptions
            </Link>
          }
        />
      </WorkspaceLayout>
    );
  }

  return (
    <WorkspaceLayout title="Multi-Company Comparison">
      <main className="flex-1 p-gutter-lg md:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-md text-on-surface mb-1">
              Cross-Company Requirement Matrix
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              Select 2 or more saved job descriptions to compare overlapping and unique skills,
              tools, education, and experience expectations.
            </p>
          </div>

          <div className="bg-surface-container border border-outline rounded-lg p-gutter-md flex flex-wrap items-center gap-gutter-md">
            <span className="font-label text-label-md text-on-surface-variant">Compare JDs:</span>
            {jds.map((jd) => (
              <label key={jd.id} className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(jd.id)}
                  onChange={() => toggleSelection(jd.id)}
                  className="rounded bg-surface-container-low border-outline text-primary focus:ring-primary"
                />
                <span className="font-body text-body-sm text-on-surface">
                  {jd.company} ({jd.jobTitle})
                </span>
              </label>
            ))}
          </div>
        </div>

        {selectedJds.length < 2 && (
          <div className="p-gutter-md rounded bg-warning-container border border-warning text-on-warning-container font-body text-body-sm">
            Select at least two job descriptions above to generate the comparison matrix.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-gutter-md rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
          >
            <div className="flex items-center justify-between gap-gutter-md">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setRetryVersion((value) => value + 1)}
                className="shrink-0 rounded border border-outline bg-surface px-3 py-1 text-label-sm text-on-surface"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {loading && <LoadingSkeleton lines={4} />}

        {!loading && comparison && selectedJds.length >= 2 && (
          <>
            {/* Overlapping vs Unique Skills Summary */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
              <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-lg text-on-surface">
                  High-Leverage Overlapping Skills
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Skills requested by multiple selected companies. Mastering these covers multiple
                  applications at once.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {comparison.common_skills?.length ? (
                    comparison.common_skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded bg-primary-container text-on-primary-container font-label text-label-sm"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="font-body text-body-sm text-on-surface-variant">
                      No exact skill overlap found across the selected postings.
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-lg text-on-surface">
                  Company-Specific Skills
                </h2>
                <div className="flex flex-col gap-gutter-xs">
                  {Object.entries(comparison.company_unique_skills || {}).map(([label, skills]) => (
                    <div key={label} className="text-body-sm">
                      <strong className="text-on-surface">{label}:</strong>{' '}
                      <span className="text-on-surface-variant">
                        {skills.length ? skills.join(', ') : 'None unique'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Cross-Company Matrix */}
            <div className="bg-surface-container border border-outline rounded-lg overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline">
                    <th className="px-gutter-lg py-3.5 font-label text-label-sm text-on-surface-variant uppercase">
                      Requirement
                    </th>
                    {(comparison.companies || []).map((c) => (
                      <th
                        key={c.id}
                        className="px-gutter-lg py-3.5 font-label text-label-sm text-on-surface-variant uppercase"
                      >
                        {c.label}
                      </th>
                    ))}
                    <th className="px-gutter-lg py-3.5 font-label text-label-sm text-on-surface-variant uppercase">
                      Your Match
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant font-body text-body-sm">
                  {(comparison.matrix || []).map((row) => (
                    <tr key={row.skill}>
                      <td className="px-gutter-lg py-3.5 text-on-surface font-medium">
                        {row.skill}
                      </td>
                      {(comparison.companies || []).map((c) => {
                        const val = row.company_statuses[c.id] || 'Not Listed';
                        const cls =
                          val === 'Mandatory'
                            ? 'text-secondary font-medium'
                            : 'text-on-surface-variant';
                        return (
                          <td key={c.id} className={`px-gutter-lg py-3.5 ${cls}`}>
                            {val}
                          </td>
                        );
                      })}
                      <td className="px-gutter-lg py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded font-label text-label-sm ${
                            STATUS_BADGE_MAP[row.student_status] ||
                            'bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          {row.student_status}
                        </span>
                      </td>
                    </tr>
                  ))}

                  <tr className="bg-surface-container-low">
                    <td className="px-gutter-lg py-3 text-on-surface font-medium">
                      Experience Expectation
                    </td>
                    {(comparison.companies || []).map((c) => (
                      <td key={c.id} className="px-gutter-lg py-3 text-on-surface-variant">
                        {c.experience_requirements}
                      </td>
                    ))}
                    <td className="px-gutter-lg py-3 text-on-surface-variant">
                      {profile.currentLevel || 'Student'}
                    </td>
                  </tr>

                  <tr className="bg-surface-container-low">
                    <td className="px-gutter-lg py-3 text-on-surface font-medium">
                      Education Requirement
                    </td>
                    {(comparison.companies || []).map((c) => (
                      <td key={c.id} className="px-gutter-lg py-3 text-on-surface-variant">
                        {c.education_requirements.length
                          ? c.education_requirements.join(', ')
                          : 'Not specified'}
                      </td>
                    ))}
                    <td className="px-gutter-lg py-3 text-on-surface-variant">
                      {profile.degree || 'B.Tech / B.E.'}{' '}
                      {profile.graduationYear ? `(${profile.graduationYear})` : ''}
                    </td>
                  </tr>

                  <tr className="bg-surface-container-low">
                    <td className="px-gutter-lg py-3 text-on-surface font-medium">
                      Tools &amp; Databases
                    </td>
                    {(comparison.companies || []).map((c) => (
                      <td key={c.id} className="px-gutter-lg py-3 text-on-surface-variant">
                        {c.tools_and_platforms.length
                          ? c.tools_and_platforms.join(', ')
                          : 'Not specified'}
                      </td>
                    ))}
                    <td className="px-gutter-lg py-3 text-on-surface-variant">
                      {profile.targetRole || 'Target Role'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </WorkspaceLayout>
  );
}
