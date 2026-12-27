import { createElement, useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  GitBranch,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import * as authService from "../services/authService";
import { sanitizeAuthQueryError } from "../utils/authErrorMessages";
import { Badge, Button, Plate, SectionEyebrow } from "../components/ui/Primitives";
import GrowthRingsPlate from "../components/plates/GrowthRingsPlate";
import { LensCompanion } from "../components/illustrations/CodeLensArt";
import CodeLensLogo from "../components/shared/CodeLensLogo";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

const INPUT_CLASS =
  "w-full rounded-none border border-stone-200 bg-white px-4 py-3 text-sm font-medium text-[#111317] placeholder:text-[#6E7685]/60 transition-colors focus:border-[#111317] focus:outline-none focus:ring-2 focus:ring-[#111317]/10";

const HIGHLIGHTS = [
  {
    icon: TrendingUp,
    title: "Codeforces rating & skill-decay tracking",
    detail: "Monitor contest deltas, topic strengths, and early decay signals.",
    accent: "text-[#60A5FA] bg-[#2563EB]/15 border-[#2563EB]/30",
  },
  {
    icon: GitBranch,
    title: "GitHub commit & PR intelligence",
    detail: "Connect shipping streaks, repo velocity, and contribution patterns.",
    accent: "text-[#34D399] bg-[#10B981]/15 border-[#10B981]/30",
  },
  {
    icon: Sparkles,
    title: "APEX AI coaching",
    detail: "Get adaptive study roadmaps grounded in real activity telemetry.",
    accent: "text-[#FB923C] bg-[#F15A29]/15 border-[#F15A29]/30",
  },
];

function GitHubMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.04.14 3 .4 2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function defaultChecks() {
  return { minLength: false, case: false, number: false, symbol: false };
}

/**
 * Scores a password against the 6-char minimum plus quality signals.
 */
function getPasswordStrength(password) {
  if (!password) {
    return { score: 0, label: "", barColor: "bg-stone-200", textColor: "text-[#6E7685]", checks: defaultChecks() };
  }

  const checks = {
    minLength: password.length >= 6,
    case: /[a-z]/.test(password) && /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;

  let label = "Weak";
  let barColor = "bg-[#E11D48]";
  let textColor = "text-[#BE123C]";

  if (score === 4 && password.length >= 10) {
    label = "Strong";
    barColor = "bg-[#10B981]";
    textColor = "text-[#047857]";
  } else if (score >= 3 && checks.minLength) {
    label = "Medium";
    barColor = "bg-[#D97706]";
    textColor = "text-[#B45309]";
  }

  return { score, label, barColor, textColor, checks };
}

function PasswordStrengthMeter({ password }) {
  const { label, barColor, textColor, checks } = getPasswordStrength(password);
  if (!password) return null;

  const segmentsFilled = label === "Strong" ? 3 : label === "Medium" ? 2 : 1;

  return (
    <div className="mt-2 rounded-none border border-[#E5E0D5] bg-[#F7F5F0] p-3 space-y-2.5">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-1.5 flex-1 rounded-none bg-stone-200/90 overflow-hidden">
              <div
                className={`h-full rounded-none transition-all duration-200 ease-out ${barColor}`}
                style={{ width: i < segmentsFilled ? "100%" : "0%" }}
              />
            </div>
          ))}
        </div>
        <span role="status" className={`text-[11px] font-semibold ${textColor}`}>
          {label}
        </span>
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
        <StrengthCheckItem ok={checks.minLength}>6+ chars (min)</StrengthCheckItem>
        <StrengthCheckItem ok={checks.case}>Upper &amp; lower</StrengthCheckItem>
        <StrengthCheckItem ok={checks.number}>A number</StrengthCheckItem>
        <StrengthCheckItem ok={checks.symbol}>A symbol</StrengthCheckItem>
      </ul>
    </div>
  );
}

function StrengthCheckItem({ ok, children }) {
  return (
    <li className="flex items-center gap-1.5 text-[11px] font-medium">
      <span
        className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-none ${
          ok
            ? "bg-[#10B981] text-white"
            : "border border-stone-300 bg-white text-transparent"
        }`}
      >
        <Check className="w-2.5 h-2.5" strokeWidth={3} aria-hidden="true" />
      </span>
      <span className={ok ? "text-[#111317]" : "text-[#6E7685]"}>{children}</span>
    </li>
  );
}

export default function SignupPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const skipToStep2 = Boolean(location.state?.skipToStep2 && location.state?.email);
  const [step, setStep] = useState(() => (skipToStep2 ? 2 : 1));
  const [name, setName] = useState("");
  const [email, setEmail] = useState(() => (skipToStep2 ? location.state.email : ""));
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState(() =>
    sanitizeAuthQueryError(searchParams.get("githubAuthError") || searchParams.get("error"))
  );
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(() => (skipToStep2 ? 60 : 0));
  const [isEmailValid, setIsEmailValid] = useState(true);

  const isPasswordValid = password.length >= 6;
  const isOtpValid = otp.trim().length === 6;

  // Strip transient router state / error query params after reading them on mount
  useEffect(() => {
    const hasQueryError = Boolean(
      searchParams.get("githubAuthError") || searchParams.get("error")
    );
    if (skipToStep2 || hasQueryError) {
      window.history.replaceState({}, document.title, "/signup");
    }
  }, [skipToStep2, searchParams]);

  // If already authenticated, redirect away from signup
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const validateEmail = (value, validity) => {
    return (
      value.trim().length > 0 &&
      validity.valid &&
      value.split("@")[1]?.includes(".")
    );
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!isEmailValid) {
      setError("Please enter a valid email address");
      return;
    }
    if (!isPasswordValid) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      await authService.register(name, email, password);
      setStep(2);
      setCooldown(60);
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed";
      if (msg.includes("already exists")) {
        setError(
          `${msg} — if you signed up with GitHub, use "Continue with GitHub" to log in.`
        );
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await authService.verifyOtp(email, otp);
      const userData = response.data?.user;
      if (!userData) {
        throw new Error("Verification succeeded but no user data returned.");
      }
      login(userData);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setError("");
    setLoading(true);
    try {
      await authService.resendOtp(email, "signup");
      setCooldown(60);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleEditEmail = () => {
    setStep(1);
    setOtp("");
    setError("");
  };

  const handleGitHubSignup = () => {
    window.location.href = `${API_BASE}/auth/github/start?redirectPath=${encodeURIComponent("/dashboard")}`;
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
                {step === 1 ? "Create Account" : "Step 2 of 2 · Verify"}
              </SectionEyebrow>
              <CodeLensLogo size="sm" />
            </div>

            <div className="mb-5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#111317]">
                {step === 1 ? "SIGN UP" : "VERIFY EMAIL"}
              </h1>
              <p className="mt-1.5 text-sm text-[#525866]">
                {step === 1
                  ? "Unify your Codeforces, GitHub, and AI coaching in minutes."
                  : "Enter the 6-character code sent to your inbox."}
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
                  <p className="text-sm font-medium leading-snug">{error}</p>
                </div>
              </div>
            )}

            {step === 1 ? (
              <form noValidate className="flex flex-col space-y-3.5" onSubmit={handleRegister}>
                <Button
                  type="button"
                  variant="paper"
                  size="lg"
                  onClick={handleGitHubSignup}
                  className="w-full"
                >
                  <GitHubMark />
                  Sign up with GitHub
                </Button>

                <div className="relative my-1.5">
                  <div className="border-t border-stone-200" />
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#6E7685] whitespace-nowrap">
                    or register with email
                  </span>
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label
                    htmlFor="signup-name"
                    className="text-xs font-semibold text-[#111317]"
                  >
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={INPUT_CLASS}
                    placeholder="Alex Morgan"
                    required
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label
                    htmlFor="signup-email"
                    className="text-xs font-semibold text-[#111317]"
                  >
                    Email address
                  </label>
                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setIsEmailValid(validateEmail(e.target.value, e.target.validity));
                    }}
                    aria-describedby={email && !isEmailValid ? "signup-email-error" : undefined}
                    aria-invalid={email.length > 0 && !isEmailValid}
                    className={INPUT_CLASS}
                    placeholder="YOUR@EMAIL.COM"
                    required
                  />
                  {email && !isEmailValid && (
                    <p
                      id="signup-email-error"
                      role="alert"
                      className="text-xs font-medium text-[#BE123C]"
                    >
                      Please enter a valid email address
                    </p>
                  )}
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label
                    htmlFor="signup-password"
                    className="text-xs font-semibold text-[#111317]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      minLength={6}
                      onChange={(e) => setPassword(e.target.value)}
                      aria-invalid={password.length > 0 && !isPasswordValid}
                      className={`${INPUT_CLASS} pr-11`}
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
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
                  {password && !isPasswordValid && (
                    <p role="alert" className="text-xs font-medium text-[#BE123C]">
                      Password must be at least 6 characters
                    </p>
                  )}
                  <PasswordStrengthMeter password={password} />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={loading || !name.trim() || !email.trim() || !isEmailValid || !isPasswordValid}
                  className="w-full mt-2"
                >
                  {loading ? "CREATING..." : "CREATE ACCOUNT"}
                </Button>
              </form>
            ) : (
              <form className="flex flex-col space-y-5" onSubmit={handleVerifyOtp}>
                <div className="rounded-none border border-[#E5E0D5] bg-[#F7F5F0] px-4 py-3 text-sm text-[#525866]">
                  We sent a 6-character code to{" "}
                  <span className="font-semibold text-[#111317] break-all">{email}</span>
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label
                    htmlFor="signup-otp"
                    className="text-xs font-semibold text-[#111317]"
                  >
                    Verification code
                  </label>
                  <input
                    id="signup-otp"
                    name="otp"
                    type="text"
                    inputMode="text"
                    autoComplete="one-time-code"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/[^A-Z0-9]/gi, "").toUpperCase())
                    }
                    maxLength={6}
                    className={`${INPUT_CLASS} font-mono text-xl font-bold tracking-[0.45em] text-center uppercase py-3.5`}
                    placeholder="______"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={loading || !isOtpValid}
                  className="w-full"
                >
                  {loading ? "VERIFYING..." : "VERIFY"}
                </Button>

                <div className="flex items-center justify-between gap-4 text-xs">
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
                    {cooldown > 0 ? `Resend code (${cooldown}s)` : "Resend code"}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-6 pt-5 border-t border-stone-200/80 text-center">
              <p className="text-sm text-[#525866]">
                Already have an account?{" "}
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
            <GrowthRingsPlate
              theme="obsidian-bark"
              className="w-full rounded-none p-10 text-slate-50 border border-white/10 plate-shadow-lg"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-10 bg-[radial-gradient(ellipse_88%_82%_at_22%_58%,rgba(14,13,12,0.68)_0%,rgba(14,13,12,0.18)_74%,transparent_100%)]"
              />
              <div className="relative z-10 flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-8">
                    <SectionEyebrow dark dotColor="#D97706">
                      CodeLens Atelier
                    </SectionEyebrow>
                    <LensCompanion dark className="w-16 h-16 shrink-0" />
                  </div>

                  <h2 className="font-display text-3xl font-bold tracking-[-0.03em] leading-[1.12] text-white">
                    Build compounded{" "}
                    <span className="text-[#F59E0B]">engineering craft.</span>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 max-w-[38ch]">
                    Built for engineers who measure progress across contests,
                    production repositories, and deliberate practice.
                  </p>

                  <ul className="mt-8 space-y-4">
                    {HIGHLIGHTS.map(({ icon, title, detail, accent }) => (
                      <li key={title} className="flex items-start gap-3.5">
                        <span
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-none border ${accent}`}
                        >
                          {createElement(icon, { className: "w-4 h-4", "aria-hidden": true })}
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
                    Free &amp; open source
                  </Badge>
                  <span className="text-xs font-medium text-slate-400">
                    Zero ads · Open Source
                  </span>
                </div>
              </div>
            </GrowthRingsPlate>
          </aside>
        </div>
      </div>
    </section>
  );
}
