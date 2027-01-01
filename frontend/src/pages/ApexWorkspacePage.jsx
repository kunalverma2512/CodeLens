import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- used via <motion.*> JSX tags
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  ArrowDown,
  ArrowUpRight,
  AlertCircle,
  Loader2,
  X,
  Plus,
  Pin,
  PinOff,
  Search,
} from "lucide-react";
import {
  createConversation,
  listConversations,
  loadConversation,
  deleteConversation,
  togglePinConversation,
  sendMessage,
} from "../services/apexService";
import { getAiKeyStatus } from "../services/userService";
import { useAuth } from "../context/AuthContext";
import { LensCompanion } from "../components/illustrations/CodeLensArt";
import PrismaticLensPlate from "../components/plates/PrismaticLensPlate";
import { pickApexGreeting } from "../components/apex/apexGreetings";
import ApexSidebar from "../components/apex/ApexSidebar";
import ApexMessageItem from "../components/apex/ApexMessageItem";
import ApexComposer from "../components/apex/ApexComposer";
import ApexCommandPalette from "../components/apex/ApexCommandPalette";
import ApexApiKeyModal from "../components/apex/ApexApiKeyModal";
import AgentThinking from "../components/apex/AgentThinking";

const STARTER_PROMPTS = [
  {
    label: "Skill Audit",
    prompt: "Where do I actually stand with my DSA skills?",
  },
  {
    label: "Project Direction",
    prompt: "What project should I build to grow as an engineer?",
  },
  {
    label: "30-Day Plan",
    prompt: "Plan my Codeforces improvement for next month.",
  },
  {
    label: "GitHub Review",
    prompt: "Analyze my GitHub activity honestly.",
  },
];

const MAX_CHARS = 4000;

export default function ApexWorkspacePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const initialPromptHandledRef = useRef(false);

  // — Dynamic time-aware greeting state —
  const [greetingSeed, setGreetingSeed] = useState(() =>
    Math.floor(Math.random() * 1000)
  );
  const [nowDate, setNowDate] = useState(() => new Date());

  // — Sidebar & palette state —
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [keyStatus, setKeyStatus] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [siLoading, setSiLoading] = useState(true);

  // — Active conversation state —
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [convTitle, setConvTitle] = useState("");
  const [convLoading, setConvLoading] = useState(false);

  // — Composer + streaming state —
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [toolStatus, setToolStatus] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState(null);
  const [isNearBottom, setIsNearBottom] = useState(true);
  const isBusy = isStreaming || isThinking;

  const cancelStreamRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);
  const isNearBottomRef = useRef(true);

  const activeConv = conversations.find((c) => c._id === activeConvId) || null;

  const abortActiveStream = useCallback(() => {
    if (cancelStreamRef.current) {
      cancelStreamRef.current();
      cancelStreamRef.current = null;
    }
    setIsStreaming(false);
    setIsThinking(false);
    setToolStatus(null);
  }, []);

  // Cancel any in-flight SSE stream on unmount
  useEffect(() => {
    return () => {
      if (cancelStreamRef.current) {
        cancelStreamRef.current();
        cancelStreamRef.current = null;
      }
    };
  }, []);

  // Keep time-of-day greeting clock fresh every minute
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowDate(new Date());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Global Cmd/Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Direct scroll container positioning (never leaks scrollIntoView to body)
  const scrollToBottom = useCallback((force = false) => {
    const el = messagesContainerRef.current;
    if (!el) return;
    if (force || isNearBottomRef.current) {
      el.scrollTop = el.scrollHeight;
      isNearBottomRef.current = true;
      setIsNearBottom(true);
    }
  }, []);

  const handleContainerScroll = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const near = distFromBottom < 80;
    isNearBottomRef.current = near;
    setIsNearBottom(near);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking, scrollToBottom]);

  // Load conversation sidebar on mount
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await listConversations();
        if (!cancelled) {
          setConversations(res.data.data.conversations || []);
        }
      } catch {
        if (!cancelled) {
          setError("Could not load conversations.");
        }
      } finally {
        if (!cancelled) {
          setSiLoading(false);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load optional BYOK Gemini key status (fail open to shared default)
  useEffect(() => {
    let cancelled = false;
    getAiKeyStatus()
      .then((res) => {
        if (!cancelled && res?.data) {
          setKeyStatus(res.data);
        }
      })
      .catch(() => {
        // Keep shared default UI silently if status lookup fails
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const startStreamingMessage = useCallback((convId, rawText) => {
    const text = rawText.trim();
    if (!text || !convId) return;

    setError(null);
    setIsThinking(true);
    setIsStreaming(false);
    setToolStatus(null);
    isNearBottomRef.current = true;
    setIsNearBottom(true);

    const userMsg = {
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    const placeholderId = `stream-${Date.now()}`;
    let streamContent = "";

    const cancel = sendMessage(
      convId,
      text,
      (chunk) => {
        setIsThinking(false);
        setToolStatus(null);
        setIsStreaming(true);
        streamContent += chunk;
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?._streamId === placeholderId) {
            return [...prev.slice(0, -1), { ...last, content: streamContent }];
          }
          return [
            ...prev,
            {
              _streamId: placeholderId,
              role: "assistant",
              content: streamContent,
              timestamp: new Date().toISOString(),
            },
          ];
        });
      },
      ({ title }) => {
        setIsStreaming(false);
        setIsThinking(false);
        setToolStatus(null);
        cancelStreamRef.current = null;
        if (title && title !== "New Conversation") {
          setConvTitle(title);
          setConversations((prev) =>
            prev.map((c) =>
              c._id === convId
                ? { ...c, title, updatedAt: new Date().toISOString() }
                : c
            )
          );
        }
        setTimeout(() => inputRef.current?.focus(), 80);
      },
      (errMsg) => {
        setIsStreaming(false);
        setIsThinking(false);
        setToolStatus(null);
        cancelStreamRef.current = null;
        setError(errMsg);
        setMessages((prev) => prev.filter((m) => m._streamId !== placeholderId));
      },
      (status) => {
        setIsThinking(true);
        setToolStatus(status);
      }
    );

    cancelStreamRef.current = cancel;
  }, []);

  const handleSelectConversation = useCallback(
    async (id) => {
      if (id === activeConvId) {
        setMobileSidebarOpen(false);
        return;
      }
      abortActiveStream();

      setActiveConvId(id);
      setMessages([]);
      setConvLoading(true);
      setError(null);
      isNearBottomRef.current = true;
      setIsNearBottom(true);
      setMobileSidebarOpen(false);

      try {
        const res = await loadConversation(id);
        const conv = res.data.data.conversation;
        setMessages(conv.messages || []);
        setConvTitle(conv.title || "");
        setTimeout(() => scrollToBottom(true), 40);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load conversation.");
      } finally {
        setConvLoading(false);
        setTimeout(() => inputRef.current?.focus(), 80);
      }
    },
    [abortActiveStream, activeConvId, scrollToBottom]
  );

  const handleNewConversation = useCallback(
    async (initialPrompt = null) => {
      if (isCreating) return;
      abortActiveStream();
      setIsCreating(true);
      setError(null);
      setMobileSidebarOpen(false);

      try {
        const res = await createConversation();
        const conv = res.data.data.conversation;
        setConversations((prev) => [conv, ...prev]);
        setActiveConvId(conv._id);
        setMessages([]);
        setConvTitle(conv.title || "New Conversation");
        isNearBottomRef.current = true;
        setIsNearBottom(true);
        if (typeof initialPrompt === "string" && initialPrompt.trim()) {
          startStreamingMessage(conv._id, initialPrompt);
        } else {
          setGreetingSeed((prev) => prev + 1);
          setNowDate(new Date());
          setTimeout(() => inputRef.current?.focus(), 80);
        }
      } catch {
        setError("Failed to create conversation. Please try again.");
      } finally {
        setIsCreating(false);
      }
    },
    [abortActiveStream, isCreating, startStreamingMessage]
  );

  // Seed a new conversation when deep-linked from Command Center blind spots
  useEffect(() => {
    const seededPrompt = location.state?.initialPrompt;
    if (initialPromptHandledRef.current) return;
    if (typeof seededPrompt !== "string" || !seededPrompt.trim()) return;

    initialPromptHandledRef.current = true;
    const promptText = seededPrompt.trim();
    navigate(location.pathname, { replace: true, state: null });
    handleNewConversation(promptText);
  }, [location.pathname, location.state, navigate, handleNewConversation]);

  const handleTogglePin = async (id, nextPinned) => {
    try {
      await togglePinConversation(id, nextPinned);
      setConversations((prev) =>
        prev
          .map((c) => (c._id === id ? { ...c, pinned: nextPinned } : c))
          .sort((a, b) => {
            if (Boolean(b.pinned) !== Boolean(a.pinned)) {
              return Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
            }
            return (
              new Date(b.updatedAt || 0).getTime() -
              new Date(a.updatedAt || 0).getTime()
            );
          })
      );
    } catch {
      setError("Could not update pin state.");
    }
  };

  const handleDeleteConversation = async (id) => {
    if (activeConvId === id) {
      abortActiveStream();
    }
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (activeConvId === id) {
        setActiveConvId(null);
        setMessages([]);
        setConvTitle("");
        setGreetingSeed((prev) => prev + 1);
        setNowDate(new Date());
        isNearBottomRef.current = true;
        setIsNearBottom(true);
      }
    } catch {
      setError("Failed to delete conversation.");
    }
  };

  const handleStopGenerating = useCallback(() => {
    abortActiveStream();
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [abortActiveStream]);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isBusy || isCreating) return;

    setInput("");

    if (!activeConvId) {
      handleNewConversation(text);
      return;
    }

    startStreamingMessage(activeConvId, text);
  }, [input, isBusy, isCreating, activeConvId, handleNewConversation, startStreamingMessage]);

  const handleQuickPrompt = useCallback(
    (promptText) => {
      if (isBusy || isCreating) return;
      if (!activeConvId) {
        handleNewConversation(promptText);
      } else {
        startStreamingMessage(activeConvId, promptText);
      }
    },
    [activeConvId, handleNewConversation, isBusy, isCreating, startStreamingMessage]
  );

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    if (val.length <= MAX_CHARS) {
      setInput(val);
    }
  };

  const showEmptyStage = (!activeConvId || messages.length === 0) && !convLoading && !isThinking;
  const greeting = pickApexGreeting({
    name: user?.name || "",
    date: nowDate,
    seed: greetingSeed,
  });

  return (
    <div className="relative flex h-[calc(100vh-64px)] supports-[height:100dvh]:h-[calc(100dvh-var(--nav-height))] w-full gap-2 overflow-hidden bg-white p-2 text-[#111317] sm:gap-2.5 sm:p-2.5">
      {/* ── ARCHITECTURAL SIDEBAR (sharp outer frame) ────────────────────── */}
      <ApexSidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        conversations={conversations}
        loading={siLoading}
        activeConvId={activeConvId}
        isCreating={isCreating}
        onNewChat={() => handleNewConversation()}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={handleDeleteConversation}
        onTogglePin={handleTogglePin}
        onOpenSearch={() => setCommandOpen(true)}
        keyStatus={keyStatus}
        onOpenKeySettings={() => {
          setMobileSidebarOpen(false);
          setKeyModalOpen(true);
        }}
      />

      {/* ── MAIN CHAT PANE (sharp outer frame + PrismaticLensPlate) ──────── */}
      <section
        aria-label="APEX chat workspace"
        className="relative flex h-full min-w-0 flex-1"
      >
        <PrismaticLensPlate
          mode={showEmptyStage ? "stage" : "reading"}
          activePulse={isBusy}
          className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-none border border-black/[0.09] bg-[#F6F6F7] apex-panel-shadow"
        >
        {/* Minimal floating header */}
        <header className="relative z-10 flex h-13 shrink-0 items-center justify-between gap-3 px-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-none text-[#52525B] transition-colors hover:bg-black/[0.05] hover:text-[#111317] md:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <h1 className="font-display truncate text-[15px] font-semibold tracking-tight text-[#111317]">
              {convTitle || (activeConvId ? "New Conversation" : "APEX")}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {activeConv && (
              <button
                type="button"
                onClick={() => handleTogglePin(activeConv._id, !activeConv.pinned)}
                aria-label={activeConv.pinned ? "Unpin conversation" : "Pin conversation"}
                title={activeConv.pinned ? "Unpin thread" : "Pin thread"}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-none transition-colors hover:bg-black/[0.05] cursor-pointer ${
                  activeConv.pinned ? "text-[#F15A29]" : "text-[#71717A] hover:text-[#111317]"
                }`}
              >
                {activeConv.pinned ? (
                  <PinOff className="h-4 w-4" />
                ) : (
                  <Pin className="h-4 w-4" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open quick search"
              title="Quick search (⌘K)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-none text-[#71717A] transition-colors hover:bg-black/[0.05] hover:text-[#111317] md:hidden cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => handleNewConversation()}
              disabled={isCreating}
              aria-label="Start new chat"
              title="New chat"
              className="inline-flex h-8 w-8 items-center justify-center rounded-none text-[#71717A] transition-colors hover:bg-black/[0.05] hover:text-[#111317] disabled:opacity-40 cursor-pointer"
            >
              {isCreating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        {/* Scrollable message / empty area */}
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <div
            ref={messagesContainerRef}
            onScroll={handleContainerScroll}
            className="h-full overflow-y-auto"
            style={{ overscrollBehavior: "contain" }}
          >
            <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 pb-6 pt-3 sm:px-6">
              {convLoading ? (
                <div className="flex flex-1 items-center justify-center py-20">
                  <Loader2
                    className="h-5 w-5 animate-spin text-[#71717A]"
                    aria-label="Loading conversation"
                  />
                </div>
              ) : showEmptyStage ? (
                <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                  <div className="mb-5">
                    <LensCompanion className="h-14 w-14" />
                  </div>

                  <p className="mb-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#71717A]">
                    {greeting.clock} · {greeting.periodLabel}
                  </p>

                  <motion.h2
                    key={greeting.headline}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="font-display max-w-xl text-2xl font-semibold tracking-[-0.03em] text-[#111317] sm:text-[32px] sm:leading-[1.15]"
                  >
                    {greeting.headline}
                  </motion.h2>
                  <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#71717A]">
                    {greeting.subtitle}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-5 pt-2">
                  {messages.map((msg, i) => (
                    <ApexMessageItem
                      key={msg._streamId || `${msg.role}-${i}`}
                      message={msg}
                      isStreaming={
                        isStreaming &&
                        i === messages.length - 1 &&
                        msg.role === "assistant"
                      }
                    />
                  ))}

                  <AnimatePresence>
                    {isThinking && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                        className="px-1 pt-0.5"
                      >
                        <AgentThinking
                          label={toolStatus || "Thinking"}
                          variant="wave"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="h-px" />
                </div>
              )}
            </div>
          </div>

          {/* Floating Jump-to-latest pill */}
          <AnimatePresence>
            {!isNearBottom && messages.length > 0 && !showEmptyStage && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                onClick={() => scrollToBottom(true)}
                className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/95 px-3.5 py-1.5 text-xs font-medium text-[#111317] shadow-lg backdrop-blur-md transition-colors hover:bg-white cursor-pointer"
              >
                <span>Jump to latest</span>
                <ArrowDown className="h-3.5 w-3.5 text-[#52525B]" aria-hidden="true" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Error Banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="alert"
              className="mx-auto mb-2 flex w-[calc(100%-1.5rem)] max-w-3xl items-center gap-2.5 rounded-none border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800 sm:w-[calc(100%-2.5rem)]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                aria-label="Dismiss error"
                className="rounded-none p-0.5 text-rose-600 transition-colors hover:bg-rose-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Relocated starter prompt strip docked quietly above the composer */}
        <AnimatePresence>
          {showEmptyStage && (
            <motion.div
              key="apex-starter-dock"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Suggested prompts"
              className="mx-auto mb-1.5 flex w-full max-w-3xl flex-wrap items-center justify-center gap-1.5 px-3 sm:px-5"
            >
              {STARTER_PROMPTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  title={item.prompt}
                  disabled={isCreating || isBusy}
                  onClick={() => handleQuickPrompt(item.prompt)}
                  className="group inline-flex items-center gap-1 rounded-none border border-black/[0.08] bg-white/80 px-2.5 py-1 text-[11.5px] font-medium text-[#3F3F46] backdrop-blur-sm transition-colors hover:border-black/25 hover:bg-white hover:text-[#111317] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight
                    className="h-3 w-3 text-[#A1A1AA] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111317]"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pill Composer wrapped in ComposerLoader */}
        <ApexComposer
          inputRef={inputRef}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onSend={handleSend}
          onStop={handleStopGenerating}
          isBusy={isBusy}
          isCreating={isCreating}
          thinkingStatus={toolStatus}
          showThinking={isThinking}
          messageCount={messages.length}
          maxChars={MAX_CHARS}
          starterPrompts={STARTER_PROMPTS}
          onSelectStarterPrompt={handleQuickPrompt}
          keyStatus={keyStatus}
          onOpenKeySettings={() => setKeyModalOpen(true)}
        />
        </PrismaticLensPlate>
      </section>

      {/* ── COMMAND PALETTE (⌘K / Ctrl+K) ─────────────────────────────────── */}
      <ApexCommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        conversations={conversations}
        starterPrompts={STARTER_PROMPTS}
        onNewChat={() => handleNewConversation()}
        onSelectConversation={handleSelectConversation}
        onSelectStarterPrompt={handleQuickPrompt}
        onOpenKeyInfo={() => setKeyModalOpen(true)}
      />

      {/* ── OPTIONAL BYOK GEMINI KEY MODAL ────────────────────────────────── */}
      <ApexApiKeyModal
        open={keyModalOpen}
        onClose={() => setKeyModalOpen(false)}
        keyStatus={keyStatus}
        onKeyStatusChange={(next) => setKeyStatus(next)}
      />
    </div>
  );
}
