import { useRef, useState } from 'react';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { useCareerPilot } from '../context/CareerPilotContext';

const GITHUB_REGEX = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/;

export default function ProjectsPage() {
  const { projects, saveProject, deleteProject, showToast } = useCareerPilot();

  const titleInputRef = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [technologiesRaw, setTechnologiesRaw] = useState('');
  const [skillsRaw, setSkillsRaw] = useState('');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [evidenceSummary, setEvidenceSummary] = useState('');
  const [status, setStatus] = useState('Completed');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(null);
    setProjectName('');
    setDescription('');
    setTechnologiesRaw('');
    setSkillsRaw('');
    setRepositoryUrl('');
    setEvidenceSummary('');
    setStatus('Completed');
    setError('');
  }

  function startEdit(project) {
    setEditingId(project.id);
    setProjectName(project.projectName || '');
    setDescription(project.description || '');
    setTechnologiesRaw((project.technologies || []).join(', '));
    setSkillsRaw((project.skillsDemonstrated || []).join(', '));
    setRepositoryUrl(project.repositoryUrl || '');
    setEvidenceSummary(project.evidenceSummary || '');
    setStatus(project.status || 'Completed');
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmedName = projectName.trim();
    const trimmedDesc = description.trim();
    const trimmedRepo = repositoryUrl.trim();

    if (!trimmedName || !trimmedDesc) {
      setError('Project title and description are required.');
      return;
    }
    if (trimmedRepo && !GITHUB_REGEX.test(trimmedRepo)) {
      setError('GitHub URL must match https://github.com/username/repository.');
      return;
    }

    const technologies = technologiesRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const skillsDemonstrated = skillsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      await saveProject(
        {
          projectName: trimmedName,
          description: trimmedDesc,
          technologies,
          skillsDemonstrated: skillsDemonstrated.length ? skillsDemonstrated : technologies,
          repositoryUrl: trimmedRepo,
          evidenceSummary: evidenceSummary.trim(),
          status,
          verificationStatus:
            trimmedRepo && status === 'Completed' ? 'Evidence Linked' : 'Self-reported',
        },
        editingId
      );
      showToast(editingId ? 'Updated project evidence.' : 'Saved new project artifact.');
      resetForm();
    } catch (err) {
      setError(err.message || 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(projectId) {
    try {
      await deleteProject(projectId);
      if (editingId === projectId) resetForm();
      showToast('Removed project artifact.');
    } catch (err) {
      setError(err.message || 'Unable to delete project.');
    }
  }

  return (
    <WorkspaceLayout title="Projects & Evidence">
      <main className="flex-1 p-gutter-lg md:p-gutter-xl max-w-[1150px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        {/* Add / Edit Project Form */}
        <section className="lg:col-span-5 bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md h-fit">
          <div className="flex items-center justify-between">
            <h1 className="font-headline text-headline-md text-on-surface">
              {editingId ? 'Edit Project Evidence' : 'Add Project Evidence'}
            </h1>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="font-body text-label-sm text-secondary hover:underline"
              >
                Cancel Edit
              </button>
            )}
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">
            Completed projects with a linked GitHub repository count as{' '}
            <strong className="text-on-surface">Evidence Linked</strong> in your skill-gap
            comparison; mentioning a skill without a repository remains self-reported.
          </p>

          {error && (
            <div
              role="alert"
              className="p-gutter-sm rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm" noValidate>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">
                Project title <span className="text-error">*</span>
              </span>
              <input
                ref={titleInputRef}
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g., Real-Time Fraud Scoring API"
                className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">
                Description <span className="text-error">*</span>
              </span>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of architecture and measurable outcomes"
                className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">
                Technologies used (comma-separated)
              </span>
              <input
                type="text"
                value={technologiesRaw}
                onChange={(e) => setTechnologiesRaw(e.target.value)}
                placeholder="Python, FastAPI, PostgreSQL, Docker"
                className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">
                Skills demonstrated (comma-separated)
              </span>
              <input
                type="text"
                value={skillsRaw}
                onChange={(e) => setSkillsRaw(e.target.value)}
                placeholder="REST API Design, SQL, Unit Testing"
                className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">
                GitHub repository URL
              </span>
              <input
                type="url"
                value={repositoryUrl}
                onChange={(e) => setRepositoryUrl(e.target.value)}
                placeholder="https://github.com/username/repo"
                className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">
                Evidence notes (optional)
              </span>
              <input
                type="text"
                value={evidenceSummary}
                onChange={(e) => setEvidenceSummary(e.target.value)}
                placeholder="e.g., Includes pytest suite, Dockerfile, and benchmark README"
                className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Completion status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
              >
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="mt-2 w-full py-2.5 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingId ? 'Update Project' : 'Save Project'}
            </button>
          </form>
        </section>

        {/* Documented Evidence List */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">Documented Artifacts</h2>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              {projects.length} {projects.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {!projects.length ? (
              <div className="bg-surface-container border border-outline rounded-lg p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md min-h-[280px]">
                <div className="w-12 h-12 rounded-lg bg-surface-container-low border border-outline flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    folder_code
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs max-w-sm">
                  <h3 className="font-title text-title-lg text-on-surface">
                    Showcase your skills through projects.
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Add your projects to build evidence of your practical experience.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => titleInputRef.current?.focus()}
                  className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary"
                >
                  Add Your First Project
                </button>
              </div>
            ) : (
              projects.map((p) => {
                const hasRepo = Boolean(p.repositoryUrl);
                const badgeCls =
                  hasRepo && p.status === 'Completed'
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-container-high text-on-surface-variant';
                const badgeLabel =
                  hasRepo && p.status === 'Completed'
                    ? 'Evidence Linked'
                    : hasRepo
                      ? 'Repo Attached (In Progress)'
                      : 'Self-reported';
                const tags = Array.from(
                  new Set([...(p.technologies || []), ...(p.skillsDemonstrated || [])])
                );

                return (
                  <article
                    key={p.id}
                    className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm"
                  >
                    <div className="flex items-start justify-between gap-gutter-md">
                      <div>
                        <h3 className="font-title text-title-lg text-on-surface">
                          {p.projectName}
                        </h3>
                        <p className="font-body text-body-sm text-on-surface-variant">{p.status}</p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded font-label text-label-sm shrink-0 ${badgeCls}`}
                      >
                        {badgeLabel}
                      </span>
                    </div>

                    <p className="font-body text-body-sm text-on-surface-variant">
                      {p.description}
                    </p>
                    {p.evidenceSummary && (
                      <p className="font-body text-body-sm text-secondary">{p.evidenceSummary}</p>
                    )}

                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {tags.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface-variant"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-gutter-xs border-t border-outline-variant gap-2">
                      {hasRepo ? (
                        <a
                          href={p.repositoryUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-mono-sm text-secondary truncate hover:underline"
                        >
                          {p.repositoryUrl.replace(/^https?:\/\//, '')}
                        </a>
                      ) : (
                        <span className="font-mono text-mono-sm text-on-surface-variant">
                          No repository linked
                        </span>
                      )}
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          className="font-body text-label-sm text-secondary hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          className="font-body text-label-sm text-error hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </main>
    </WorkspaceLayout>
  );
}
