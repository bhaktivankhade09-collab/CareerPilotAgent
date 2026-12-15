import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { LEARNING_STYLES, TARGET_ROLES } from '../data/roles';
import { useCareerPilot } from '../context/CareerPilotContext';

export default function SettingsPage() {
  const {
    authUser,
    profile,
    settings,
    studentDisplay,
    updatePersonalName,
    updatePreferences,
    sendPasswordReset,
    updateStudentEmail,
    logoutStudent,
    deleteStudentAccount,
    showToast,
  } = useCareerPilot();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [targetRole, setTargetRole] = useState('AI/ML Engineer');
  const [learningStyle, setLearningStyle] = useState(LEARNING_STYLES[0]);
  const [reminders, setReminders] = useState(true);
  const [includeEvidenceInPdf, setIncludeEvidenceInPdf] = useState(true);
  const [savingName, setSavingName] = useState(false);

  const [securityMessage, setSecurityMessage] = useState('');
  const [securityError, setSecurityError] = useState('');

  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [reauthPassword, setReauthPassword] = useState('');
  const [emailModalError, setEmailModalError] = useState('');
  const [updatingEmail, setUpdatingEmail] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setFullName(profile.fullName || studentDisplay.rawName || '');
    if (profile.targetRole) setTargetRole(profile.targetRole);
    else if (settings.targetRole) setTargetRole(settings.targetRole);
    if (profile.learningStyle) setLearningStyle(profile.learningStyle);
    else if (settings.learningStyle) setLearningStyle(settings.learningStyle);
    setReminders(settings.reminders !== false);
    setIncludeEvidenceInPdf(settings.includeEvidenceInPdf !== false);
  }, [profile, settings, studentDisplay.rawName]);

  const hasPasswordProvider = Boolean(
    authUser?.providerData?.some((p) => p.providerId === 'password')
  );

  async function handleSaveName() {
    setSavingName(true);
    try {
      await updatePersonalName(fullName.trim());
      showToast('Personal information saved.');
    } catch (err) {
      showToast(err.message || 'Unable to save personal information.');
    } finally {
      setSavingName(false);
    }
  }

  async function handlePrefChange(partial, message) {
    try {
      await updatePreferences(partial);
      showToast(message);
    } catch (err) {
      showToast(err.message || 'Unable to update preference.');
    }
  }

  async function handleSendPasswordReset() {
    setSecurityMessage('');
    setSecurityError('');
    if (!studentDisplay.email) {
      setSecurityError('No account email address is associated with this session.');
      return;
    }
    try {
      await sendPasswordReset(studentDisplay.email);
      setSecurityMessage(`Password reset instructions sent to ${studentDisplay.email}.`);
    } catch (err) {
      setSecurityError(err.message);
    }
  }

  async function handleUpdateEmailSubmit(e) {
    e.preventDefault();
    setEmailModalError('');
    const trimmed = newEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailModalError('Enter a valid email address.');
      return;
    }
    if (hasPasswordProvider && reauthPassword.length < 6) {
      setEmailModalError('Enter your current password to confirm this change.');
      return;
    }

    setUpdatingEmail(true);
    try {
      await updateStudentEmail(trimmed, reauthPassword);
      setEmailModalOpen(false);
      setNewEmail('');
      setReauthPassword('');
      showToast(`Verification link sent to ${trimmed}. Confirm it to complete the update.`);
    } catch (err) {
      setEmailModalError(err.message);
    } finally {
      setUpdatingEmail(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleteError('');
    setDeleting(true);
    try {
      await deleteStudentAccount(deletePassword);
      setDeleteModalOpen(false);
      navigate('/', { replace: true });
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  async function handleSignOut() {
    await logoutStudent();
    navigate('/sign-in', { replace: true });
  }

  return (
    <WorkspaceLayout title="Settings">
      <main className="flex-1 p-gutter-lg md:p-gutter-xl max-w-[840px] w-full mx-auto flex flex-col gap-gutter-xl">
        {/* Personal Info */}
        <section className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <h1 className="font-headline text-headline-md text-on-surface">Personal Information</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant">Full name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="rounded bg-surface-container-low border border-outline px-3 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant"
              />
            </label>
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant">
                Account email
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  value={studentDisplay.email}
                  readOnly
                  className="flex-1 rounded bg-surface-container-low border border-outline px-3 py-2.5 text-body-md text-on-surface-variant"
                />
                <button
                  type="button"
                  onClick={() => {
                    setEmailModalError('');
                    setEmailModalOpen(true);
                  }}
                  className="px-3 py-2.5 rounded bg-surface-container-high border border-outline text-on-surface font-body text-label-sm hover:border-secondary shrink-0"
                >
                  Change Email
                </button>
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={savingName}
              onClick={handleSaveName}
              className="px-gutter-md py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary disabled:opacity-50"
            >
              {savingName ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </section>

        {/* Career & Notification Preferences */}
        <section className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            Career &amp; Notification Preferences
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pb-gutter-sm border-b border-outline-variant">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant">
                Target Career Role
              </span>
              <select
                value={targetRole}
                onChange={(e) => {
                  setTargetRole(e.target.value);
                  handlePrefChange(
                    { targetRole: e.target.value },
                    'Updated target career role.'
                  );
                }}
                className="rounded bg-surface-container-low border border-outline px-3 py-2.5 text-body-sm text-on-surface"
              >
                {TARGET_ROLES.filter((r) => r !== 'Custom').map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
                {!TARGET_ROLES.includes(targetRole) && targetRole && (
                  <option value={targetRole}>{targetRole}</option>
                )}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant">
                Preferred Learning Style
              </span>
              <select
                value={learningStyle}
                onChange={(e) => {
                  setLearningStyle(e.target.value);
                  handlePrefChange(
                    { learningStyle: e.target.value },
                    'Updated learning style preference.'
                  );
                }}
                className="rounded bg-surface-container-low border border-outline px-3 py-2.5 text-body-sm text-on-surface"
              >
                {LEARNING_STYLES.map((style) => (
                  <option key={style} value={style}>
                    {style}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex items-center justify-between py-2 border-b border-outline-variant cursor-pointer">
            <span className="font-body text-body-md text-on-surface">
              Weekly roadmap milestone reminders
            </span>
            <input
              type="checkbox"
              checked={reminders}
              onChange={(e) => {
                setReminders(e.target.checked);
                handlePrefChange(
                  { reminders: e.target.checked },
                  'Updated reminder preference.'
                );
              }}
              className="rounded bg-surface-container-low border-outline text-primary focus:ring-primary"
            />
          </label>
          <label className="flex items-center justify-between py-2 cursor-pointer">
            <span className="font-body text-body-md text-on-surface">
              Include evidence links in PDF reports
            </span>
            <input
              type="checkbox"
              checked={includeEvidenceInPdf}
              onChange={(e) => {
                setIncludeEvidenceInPdf(e.target.checked);
                handlePrefChange(
                  { includeEvidenceInPdf: e.target.checked },
                  'Updated report preference.'
                );
              }}
              className="rounded bg-surface-container-low border-outline text-primary focus:ring-primary"
            />
          </label>
        </section>

        {/* Password & Security */}
        <section className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            Password &amp; Security
          </h2>
          {securityMessage && (
            <div
              role="status"
              className="p-gutter-sm rounded bg-success-container border border-success text-on-success-container font-body text-body-sm"
            >
              {securityMessage}
            </div>
          )}
          {securityError && (
            <div
              role="alert"
              className="p-gutter-sm rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
            >
              {securityError}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleSendPasswordReset}
              className="px-gutter-md py-2.5 rounded bg-surface-container-low border border-outline text-on-surface font-body text-label-lg hover:border-secondary"
            >
              Send Password Reset Email
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-gutter-md py-2.5 rounded bg-surface-container-low border border-outline text-on-surface-variant font-body text-label-lg hover:text-on-surface hover:border-secondary"
            >
              Sign Out
            </button>
          </div>
        </section>

        {/* Destructive Zone */}
        <section className="bg-surface-container border border-error rounded-lg p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-on-surface">Delete Account</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Permanently remove your student profile, saved job descriptions, and roadmap data.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeleteConfirmText('');
              setDeletePassword('');
              setDeleteError('');
              setDeleteModalOpen(true);
            }}
            className="px-gutter-md py-2.5 rounded bg-error-container border border-error text-on-error-container font-body text-label-lg hover:bg-error hover:text-on-error shrink-0"
          >
            Delete Account
          </button>
        </section>
      </main>

      {/* Change Email Modal */}
      <Modal
        open={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        titleId="email-modal-title"
      >
        <h2 id="email-modal-title" className="font-headline text-headline-md text-on-surface">
          Change Account Email
        </h2>
        <p className="font-body text-body-sm text-on-surface-variant">
          {hasPasswordProvider
            ? 'Enter your current password to send a verification link to your new email address.'
            : 'Confirm your Google session to verify your new email address.'}
        </p>
        {emailModalError && (
          <div
            role="alert"
            className="p-gutter-sm rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
          >
            {emailModalError}
          </div>
        )}
        <form onSubmit={handleUpdateEmailSubmit} className="flex flex-col gap-gutter-sm">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface">New email address</span>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="new.email@university.edu"
              className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
            />
          </label>
          {hasPasswordProvider && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface">Current password</span>
              <input
                type="password"
                required
                value={reauthPassword}
                onChange={(e) => setReauthPassword(e.target.value)}
                placeholder="Enter current password"
                className="rounded bg-surface-container-low border border-outline px-3 py-2 text-body-sm text-on-surface"
              />
            </label>
          )}
          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => setEmailModalOpen(false)}
              className="px-gutter-md py-2 rounded bg-surface-container-low border border-outline text-on-surface font-body text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updatingEmail}
              className="px-gutter-md py-2 rounded bg-primary text-on-primary font-body text-label-lg hover:bg-secondary disabled:opacity-50"
            >
              {updatingEmail ? 'Updating...' : 'Update Email'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Account Modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        titleId="delete-modal-title"
        borderClass="border-error"
      >
        <h2 id="delete-modal-title" className="font-headline text-headline-md text-on-surface">
          Confirm Account Deletion
        </h2>
        <p className="font-body text-body-sm text-on-surface-variant">
          This action cannot be undone. Type{' '}
          <strong className="font-mono text-on-surface">DELETE</strong> below to confirm permanent
          removal of your account and all CareerPilot records.
        </p>
        {deleteError && (
          <div
            role="alert"
            className="p-gutter-sm rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
          >
            {deleteError}
          </div>
        )}
        <input
          type="text"
          value={deleteConfirmText}
          onChange={(e) => setDeleteConfirmText(e.target.value)}
          placeholder="Type DELETE"
          className="rounded bg-surface-container-low border border-outline px-3 py-2.5 text-body-md text-on-surface font-mono"
        />
        {hasPasswordProvider && (
          <input
            type="password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="Enter your current password"
            className="rounded bg-surface-container-low border border-outline px-3 py-2.5 text-body-md text-on-surface"
          />
        )}
        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
          <button
            type="button"
            onClick={() => setDeleteModalOpen(false)}
            className="px-gutter-md py-2 rounded bg-surface-container-low border border-outline text-on-surface font-body text-label-lg"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={
              deleting ||
              deleteConfirmText.trim() !== 'DELETE' ||
              (hasPasswordProvider && !deletePassword)
            }
            onClick={handleDeleteAccount}
            className="px-gutter-md py-2 rounded bg-error text-on-error font-body text-label-lg disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {deleting ? 'Deleting...' : 'Delete Permanently'}
          </button>
        </div>
      </Modal>
    </WorkspaceLayout>
  );
}
