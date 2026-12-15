import { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { useCareerPilot } from '../context/CareerPilotContext';

export default function ForgotPasswordPage() {
  const { sendPasswordReset } = useCareerPilot();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSent(false);

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid student email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordReset(trimmed);
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between px-gutter-lg py-gutter-xl sm:px-12 bg-surface text-on-surface">
      <header className="max-w-[1320px] w-full mx-auto flex items-center justify-between">
        <BrandLogo to="/" size={26} />
        <Link to="/sign-in" className="font-body text-body-sm text-secondary hover:underline">
          Back to Sign In
        </Link>
      </header>

      <main className="w-full max-w-md mx-auto bg-surface-container border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-md text-on-surface">Reset your password</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Enter the student email address associated with your account and we will send a password
            reset link.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-gutter-md rounded bg-error-container border border-error text-on-error-container font-body text-body-sm"
          >
            {error}
          </div>
        )}

        {sent && (
          <div
            role="status"
            className="p-gutter-md rounded bg-success-container border border-success text-on-success-container font-body text-body-sm"
          >
            Password reset instructions have been sent to {email.trim()}. Check your inbox and spam
            folder.
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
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

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded bg-primary text-on-primary font-body text-label-lg transition-colors duration-state-change hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Sending Link...' : 'Send Reset Link'}
          </button>
        </form>
      </main>

      <div />
    </div>
  );
}
