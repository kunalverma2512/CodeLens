import { sanitizeAuthQueryError } from "../utils/authErrorMessages";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- used via <motion.div> JSX member syntax
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  AlertCircle,
  X,
  ArrowRight,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  Terminal,
  Trash2,
  Unlink,
  Copy,
  Check,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  deleteAccount,
  getAiKeyStatus,
  saveAiKey,
  deleteAiKey,
} from "../services/userService";
import { getGithubConnectUrl } from "../services/authService";
import { disconnectGitHub } from "../services/githubService";
import {
  Button,
  Badge,
  SectionEyebrow,
} from "../components/ui/Primitives";
import DitherMistPlate from "../components/plates/DitherMistPlate";

function GitHubMark({ className = "w-5 h-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.04.14 3 .4 2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

const sanitizeExternalUrl = (raw) => {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
};

// ── Shared Sub-components ─────────────────────────────────────────────────────

function CopyButton({ value, label, dark = false, className = "" }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!value) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      title={copied ? "Copied!" : `Copy ${label}`}
      className={`inline-flex items-center gap-1 rounded-none px-2 py-1 text-[11px] font-medium transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
        dark
          ? "text-slate-300 hover:text-white hover:bg-white/10 border border-white/10"
          : "text-[#6E7685] hover:text-[#111317] hover:bg-stone-100 border border-stone-200/80"
      } ${className}`}
    >
      {copied ? (
        <>
          <Check
            className={`w-3 h-3 ${dark ? "text-emerald-400" : "text-[#059669]"}`}
            aria-hidden="true"
          />
          <span className={dark ? "text-emerald-400" : "text-[#059669]"}>
            Copied
          </span>
        </>
      ) : (
        <>
          <Copy className="w-3 h-3" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Copy</span>
        </>
      )}
    </button>
  );
}

function InfoRow({ label, value, copyLabel }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-stone-100 last:border-0">
      <span className="text-xs font-medium text-[#6E7685] shrink-0">
        {label}
      </span>
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm font-semibold text-[#111317] font-mono min-w-0 truncate">
          {value || "—"}
        </span>
        {copyLabel && value && (
          <CopyButton value={String(value)} label={copyLabel} />
        )}
      </div>
    </div>
  );
}

function StatusBadge({ connected }) {
  return connected ? (
    <Badge tone="emerald">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      Connected
    </Badge>
  ) : (
    <Badge tone="neutral">
      <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
      Not Connected
    </Badge>
  );
}

// ── Ruled Settings Ledger Rows ────────────────────────────────────────────────

function AuthMethodRow({ user }) {
  const isGitHub = user?.authProvider === "github";

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[240px_1fr_auto] items-start lg:items-center gap-5 transition-colors hover:bg-[#FAF9F6]">
      {/* Provider + Status */}
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-10 h-10 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] flex items-center justify-center text-[#111317] shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <SectionEyebrow dotColor="#111317" className="mb-1">
            Security
          </SectionEyebrow>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold tracking-tight text-[#111317]">
              Access &amp; Role
            </h2>
            <Badge tone={user?.isVerified ? "emerald" : "amber"}>
              {user?.isVerified ? "Verified" : "Pending"}
            </Badge>
          </div>
        </div>
      </div>

      {/* Identity details */}
      <div className="min-w-0">
        <div className="border border-stone-200/80 bg-[#FAF9F6] px-4 py-1">
          <InfoRow
            label="Account Status"
            value={user?.isVerified ? "Email Verified" : "Pending Verification"}
          />
          <InfoRow label="Role" value={user?.role || "User"} />
          <InfoRow
            label="Primary Lock"
            value={isGitHub ? "OAuth Guarded" : "Password Protected"}
          />
        </div>
        <p className="mt-2.5 text-xs text-[#525866] leading-relaxed">
          {isGitHub
            ? "Your session is authenticated through GitHub OAuth. Primary sign-in cannot be disconnected."
            : "Your session uses email credentials. Link GitHub below to unlock repository analytics."}
        </p>
      </div>

      {/* Right Status Indicator */}
      <div className="lg:text-right shrink-0">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-[#525866]">
          <span
            className={`w-1.5 h-1.5 rounded-full ${isGitHub ? "bg-emerald-500" : "bg-[#111317]"}`}
            aria-hidden="true"
          />
          {isGitHub ? "OAuth Guarded" : "Password Guarded"}
        </span>
      </div>
    </div>
  );
}

// ── GitHub Connection Row ─────────────────────────────────────────────────────

function GitHubRow({ user, onRefreshUser }) {
  const ghIdentity = user?.oauth?.github;
  const isConnected = !!ghIdentity?.id;
  const isGithubAuth = user?.authProvider === "github";
  const ghUsername = ghIdentity?.username || user?.handles?.github;
  const ghAvatar = user?.profile?.avatar;
  const safeProfileUrl = sanitizeExternalUrl(ghIdentity?.profileUrl);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [connectLoading, setConnectLoading] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [disconnectLoading, setDisconnectLoading] = useState(false);

  const handleConnect = async () => {
    setConnectLoading(true);
    setMsg({ type: "", text: "" });
    try {
      const url = await getGithubConnectUrl("/account-center");
      if (url) {
        window.location.href = url;
      } else {
        setMsg({
          type: "error",
          text: "Could not initiate GitHub connection. Please try again.",
        });
      }
    } catch (err) {
      setMsg({
        type: "error",
        text:
          err?.response?.data?.message ||
          "Failed to connect GitHub. Please try again.",
      });
    } finally {
      setConnectLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (isGithubAuth) {
      setMsg({
        type: "error",
        text: "Cannot disconnect GitHub from an account created with GitHub sign-in.",
      });
      setConfirmDisconnect(false);
      return;
    }
    setDisconnectLoading(true);
    setMsg({ type: "", text: "" });
    try {
      await disconnectGitHub();
      await onRefreshUser?.();
      setConfirmDisconnect(false);
      setMsg({
        type: "success",
        text: "GitHub account disconnected successfully.",
      });
    } catch (err) {
      setMsg({
        type: "error",
        text:
          err?.response?.data?.message ||
          "Failed to disconnect GitHub. Please try again.",
      });
    } finally {
      setDisconnectLoading(false);
    }
  };

  return (
    <div className="p-5 sm:p-6 transition-colors hover:bg-[#FAF9F6]">
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr_auto] items-start lg:items-center gap-5">
        {/* Provider + Status */}
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-none bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] flex items-center justify-center shrink-0">
            <GitHubMark className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <SectionEyebrow dotColor="#10B981" className="mb-1">
              Integration
            </SectionEyebrow>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold tracking-tight text-[#111317]">
                GitHub
              </h2>
              <StatusBadge connected={isConnected} />
            </div>
          </div>
        </div>

        {/* Identity / Copyable Handle */}
        <div className="min-w-0">
          {isConnected ? (
            <div className="flex items-center gap-3 p-3 rounded-none bg-[#FAF9F6] border border-stone-200/80">
              {ghAvatar && (
                <img
                  src={ghAvatar}
                  alt={ghUsername}
                  className="w-9 h-9 rounded-none border border-stone-200 object-cover shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-[#6E7685]">
                  Linked handle
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                  <p className="text-sm font-bold font-mono text-[#111317] truncate">
                    @{ghUsername}
                  </p>
                  {safeProfileUrl && (
                    <a
                      href={safeProfileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#047857] hover:underline underline-offset-4"
                    >
                      View Profile
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
              {ghUsername && (
                <CopyButton
                  value={`@${ghUsername}`}
                  label="GitHub handle"
                />
              )}
            </div>
          ) : (
            <div>
              <p className="text-sm text-[#525866] leading-relaxed mb-2.5">
                Connect your GitHub account with read-only public access (read:user, user:email) to unlock public repository analytics, contribution heatmaps, language stats, and public PR metrics. Private repositories are never accessed.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {["Repos", "Commits", "Languages", "PRs", "Heatmap"].map(
                  (t) => (
                    <span
                      key={t}
                      className="rounded-none bg-[#F7F5F0] border border-[#E5E0D5] px-2.5 py-0.5 text-[11px] font-medium text-[#525866]"
                    >
                      {t}
                    </span>
                  )
                )}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 lg:justify-end shrink-0">
          {isConnected ? (
            <>
              <Button
                as={Link}
                to="/github-intelligence"
                variant="primary"
                size="sm"
              >
                Open Intelligence
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
              <Button
                onClick={handleConnect}
                disabled={connectLoading}
                variant="secondary"
                size="sm"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${connectLoading ? "animate-spin" : ""}`}
                />
                {connectLoading ? "Syncing..." : "Reconnect"}
              </Button>
              {!confirmDisconnect && (
                <Button
                  onClick={() => setConfirmDisconnect(true)}
                  disabled={disconnectLoading || isGithubAuth}
                  title={
                    isGithubAuth
                      ? "Primary sign-in provider cannot be disconnected"
                      : "Disconnect GitHub"
                  }
                  variant="ghost"
                  size="sm"
                  className="text-[#525866] hover:text-[#BE123C] hover:bg-[#FFF1F2]"
                >
                  <Unlink className="w-3.5 h-3.5" />
                  Disconnect
                </Button>
              )}
            </>
          ) : (
            <Button
              onClick={handleConnect}
              disabled={connectLoading}
              variant="primary"
              size="sm"
            >
              {connectLoading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <GitHubMark className="w-3.5 h-3.5" />
              )}
              {connectLoading ? "Connecting..." : "Connect GitHub"}
            </Button>
          )}
        </div>
      </div>

      {/* Inline Confirm Drawer */}
      <AnimatePresence initial={false}>
        {confirmDisconnect && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: "auto", marginTop: 16 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="rounded-none bg-[#FFF1F2]/70 border border-[#FECDD3] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs font-semibold text-[#111317] leading-relaxed">
                Disconnect{" "}
                <span className="font-mono">@{ghUsername}</span>? Your synced
                GitHub analytics will stay hidden until you reconnect.
              </p>
              <div className="flex flex-wrap gap-2 shrink-0">
                <Button
                  onClick={() => setConfirmDisconnect(false)}
                  disabled={disconnectLoading}
                  variant="secondary"
                  size="sm"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleDisconnect}
                  disabled={disconnectLoading}
                  variant="danger"
                  size="sm"
                >
                  {disconnectLoading ? "Disconnecting..." : "Confirm Disconnect"}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {msg.text && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mt-4 text-xs font-medium rounded-none px-3 py-2 border ${
              msg.type === "error"
                ? "bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]"
                : "bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]"
            }`}
          >
            {msg.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Codeforces Connection Row ─────────────────────────────────────────────────

function CodeforcesRow({ user }) {
  const cfHandle = user?.handles?.codeforces;
  const isConnected = !!cfHandle;

  return (
    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[240px_1fr_auto] items-start lg:items-center gap-5 transition-colors hover:bg-[#FAF9F6]">
      {/* Provider + Status */}
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-10 h-10 rounded-none bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
          <Terminal className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <SectionEyebrow dotColor="#2563EB" className="mb-1">
            Integration
          </SectionEyebrow>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold tracking-tight text-[#111317]">
              Codeforces
            </h2>
            <StatusBadge connected={isConnected} />
          </div>
        </div>
      </div>

      {/* Identity / Handle */}
      <div className="min-w-0">
        {isConnected ? (
          <div className="flex items-center justify-between gap-3 p-3 rounded-none bg-[#FAF9F6] border border-stone-200/80">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#6E7685]">Handle</p>
              <p className="text-sm font-bold font-mono text-[#111317] truncate">
                {cfHandle}
              </p>
            </div>
            <CopyButton value={String(cfHandle)} label="Codeforces handle" />
          </div>
        ) : (
          <p className="text-sm text-[#525866] leading-relaxed">
            Connect your Codeforces handle to unlock rating history, problem
            analytics, activity heatmaps, and AI-backed growth insights.
          </p>
        )}
      </div>

      {/* Action */}
      <div className="flex items-center lg:justify-end shrink-0">
        <Button as={Link} to="/codeforces" variant="primary" size="sm">
          {isConnected ? "Open CF Dashboard" : "Connect Codeforces"}
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}

// ── Optional Gemini BYOK API Key Row ─────────────────────────────────────────

function GeminiApiKeyRow() {
  const [status, setStatus] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    getAiKeyStatus()
      .then((res) => {
        if (!cancelled && res?.data) setStatus(res.data);
      })
      .catch(() => {
        // Default to shared mode UI silently
      })
      .finally(() => {
        if (!cancelled) setLoadingStatus(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isByokActive = status?.mode === "byok" && status?.status === "active";
  const isInvalidKey = status?.hasCustomKey && status?.status === "invalid";
  const hasCustomKey = Boolean(status?.hasCustomKey);

  const handleSave = async (e) => {
    e.preventDefault();
    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      setErrorMsg("Paste your Google Gemini API key first.");
      return;
    }
    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await saveAiKey(trimmed);
      setStatus(res.data);
      setApiKeyInput("");
      setShowKey(false);
      setSuccessMsg("Verified with Google and saved with AES-256-GCM encryption.");
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || "Could not verify that Gemini API key."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    setRemoving(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await deleteAiKey();
      setStatus(res.data);
      setSuccessMsg("Custom key removed. APEX reverted to the shared key.");
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || "Could not remove your custom key."
      );
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="p-5 sm:p-6 transition-colors hover:bg-[#FAF9F6]/60">
      <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_auto] gap-4 lg:gap-6 items-start lg:items-center">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-none border flex items-center justify-center shrink-0 ${
              isInvalidKey
                ? "bg-[#FEF7E0] border-[#FDE68A] text-[#B45309]"
                : isByokActive
                  ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
                  : "bg-[#F7F5F0] border-[#E5E0D5] text-[#111317]"
            }`}
          >
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#111317] leading-tight">
              APEX Gemini Key
            </p>
            <p className="text-[11px] font-medium text-[#6E7685] mt-0.5">
              Optional · BYOK
            </p>
          </div>
        </div>

        <div className="min-w-0">
          {loadingStatus ? (
            <p className="text-xs text-[#6E7685]">Checking key status...</p>
          ) : (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  tone={isInvalidKey ? "amber" : isByokActive ? "emerald" : "neutral"}
                >
                  {isInvalidKey
                    ? "Key needs update"
                    : isByokActive
                      ? "Your key active"
                      : "Shared key (Default)"}
                </Badge>
                {hasCustomKey && (
                  <span className="font-mono text-xs text-[#111317]">
                    {status.keyHint}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#525866] leading-relaxed">
                {isByokActive
                  ? "Requests use your encrypted personal Gemini key (up to 100 APEX messages/hr). Never falls back silently to the shared key."
                  : isInvalidKey
                    ? "Your saved Gemini key was rejected by Google. Update it or remove it to switch back to the shared key."
                    : "APEX works out of the box on CodeLens's shared key (20 messages/hr). Optionally add your own free Gemini key for higher limits."}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end shrink-0">
          <Button
            onClick={() => {
              setErrorMsg("");
              setSuccessMsg("");
              setExpanded((v) => !v);
            }}
            variant={isByokActive || isInvalidKey ? "secondary" : "primary"}
            size="sm"
          >
            {expanded ? "Close" : hasCustomKey ? "Manage Key" : "Add Key"}
          </Button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: "auto", marginTop: 16 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="rounded-none border border-[#E5E0D5] bg-[#FAF9F6] p-4 space-y-3">
              <div className="text-xs text-[#525866] space-y-1">
                <p className="font-semibold text-[#111317]">3-step optional setup</p>
                <ol className="list-decimal pl-4 space-y-0.5 leading-relaxed">
                  <li>
                    Get a free Gemini key from{" "}
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-medium text-[#2563EB] hover:underline"
                    >
                      Google AI Studio
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    .
                  </li>
                  <li>Paste it below — CodeLens checks it with Google once before saving.</li>
                  <li>Encrypted with AES-256-GCM bound to your account ID; remove anytime.</li>
                </ol>
              </div>

              <form onSubmit={handleSave} className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex items-center rounded-none border border-stone-300 bg-white px-3 focus-within:border-[#111317]">
                  <input
                    type={showKey ? "text" : "password"}
                    value={apiKeyInput}
                    onChange={(e) => {
                      setApiKeyInput(e.target.value);
                      if (errorMsg) setErrorMsg("");
                    }}
                    placeholder="AIza..."
                    autoComplete="off"
                    spellCheck={false}
                    aria-label="Gemini API key"
                    className="h-9 flex-1 bg-transparent font-mono text-xs text-[#111317] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((v) => !v)}
                    aria-label={showKey ? "Hide API key" : "Show API key"}
                    className="p-1 text-[#6E7685] hover:text-[#111317] cursor-pointer"
                  >
                    {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={saving || removing || !apiKeyInput.trim()}
                >
                  {saving ? "Verifying..." : "Verify & Save"}
                </Button>
                {hasCustomKey && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleRemove}
                    disabled={saving || removing}
                    className="border-[#FECDD3] text-[#BE123C] hover:bg-[#FFF1F2]"
                  >
                    {removing ? "Removing..." : "Remove"}
                  </Button>
                )}
              </form>

              {errorMsg && (
                <p className="text-xs text-[#BE123C] flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </p>
              )}
              {successMsg && (
                <p className="text-xs text-[#047857] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{successMsg}</span>
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Danger Zone (Subtle Separated Bottom Strip) ───────────────────────────────

function DangerZone({ onLogout }) {
  const [confirm, setConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleDelete = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      await deleteAccount();
      onLogout();
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          "Failed to delete account. Please try again later."
      );
      setLoading(false);
      setConfirm(false);
    }
  };

  return (
    <section
      aria-label="Danger Zone"
      className="mt-12 pt-8 border-t border-stone-200/90"
    >
      <div className="rounded-none border border-stone-200/90 bg-[#FAF9F6] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <SectionEyebrow dotColor="#E11D48">Danger Zone</SectionEyebrow>
              <Badge tone="rose">Irreversible</Badge>
            </div>
            <h2 className="text-base font-bold tracking-tight text-[#111317]">
              Delete CodeLens Account
            </h2>
            <p className="text-xs sm:text-sm text-[#525866] mt-1 max-w-2xl leading-relaxed">
              Permanently remove your profile, connected platform handles, and
              all associated analytics history. This cannot be undone.
            </p>
          </div>

          {!confirm && (
            <Button
              onClick={() => {
                setErrorMsg("");
                setConfirm(true);
              }}
              variant="secondary"
              size="sm"
              className="shrink-0 self-start sm:self-center border-[#FECDD3] text-[#BE123C] hover:bg-[#FFF1F2] hover:border-[#FDA4AF]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Account
            </Button>
          )}
        </div>

        <AnimatePresence initial={false}>
          {confirm && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 16 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="rounded-none bg-white border border-[#FECDD3] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[#111317]">
                  Are you sure? This will permanently erase all of your data.
                </p>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <Button
                    onClick={() => setConfirm(false)}
                    disabled={loading}
                    variant="secondary"
                    size="sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleDelete}
                    disabled={loading}
                    variant="danger"
                    size="sm"
                  >
                    {loading ? "Deleting..." : "Confirm Delete"}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {errorMsg && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 text-xs font-medium text-[#BE123C] bg-white border border-[#FECDD3] rounded-none px-3 py-2 flex items-center gap-2"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function AccountCenterPage() {
  const { user, logout, refreshUser } = useAuth();
  const [searchParams] = useSearchParams();
  const [banner, setBanner] = useState(() => {
    const status = searchParams.get("githubStatus");
    const username = searchParams.get("githubUsername");
    const authError = searchParams.get("githubAuthError");

    if (status === "connected") {
      return {
        type: "success",
        text: `GitHub account @${username || "connected"} linked successfully!`,
      };
    }
    if (authError) {
      return {
        type: "error",
        text: sanitizeAuthQueryError(authError),
      };
    }
    return { type: "", text: "" };
  });

  // Backend redirects here after GitHub connect:
  //   Success: /account-center?githubStatus=connected&githubUsername=...
  //   Error:   /account-center?githubAuthError=...
  useEffect(() => {
    const status = searchParams.get("githubStatus");
    const authError = searchParams.get("githubAuthError");

    if (status === "connected") {
      refreshUser().catch(() => {});
      window.history.replaceState({}, "", "/account-center");
    } else if (authError) {
      window.history.replaceState({}, "", "/account-center");
    }
  }, [searchParams, refreshUser]);

  return (
    <div className="w-full flex-1 bg-white px-4 sm:px-6 md:px-8 py-10 sm:py-14">
      <div className="max-w-6xl mx-auto">
        {/* ── Page Header ─────────────────────────────────────────────── */}
        <header className="mb-8">
          <SectionEyebrow dotColor="#F15A29" className="mb-2.5">
            Settings &amp; Connections
          </SectionEyebrow>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#111317] leading-tight mb-3">
            Account Center
          </h1>
          <p className="text-sm sm:text-base text-[#525866] max-w-2xl leading-relaxed">
            Manage your active session, linked developer platforms, and account
            lifecycle in one place.
          </p>
        </header>

        {/* ── Status Banner ───────────────────────────────────────────── */}
        <AnimatePresence>
          {banner.text && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`mb-6 rounded-none border px-5 py-3.5 flex items-center justify-between gap-4 ${
                banner.type === "error"
                  ? "bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]"
                  : "bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]"
              }`}
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold min-w-0">
                {banner.type === "error" ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span className="min-w-0 break-words">{banner.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setBanner({ type: "", text: "" })}
                className="opacity-70 hover:opacity-100 transition-opacity shrink-0 cursor-pointer"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Obsidian Ember Identity Bar (single source of Name/Email/Provider) */}
        {user && (
          <DitherMistPlate
            palette="obsidian-ember"
            className="mb-8 rounded-none text-slate-50 border border-white/10 plate-shadow-lg"
          >
            <div className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
              {user.profile?.avatar ? (
                <img
                  src={user.profile.avatar}
                  alt={user.name}
                  className="w-16 h-16 rounded-none border border-white/20 object-cover shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-none bg-white/10 border border-white/20 text-white flex items-center justify-center font-bold text-2xl shrink-0">
                  {(user.name || "U")[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                  Signed in as
                </p>
                <p className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight break-words">
                  {user.name}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <p className="text-xs sm:text-sm text-slate-200 font-mono min-w-0 break-all">
                    {user.email}
                  </p>
                  {user.email && (
                    <CopyButton value={user.email} label="email" dark />
                  )}
                </div>
              </div>
              <Badge
                tone="ink-soft"
                className="self-start sm:self-center shrink-0"
              >
                {user.authProvider === "github"
                  ? "GitHub OAuth"
                  : "Email & Password"}
              </Badge>
            </div>
          </DitherMistPlate>
        )}

        {/* ── Ruled Settings Ledger (Linear/Vercel-style rows) ────────── */}
        <div className="border border-stone-200/90 bg-white divide-y divide-stone-200/90">
          <AuthMethodRow user={user} />
          <GitHubRow user={user} onRefreshUser={refreshUser} />
          <CodeforcesRow user={user} />
          <GeminiApiKeyRow />
        </div>

        {/* ── Separated Danger Zone Strip ─────────────────────────────── */}
        <DangerZone onLogout={logout} />
      </div>
    </div>
  );
}
