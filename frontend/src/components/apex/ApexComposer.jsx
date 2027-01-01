import { useState, useRef, useEffect, useImperativeHandle } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.*> JSX tags
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, Square, Sparkles, CornerDownLeft } from "lucide-react";
import ComposerLoader from "./ComposerLoader";
import AgentThinking from "./AgentThinking";

/**
 * Pill capsule composer inspired by BoardUI's free Chat Starter + Composer Loader.
 * Always enabled when idle so users can type immediately from the empty state.
 */
export default function ApexComposer({
  inputRef,
  value,
  onChange,
  onKeyDown,
  onSend,
  onStop,
  isBusy,
  isCreating,
  thinkingStatus,
  showThinking,
  messageCount,
  maxChars = 4000,
  starterPrompts = [],
  onSelectStarterPrompt,
  keyStatus = null,
  onOpenKeySettings = null,
}) {
  const [promptsOpen, setPromptsOpen] = useState(false);
  const popoverRef = useRef(null);
  const localTextareaRef = useRef(null);

  useImperativeHandle(inputRef, () => ({
    focus: () => localTextareaRef.current?.focus(),
  }), []);

  useEffect(() => {
    if (!promptsOpen) return undefined;
    const handleOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setPromptsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [promptsOpen]);

  // Keep textarea locked to a single non-scrollable row when empty, and grow cleanly up to 148px
  useEffect(() => {
    const el = localTextareaRef.current;
    if (!el) return;
    if (!value) {
      el.style.height = "36px";
      el.style.overflowY = "hidden";
      el.scrollTop = 0;
      return;
    }
    el.style.height = "auto";
    const nextHeight = Math.min(Math.max(el.scrollHeight, 36), 148);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > 148 ? "auto" : "hidden";
  }, [value]);

  const charCount = value.length;
  const canSend = Boolean(value.trim()) && !isBusy && !isCreating;

  return (
    <div className="shrink-0 px-3 pb-3 pt-1.5 sm:px-5 sm:pb-4">
      <div className="mx-auto w-full max-w-3xl">
        <ComposerLoader active={isBusy || isCreating}>
          <div className="flex items-end gap-2 rounded-[26.5px] bg-white p-2 apex-composer-shadow">
            {/* Quick prompts button (replaces unused attachment icon honestly) */}
            <div className="relative shrink-0" ref={popoverRef}>
              <button
                type="button"
                onClick={() => setPromptsOpen((v) => !v)}
                disabled={isBusy || isCreating}
                aria-label="Quick starter prompts"
                title="Quick starter prompts"
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors disabled:opacity-40 cursor-pointer ${
                  promptsOpen
                    ? "bg-[#111317] text-white"
                    : "bg-[#F4F4F5] text-[#52525B] hover:bg-[#EAEAEF] hover:text-[#111317]"
                }`}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </button>

              <AnimatePresence>
                {promptsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="absolute bottom-12 left-0 z-30 w-72 overflow-hidden rounded-none border border-black/[0.1] bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(17,19,23,0.18)]"
                  >
                    <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium text-[#71717A]">
                      Quick prompts
                    </p>
                    {starterPrompts.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setPromptsOpen(false);
                          onSelectStarterPrompt(item.prompt);
                        }}
                        className="group flex w-full items-center gap-2.5 rounded-none px-2.5 py-2 text-left transition-colors hover:bg-[#F4F4F5] cursor-pointer"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-[12.5px] font-medium text-[#111317]">
                            {item.label}
                          </span>
                          <span className="block truncate text-[11px] text-[#71717A]">
                            {item.prompt}
                          </span>
                        </span>
                        <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-[#A1A1AA] group-hover:text-[#111317]" />
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Auto-resizing borderless textarea */}
            <textarea
              ref={localTextareaRef}
              value={value}
              onChange={onChange}
              onKeyDown={onKeyDown}
              aria-label="Message APEX"
              placeholder="Ask APEX anything..."
              disabled={isBusy}
              rows={1}
              className="flex-1 resize-none overflow-hidden bg-transparent py-1.5 text-[14.5px] leading-[1.45] text-[#111317] placeholder:text-[#A1A1AA] placeholder:truncate outline-none disabled:cursor-not-allowed disabled:opacity-60"
              style={{
                maxHeight: "148px",
                minHeight: "36px",
                scrollbarWidth: "none",
              }}
            />

            {/* Send / Stop button */}
            <div className="flex shrink-0 items-center gap-2">
              {charCount > 3500 && (
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    charCount > 3900 ? "text-rose-600" : "text-[#71717A]"
                  }`}
                >
                  {maxChars - charCount}
                </span>
              )}

              {isBusy ? (
                <button
                  type="button"
                  onClick={onStop}
                  aria-label="Stop generating"
                  title="Stop generating"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111317] text-white transition-transform hover:bg-[#27272A] active:scale-95 cursor-pointer"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSend}
                  disabled={!canSend}
                  aria-label="Send message"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111317] text-white transition-all hover:bg-[#27272A] active:scale-95 disabled:cursor-not-allowed disabled:opacity-25 disabled:active:scale-100 cursor-pointer"
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={2.25} />
                </button>
              )}
            </div>
          </div>
        </ComposerLoader>

        {/* Quiet status strip directly below composer (BoardUI Chat Starter rhythm) */}
        <div className="mt-1.5 flex h-6 items-center justify-between px-2.5 text-[11.5px] text-[#71717A]">
          <div className="min-w-0 truncate">
            {showThinking ? (
              <AgentThinking label={thinkingStatus || "Thinking"} variant="wave" />
            ) : isBusy ? (
              <AgentThinking label="Streaming response" variant="spin" showTimer={false} />
            ) : keyStatus?.hasCustomKey && keyStatus?.status === "invalid" ? (
              <button
                type="button"
                onClick={onOpenKeySettings}
                className="text-amber-700 hover:underline cursor-pointer"
              >
                Saved Gemini key needs update · Open Key Settings
              </button>
            ) : keyStatus?.mode === "byok" && keyStatus?.status === "active" ? (
              <button
                type="button"
                onClick={onOpenKeySettings}
                className="hover:text-[#111317] transition-colors cursor-pointer"
              >
                <span className="hidden sm:inline">
                  Grounded in public GitHub &amp; Codeforces · Your Gemini key ({keyStatus.limits?.apexMessagesPerHour || 100}/hr)
                </span>
                <span className="sm:hidden">
                  Public GH &amp; CF · Your key ({keyStatus.limits?.apexMessagesPerHour || 100}/hr)
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenKeySettings}
                className="hover:text-[#111317] transition-colors cursor-pointer"
              >
                <span className="hidden sm:inline">
                  Grounded in public GitHub &amp; Codeforces · Shared key (20/hr)
                </span>
                <span className="sm:hidden">
                  Public GH &amp; CF · Shared (20/hr)
                </span>
              </button>
            )}
          </div>

          <div
            className={`shrink-0 pl-3 font-mono text-[11px] tabular-nums text-[#71717A] ${
              messageCount > 0 ? "block" : "hidden sm:block"
            }`}
          >
            {messageCount > 0
              ? `${messageCount} ${messageCount === 1 ? "message" : "messages"}`
              : "Enter to send"}
          </div>
        </div>
      </div>
    </div>
  );
}
