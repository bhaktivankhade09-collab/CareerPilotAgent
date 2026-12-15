import { useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../components/Modal';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { PROFICIENCY_LEVELS } from '../data/roles';
import { useCareerPilot } from '../context/CareerPilotContext';

export default function ProfilePage() {
  const {
    profile,
    projects,
    studentDisplay,
    updateSkillLevel,
    attachSkillEvidence,
    showToast,
  } = useCareerPilot();

  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [artifactUrl, setArtifactUrl] = useState('');
  const [evidenceError, setEvidenceError] = useState('');
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Beginner');
  const [savingSkill, setSavingSkill] = useState(false);

  const existingSkills = profile.existingSkills || {};
  const skillEvidence = profile.skillEvidence || {};

  const skillRows = Object.keys(existingSkills).map((name) => {
    const directEvidence = skillEvidence[name]?.url || '';
    const projectMatch = projects.find(
      (p) =>
        p.repositoryUrl &&
        Array.isArray(p.skillsDemonstrated) &&
        p.skillsDemonstrated.some((s) => s.toLowerCase() === name.toLowerCase())
    );
    const linkedUrl = directEvidence || projectMatch?.repositoryUrl || '';
    const status = directEvidence
      ? 'Evidence Linked'
      : projectMatch
        ? 'Project Linked'
        : 'Self-reported';

    return {
      name,
      level: existingSkills[name],
      status,
      artifact: linkedUrl ? linkedUrl.replace(/^https?:\/\//, '') : 'None attached',
    };
  });

  async function handleAddCustomSkill(e) {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    setSavingSkill(true);
    try {
      await updateSkillLevel(trimmed, newSkillLevel);
      setNewSkillName('');
      showToast(`Added ${trimmed} (${newSkillLevel}) to your profile.`);
    } catch (err) {
      showToast(err.message || 'Unable to save skill.');
    } finally {
      setSavingSkill(false);
    }
  }

  async function handleLevelChange(skillName, nextLevel) {
    try {
      await updateSkillLevel(skillName, nextLevel);
      showToast(`Updated ${skillName} proficiency to ${nextLevel}.`);
    } catch (err) {
      showToast(err.message || 'Unable to update skill proficiency.');
    }
  }

  function openEvidenceModal() {
    setEvidenceError('');
    setArtifactUrl('');
    setSelectedSkill(skillRows[0]?.name || '');
    setEvidenceModalOpen(true);
  }

  async function handleEvidenceSubmit(e) {
    e.preventDefault();
    setEvidenceError('');
    const trimmedUrl = artifactUrl.trim();
    if (!selectedSkill) {
      setEvidenceError('Select a skill from your inventory first.');
      return;
    }
    if (!/^https?:\/\/.+/.test(trimmedUrl)) {
      setEvidenceError('Enter a valid URL starting with https:// or http://.');
      return;
    }
    try {
      await attachSkillEvidence(selectedSkill, trimmedUrl);
      setEvidenceModalOpen(false);
      setArtifactUrl('');
      showToast(`Attached evidence link to ${selectedSkill}.`);
    } catch (err) {
      setEvidenceError(err.message || 'Unable to save evidence.');
    }
  }

  const academicParts = [];
  if (profile.university) academicParts.push(profile.university);
  if (profile.branch) {
    academicParts.push(
      `${profile.branch}${profile.graduationYear ? ` (${profile.graduationYear})` : ''}`
    );
  }

  const headerAction = (
    <Link
      to="/onboarding"
      className="px-gutter-md py-2 rounded bg-surface-container border border-outline text-on-surface font-body text-label-md hover:border-secondary"
    >
      Edit Profile
    </Link>
  );

  return (
    <WorkspaceLayout title="My Career Profile" headerAction={headerAction}>
      <main className="flex-1 p-gutter-lg md:p-gutter-xl max-w-[1100px] w-full mx-auto flex flex-col gap-gutter-xl">
        {!academicParts.length && (
          <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-title text-title-md text-on-surface">
                Complete your career profile
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Add your academic details, target engineering role, and baseline skills to
                personalize your readiness analysis.
              </p>
            </div>
            <Link
              to="/onboarding"
              className="px-gutter-md py-2.5 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary shrink-0 text-center"
            >
              Complete Profile
            </Link>
          </div>
        )}

        <section className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <div className="w-14 h-14 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-headline-md shrink-0">
              {studentDisplay.initials}
            </div>
            <div>
              <h1 className="font-headline text-headline-md text-on-surface">
                {studentDisplay.rawName || 'Student Profile'}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                {academicParts.length ? academicParts.join(' | ') : 'Academic details not added yet'}
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:items-end gap-1">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              Target Role
            </span>
            <span className="px-3 py-1.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg">
              {profile.targetRole || 'Not selected'}
            </span>
          </div>
        </section>

        {/* Self-Reported vs Evidence-Supported Skills */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Skill Inventory &amp; Evidence Status
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Update proficiency inline, add new skills, or attach a repository URL to verify a
                skill.
              </p>
            </div>
            <button
              type="button"
              onClick={openEvidenceModal}
              disabled={!skillRows.length}
              className="px-gutter-md py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Evidence
            </button>
          </div>

          <form
            onSubmit={handleAddCustomSkill}
            className="bg-surface-container border border-outline rounded-lg p-gutter-md flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm"
          >
            <input
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="Add a technical skill (e.g., PostgreSQL, Docker, TypeScript)..."
              className="flex-1 rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant"
            />
            <select
              value={newSkillLevel}
              onChange={(e) => setNewSkillLevel(e.target.value)}
              aria-label="Proficiency level for new skill"
              className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
            >
              {PROFICIENCY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={savingSkill || !newSkillName.trim()}
              className="px-gutter-md py-2 rounded bg-surface-container-high border border-outline text-on-surface font-body text-label-md hover:border-secondary disabled:opacity-50"
            >
              Add Skill
            </button>
          </form>

          <div className="bg-surface-container border border-outline rounded-lg overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline">
                  <th className="px-gutter-lg py-3 font-label text-label-md text-on-surface-variant">
                    Skill
                  </th>
                  <th className="px-gutter-lg py-3 font-label text-label-md text-on-surface-variant">
                    Proficiency
                  </th>
                  <th className="px-gutter-lg py-3 font-label text-label-md text-on-surface-variant">
                    Evidence Status
                  </th>
                  <th className="px-gutter-lg py-3 font-label text-label-md text-on-surface-variant">
                    Linked Artifact
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-body text-body-md">
                {!skillRows.length ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-gutter-lg py-8 text-center text-on-surface-variant"
                    >
                      No skills logged yet. Add skills above or{' '}
                      <Link to="/onboarding" className="text-secondary hover:underline">
                        complete your onboarding profile
                      </Link>
                      .
                    </td>
                  </tr>
                ) : (
                  skillRows.map((sk) => {
                    const hasEvidence = sk.status !== 'Self-reported';
                    return (
                      <tr key={sk.name}>
                        <td className="px-gutter-lg py-3.5 text-on-surface font-medium">
                          {sk.name}
                        </td>
                        <td className="px-gutter-lg py-3.5">
                          <select
                            aria-label={`Proficiency for ${sk.name}`}
                            value={sk.level}
                            onChange={(e) => handleLevelChange(sk.name, e.target.value)}
                            className="rounded bg-surface-container-low border border-outline px-2.5 py-1.5 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                          >
                            {PROFICIENCY_LEVELS.map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-gutter-lg py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded font-label text-label-sm ${
                              hasEvidence
                                ? 'bg-primary-container text-on-primary-container'
                                : 'bg-surface-container-high text-on-surface-variant'
                            }`}
                          >
                            {sk.status}
                          </span>
                        </td>
                        <td
                          className={`px-gutter-lg py-3.5 ${
                            hasEvidence
                              ? 'text-secondary font-mono text-mono-sm'
                              : 'text-on-surface-variant'
                          }`}
                        >
                          {sk.artifact}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Projects & Evidence Summary */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              Projects &amp; Evidence Summary
            </h2>
            <Link to="/projects" className="font-body text-label-md text-secondary hover:underline">
              Manage all projects
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {!projects.length ? (
              <article className="md:col-span-2 bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div>
                  <h3 className="font-title text-title-md text-on-surface">
                    No projects documented yet
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Add your projects to build practical evidence of your skills.
                  </p>
                </div>
                <Link
                  to="/projects"
                  className="px-gutter-md py-2 rounded bg-primary text-on-primary font-body text-label-md hover:bg-secondary shrink-0 text-center"
                >
                  Add Your First Project
                </Link>
              </article>
            ) : (
              projects.map((p) => {
                const hasRepo = Boolean(p.repositoryUrl);
                return (
                  <article
                    key={p.id}
                    className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-title-md text-on-surface">{p.projectName}</h3>
                      <span
                        className={`px-2 py-0.5 rounded font-label text-label-sm ${
                          hasRepo
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {hasRepo ? 'Link provided' : 'Self-reported'}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {p.description}
                    </p>
                    {hasRepo && (
                      <span className="font-mono text-mono-sm text-secondary pt-1 truncate">
                        {p.repositoryUrl.replace(/^https?:\/\//, '')}
                      </span>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </section>
      </main>

      <Modal
        open={evidenceModalOpen}
        onClose={() => setEvidenceModalOpen(false)}
        titleId="evidence-modal-title"
      >
        <div className="flex items-center justify-between">
          <h2 id="evidence-modal-title" className="font-headline text-headline-md text-on-surface">
            Attach Skill Evidence
          </h2>
          <button
            type="button"
            onClick={() => setEvidenceModalOpen(false)}
            aria-label="Close modal"
            className="text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
        {evidenceError && (
          <div
            role="alert"
            className="p-gutter-sm rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
          >
            {evidenceError}
          </div>
        )}
        <form onSubmit={handleEvidenceSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Select skill</span>
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="rounded bg-surface-container-low border border-outline px-3 py-2.5 text-body-md text-on-surface"
            >
              {skillRows.map((sk) => (
                <option key={sk.name} value={sk.name}>
                  {sk.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">
              Artifact / GitHub URL <span className="text-error">*</span>
            </span>
            <input
              type="url"
              required
              value={artifactUrl}
              onChange={(e) => setArtifactUrl(e.target.value)}
              placeholder="https://github.com/username/repository"
              className="rounded bg-surface-container-low border border-outline px-3 py-2.5 text-body-md text-on-surface"
            />
          </label>
          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => setEvidenceModalOpen(false)}
              className="px-gutter-md py-2 rounded bg-surface-container-low border border-outline text-on-surface font-body text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-md py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary"
            >
              Save Evidence
            </button>
          </div>
        </form>
      </Modal>
    </WorkspaceLayout>
  );
}
