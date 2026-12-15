import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import {
  DAILY_HOURS_OPTIONS,
  DURATION_OPTIONS,
  LEARNING_STYLES,
  PROFICIENCY_LEVELS,
  ROLE_SKILLS_MAP,
  TARGET_ROLES,
} from '../data/roles';
import { useCareerPilot } from '../context/CareerPilotContext';

const STEP_LABELS = [
  { step: 1, num: '01', label: 'Personal Info' },
  { step: 2, num: '02', label: 'Target Role' },
  { step: 3, num: '03', label: 'Current Skills' },
  { step: 4, num: '04', label: 'Timeline' },
  { step: 5, num: '05', label: 'Preferences' },
];

export default function OnboardingPage() {
  const { authUser, profile, saveOnboardingProfile } = useCareerPilot();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [maxReached, setMaxReached] = useState(1);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveLabel, setSaveLabel] = useState('Saves to your profile');

  const [fullName, setFullName] = useState('');
  const [university, setUniversity] = useState('');
  const [degree, setDegree] = useState('B.Tech / B.E.');
  const [branch, setBranch] = useState('');
  const [graduationYear, setGraduationYear] = useState('2027');
  const [currentLevel, setCurrentLevel] = useState('Undergraduate Student');
  const [selectedRole, setSelectedRole] = useState('AI/ML Engineer');
  const [customRole, setCustomRole] = useState('');
  const [skills, setSkills] = useState({});
  const [duration, setDuration] = useState('6 months');
  const [hoursPerDay, setHoursPerDay] = useState('2 hours / day');
  const [githubUrl, setGithubUrl] = useState('');
  const [learningStyle, setLearningStyle] = useState(LEARNING_STYLES[0]);
  const [targetCompanies, setTargetCompanies] = useState('');

  useEffect(() => {
    setFullName(profile.fullName || authUser?.displayName || '');
    setUniversity(profile.university || profile.education || '');
    setDegree(profile.degree || 'B.Tech / B.E.');
    setBranch(profile.branch || profile.specialization || '');
    setGraduationYear(profile.graduationYear || '2027');
    setCurrentLevel(profile.currentLevel || 'Undergraduate Student');
    if (profile.targetRole) {
      if (TARGET_ROLES.includes(profile.targetRole) && profile.targetRole !== 'Custom') {
        setSelectedRole(profile.targetRole);
      } else {
        setSelectedRole('Custom');
        setCustomRole(profile.targetRole);
      }
    }
    if (profile.existingSkills && typeof profile.existingSkills === 'object') {
      setSkills(profile.existingSkills);
    }
    if (profile.targetTimeline) setDuration(profile.targetTimeline);
    if (profile.availableStudyHours) setHoursPerDay(profile.availableStudyHours);
    if (profile.githubUrl) setGithubUrl(profile.githubUrl);
    if (profile.learningStyle) setLearningStyle(profile.learningStyle);
    if (profile.targetCompanies) setTargetCompanies(profile.targetCompanies);
  }, [authUser, profile]);

  const roleSkills = ROLE_SKILLS_MAP[selectedRole] || ROLE_SKILLS_MAP.Custom;

  useEffect(() => {
    setSkills((prev) => {
      const next = { ...prev };
      let changed = false;
      roleSkills.forEach((s) => {
        if (!next[s.name]) {
          next[s.name] = s.def;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [roleSkills]);

  const effectiveRole =
    selectedRole === 'Custom' ? customRole.trim() || 'Custom Career Role' : selectedRole;

  function validateStep(step) {
    setError('');
    if (step === 1) {
      if (!fullName.trim() || !university.trim() || !branch.trim()) {
        setError('Please enter your full name, university, and engineering branch to continue.');
        return false;
      }
    }
    if (step === 2 && selectedRole === 'Custom' && !customRole.trim()) {
      setError('Please specify your custom career role before continuing.');
      return false;
    }
    if (step === 4 && githubUrl.trim() && !/^https?:\/\/.+/.test(githubUrl.trim())) {
      setError('Enter a valid GitHub profile URL starting with https:// or http://.');
      return false;
    }
    return true;
  }

  async function persistStep() {
    setSaving(true);
    try {
      await saveOnboardingProfile({
        fullName: fullName.trim(),
        education: university.trim(),
        university: university.trim(),
        degree,
        specialization: branch.trim(),
        branch: branch.trim(),
        graduationYear,
        currentLevel,
        targetRole: selectedRole === 'Custom' ? customRole.trim() : selectedRole,
        targetTimeline: duration,
        availableStudyHours: hoursPerDay,
        githubUrl: githubUrl.trim(),
        learningStyle,
        targetCompanies: targetCompanies.trim(),
        existingSkills: skills,
      });
      setSaveLabel(
        `Saved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      );
    } catch (err) {
      setError(err.message || 'Unable to save your onboarding details.');
      throw err;
    } finally {
      setSaving(false);
    }
  }

  async function handleNext() {
    if (!validateStep(currentStep)) return;
    try {
      await persistStep();
      if (currentStep < 5) {
        const nextStep = currentStep + 1;
        setCurrentStep(nextStep);
        setMaxReached((prev) => Math.max(prev, nextStep));
      } else {
        navigate('/dashboard');
      }
    } catch {
      // Error message already displayed
    }
  }

  function handleStepJump(targetStep) {
    if (targetStep <= maxReached || validateStep(currentStep)) {
      setError('');
      setCurrentStep(targetStep);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="border-b border-outline-variant bg-surface-container-low">
        <div className="max-w-4xl mx-auto px-gutter-lg h-16 flex items-center justify-between">
          <BrandLogo to="/dashboard" size={24} />
          <div className="flex items-center gap-gutter-md">
            <span className="font-mono text-mono-sm text-on-surface-variant hidden sm:inline">
              {saveLabel}
            </span>
            <span className="font-mono text-mono-sm text-secondary tabular-nums">
              STEP {currentStep} OF 5
            </span>
          </div>
        </div>

        {/* Visual 5-Step Stepper */}
        <div className="max-w-4xl mx-auto px-gutter-lg pb-gutter-md">
          <nav aria-label="Onboarding steps" className="grid grid-cols-5 gap-gutter-xs">
            {STEP_LABELS.map((item) => {
              const isCurrent = item.step === currentStep;
              const isDone = item.step < currentStep;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => handleStepJump(item.step)}
                  className={`text-left p-2 rounded bg-surface-container transition-colors ${
                    isCurrent
                      ? 'border border-primary text-on-surface'
                      : isDone
                        ? 'border border-outline text-on-surface'
                        : 'border border-outline-variant text-on-surface-variant'
                  }`}
                >
                  <span
                    className={`block font-mono text-mono-sm ${isCurrent ? 'text-secondary' : ''}`}
                  >
                    {item.num}
                  </span>
                  <span className="hidden sm:block font-label text-label-sm truncate">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-gutter-lg py-10 md:py-12 flex flex-col gap-gutter-xl">
        {error && (
          <div
            role="alert"
            className="p-gutter-md rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
          >
            {error}
          </div>
        )}

        {currentStep === 1 && (
          <section className="flex flex-col gap-gutter-lg">
            <div>
              <h1 className="font-headline text-headline-lg text-on-surface mb-gutter-xs">
                Personal Information
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Tell us about your academic background so we can calibrate your graduation
                timeline.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md bg-surface-container border border-outline rounded-lg p-gutter-lg">
              <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                <span className="font-label text-label-md text-on-surface">
                  Full name <span className="text-error" aria-hidden="true">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                <span className="font-label text-label-md text-on-surface">
                  College or University <span className="text-error" aria-hidden="true">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  placeholder="e.g., National Institute of Technology"
                  className="rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Degree &amp; Level
                </span>
                <select
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="B.Tech / B.E.">B.Tech / B.E.</option>
                  <option value="B.S. / B.Sc.">B.S. / B.Sc.</option>
                  <option value="M.Tech / M.S.">M.Tech / M.S.</option>
                  <option value="Diploma / Other">Diploma / Other</option>
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Current Academic Standing
                </span>
                <select
                  value={currentLevel}
                  onChange={(e) => setCurrentLevel(e.target.value)}
                  className="rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="Undergraduate Student">Undergraduate Student</option>
                  <option value="Final Year Student">Final Year Student</option>
                  <option value="Graduate Student">Graduate Student</option>
                  <option value="Recent Graduate">Recent Graduate</option>
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Engineering branch <span className="text-error" aria-hidden="true">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="e.g., Computer Science & Engineering"
                  className="rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Graduation year</span>
                <select
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                  <option value="2028">2028</option>
                  <option value="2029">2029</option>
                  <option value="2030">2030</option>
                </select>
              </label>
            </div>
          </section>
        )}

        {currentStep === 2 && (
          <section className="flex flex-col gap-gutter-lg">
            <div>
              <h1 className="font-headline text-headline-lg text-on-surface mb-gutter-xs">
                Target Career Role
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Choose the primary engineering role you are preparing for. Step 3 will adapt its
                skill list to your selection.
              </p>
            </div>
            <fieldset className="flex flex-col gap-gutter-sm">
              <legend className="sr-only">Target career role</legend>
              <div role="radiogroup" className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                {TARGET_ROLES.map((role) => {
                  const checked = selectedRole === role;
                  const label = role === 'Custom' ? 'Custom Career Role' : role;
                  return (
                    <label
                      key={role}
                      className={`flex items-center gap-gutter-sm p-gutter-md rounded-lg cursor-pointer transition-colors ${
                        checked
                          ? 'bg-surface-container border-2 border-primary text-on-surface'
                          : 'bg-surface-container-low border border-outline text-on-surface-variant hover:border-secondary'
                      }`}
                    >
                      <input
                        type="radio"
                        name="target-role"
                        value={role}
                        checked={checked}
                        onChange={() => setSelectedRole(role)}
                        className="bg-surface-container-low border-outline text-primary focus:ring-primary"
                      />
                      <span className="font-title text-title-md">{label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            {selectedRole === 'Custom' && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Specify custom career role <span className="text-error" aria-hidden="true">*</span>
                </span>
                <input
                  type="text"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  placeholder="e.g., Robotics Perception Engineer"
                  className="rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            )}
          </section>
        )}

        {currentStep === 3 && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
              <div>
                <h1 className="font-headline text-headline-lg text-on-surface mb-gutter-xs">
                  Current Skill Level
                </h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  Rate your current proficiency for{' '}
                  <strong className="text-on-surface">{effectiveRole}</strong>.
                </p>
              </div>
              <span className="font-mono text-mono-sm text-secondary">Role-calibrated list</span>
            </div>
            <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col divide-y divide-outline-variant">
              {roleSkills.map((skill, idx) => (
                <div
                  key={skill.name}
                  className={`grid grid-cols-1 sm:grid-cols-12 gap-gutter-sm items-center py-gutter-md ${
                    idx === 0 ? 'pt-0' : ''
                  } ${idx === roleSkills.length - 1 ? 'pb-0' : ''}`}
                >
                  <label
                    htmlFor={`skill-select-${idx}`}
                    className="sm:col-span-5 font-title text-title-md text-on-surface"
                  >
                    {skill.name}
                  </label>
                  <select
                    id={`skill-select-${idx}`}
                    value={skills[skill.name] || skill.def}
                    onChange={(e) =>
                      setSkills((prev) => ({ ...prev, [skill.name]: e.target.value }))
                    }
                    className="sm:col-span-7 rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    {PROFICIENCY_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </section>
        )}

        {currentStep === 4 && (
          <section className="flex flex-col gap-gutter-lg">
            <div>
              <h1 className="font-headline text-headline-lg text-on-surface mb-gutter-xs">
                Career Timeline
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Set your preparation horizon and daily study capacity so your roadmap pacing stays
                realistic.
              </p>
            </div>
            <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Preparation duration <span className="text-error" aria-hidden="true">*</span>
                </span>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  {DURATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Available study hours per day{' '}
                  <span className="text-error" aria-hidden="true">*</span>
                </span>
                <select
                  value={hoursPerDay}
                  onChange={(e) => setHoursPerDay(e.target.value)}
                  className="rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  {DAILY_HOURS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                <span className="font-label text-label-md text-on-surface">
                  GitHub profile URL (optional)
                </span>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username"
                  className="rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            </div>
          </section>
        )}

        {currentStep === 5 && (
          <section className="flex flex-col gap-gutter-lg">
            <div>
              <h1 className="font-headline text-headline-lg text-on-surface mb-gutter-xs">
                Learning Preferences &amp; Confirmation
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Choose how you learn best and review your profile setup before opening your
                dashboard.
              </p>
            </div>
            <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg grid grid-cols-1 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Preferred learning style
                </span>
                <select
                  value={learningStyle}
                  onChange={(e) => setLearningStyle(e.target.value)}
                  className="rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface"
                >
                  {LEARNING_STYLES.map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Target companies or industries
                </span>
                <input
                  type="text"
                  value={targetCompanies}
                  onChange={(e) => setTargetCompanies(e.target.value)}
                  placeholder="e.g., Cloud infrastructure, Applied AI labs, FinTech"
                  className="rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface placeholder:text-on-surface-variant"
                />
              </label>

              <div className="mt-gutter-xs p-gutter-md rounded bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-sm">
                <span className="font-mono text-mono-sm text-secondary uppercase">Setup Summary</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm text-body-sm">
                  <div>
                    <span className="text-on-surface-variant">Student:</span>{' '}
                    <strong className="text-on-surface">{fullName.trim() || 'Student'}</strong>
                  </div>
                  <div>
                    <span className="text-on-surface-variant">Target Role:</span>{' '}
                    <strong className="text-on-surface">{effectiveRole}</strong>
                  </div>
                  <div>
                    <span className="text-on-surface-variant">Timeline:</span>{' '}
                    <strong className="text-on-surface">
                      {duration}, {hoursPerDay}
                    </strong>
                  </div>
                  <div>
                    <span className="text-on-surface-variant">Skills Logged:</span>{' '}
                    <strong className="text-on-surface">
                      {Object.keys(skills).length} skills assessed
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Navigation Controls */}
        <div className="flex items-center justify-between pt-gutter-md border-t border-outline-variant">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={() => {
                setError('');
                setCurrentStep((prev) => Math.max(1, prev - 1));
              }}
              className="px-gutter-lg py-3 rounded bg-surface-container border border-outline text-on-surface font-body text-label-lg hover:border-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            disabled={saving}
            onClick={handleNext}
            className="px-gutter-lg py-3 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            {saving
              ? 'Saving...'
              : currentStep === 5
                ? 'Finish & Open Dashboard'
                : 'Continue'}
          </button>
        </div>
      </main>
    </div>
  );
}
