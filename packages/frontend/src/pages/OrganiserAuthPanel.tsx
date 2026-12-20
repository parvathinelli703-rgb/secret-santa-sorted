import { useState } from 'react';
import { Lock, Sparkles } from 'lucide-react';
import {
  IS_COGNITO_CONFIGURED,
  confirmOrganiserSignUp,
  signInOrganiser,
  signUpOrganiser,
  startLocalDemoSession,
  type OrganiserSession,
} from '../lib/auth';
import { Button, CardRibbonCorner, ErrorBanner } from '../components/ui';

type Mode = 'signin' | 'signup' | 'confirm';

export function OrganiserAuthPanel({
  heading = 'Sign in to host',
  subtitle = 'Only the organiser needs an account. Your guests join with a link.',
  onAuthenticated,
}: {
  heading?: string;
  subtitle?: string;
  onAuthenticated: (session: OrganiserSession) => void;
}) {
  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      if (mode === 'signin') {
        const session = await signInOrganiser(email, password);
        onAuthenticated(session);
      } else if (mode === 'signup') {
        await signUpOrganiser(email, password, name);
        if (IS_COGNITO_CONFIGURED) {
          setNotice('We sent a 6-digit verification code to your email.');
          setMode('confirm');
        } else {
          const session = await signInOrganiser(email, password);
          onAuthenticated(session);
        }
      } else {
        await confirmOrganiserSignUp(email, code);
        setNotice('Email confirmed! Signing you in…');
        const session = await signInOrganiser(email, password);
        onAuthenticated(session);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 py-14 sm:py-20">
      <div className="foil-frame card-ornament border border-gold/40 bg-cream p-8 text-evergreen sm:p-10">
        <CardRibbonCorner />
        <div className="mb-7 space-y-2 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-evergreen text-gold">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-evergreen">
            {heading}
          </h1>
          <p className="text-sm leading-relaxed text-evergreen/75">{subtitle}</p>
        </div>

        {!IS_COGNITO_CONFIGURED && (
          <div className="mb-6 space-y-3 rounded-2xl border border-gold/40 bg-cream-soft p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep">
              Local preview mode
            </p>
            <p className="text-xs leading-relaxed text-evergreen/80">
              Cognito environment variables aren&apos;t set in this local build. Start right
              away against the local API server, or deploy with <code className="font-mono">template.yaml</code> for live Cognito auth.
            </p>
            <Button
              type="button"
              variant="primary"
              className="w-full"
              onClick={() => onAuthenticated(startLocalDemoSession())}
            >
              <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>Continue as local host</span>
            </Button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1.5 block text-xs font-medium text-evergreen/80"
              >
                Your name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rohan"
                className="w-full rounded-xl border border-evergreen/20 bg-white/80 px-4 py-2.5 text-sm text-evergreen placeholder:text-evergreen/40 focus:border-evergreen focus:outline-none"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-medium text-evergreen/80"
            >
              Organiser email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-evergreen/20 bg-white/80 px-4 py-2.5 text-sm text-evergreen placeholder:text-evergreen/40 focus:border-evergreen focus:outline-none"
            />
          </div>

          {mode !== 'confirm' && (
            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-medium text-evergreen/80"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={8}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-evergreen/20 bg-white/80 px-4 py-2.5 text-sm text-evergreen placeholder:text-evergreen/40 focus:border-evergreen focus:outline-none"
              />
            </div>
          )}

          {mode === 'confirm' && (
            <div>
              <label
                htmlFor="auth-code"
                className="mb-1.5 block text-xs font-medium text-evergreen/80"
              >
                Verification code
              </label>
              <input
                id="auth-code"
                type="text"
                required
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                className="w-full rounded-xl border border-evergreen/20 bg-white/80 px-4 py-2.5 text-center text-base tracking-[0.25em] text-evergreen focus:border-evergreen focus:outline-none"
              />
            </div>
          )}

          {error && <ErrorBanner message={error} tone="light" />}
          {notice && (
            <p className="rounded-xl bg-evergreen/10 px-4 py-2.5 text-xs text-evergreen">
              {notice}
            </p>
          )}

          <Button type="submit" variant="gold" disabled={loading} className="w-full">
            {loading
              ? 'Please wait…'
              : mode === 'signin'
                ? 'Sign in'
                : mode === 'signup'
                  ? 'Create organiser account'
                  : 'Verify & sign in'}
          </Button>
        </form>

        <div className="mt-6 text-center text-xs text-evergreen/70">
          {mode === 'signin' ? (
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className="underline decoration-gold underline-offset-4 hover:text-evergreen"
            >
              First time hosting? Create an account
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError('');
              }}
              className="underline decoration-gold underline-offset-4 hover:text-evergreen"
            >
              Already have an account? Sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
