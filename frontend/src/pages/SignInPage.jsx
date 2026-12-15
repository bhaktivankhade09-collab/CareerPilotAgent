import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useCareerPilot } from '../context/CareerPilotContext';

export default function SignInPage() {
  const { authUser, loginStudent, loginWithGoogle, isFirebaseConfigured } = useCareerPilot();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  useEffect(() => {
    if (authUser) {
      navigate(destination, { replace: true });
    }
  }, [authUser, destination, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setEmailError('');
    setPasswordError('');
    setFormError('');

    const trimmedEmail = email.trim();
    let hasError = false;
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError('Enter a valid student email address.');
      hasError = true;
    }
    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      hasError = true;
    }
    if (hasError) {
      setFormError('Please fix the highlighted fields before signing in.');
      return;
    }

    setSubmitting(true);
    try {
      await loginStudent({ email: trimmedEmail, password, rememberMe });
      navigate(destination, { replace: true });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setFormError('');
    setGoogleSubmitting(true);
    try {
      await loginWithGoogle();
      navigate(destination, { replace: true });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setGoogleSubmitting(false);
    }
  }

  const asideGraphic = (
    <svg width="320" height="320" viewBox="0 0 320 320" fill="none" aria-hidden="true">
      <circle cx="160" cy="160" r="120" stroke="#1D222C" strokeWidth="1" />
      <circle cx="160" cy="160" r="84" stroke="#2C303D" strokeWidth="1" strokeDasharray="4 6" />
      <polygon points="160,52 254,210 66,210" stroke="#397BFF" strokeWidth="1.5" fill="none" />
      <circle cx="160" cy="52" r="5" fill="#75B7FF" />
      <circle cx="254" cy="210" r="5" fill="#397BFF" />
      <circle cx="66" cy="210" r="5" fill="#397BFF" />
      <circle cx="160" cy="160" r="6" fill="#F5F7FA" />
    </svg>
  );

  return (
    <AuthLayout
      asideTitle="Evidence-based preparation for engineering roles"
      asideDescription="Track skill gaps against real job descriptions and export your readiness report anytime."
      asideGraphic={asideGraphic}
    >
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-on-surface">Sign in to your workspace</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Continue tracking your target role readiness and learning roadmap.
        </p>
      </div>

      {!isFirebaseConfigured && (
        <div
          role="status"
          className="p-gutter-md rounded bg-warning-container border border-warning text-on-warning-container font-body text-body-sm"
        >
          Student authentication service is awaiting environment configuration before sign-in can
          complete.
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
        <div className="flex flex-col gap-gutter-xs">
          <label htmlFor="login-email" className="font-label text-label-md text-on-surface">
            Email address <span className="text-error" aria-hidden="true">*</span>
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@university.edu"
            className="w-full rounded bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
          {emailError && <span className="font-body text-body-sm text-error">{emailError}</span>}
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="font-label text-label-md text-on-surface">
              Password <span className="text-error" aria-hidden="true">*</span>
            </label>
            <Link to="/forgot-password" className="font-body text-body-sm text-secondary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative flex items-center">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
          {passwordError && (
            <span className="font-body text-body-sm text-error">{passwordError}</span>
          )}
        </div>

        <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="rounded bg-surface-container-low border-outline text-primary focus:ring-primary"
          />
          <span className="font-body text-body-sm text-on-surface-variant">
            Remember me on this device
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting || googleSubmitting}
          className="w-full py-3.5 rounded bg-primary text-on-primary font-body text-label-lg transition-colors duration-state-change hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
        >
          {submitting ? 'Signing In...' : 'Sign In'}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-outline-variant" />
        <span className="px-3 font-mono text-mono-sm text-on-surface-variant uppercase">or</span>
        <div className="flex-grow border-t border-outline-variant" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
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
        New to CareerPilot?{' '}
        <Link to="/create-account" className="text-secondary font-medium hover:underline">
          Create Account
        </Link>
      </p>
    </AuthLayout>
  );
}
