import { useState, useEffect, useRef } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.*> JSX tags
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  KeyRound,
  Eye,
  EyeOff,
  ExternalLink,
  ShieldCheck,
  Loader2,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { saveAiKey, deleteAiKey } from "../../services/userService";

/**
 * Clean optional BYOK (Bring Your Own Key) modal styled in the BoardUI floating
 * light surface system. Keeps platform shared key as the zero-setup default.
 */
export default function ApexApiKeyModal({ open, onClose, keyStatus, onKeyStatusChange }) {
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const id = requestAnimationFrame(() => {
      setErrorMsg("");
      setSuccessMsg("");
      setApiKeyInput("");
      setShowKey(false);
      inputRef.current?.focus();
    });
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const isByokActive = keyStatus?.mode === "byok" && keyStatus?.status === "active";
  const isInvalidKey = keyStatus?.hasCustomKey && keyStatus?.status === "invalid";
  const hasCustomKey = Boolean(keyStatus?.hasCustomKey);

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
      onKeyStatusChange(res.data);
      setApiKeyInput("");
      setShowKey(false);
      setSuccessMsg("Verified with Google and encrypted on your account.");
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          "Could not verify that Gemini API key. Double-check and try again."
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
      onKeyStatusChange(res.data);
      setSuccessMsg("Removed your custom key. APEX is back on the shared key.");
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || "Could not remove your key right now."
      );
    } finally {
      setRemoving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Gemini API Key Settings"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-none border border-black/[0.1] bg-white shadow-[0_24px_64px_-16px_rgba(17,19,23,0.22)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-black/[0.06] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-none bg-[#F4F4F5] text-[#111317]">
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-[15px] font-semibold text-[#111317]">
                    Gemini API Key
                  </h2>
                  <p className="text-[11.5px] text-[#71717A]">
                    Optional · Bring Your Own Key (BYOK)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close API key settings"
                className="rounded-none p-1 text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#111317] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-4">
              {/* Current status pill */}
              <div
                className={`flex items-center justify-between gap-3 rounded-none border px-3.5 py-2.5 text-xs ${
                  isInvalidKey
                    ? "border-amber-200 bg-amber-50 text-amber-900"
                    : isByokActive
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-black/[0.08] bg-[#F6F6F7] text-[#3F3F46]"
                }`}
              >
                <div className="min-w-0">
                  <p className="font-semibold">
                    {isInvalidKey
                      ? "Saved key needs update"
                      : isByokActive
                        ? "Using your personal key"
                        : "Using CodeLens shared key"}
                  </p>
                  <p className="mt-0.5 text-[11px] opacity-80">
                    {hasCustomKey
                      ? `${keyStatus.keyHint} · ${isByokActive ? "100 messages/hr" : "Replace or remove to continue"}`
                      : "Default zero-setup mode · 20 messages/hr"}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-none px-2 py-0.5 text-[10px] font-semibold ${
                    isInvalidKey
                      ? "bg-amber-200/80 text-amber-900"
                      : isByokActive
                        ? "bg-emerald-200/80 text-emerald-900"
                        : "bg-white text-[#52525B]"
                  }`}
                >
                  {isInvalidKey ? "Invalid" : isByokActive ? "BYOK" : "Shared"}
                </span>
              </div>

              {/* Simple 3-step guide */}
              <div className="space-y-1.5 rounded-none border border-black/[0.05] bg-[#FAFAFB] px-3.5 py-3 text-[12px] text-[#52525B]">
                <p className="font-medium text-[#111317]">3-step optional setup:</p>
                <ol className="list-decimal space-y-1 pl-4 leading-relaxed">
                  <li>
                    Open{" "}
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-medium text-[#2563EB] hover:underline"
                    >
                      Google AI Studio
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>{" "}
                    and create a free Gemini API key.
                  </li>
                  <li>Paste it below — CodeLens checks it with Google once before saving.</li>
                  <li>Remove it anytime in one click to return to the shared key.</li>
                </ol>
              </div>

              {/* Input form */}
              <form onSubmit={handleSave} className="space-y-3">
                <div>
                  <label
                    htmlFor="apex-byok-input"
                    className="mb-1.5 block text-xs font-medium text-[#3F3F46]"
                  >
                    {hasCustomKey ? "Replace Gemini API key" : "Your Gemini API key"}
                  </label>
                  <div className="flex items-center rounded-none border border-black/[0.12] bg-white px-3 focus-within:border-[#111317]/40 focus-within:ring-2 focus-within:ring-[#111317]/10">
                    <input
                      ref={inputRef}
                      id="apex-byok-input"
                      type={showKey ? "text" : "password"}
                      value={apiKeyInput}
                      onChange={(e) => {
                        setApiKeyInput(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      placeholder="AIza..."
                      autoComplete="off"
                      spellCheck={false}
                      className="h-10 flex-1 bg-transparent font-mono text-xs text-[#111317] placeholder:text-[#A1A1AA] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey((v) => !v)}
                      aria-label={showKey ? "Hide API key" : "Show API key"}
                      className="rounded-none p-1 text-[#71717A] transition-colors hover:text-[#111317] cursor-pointer"
                    >
                      {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-none border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] text-rose-800"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                    <span>{errorMsg}</span>
                  </p>
                )}

                {successMsg && (
                  <p
                    role="status"
                    className="flex items-start gap-2 rounded-none border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11.5px] text-emerald-800"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{successMsg}</span>
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  {hasCustomKey ? (
                    <button
                      type="button"
                      onClick={handleRemove}
                      disabled={removing || saving}
                      className="inline-flex items-center gap-1.5 rounded-none border border-rose-200 bg-white px-3 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                    >
                      {removing ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      Remove key
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[#71717A]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
                      AES-256-GCM encrypted
                    </span>
                  )}

                  <button
                    type="submit"
                    disabled={saving || removing || !apiKeyInput.trim()}
                    className="inline-flex items-center gap-1.5 rounded-none bg-[#111317] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {saving ? "Verifying..." : "Verify & Save"}
                  </button>
                </div>
              </form>

              {hasCustomKey && (
                <p className="flex items-center gap-1.5 text-[11px] text-[#71717A]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#047857]" aria-hidden="true" />
                  Stored with AES-256-GCM bound to your account ID. Never returned or logged.
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
