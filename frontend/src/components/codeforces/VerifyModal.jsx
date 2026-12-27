import { useEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.div>
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";
import { Badge, Button, SectionEyebrow } from "../ui/Primitives";
import DitherMistPlate from "../plates/DitherMistPlate";

/**
 * Two-step verification modal for Codeforces surname-based verification.
 *
 * Step 1: User types their handle
 * Step 2: We show the verification code — they update their CF surname
 * Step 3: They click Verify and we confirm.
 */
export default function VerifyModal({
  isOpen,
  onClose,
  initiateConnect,
  verifyConnect,
  verificationCode,
  pendingHandle,
  isPending = false,
  connectLoading,
  connectError,
}) {
  const [handle, setHandle] = useState("");
  const [stepOverride, setStepOverride] = useState(null);
  const [localError, setLocalError] = useState("");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  // CRITICAL: preserve Step-2 resume logic verbatim
  const step = stepOverride ?? (isPending && verificationCode ? 2 : 1);

  const handleInitiate = async () => {
    if (!handle.trim()) {
      setLocalError("Please enter your Codeforces handle.");
      return;
    }
    setLocalError("");
    try {
      await initiateConnect(handle.trim());
      setStepOverride(2);
    } catch (err) {
      setLocalError(err.message);
    }
  };

  const handleVerify = async () => {
    setLocalError("");
    try {
      await verifyConnect();
      setStepOverride(null);
      setHandle("");
      onClose();
    } catch (err) {
      setLocalError(err.message);
    }
  };

  const handleCopyCode = async () => {
    if (!verificationCode) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(verificationCode);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = verificationCode;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const error = localError || connectError;

  const stepMotion = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#111317]/60 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cf-verify-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-none bg-white border border-stone-200/90 popover-shadow"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 sm:px-8 pt-6 pb-5 bg-white/95 backdrop-blur-sm border-b border-stone-100 rounded-none">
          <div>
            <SectionEyebrow dotColor="#2563EB" className="mb-1.5">
              Ownership Check
            </SectionEyebrow>
            <h2
              id="cf-verify-modal-title"
              className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#111317] leading-tight"
            >
              {step === 1 ? "Connect Codeforces" : "Verify Identity"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close verification modal"
            className="w-9 h-9 rounded-none border border-stone-200 bg-white text-[#525866] hover:text-[#111317] hover:bg-[#F7F5F0] flex items-center justify-center transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="px-6 sm:px-8 pt-5">
          <div className="flex items-center gap-3 p-1.5 rounded-none bg-[#F7F5F0] border border-[#E5E0D5]">
            <div
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-none text-xs font-semibold transition-colors ${
                step === 1
                  ? "bg-white text-[#111317] shadow-xs border border-stone-200/80"
                  : "text-[#047857]"
              }`}
            >
              <span
                className={`w-5 h-5 rounded-none text-[11px] font-mono font-semibold flex items-center justify-center ${
                  step === 1
                    ? "bg-[#2563EB] text-white"
                    : "bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857]"
                }`}
              >
                {step > 1 ? <Check className="w-3 h-3" /> : "1"}
              </span>
              <span>Enter Handle</span>
            </div>

            <div
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-none text-xs font-semibold transition-colors ${
                step === 2
                  ? "bg-white text-[#111317] shadow-xs border border-stone-200/80"
                  : "text-[#6E7685]"
              }`}
            >
              <span
                className={`w-5 h-5 rounded-none text-[11px] font-mono font-semibold flex items-center justify-center ${
                  step === 2
                    ? "bg-[#F15A29] text-white"
                    : "bg-stone-200/80 text-[#525866]"
                }`}
              >
                2
              </span>
              <span>Verify Code</span>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 sm:px-8 py-6 space-y-6">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step-1" className="space-y-6" {...stepMotion}>
                <p className="text-sm text-[#525866] leading-relaxed">
                  Enter your public Codeforces handle below. We&apos;ll generate a
                  temporary code for your Codeforces Last Name to verify ownership
                  — no password required.
                </p>

                <div className="space-y-2.5">
                  <label
                    htmlFor="handle"
                    className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#525866]"
                  >
                    Codeforces Handle
                  </label>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      id="handle"
                      name="handle"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="e.g. tourist"
                      value={handle}
                      onChange={(e) => setHandle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleInitiate();
                        }
                      }}
                      className="flex-1 px-4 py-3 rounded-none border border-stone-300 bg-[#F7F5F0]/60 text-sm sm:text-[15px] font-mono text-[#111317] placeholder:text-[#6E7685]/70 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                    />

                    <Button
                      variant="coral"
                      size="lg"
                      onClick={handleInitiate}
                      disabled={connectLoading}
                      className="sm:shrink-0"
                    >
                      {connectLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Checking...
                        </>
                      ) : (
                        <>
                          Generate Code
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-none bg-[#EFF6FF] border border-[#BFDBFE] p-4">
                  <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#1E3A8A] leading-relaxed">
                    You can restore your original Last Name immediately after
                    verification finishes. CodeLens only reads public profile,
                    rating, and submission data.
                  </p>
                </div>
              </motion.div>
            )}

            {step === 2 && verificationCode && (
              <motion.div key="step-2" className="space-y-6" {...stepMotion}>
                <ol className="space-y-3 list-none">
                  {[
                    {
                      text: (
                        <>
                          Open{" "}
                          <a
                            href="https://codeforces.com/settings/social"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                          >
                            codeforces.com/settings
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </>
                      ),
                    },
                    {
                      text: "Set your Last Name field to the verification code below",
                    },
                    {
                      text: "Click Save changes and return to this window",
                    },
                    {
                      text: "Click Verify Now — we will confirm and sync your profile",
                    },
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="shrink-0 w-6 h-6 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] text-[#111317] font-mono text-[11px] font-semibold flex items-center justify-center mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-sm text-[#525866] leading-relaxed pt-0.5">
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ol>

                {/* Verification code plate */}
                <DitherMistPlate
                  palette="obsidian-ember"
                  className="rounded-none text-slate-50 border border-white/10"
                >
                  <div className="p-6 text-center flex flex-col items-center">
                    {pendingHandle && (
                      <Badge tone="ink-soft" className="mb-3 font-mono">
                        Handle: {pendingHandle}
                      </Badge>
                    )}

                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300 mb-2">
                      Your Verification Code
                    </p>

                    <p className="text-3xl sm:text-4xl font-mono font-bold tracking-[0.12em] text-white select-all break-all">
                      {verificationCode}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-none text-xs font-semibold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
                          copied
                            ? "bg-[#10B981]/20 text-emerald-300 border-emerald-500/40"
                            : "bg-white/10 text-white border-white/15 hover:bg-white/15"
                        }`}
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy Verification Code
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-300/80 mt-4">
                      Expires in 15 minutes
                    </p>
                  </div>
                </DitherMistPlate>

                <div className="flex flex-col-reverse sm:flex-row gap-3 pt-1">
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => {
                      setStepOverride(1);
                      setLocalError("");
                    }}
                    className="sm:w-auto"
                  >
                    ← Back
                  </Button>

                  <Button
                    variant="coral"
                    size="lg"
                    onClick={handleVerify}
                    disabled={connectLoading}
                    className="flex-1"
                  >
                    {connectLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        Verify Now
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-none bg-[#FFF1F2] border border-[#FECDD3] px-4 py-3.5 text-[#BE123C]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-medium leading-relaxed">
                {error}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
