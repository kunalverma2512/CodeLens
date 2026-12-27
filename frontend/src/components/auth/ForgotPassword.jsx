import { createElement, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  GitBranch,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import * as authService from '../../services/authService';
import { Badge, Button, Plate, SectionEyebrow } from '../ui/Primitives';
import TopoContourPlate from '../plates/TopoContourPlate';
import { LensCompanion } from '../illustrations/CodeLensArt';
import CodeLensLogo from '../shared/CodeLensLogo';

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

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [isEmailValid, setIsEmailValid] = useState(true);
  const [isUnverifiedError, setIsUnverifiedError] = useState(false);

  const navigate = useNavigate();

  const isPasswordValid = newPassword.length >= 6;
  const isOtpValid = otp.trim().length === 6;
  const doPasswordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;

  const validateEmail = (value, validity) => {
    return (
      value.trim().length > 0 &&
      validity.valid &&
      value.split('@')[1]?.includes('.')
    );
  };

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSendResetCode = async (e) => {
    e.preventDefault();
    setError('');
    setIsUnverifiedError(false);

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !isEmailValid) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      await authService.forgotPassword(trimmedEmail);
      setStep(2);
      setCooldown(60);
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || 'Failed to send reset code';
      setError(msg);
      // 403 = user exists but is not yet verified
      if (status === 403) {
        setIsUnverifiedError(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    const normalizedOtp = otp.trim();

    if (normalizedOtp.length !== 6) {
      setError('OTP must be 6 characters');
      return;
    }

    if (!newPassword.trim() || !confirmPassword.trim()) {
      setError('Password cannot be empty or whitespace');
      return;
    }

    if (!isPasswordValid) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (!doPasswordsMatch) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await authService.resetPassword(email.trim(), normalizedOtp, newPassword);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0) return;

    setError('');
    setLoading(true);

    try {
      await authService.resendOtp(email.trim(), 'forgot-password');
      setCooldown(60);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleEditEmail = () => {
    setStep(1);
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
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
            <div className="flex items-center justify-between gap-4 mb-5">
              <SectionEyebrow dotColor="#F15A29">
                {step === 1 ? 'Account Recovery' : 'Step 2 of 2 · New Password'}
              </SectionEyebrow>
              <CodeLensLogo size="sm" />
            </div>

            <div className="mb-5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#111317]">
                RESET PASSWORD
              </h1>
              <p className="mt-1.5 text-sm text-[#525866]">
                {step === 1
                  ? "Enter your email address and we'll send you a 6-character reset code."
                  : 'Enter the code from your email and choose a new password.'}
              </p>
            </div>

            {/* Unified soft-rose error banner */}
            {error && (
              <div
                role="alert"
                className="mb-5 rounded-none border border-[#FECDD3] bg-[#FFF1F2] p-3.5 text-[#BE123C]"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#E11D48]" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-snug">{error}</p>
                    {isUnverifiedError && (
                      <div className="mt-2.5 pt-2.5 border-t border-[#FECDD3]">
                        <Link
                          to="/signup"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9F1239] underline underline-offset-4 hover:text-[#111317] transition-colors"
                        >
                          Go back to verify your email
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {step === 1 ? (
              <form
                noValidate
                className="flex flex-col space-y-4"
                onSubmit={handleSendResetCode}
              >
                <div className="flex flex-col space-y-1.5">
                  <label
                    htmlFor="email"
                    className="text-xs font-semibold text-[#111317]"
                  >
                    Email address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={email}
                    autoComplete="email"
                    aria-describedby={email && !isEmailValid ? 'email-error' : undefined}
                    aria-invalid={email.length > 0 && !isEmailValid}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setIsEmailValid(validateEmail(e.target.value, e.target.validity));
                    }}
                    className={INPUT_CLASS}
                    placeholder="YOUR@EMAIL.COM"
                    required
                  />
                  {email && !isEmailValid && (
                    <p
                      id="email-error"
                      role="alert"
                      className="text-xs font-medium text-[#BE123C]"
                    >
                      Please enter a valid email address
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={loading || !email.trim() || !isEmailValid}
                  className="w-full mt-2"
                >
                  {loading ? 'SENDING...' : 'SEND RESET CODE'}
                </Button>

                <div className="pt-2 text-center">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#525866] hover:text-[#111317] transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    Back to Login
                  </Link>
                </div>
              </form>
            ) : (
              <form
                noValidate
                className="flex flex-col space-y-4"
                onSubmit={handleResetPassword}
              >
                <div className="rounded-none border border-[#E5E0D5] bg-[#F7F5F0] px-4 py-3 text-sm text-[#525866]">
                  Code sent to{' '}
                  <span className="font-semibold text-[#111317] break-all">{email}</span>
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label
                    htmlFor="otp"
                    className="text-xs font-semibold text-[#111317]"
                  >
                    Verification code
                  </label>
                  <input
                    type="text"
                    value={otp}
                    id="otp"
                    name="otp"
                    inputMode="text"
                    autoComplete="one-time-code"
                    aria-invalid={otp.length > 0 && !isOtpValid}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/[^A-Z0-9]/gi, '').toUpperCase())
                    }
                    maxLength={6}
                    className={`${INPUT_CLASS} font-mono text-xl font-bold tracking-[0.45em] text-center uppercase py-3`}
                    placeholder="______"
                    required
                  />
                  {otp && !isOtpValid && (
                    <p role="alert" className="text-xs font-medium text-[#BE123C]">
                      OTP must be 6 characters
                    </p>
                  )}
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label
                    htmlFor="new-password"
                    className="text-xs font-semibold text-[#111317]"
                  >
                    New password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={6}
                      aria-invalid={newPassword.length > 0 && !isPasswordValid}
                      value={newPassword}
                      id="new-password"
                      name="newPassword"
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={`${INPUT_CLASS} pr-11`}
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                      aria-pressed={showNewPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-none text-[#6E7685] hover:text-[#111317] hover:bg-stone-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {newPassword && !isPasswordValid && (
                    <p role="alert" className="text-xs font-medium text-[#BE123C]">
                      Password must be at least 6 characters
                    </p>
                  )}
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label
                    htmlFor="confirm-password"
                    className="text-xs font-semibold text-[#111317]"
                  >
                    Confirm password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      aria-invalid={confirmPassword.length > 0 && !doPasswordsMatch}
                      value={confirmPassword}
                      id="confirm-password"
                      name="confirmPassword"
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`${INPUT_CLASS} pr-11`}
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                      }
                      aria-pressed={showConfirmPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-none text-[#6E7685] hover:text-[#111317] hover:bg-stone-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {confirmPassword && !doPasswordsMatch && (
                    <p role="alert" className="text-xs font-medium text-[#BE123C]">
                      Passwords do not match
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={
                    loading ||
                    !isOtpValid ||
                    !newPassword.trim() ||
                    !confirmPassword.trim() ||
                    !isPasswordValid ||
                    !doPasswordsMatch
                  }
                  className="w-full mt-2"
                >
                  {loading ? 'RESETTING...' : 'RESET PASSWORD'}
                </Button>

                <div className="flex items-center justify-between gap-4 text-xs pt-1">
                  <button
                    type="button"
                    onClick={handleEditEmail}
                    className="inline-flex items-center gap-1 font-medium text-[#525866] hover:text-[#111317] transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    Edit email
                  </button>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={cooldown > 0 || loading}
                    className="font-semibold text-[#111317] underline underline-offset-4 hover:text-[#F15A29] disabled:opacity-50 disabled:cursor-not-allowed disabled:no-underline transition-colors"
                  >
                    {cooldown > 0 ? `Resend code (${cooldown}s)` : 'Resend code'}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-6 pt-5 border-t border-stone-200/80 text-center">
              <p className="text-sm text-[#525866]">
                Remembered your password?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[#111317] underline underline-offset-4 hover:text-[#F15A29] transition-colors"
                >
                  Log in
                </Link>
              </p>
            </div>
          </Plate>

          {/* Right column: CodeLens Atelier Plate */}
          <aside className="hidden lg:flex" aria-label="About CodeLens">
            <TopoContourPlate
              theme="obsidian-teal"
              className="w-full rounded-none p-10 text-slate-50 border border-white/10 plate-shadow-lg"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-10 bg-[radial-gradient(ellipse_88%_82%_at_22%_58%,rgba(11,16,20,0.68)_0%,rgba(11,16,20,0.18)_74%,transparent_100%)]"
              />
              <div className="relative z-10 flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-8">
                    <SectionEyebrow dark dotColor="#2DD4BF">
                      CodeLens Atelier
                    </SectionEyebrow>
                    <LensCompanion dark className="w-16 h-16 shrink-0" />
                  </div>

                  <h2 className="font-display text-3xl font-bold tracking-[-0.03em] leading-[1.12] text-white">
                    Get back to your{' '}
                    <span className="text-[#2DD4BF]">workspace.</span>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 max-w-[38ch]">
                    Reset your password securely with a one-time verification code
                    sent directly to your registered email.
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
                    60s OTP protection
                  </Badge>
                  <span className="text-xs font-medium text-slate-400">
                    Open Source · MIT License
                  </span>
                </div>
              </div>
            </TopoContourPlate>
          </aside>
        </div>
      </div>
    </section>
  );
}
