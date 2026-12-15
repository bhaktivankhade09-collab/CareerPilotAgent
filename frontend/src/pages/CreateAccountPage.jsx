import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useCareerPilot } from '../context/CareerPilotContext';

export default function CreateAccountPage() {
  const { authUser, registerStudent, loginWithGoogle, isFirebaseConfigured } = useCareerPilot();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  useEffect(() => {
    if (authUser) {
      navigate('/onboarding', { replace: true });
    }
  }, [authUser, navigate]);

  const mismatch = Boolean(confirmPassword && password !== confirmPassword);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (
      !trimmedName ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) ||
      password.length < 8 ||
      password !== confirmPassword ||
      !acceptTerms ||
      !acceptPrivacy
    ) {
      setFormError(
        'Please complete all required fields, match passwords (8+ characters), and accept both policies.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await registerStudent({ fullName: trimmedName, email: trimmedEmail, password });
      navigate('/onboarding', { replace: true });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignup() {
    if (!acceptTerms || !acceptPrivacy) {
      setFormError('Please accept the Terms and Conditions and Privacy Policy before continuing.');
      return;
    }
    setFormError('');
    setGoogleSubmitting(true);
    try {
      await loginWithGoogle();
      navigate('/onboarding', { replace: true });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setGoogleSubmitting(false);
    }
  }

  const asideGraphic = (
    <svg width="320" height="320" viewBox="0 0 320 320" fill="none" aria-hidden="true">
      <rect x="60" y="60" width="200" height="200" rx="8" stroke="#2C303D" strokeWidth="1" />
      <rect x="96" y="96" width="128" height="128" rx="4" stroke="#397BFF" strokeWidth="1.5" />
      <line x1="60" y1="160" x2="260" y2="160" stroke="#1D222C" strokeWidth="1" />
      <line x1="160" y1="60" x2="160" y2="260" stroke="#1D222C" strokeWidth="1" />
      <circle cx="160" cy="160" r="6" fill="#75B7FF" />
    </svg>
  );

  return (
    <AuthLayout
      asideTitle="Built around your target engineering role"
      asideDescription="After creating your account, you will select your target career, log current skills, and set your weekly study schedule."
      asideGraphic={asideGraphic}
    >
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-on-surface">
          Create your student account
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Start building your career profile and analyzing real job descriptions.
        </p>
      </div>

      {!isFirebaseConfigured && (
        <div
          role="status"
          className="p-gutter-md rounded bg-warning-container border border-warning text-on-warning-container font-body text-body-sm"
        >
          Student registration requires Firebase environment configuration before accounts can be
          created.
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="p-gutter-md rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
        >
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">
            Full name <span className="text-error" aria-hidden="true">*</span>
          </span>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Enter your full name"
            className="w-full rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">
            Email address <span className="text-error" aria-hidden="true">*</span>
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@university.edu"
            className="w-full rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        <div className="flex flex-col gap-gutter-xs">
          <label htmlFor="signup-password" className="font-label text-label-md text-on-surface">
            Password <span className="text-error" aria-hidden="true">*</span>
          </label>
          <div className="relative flex items-center">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded bg-surface-container-low border border-outline pl-gutter-md pr-12 py-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 text-on-surface-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <label htmlFor="signup-confirm" className="font-label text-label-md text-on-surface">
            Confirm password <span className="text-error" aria-hidden="true">*</span>
          </label>
          <div className="relative flex items-center">
            <input
              id="signup-confirm"
              type={showConfirm ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="w-full rounded bg-surface-container-low border border-outline pl-gutter-md pr-12 py-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              className="absolute right-3 text-on-surface-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {showConfirm ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
          {mismatch && (
            <span className="font-body text-body-sm text-error">Passwords do not match.</span>
          )}
        </div>

        <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
          <label className="inline-flex items-start gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 rounded bg-surface-container-low border-outline text-primary focus:ring-primary"
            />
            <span className="font-body text-body-sm text-on-surface-variant">
              I accept the{' '}
              <Link to="/terms" className="text-secondary hover:underline">
                Terms and Conditions
              </Link>{' '}
              <span className="text-error" aria-hidden="true">*</span>
            </span>
          </label>
          <label className="inline-flex items-start gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={acceptPrivacy}
              onChange={(e) => setAcceptPrivacy(e.target.checked)}
              className="mt-0.5 rounded bg-surface-container-low border-outline text-primary focus:ring-primary"
            />
            <span className="font-body text-body-sm text-on-surface-variant">
              I accept the{' '}
              <Link to="/privacy-policy" className="text-secondary hover:underline">
                Privacy Policy
              </Link>{' '}
              <span className="text-error" aria-hidden="true">*</span>
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting || googleSubmitting}
          className="w-full py-3.5 rounded bg-primary text-on-primary font-body text-label-lg transition-colors duration-state-change hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
        >
          {submitting ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-outline-variant" />
        <span className="px-3 font-mono text-mono-sm text-on-surface-variant uppercase">or</span>
        <div className="flex-grow border-t border-outline-variant" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignup}
        disabled={submitting || googleSubmitting}
        className="w-full py-3 rounded bg-surface-container border border-outline text-on-surface font-body text-label-lg inline-flex items-center justify-center gap-gutter-sm transition-colors duration-state-change hover:border-secondary hover:bg-surface-container-high disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.6-5.5 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.5 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z"
          />
        </svg>
        <span>{googleSubmitting ? 'Connecting to Google...' : 'Continue with Google'}</span>
      </button>

      <p className="font-body text-body-sm text-on-surface-variant text-center">
        Already have an account?{' '}
        <Link to="/sign-in" className="text-secondary font-medium hover:underline">
          Sign In
        </Link>
      </p>
    </AuthLayout>
  );
}
