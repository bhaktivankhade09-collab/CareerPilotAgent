import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import Modal from '../components/Modal';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { DAILY_HOURS_OPTIONS, DURATION_OPTIONS } from '../data/roles';
import { useCareerPilot } from '../context/CareerPilotContext';

export default function RoadmapPage() {
  const {
    profile,
    roadmap,
    generateRoadmap,
    toggleRoadmapTask,
    saveRoadmapNote,
    showToast,
  } = useCareerPilot();

  const [duration, setDuration] = useState('6 months');
  const [hoursPerDay, setHoursPerDay] = useState('2 hours / day');
  const [noteInput, setNoteInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [regenModalOpen, setRegenModalOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (roadmap?.duration) setDuration(roadmap.duration);
    else if (profile.targetTimeline) setDuration(profile.targetTimeline);
    if (roadmap?.hours_per_day) setHoursPerDay(roadmap.hours_per_day);
    else if (profile.availableStudyHours) setHoursPerDay(profile.availableStudyHours);
    setNoteInput(roadmap?.studyNote || '');
  }, [profile.availableStudyHours, profile.targetTimeline, roadmap]);

  async function handleGenerate(targetDuration, targetHours) {
    setError('');
    setGenerating(true);
    try {
      await generateRoadmap({
        duration: targetDuration,
        hoursPerDay: targetHours,
      });
      showToast('Personalized learning roadmap generated.');
    } catch (err) {
      setError(err.message || 'Unable to generate your roadmap right now.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveNote() {
    try {
      await saveRoadmapNote(noteInput.trim());
      showToast('Study note saved.');
    } catch (err) {
      setError(err.message || 'Unable to save note.');
    }
  }

  const tasks = roadmap?.tasks || [];
  const phases = roadmap?.phases || [];
  const doneCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  const headerAction = roadmap ? (
    <span className="font-mono text-mono-sm text-secondary shrink-0 hidden sm:inline">
      {duration} | {hoursPerDay}
    </span>
  ) : null;

  if (generating && !roadmap) {
    return (
      <WorkspaceLayout title="Personalized Learning Roadmap">
        <main className="flex-1 p-gutter-lg md:p-gutter-xl max-w-[1100px] w-full mx-auto">
          <LoadingSkeleton lines={5} />
        </main>
      </WorkspaceLayout>
    );
  }

  if (!roadmap) {
    return (
      <WorkspaceLayout title="Personalized Learning Roadmap">
        {error && (
          <div className="px-gutter-lg pt-gutter-lg max-w-[900px] w-full mx-auto">
            <div
              role="alert"
              className="p-gutter-md rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
            >
              {error}
            </div>
          </div>
        )}
        <EmptyState
          icon="route"
          title="Your learning journey starts here."
          description="Generate a dependency-ordered roadmap calibrated to your target role, skill gaps, preparation timeline, and daily study hours."
          action={
            <button
              type="button"
              disabled={generating}
              onClick={() => handleGenerate(duration, hoursPerDay)}
              className="px-gutter-lg py-3 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary disabled:opacity-50"
            >
              {generating ? 'Generating Roadmap...' : 'Generate My Roadmap'}
            </button>
          }
          secondaryAction={
            <Link
              to="/jd-analyzer"
              className="px-gutter-lg py-3 rounded bg-surface-container border border-outline text-on-surface font-body text-label-lg hover:border-secondary"
            >
              Analyze Job Descriptions
            </Link>
          }
        />
      </WorkspaceLayout>
    );
  }

  return (
    <WorkspaceLayout title="Personalized Learning Roadmap" headerAction={headerAction}>
      <main className="flex-1 p-gutter-lg md:p-gutter-xl max-w-[1100px] w-full mx-auto flex flex-col gap-gutter-xl">
        {error && (
          <div
            role="alert"
            className="p-gutter-md rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
          >
            {error}
          </div>
        )}

        {/* Schedule & Progress Header */}
        <section className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-md text-on-surface">
                {roadmap.target_role || profile.targetRole || 'Career'} Preparation Track
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant">
                Check off tasks as you complete them. Prerequisites are ordered before advanced
                topics.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <select
                aria-label="Adjust duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
              >
                {DURATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <select
                aria-label="Adjust daily hours"
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(e.target.value)}
                className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
              >
                {DAILY_HOURS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={generating}
                onClick={() => setRegenModalOpen(true)}
                className="px-gutter-md py-2 rounded bg-surface-container-high border border-outline text-on-surface font-body text-label-md hover:border-secondary disabled:opacity-50"
              >
                {generating ? 'Regenerating...' : 'Regenerate'}
              </button>
            </div>
          </div>

          <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between text-body-sm">
              <span className="font-label text-label-md text-on-surface">Overall Completion</span>
              <span className="font-mono text-mono-sm text-secondary tabular-nums">
                {doneCount} of {tasks.length} tasks completed ({pct}%)
              </span>
            </div>
            <div className="w-full h-2 rounded bg-surface-container-low overflow-hidden">
              <div
                className="h-2 bg-primary transition-all duration-surface-enter"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </section>

        {/* Phases & Interactive Tasks */}
        <section className="flex flex-col gap-gutter-lg">
          {phases.map((phase, pIdx) => {
            const phaseTasks = tasks.filter((t) => t.phase_id === phase.phase_id);
            const allDone = phaseTasks.length > 0 && phaseTasks.every((t) => t.done);
            const anyDone = phaseTasks.some((t) => t.done);
            const badgeLabel = allDone ? 'Completed' : anyDone || pIdx === 0 ? 'In Progress' : 'Upcoming';
            const badgeCls =
              allDone || anyDone || pIdx === 0
                ? 'bg-success-container text-on-success-container'
                : 'bg-surface-container-high text-on-surface-variant';

            return (
              <article
                key={phase.phase_id}
                className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
                  <div>
                    <span
                      className={`font-mono text-mono-sm ${
                        pIdx === 0 ? 'text-secondary' : 'text-on-surface-variant'
                      }`}
                    >
                      {phase.phase_label} · {phase.estimated_hours} hrs
                    </span>
                    <h2 className="font-title text-title-lg text-on-surface">{phase.title}</h2>
                    {phase.skills_covered?.length > 0 && (
                      <p className="font-body text-body-sm text-on-surface-variant mt-1">
                        Skills: {phase.skills_covered.join(', ')}
                      </p>
                    )}
                  </div>
                  <span className={`px-2.5 py-1 rounded font-label text-label-sm ${badgeCls}`}>
                    {badgeLabel}
                  </span>
                </div>

                {phase.project_milestone && (
                  <div className="p-3 rounded bg-surface-container-low border border-outline-variant">
                    <span className="font-mono text-mono-sm text-secondary uppercase block">
                      Project Milestone
                    </span>
                    <p className="font-body text-body-sm text-on-surface">
                      {phase.project_milestone}
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-gutter-sm">
                  {phaseTasks.map((t) => (
                    <label
                      key={t.id}
                      className="flex items-start gap-3 p-3 rounded bg-surface-container-low border border-outline-variant cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(t.done)}
                        onChange={(e) => toggleRoadmapTask(t.id, e.target.checked)}
                        className="mt-1 rounded bg-surface border-outline text-primary focus:ring-primary"
                      />
                      <div className="flex-1 flex flex-col gap-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-title text-title-md text-on-surface">
                            {t.title}
                          </span>
                          <span className="font-mono text-mono-sm text-secondary">
                            ~{t.estimated_hours} hrs
                          </span>
                        </div>
                        {t.topics?.length > 0 && (
                          <p className="font-body text-body-sm text-on-surface-variant">
                            <strong className="text-on-surface">Topics:</strong>{' '}
                            {t.topics.join(', ')}
                          </p>
                        )}
                        {t.practical_exercise && (
                          <p className="font-body text-body-sm text-on-surface-variant">
                            <strong className="text-on-surface">Exercise:</strong>{' '}
                            {t.practical_exercise}
                          </p>
                        )}
                        {t.completion_criteria && (
                          <p className="font-body text-body-sm text-on-surface-variant">
                            <strong className="text-on-surface">Done when:</strong>{' '}
                            {t.completion_criteria}
                          </p>
                        )}
                        {t.resources?.length > 0 && (
                          <p className="font-body text-body-sm text-secondary">
                            Resources: {t.resources.join(' · ')}
                          </p>
                        )}
                      </div>
                    </label>
                  ))}
                </div>

                {pIdx === 0 && (
                  <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
                    <label
                      htmlFor="m1-notes"
                      className="font-label text-label-sm text-on-surface-variant"
                    >
                      Personal study notes
                    </label>
                    <div className="flex gap-gutter-sm">
                      <input
                        id="m1-notes"
                        type="text"
                        value={noteInput}
                        onChange={(e) => setNoteInput(e.target.value)}
                        placeholder="Add your study notes..."
                        className="flex-1 rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant"
                      />
                      <button
                        type="button"
                        onClick={handleSaveNote}
                        className="px-gutter-md py-2 rounded bg-surface-container-high border border-outline text-on-surface font-body text-label-md hover:border-secondary"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </main>

      <Modal
        open={regenModalOpen}
        onClose={() => setRegenModalOpen(false)}
        titleId="regen-title"
      >
        <h2 id="regen-title" className="font-headline text-headline-md text-on-surface">
          Regenerate Learning Roadmap?
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          Recalibrating your roadmap to{' '}
          <strong className="text-on-surface">
            {duration}, {hoursPerDay}
          </strong>{' '}
          will regenerate phases and tasks from your current skill gaps while preserving matching
          completed tasks.
        </p>
        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
          <button
            type="button"
            onClick={() => setRegenModalOpen(false)}
            className="px-gutter-md py-2 rounded bg-surface-container-low border border-outline text-on-surface font-body text-label-lg"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              setRegenModalOpen(false);
              handleGenerate(duration, hoursPerDay);
            }}
            className="px-gutter-md py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary"
          >
            Confirm Regenerate
          </button>
        </div>
      </Modal>
    </WorkspaceLayout>
  );
}
