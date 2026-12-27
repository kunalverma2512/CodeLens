import { createElement, useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  GitBranch,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as authService from '../services/authService';
import { sanitizeAuthQueryError } from '../utils/authErrorMessages';
import { Badge, Button, Plate, SectionEyebrow } from '../components/ui/Primitives';
import OpticalRayPlate from '../components/plates/OpticalRayPlate';
import { LensCompanion } from '../components/illustrations/CodeLensArt';
import CodeLensLogo from '../components/shared/CodeLensLogo';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

const INPUT_CLASS =
  'w-full rounded-none border border-stone-200 bg-white px-4 py-3 text-sm font-medium text-[#111317] placeholder:text-[#6E7685]/60 transition-colors focus:border-[#111317] focus:outline-none focus:ring-2 focus:ring-[#111317]/10';

const HIGHLIGHTS = [
  {
    icon: TrendingUp,
    title: 'Codeforces rating & skill-decay tracking',
    detail: 'Monitor contest deltas, topic strengths, and early decay signals.',
    accent: 'text-[#60A5FA] bg-[#2563EB]/15 border-[#2563EB]/30',
  },
  {
    icon: GitBranch,
    title: 'GitHub commit & PR intelligence',
    detail: 'Connect shipping streaks, repo velocity, and contribution patterns.',
    accent: 'text-[#34D399] bg-[#10B981]/15 border-[#10B981]/30',
  },
  {
    icon: Sparkles,
    title: 'APEX AI coaching',
    detail: 'Get adaptive study roadmaps grounded in real activity telemetry.',
    accent: 'text-[#FB923C] bg-[#F15A29]/15 border-[#F15A29]/30',
  },
];

function GitHubMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.04.14 3 .4 2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(() =>
    sanitizeAuthQueryError(searchParams.get('githubAuthError') || searchParams.get('error'))
  );
  const [loading, setLoading] = useState(false);

  // Unverified-email recovery state
  const [isUnverified, setIsUnverified] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Strip GitHub OAuth error query params after reading them on mount
  useEffect(() => {
    if (searchParams.get('githubAuthError') || searchParams.get('error')) {
      window.history.replaceState({}, '', '/login');
    }
  }, [searchParams]);

  // If already authenticated, redirect away from login
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // 60-second resend cooldown timer
  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsUnverified(false);
    setLoading(true);
    try {
      const response = await authService.login(email, password);
      const userData = response.data?.user;
      if (!userData) {
        throw new Error('Login succeeded but no user data returned.');
      }
      login(userData);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(msg);

      // 403 = email registered but OTP verification never completed
      if (status === 403) {
        setIsUnverified(true);
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Resend verification OTP then navigate to SignupPage Step 2.
   */
  const handleResendVerification = async () => {
    if (cooldown > 0 || resendLoading) return;
    setResendLoading(true);
    setError('');
    try {
      await authService.resendOtp(email, 'signup');
      navigate('/signup', {
        state: { email, skipToStep2: true },
      });
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Failed to send verification email. Please try again.';
      setError(msg);
      setCooldown(30);
    } finally {
      setResendLoading(false);
    }
  };

  const handleGitHubLogin = () => {
    window.location.href = `${API_BASE}/auth/github/start?redirectPath=${encodeURIComponent('/dashboard')}`;
  };

  return (
    <section className="relative w-full flex-1 bg-white overflow-x-clip flex items-center">
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1.02fr_0.98fr] gap-6 lg:gap-8 items-stretch">
          {/* Left column: Form Plate */}
          <Plate
            variant="white"
            padding="none"
            className="rounded-none plate-shadow-lg p-7 sm:p-10 flex flex-col justify-center"
          >
            <div className="flex items-center justify-between gap-4 mb-6">
              <SectionEyebrow dotColor="#F15A29">Developer Sign In</SectionEyebrow>
              <CodeLensLogo size="sm" />
            </div>

            <div className="mb-6">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#111317]">
                LOGIN
              </h1>
              <p className="mt-1.5 text-sm text-[#525866]">
                Sign in to access your ratings, repositories, and AI coaching.
              </p>
            </div>

            {/* Unified soft-rose error & unverified recovery banner */}
            {error && (
              <div
                role="alert"
                className="mb-5 rounded-none border border-[#FECDD3] bg-[#FFF1F2] p-3.5 text-[#BE123C]"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#E11D48]" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-snug">{error}</p>
                    {isUnverified && (
                      <div className="mt-3 pt-3 border-t border-[#FECDD3]">
                        <p className="text-xs text-[#9F1239] mb-2">
                          Didn&apos;t receive a code or did it expire?
                        </p>
                        <button
                          type="button"
                          onClick={handleResendVerification}
                          disabled={cooldown > 0 || resendLoading}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9F1239] underline underline-offset-4 hover:text-[#111317] disabled:opacity-50 disabled:cursor-not-allowed disabled:no-underline transition-colors"
                        >
                          {resendLoading
                            ? 'Sending...'
                            : cooldown > 0
                              ? `Resend verification email (${cooldown}s)`
                              : 'Resend verification email'}
                          {!resendLoading && cooldown === 0 && (
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* GitHub OAuth button */}
            <Button
              type="button"
              variant="paper"
              size="lg"
              onClick={handleGitHubLogin}
              className="w-full"
            >
              <GitHubMark />
              Continue with GitHub
            </Button>

            <div className="relative my-5">
              <div className="border-t border-stone-200" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#6E7685] whitespace-nowrap">
                or sign in with email
              </span>
            </div>

            <form className="flex flex-col space-y-4" onSubmit={handleSubmit}>
              <div className="flex flex-col space-y-1.5">
                <label
                  htmlFor="login-email"
                  className="text-xs font-semibold text-[#111317]"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="YOUR@EMAIL.COM"
                  required
                />
              </div>

              <div className="flex flex-col space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="text-xs font-semibold text-[#111317]"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-[#525866] hover:text-[#111317] underline underline-offset-4 transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${INPUT_CLASS} pr-11`}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-none text-[#6E7685] hover:text-[#111317] hover:bg-stone-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading || resendLoading}
                className="w-full mt-2"
              >
                {loading ? 'AUTHENTICATING...' : 'SIGN IN'}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-stone-200/80 text-center">
              <p className="text-sm text-[#525866]">
                Don&apos;t have an account?{' '}
                <Link
                  to="/signup"
                  className="font-semibold text-[#111317] underline underline-offset-4 hover:text-[#F15A29] transition-colors"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </Plate>

          {/* Right column: CodeLens Atelier Plate */}
          <aside className="hidden lg:flex" aria-label="About CodeLens">
            <OpticalRayPlate
              theme="ember"
              origin={[0.82, 0.22]}
              rayCount={44}
              className="w-full rounded-none p-10 text-slate-50 border border-white/10 plate-shadow-lg"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-10 bg-[radial-gradient(ellipse_90%_86%_at_22%_58%,rgba(13,14,18,0.88)_0%,rgba(13,14,18,0.52)_72%,rgba(13,14,18,0.1)_100%)]"
              />
              <div className="relative z-10 flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-8">
                    <SectionEyebrow dark dotColor="#F15A29">
                      CodeLens Atelier
                    </SectionEyebrow>
                    <LensCompanion dark className="w-16 h-16 shrink-0" />
                  </div>

                  <h2 className="font-display text-3xl font-bold tracking-[-0.03em] leading-[1.12] text-white">
                    Pick up right where you{' '}
                    <span className="text-[#F15A29]">left off.</span>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 max-w-[38ch]">
                    Your calm command center for competitive programming telemetry,
                    shipping momentum, and focused growth.
                  </p>

                  <ul className="mt-8 space-y-4">
                    {HIGHLIGHTS.map(({ icon, title, detail, accent }) => (
                      <li key={title} className="flex items-start gap-3.5">
                        <span
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-none border ${accent}`}
                        >
                          {createElement(icon, { className: 'w-4 h-4', 'aria-hidden': true })}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-white leading-snug">
                            {title}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                            {detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-10 pt-5 border-t border-white/10 flex items-center justify-between gap-4">
                  <Badge tone="ink-soft">
                    <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                    Real API telemetry
                  </Badge>
                  <span className="text-xs font-medium text-slate-400">
                    Open Source · MIT License
                  </span>
                </div>
              </div>
            </OpticalRayPlate>
          </aside>
        </div>
      </div>
    </section>
  );
}
