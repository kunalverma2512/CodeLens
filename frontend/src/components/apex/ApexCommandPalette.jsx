import { useEffect, useMemo, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.*> JSX tags
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  MessageSquare,
  Sparkles,
  KeyRound,
  CornerDownLeft,
  X,
} from "lucide-react";

/**
 * Keyboard-driven command palette (Cmd/Ctrl+K) inspired by BoardUI's free Command Palette.
 * Filters quick actions, starter prompts, and saved APEX conversations.
 */
export default function ApexCommandPalette({
  open,
  onClose,
  conversations = [],
  starterPrompts = [],
  onNewChat,
  onSelectConversation,
  onSelectStarterPrompt,
  onOpenKeyInfo,
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const id = requestAnimationFrame(() => {
      setQuery("");
      setActiveIndex(0);
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [open]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    const actions = [
      {
        id: "action-new",
        group: "Actions",
        label: "New chat",
        sub: "Start a fresh telemetry-grounded thread",
        icon: Plus,
        onRun: () => onNewChat(),
      },
      {
        id: "action-key",
        group: "Actions",
        label: "API key settings",
        sub: "Manage optional BYOK Gemini API key",
        icon: KeyRound,
        onRun: () => onOpenKeyInfo(),
      },
    ];

    for (const action of actions) {
      if (!q || action.label.toLowerCase().includes(q) || action.sub.toLowerCase().includes(q)) {
        list.push(action);
      }
    }

    for (const prompt of starterPrompts) {
      if (
        !q ||
        prompt.label.toLowerCase().includes(q) ||
        prompt.prompt.toLowerCase().includes(q)
      ) {
        list.push({
          id: `prompt-${prompt.label}`,
          group: "Starter prompts",
          label: prompt.label,
          sub: prompt.prompt,
          icon: Sparkles,
          onRun: () => onSelectStarterPrompt(prompt.prompt),
        });
      }
    }

    for (const conv of conversations) {
      const title = conv.title || "Untitled conversation";
      const preview = conv.lastMessagePreview || "";
      if (!q || title.toLowerCase().includes(q) || preview.toLowerCase().includes(q)) {
        list.push({
          id: `conv-${conv._id}`,
          group: "Recent conversations",
          label: title,
          sub: preview || "Saved thread",
          icon: MessageSquare,
          onRun: () => onSelectConversation(conv._id),
        });
      }
    }

    return list;
  }, [
    query,
    conversations,
    starterPrompts,
    onNewChat,
    onSelectConversation,
    onSelectStarterPrompt,
    onOpenKeyInfo,
  ]);

  const safeIndex = items.length > 0 ? Math.min(activeIndex, items.length - 1) : 0;

  const groupedItems = useMemo(() => {
    const groups = [];
    const seen = new Map();
    items.forEach((item, flatIndex) => {
      if (!seen.has(item.group)) {
        const entry = { name: item.group, rows: [] };
        seen.set(item.group, entry);
        groups.push(entry);
      }
      seen.get(item.group).rows.push({ ...item, flatIndex });
    });
    return groups;
  }, [items]);

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (items.length > 0) {
        setActiveIndex((prev) => (prev + 1) % items.length);
      }
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (items.length > 0) {
        setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
      }
      return;
    }
    if (e.key === "Enter" && items[safeIndex]) {
      e.preventDefault();
      items[safeIndex].onRun();
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Search APEX workspace"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-none border border-black/[0.1] bg-white shadow-[0_24px_64px_-16px_rgba(17,19,23,0.22)]"
          >
            {/* Search row */}
            <div className="flex h-12 items-center gap-2.5 border-b border-black/[0.06] px-4">
              <Search className="h-4 w-4 shrink-0 text-[#71717A]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search chats, starter prompts, or actions..."
                aria-label="Search commands and conversations"
                className="flex-1 bg-transparent text-sm text-[#111317] placeholder:text-[#A1A1AA] outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="rounded-none p-1 text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#111317] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[340px] overflow-y-auto p-2">
              {groupedItems.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-[#71717A]">
                  No matches for &ldquo;{query.trim()}&rdquo;
                </p>
              ) : (
                groupedItems.map((group) => (
                  <div key={group.name} className="mb-2 last:mb-0">
                    <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium text-[#71717A]">
                      {group.name}
                    </p>
                    {group.rows.map((item) => {
                      const Icon = item.icon;
                      const isActive = item.flatIndex === safeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(item.flatIndex)}
                          onClick={() => {
                            item.onRun();
                            onClose();
                          }}
                          className={`flex w-full items-center gap-3 rounded-none px-2.5 py-2 text-left transition-colors cursor-pointer ${
                            isActive ? "bg-[#F4F4F5] text-[#111317]" : "text-[#3F3F46] hover:bg-[#F4F4F5]/70"
                          }`}
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-none border ${
                              isActive
                                ? "border-black/[0.08] bg-white text-[#111317]"
                                : "border-transparent bg-[#F4F4F5] text-[#52525B]"
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium">
                              {item.label}
                            </span>
                            {item.sub && (
                              <span className="block truncate text-[11.5px] text-[#71717A]">
                                {item.sub}
                              </span>
                            )}
                          </span>
                          {isActive && (
                            <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-[#71717A]" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer hints */}
            <div className="flex items-center justify-between border-t border-black/[0.06] bg-[#FAFAFA] px-4 py-2 text-[11px] text-[#71717A]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded-none border border-black/10 bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#3F3F46]">
                    ↑↓
                  </kbd>
                  navigate
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded-none border border-black/10 bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#3F3F46]">
                    ↵
                  </kbd>
                  open
                </span>
              </div>
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded-none border border-black/10 bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#3F3F46]">
                  esc
                </kbd>
                close
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
