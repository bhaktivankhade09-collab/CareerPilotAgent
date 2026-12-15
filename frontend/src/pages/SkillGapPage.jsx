import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { useCareerPilot } from '../context/CareerPilotContext';

const CATEGORY_BADGE_MAP = {
  'Strongly matched': 'bg-success-container text-on-success-container',
  'Partially matched': 'bg-warning-container text-on-warning-container',
  'Not yet verified': 'bg-primary-container text-on-primary-container',
  Missing: 'bg-error-container text-on-error-container',
};

const PRIORITY_BADGE_MAP = {
  High: 'bg-error-container text-on-error-container',
  Moderate: 'bg-warning-container text-on-warning-container',
  Low: 'bg-surface-container-high text-on-surface-variant',
  Ready: 'bg-success-container text-on-success-container',
};

export default function SkillGapPage() {
  const {
    jds,
    latestAnalysis,
    analysisLoading,
    analysisError,
    refreshSkillGapAnalysis,
  } = useCareerPilot();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortKey, setSortKey] = useState('priority');
  const [sortAsc, setSortAsc] = useState(true);
  const [expandedSkill, setExpandedSkill] = useState(null);

  useEffect(() => {
    if (jds.length && !latestAnalysis && !analysisLoading && !analysisError) {
      refreshSkillGapAnalysis({ silent: true });
    }
  }, [jds.length, latestAnalysis, analysisLoading, analysisError, refreshSkillGapAnalysis]);

  const items = useMemo(() => latestAnalysis?.items || [], [latestAnalysis]);
  const summary = latestAnalysis?.summary || {};

  useEffect(() => {
    if (items.length && !expandedSkill) {
      setExpandedSkill(items[0].skill);
    }
  }, [items, expandedSkill]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((r) => {
        const matchText = !q || r.skill.toLowerCase().includes(q);
        const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
        const matchPrio = priorityFilter === 'all' || r.priority === priorityFilter;
        return matchText && matchCategory && matchPrio;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortKey === 'skill') cmp = a.skill.localeCompare(b.skill);
        else if (sortKey === 'freq') cmp = a.frequency - b.frequency;
        else if (sortKey === 'score') cmp = b.priority_score - a.priority_score;
        else cmp = a.priority_rank - b.priority_rank;
        return sortAsc ? cmp : -cmp;
      });
  }, [items, search, categoryFilter, priorityFilter, sortKey, sortAsc]);

  function handleSort(key) {
    if (sortKey === key) setSortAsc((prev) => !prev);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  const headerAction = (
    <div className="flex items-center gap-gutter-sm">
      {jds.length > 0 && (
        <button
          type="button"
          disabled={analysisLoading}
          onClick={() => refreshSkillGapAnalysis({ silent: true })}
          className="px-gutter-md py-2 rounded bg-surface-container border border-outline text-on-surface font-body text-label-md hover:border-secondary disabled:opacity-50"
        >
          {analysisLoading ? 'Refreshing...' : 'Refresh Analysis'}
        </button>
      )}
      <Link
        to="/jd-analyzer"
        className="px-gutter-md py-2 rounded bg-surface-container border border-outline text-on-surface font-body text-label-md hover:border-secondary"
      >
        Analyze Job Description
      </Link>
    </div>
  );

  if (!jds.length) {
    return (
      <WorkspaceLayout title="Skill Gap Analysis" headerAction={headerAction}>
        <EmptyState
          icon="analytics"
          title="No skill gaps analyzed yet"
          description="Analyze at least one target job description so CareerPilot can compare employer expectations with your current skills and projects."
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

  return (
    <WorkspaceLayout title="Skill Gap Analysis" headerAction={headerAction}>
      <main className="flex-1 p-gutter-lg md:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-xl">
        {analysisError && (
          <div
            role="alert"
            className="p-gutter-md rounded bg-error-container border border-error text-on-error-container font-body text-body-sm flex items-center justify-between gap-gutter-md"
          >
            <span>{analysisError}</span>
            <button
              type="button"
              onClick={() => refreshSkillGapAnalysis({ silent: true })}
              className="px-3 py-1 rounded bg-surface text-on-surface border border-outline text-label-sm shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {analysisLoading && !latestAnalysis ? (
          <LoadingSkeleton lines={5} />
        ) : (
          <>
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              <div className="bg-surface-container border border-outline rounded-lg p-gutter-md">
                <span className="font-label text-label-sm text-on-surface-variant block">
                  Strongly Matched
                </span>
                <span className="font-mono text-headline-md text-success tabular-nums">
                  {summary.strongly_matched_count ?? 0}
                </span>
              </div>
              <div className="bg-surface-container border border-outline rounded-lg p-gutter-md">
                <span className="font-label text-label-sm text-on-surface-variant block">
                  Partially Matched
                </span>
                <span className="font-mono text-headline-md text-warning tabular-nums">
                  {summary.partially_matched_count ?? 0}
                </span>
              </div>
              <div className="bg-surface-container border border-outline rounded-lg p-gutter-md">
                <span className="font-label text-label-sm text-on-surface-variant block">
                  Not Yet Verified
                </span>
                <span className="font-mono text-headline-md text-secondary tabular-nums">
                  {summary.not_yet_verified_count ?? 0}
                </span>
              </div>
              <div className="bg-surface-container border border-outline rounded-lg p-gutter-md">
                <span className="font-label text-label-sm text-on-surface-variant block">
                  Missing Skills
                </span>
                <span className="font-mono text-headline-md text-error tabular-nums">
                  {summary.missing_count ?? 0}
                </span>
              </div>
            </section>

            {/* Explainable Priority Matrix */}
            <section className="flex flex-col gap-gutter-md">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
                <div>
                  <h1 className="font-headline text-headline-md text-on-surface">
                    Explainable Priority Matrix
                  </h1>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Click any row to inspect the priority score breakdown, evidence status, and
                    recommended action.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter by skill..."
                    className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant"
                  />
                  <select
                    aria-label="Filter by match category"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
                  >
                    <option value="all">All Categories</option>
                    <option value="Strongly matched">Strongly matched</option>
                    <option value="Partially matched">Partially matched</option>
                    <option value="Not yet verified">Not yet verified</option>
                    <option value="Missing">Missing</option>
                  </select>
                  <select
                    aria-label="Filter by priority"
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
                  >
                    <option value="all">All Priorities</option>
                    <option value="High">High Priority</option>
                    <option value="Moderate">Moderate Priority</option>
                    <option value="Low">Low Priority</option>
                    <option value="Ready">Ready</option>
                  </select>
                </div>
              </div>

              <div className="bg-surface-container border border-outline rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-outline">
                      <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase">
                        <button
                          type="button"
                          onClick={() => handleSort('skill')}
                          className="inline-flex items-center gap-1 hover:text-on-surface"
                        >
                          Skill
                        </button>
                      </th>
                      <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase">
                        Category
                      </th>
                      <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase">
                        Current / Verified
                      </th>
                      <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase">
                        <button
                          type="button"
                          onClick={() => handleSort('freq')}
                          className="inline-flex items-center gap-1 hover:text-on-surface"
                        >
                          JD Freq
                        </button>
                      </th>
                      <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase">
                        <button
                          type="button"
                          onClick={() => handleSort('priority')}
                          className="inline-flex items-center gap-1 hover:text-on-surface"
                        >
                          Priority
                        </button>
                      </th>
                      <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase">
                        <button
                          type="button"
                          onClick={() => handleSort('score')}
                          className="inline-flex items-center gap-1 hover:text-on-surface"
                        >
                          Score
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant font-body text-body-sm">
                    {!filtered.length ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-gutter-md py-6 text-center text-on-surface-variant"
                        >
                          No skills match your filter.
                        </td>
                      </tr>
                    ) : (
                      filtered.map((r) => {
                        const isOpen = expandedSkill === r.skill;
                        return (
                          <>
                            <tr
                              key={r.skill}
                              onClick={() =>
                                setExpandedSkill((prev) => (prev === r.skill ? null : r.skill))
                              }
                              className="cursor-pointer hover:bg-surface-container-low"
                            >
                              <td className="px-gutter-md py-3.5 text-on-surface font-medium">
                                {r.skill}
                                <span className="block font-label text-label-sm text-on-surface-variant">
                                  {r.classification}
                                </span>
                              </td>
                              <td className="px-gutter-md py-3.5">
                                <span
                                  className={`px-2 py-0.5 rounded font-label text-label-sm ${
                                    CATEGORY_BADGE_MAP[r.category] ||
                                    'bg-surface-container-high text-on-surface-variant'
                                  }`}
                                >
                                  {r.category}
                                </span>
                              </td>
                              <td className="px-gutter-md py-3.5 text-on-surface-variant">
                                {r.current_proficiency}
                                <span className="block font-mono text-mono-sm text-secondary">
                                  {r.verification_status}
                                </span>
                              </td>
                              <td className="px-gutter-md py-3.5 font-mono tabular-nums">
                                {r.frequency_label}
                              </td>
                              <td className="px-gutter-md py-3.5">
                                <span
                                  className={`px-2 py-0.5 rounded font-label text-label-sm ${
                                    PRIORITY_BADGE_MAP[r.priority] ||
                                    'bg-surface-container-high text-on-surface-variant'
                                  }`}
                                >
                                  {r.priority}
                                </span>
                              </td>
                              <td className="px-gutter-md py-3.5 font-mono tabular-nums text-on-surface">
                                {r.priority_score}
                              </td>
                            </tr>
                            {isOpen && (
                              <tr key={`${r.skill}-details`} className="bg-surface-container-low">
                                <td colSpan={6} className="px-gutter-md py-4">
                                  <p className="font-body text-body-sm text-on-surface-variant mb-1">
                                    <strong className="text-on-surface">Why it matters:</strong>{' '}
                                    {r.reason}
                                  </p>
                                  <p className="font-body text-body-sm text-secondary">
                                    <strong>Next action:</strong> {r.recommended_action}
                                  </p>
                                </td>
                              </tr>
                            )}
                          </>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {latestAnalysis?.methodology && (
                <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-1">
                  <span className="font-mono text-mono-sm text-secondary uppercase">
                    Scoring Methodology
                  </span>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {latestAnalysis.methodology}
                  </p>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </WorkspaceLayout>
  );
}
