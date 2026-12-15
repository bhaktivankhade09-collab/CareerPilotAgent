import { useEffect, useRef, useState } from 'react';
import LoadingSkeleton from '../components/LoadingSkeleton';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { useCareerPilot } from '../context/CareerPilotContext';

const EMPTY_EXTRACTED = {
  mandatory_technical_skills: [],
  preferred_technical_skills: [],
  programming_languages: [],
  frameworks_and_libraries: [],
  tools_and_platforms: [],
  databases: [],
  education_requirements: [],
  experience_requirements: '',
  soft_skills: [],
  certifications: [],
};

export default function JobAnalyzerPage() {
  const {
    jds,
    analyzeJobDescription,
    saveJobDescription,
    selectActiveJobDescription,
    deleteJobDescription,
    showToast,
  } = useCareerPilot();

  const companyInputRef = useRef(null);
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Entry Level / New Grad (0 to 2 years)');
  const [description, setDescription] = useState('');
  const [extracted, setExtracted] = useState(null);
  const [newMandatory, setNewMandatory] = useState('');
  const [newPreferred, setNewPreferred] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const active = jds.find((j) => j.active) || jds[0];
    if (active && !extracted && !description) {
      setCompany(active.company || '');
      setJobTitle(active.jobTitle || '');
      setExperienceLevel(active.experienceLevel || 'Entry Level / New Grad (0 to 2 years)');
      setDescription(active.description || '');
      if (active.extractedRequirements) {
        setExtracted({ ...EMPTY_EXTRACTED, ...active.extractedRequirements });
      }
    }
  }, [jds, extracted, description]);

  async function handleAnalyze() {
    setError('');
    if (!company.trim() || !jobTitle.trim() || description.trim().length < 40) {
      setError(
        'Enter a company name, job title, and at least 40 characters of job description text.'
      );
      return;
    }

    setAnalyzing(true);
    try {
      const res = await analyzeJobDescription({
        company: company.trim(),
        job_title: jobTitle.trim(),
        experience_level: experienceLevel,
        description: description.trim(),
      });
      setExtracted({ ...EMPTY_EXTRACTED, ...res.extracted_requirements });
      showToast(`Extracted structured requirements from ${company.trim()}.`);
    } catch (err) {
      setError(err.message || 'Unable to analyze job description right now.');
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleSaveJd() {
    setError('');
    if (!company.trim() || !jobTitle.trim() || !extracted) {
      setError('Analyze a job description before saving it to your workspace.');
      return;
    }
    setSaving(true);
    try {
      await saveJobDescription({
        company: company.trim(),
        jobTitle: jobTitle.trim(),
        experienceLevel,
        description: description.trim(),
        extractedRequirements: extracted,
        dateLabel: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      });
      showToast('Saved job description and updated skill-gap baseline.');
    } catch (err) {
      setError(err.message || 'Unable to save job description.');
    } finally {
      setSaving(false);
    }
  }

  async function handleLoadSaved(jd) {
    setError('');
    setCompany(jd.company || '');
    setJobTitle(jd.jobTitle || '');
    setExperienceLevel(jd.experienceLevel || 'Entry Level / New Grad (0 to 2 years)');
    setDescription(jd.description || '');
    setExtracted({ ...EMPTY_EXTRACTED, ...(jd.extractedRequirements || {}) });
    await selectActiveJobDescription(jd.id);
    showToast(`Loaded ${jd.company} requirements.`);
  }

  async function handleDeleteSaved(id) {
    try {
      await deleteJobDescription(id);
      showToast('Removed saved job description.');
    } catch (err) {
      setError(err.message || 'Unable to delete job description.');
    }
  }

  function removeTag(field, idx) {
    setExtracted((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx),
    }));
  }

  function addTag(field, value, clearFn) {
    const trimmed = value.trim();
    if (!trimmed) return;
    setExtracted((prev) => {
      const current = prev[field] || [];
      if (current.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return prev;
      return { ...prev, [field]: [...current, trimmed] };
    });
    clearFn('');
  }

  return (
    <WorkspaceLayout title="Job Description Analyzer">
      <main className="flex-1 p-gutter-lg md:p-gutter-xl max-w-[1200px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        {/* Stage 1: Input Form & Saved JDs */}
        <section className="lg:col-span-6 flex flex-col gap-gutter-md">
          <h1 className="font-headline text-headline-md text-on-surface">
            1. Paste Job Description
          </h1>

          <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            {error && (
              <div
                role="alert"
                className="p-gutter-sm rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Company name <span className="text-error">*</span>
                </span>
                <input
                  ref={companyInputRef}
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g., Acme Cloud Systems"
                  className="rounded bg-surface-container-low border border-outline px-3 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Job title <span className="text-error">*</span>
                </span>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g., Junior AI/ML Engineer"
                  className="rounded bg-surface-container-low border border-outline px-3 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant"
                />
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Experience level</span>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="rounded bg-surface-container-low border border-outline px-3 py-2.5 text-body-md text-on-surface"
              >
                <option value="Entry Level / New Grad (0 to 2 years)">
                  Entry Level / New Grad (0 to 2 years)
                </option>
                <option value="Internship">Internship</option>
                <option value="Mid Level (2+ years)">Mid Level (2+ years)</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">
                  Full job description text <span className="text-error">*</span>
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  {description.trim().length} chars (min 40)
                </span>
              </div>
              <textarea
                rows={7}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Paste the full job description here (minimum 40 characters)..."
                className="rounded bg-surface-container-low border border-outline px-3 py-2.5 text-body-sm text-on-surface placeholder:text-on-surface-variant"
              />
            </label>

            <button
              type="button"
              disabled={analyzing}
              onClick={handleAnalyze}
              className="w-full py-3 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary transition-colors duration-state-change disabled:opacity-50"
            >
              {analyzing ? 'Analyzing Requirements...' : 'Analyze Job Description'}
            </button>
          </div>

          {/* Saved Job Descriptions */}
          <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Saved Job Descriptions</h2>
            <div className="flex flex-col divide-y divide-outline-variant text-body-sm">
              {!jds.length ? (
                <p className="py-3 text-on-surface-variant">
                  No saved job descriptions yet. Analyze and save a posting to build your skill-gap
                  baseline.
                </p>
              ) : (
                jds.map((jd) => (
                  <div key={jd.id} className="py-2.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleLoadSaved(jd)}
                      className={`text-left ${
                        jd.active
                          ? 'text-on-surface font-medium'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {jd.company}: {jd.jobTitle}
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      {jd.active && (
                        <span className="font-mono text-mono-sm text-secondary">Active</span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteSaved(jd.id)}
                        className="font-mono text-mono-sm text-error hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Stage 2: Extracted & Editable Results */}
        <section className="lg:col-span-6 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              2. Extracted Requirements
            </h2>
            {extracted && !analyzing && (
              <span className="font-mono text-mono-sm text-secondary">
                Click × to remove, or add below
              </span>
            )}
          </div>

          {analyzing ? (
            <LoadingSkeleton lines={3} />
          ) : !extracted ? (
            <div className="bg-surface-container border border-outline rounded-lg p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md min-h-[360px]">
              <div className="w-12 h-12 rounded-lg bg-surface-container-low border border-outline flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  document_scanner
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs max-w-sm">
                <h3 className="font-title text-title-lg text-on-surface">
                  Ready to analyze your first opportunity?
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Paste a job description to extract structured mandatory and preferred skills.
                </p>
              </div>
              <button
                type="button"
                onClick={() => companyInputRef.current?.focus()}
                className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary"
              >
                Start Analyzing
              </button>
            </div>
          ) : (
            <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-label text-label-md text-on-surface">
                    Mandatory Technical Skills
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant">Required</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!extracted.mandatory_technical_skills.length ? (
                    <span className="font-body text-body-sm text-on-surface-variant">
                      None extracted. Add mandatory skills below if specified.
                    </span>
                  ) : (
                    extracted.mandatory_technical_skills.map((skill, idx) => (
                      <span
                        key={`${skill}-${idx}`}
                        className="px-2.5 py-1 rounded font-label text-label-sm inline-flex items-center gap-1.5 bg-primary-container text-on-primary-container"
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => removeTag('mandatory_technical_skills', idx)}
                          aria-label={`Remove ${skill}`}
                          className="hover:opacity-75"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={newMandatory}
                    onChange={(e) => setNewMandatory(e.target.value)}
                    placeholder="Add mandatory skill..."
                    className="flex-1 rounded bg-surface-container-low border border-outline px-3 py-1.5 text-body-sm text-on-surface"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addTag('mandatory_technical_skills', newMandatory, setNewMandatory)
                    }
                    className="px-3 py-1.5 rounded bg-surface-container-high border border-outline text-on-surface font-label text-label-sm hover:border-secondary"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="pt-gutter-sm border-t border-outline-variant">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-label text-label-md text-on-surface">
                    Preferred Skills &amp; Tools
                  </span>
                  <span className="font-mono text-mono-sm text-secondary">Preferred</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!extracted.preferred_technical_skills.length ? (
                    <span className="font-body text-body-sm text-on-surface-variant">
                      None extracted. Add preferred skills below if applicable.
                    </span>
                  ) : (
                    extracted.preferred_technical_skills.map((skill, idx) => (
                      <span
                        key={`${skill}-${idx}`}
                        className="px-2.5 py-1 rounded font-label text-label-sm inline-flex items-center gap-1.5 bg-surface-container-high border border-outline text-on-surface"
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => removeTag('preferred_technical_skills', idx)}
                          aria-label={`Remove ${skill}`}
                          className="hover:opacity-75"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={newPreferred}
                    onChange={(e) => setNewPreferred(e.target.value)}
                    placeholder="Add preferred skill..."
                    className="flex-1 rounded bg-surface-container-low border border-outline px-3 py-1.5 text-body-sm text-on-surface"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addTag('preferred_technical_skills', newPreferred, setNewPreferred)
                    }
                    className="px-3 py-1.5 rounded bg-surface-container-high border border-outline text-on-surface font-label text-label-sm hover:border-secondary"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Categorized Technical Stack */}
              <div className="pt-gutter-sm border-t border-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant block mb-1">
                    Programming Languages
                  </span>
                  <p className="font-body text-body-sm text-on-surface">
                    {extracted.programming_languages.length
                      ? extracted.programming_languages.join(', ')
                      : 'Not explicitly specified'}
                  </p>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant block mb-1">
                    Frameworks &amp; Libraries
                  </span>
                  <p className="font-body text-body-sm text-on-surface">
                    {extracted.frameworks_and_libraries.length
                      ? extracted.frameworks_and_libraries.join(', ')
                      : 'Not explicitly specified'}
                  </p>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant block mb-1">
                    Tools &amp; Platforms
                  </span>
                  <p className="font-body text-body-sm text-on-surface">
                    {extracted.tools_and_platforms.length
                      ? extracted.tools_and_platforms.join(', ')
                      : 'Not explicitly specified'}
                  </p>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant block mb-1">
                    Databases
                  </span>
                  <p className="font-body text-body-sm text-on-surface">
                    {extracted.databases.length
                      ? extracted.databases.join(', ')
                      : 'Not explicitly specified'}
                  </p>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant block mb-1">
                    Experience Requirements
                  </span>
                  <p className="font-body text-body-sm text-on-surface">
                    {extracted.experience_requirements || experienceLevel}
                  </p>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant block mb-1">
                    Education Requirements
                  </span>
                  <p className="font-body text-body-sm text-on-surface">
                    {extracted.education_requirements.length
                      ? extracted.education_requirements.join(', ')
                      : 'Not explicitly specified'}
                  </p>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant block mb-1">
                    Soft Skills
                  </span>
                  <p className="font-body text-body-sm text-on-surface">
                    {extracted.soft_skills.length
                      ? extracted.soft_skills.join(', ')
                      : 'Not explicitly specified'}
                  </p>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant block mb-1">
                    Relevant Certifications
                  </span>
                  <p className="font-body text-body-sm text-on-surface">
                    {extracted.certifications.length
                      ? extracted.certifications.join(', ')
                      : 'None specified'}
                  </p>
                </div>
              </div>

              <div className="pt-gutter-md border-t border-outline-variant flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveJd}
                  className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save & Update Skill Gaps'}
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </WorkspaceLayout>
  );
}
