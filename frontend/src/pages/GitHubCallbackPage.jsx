import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button, Plate, SectionEyebrow } from "../components/ui/Primitives";
import TopoContourPlate from "../components/plates/TopoContourPlate";
import { LensCompanion } from "../components/illustrations/CodeLensArt";

/**
 * GitHubCallbackPage
 *
 * The backend redirects here after GitHub OAuth completes:
 *   Success: /auth/github/callback?authStatus=success&redirectTo=/dashboard
 *   Error:   /login?githubAuthError=...
 */
const SAFE_REDIRECT_REGEX = /^\/[a-zA-Z0-9/_-]*$/;
const sanitizeRedirectTo = (value) => {
  if (typeof value !== "string") return "/dashboard";
  const trimmed = value.trim();
  if (!trimmed || !SAFE_REDIRECT_REGEX.test(trimmed)) return "/dashboard";
  if (trimmed.startsWith("//") || trimmed.includes("\\")) return "/dashboard";
  return trimmed;
};

export default function GitHubCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState("processing");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    let redirectTimer;

    const handleCallback = async () => {
      const authStatus = searchParams.get("authStatus");
      const redirectTo = sanitizeRedirectTo(searchParams.get("redirectTo"));

      if (authStatus !== "success") {
        if (!active) return;
        setStatus("error");
        setErrorMsg("Unexpected callback state. Please try signing in again.");
        redirectTimer = setTimeout(() => navigate("/login", { replace: true }), 2500);
        return;
      }

      try {
        const userData = await refreshUser();

        if (!userData) {
          throw new Error("Failed to load user profile after GitHub authentication.");
        }

        if (active) {
          navigate(redirectTo, { replace: true });
        }
      } catch (err) {
        if (!active) return;
        setStatus("error");
        setErrorMsg(
          err?.message || "GitHub authentication could not be completed. Please try again."
        );
        redirectTimer = setTimeout(() => navigate("/login", { replace: true }), 3500);
      }
    };

    handleCallback();

    return () => {
      active = false;
      if (redirectTimer) clearTimeout(redirectTimer);
    };
  }, [searchParams, refreshUser, navigate]);

  return (
    <TopoContourPlate
      theme="paper-slate"
      className="w-full min-h-[calc(100svh-var(--nav-height))] flex items-center justify-center px-4 sm:px-6 py-12"
    >
      <div className="flex items-center justify-center">
        <Plate
          variant="white"
          padding="lg"
          className="relative z-10 w-full max-w-md rounded-none border border-stone-200/90 plate-shadow-lg bg-white/92 backdrop-blur-sm text-center"
        >
        <div className="flex justify-center mb-5">
          <SectionEyebrow dotColor={status === "processing" ? "#2563EB" : "#E11D48"}>
            GitHub OAuth
          </SectionEyebrow>
        </div>

        {status === "processing" ? (
          <>
            <div className="flex justify-center mb-5">
              <LensCompanion className="w-16 h-16" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.03em] text-[#111317]">
              Authenticating
            </h1>
            <p className="mt-2 text-sm text-[#525866]">
              Completing your GitHub sign-in and loading your workspace...
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-none border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-1.5 text-xs font-semibold text-[#1D4ED8]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              Verifying session
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-none border border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48]">
              <AlertCircle className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.03em] text-[#111317]">
              Authentication Failed
            </h1>
            <p
              role="alert"
              className="mt-2.5 text-sm leading-relaxed text-[#525866]"
            >
              {errorMsg}
            </p>
            <p className="mt-3 text-xs text-[#6E7685]">
              Redirecting to login automatically...
            </p>
            <div className="mt-6">
              <Button as={Link} to="/login" variant="primary" size="md" className="w-full">
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to Login
              </Button>
            </div>
          </>
        )}
        </Plate>
      </div>
    </TopoContourPlate>
  );
}
