import { useState, useRef, useEffect, useCallback, isValidElement, Children } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- used via <motion.div> JSX member syntax
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Trash2,
  MessageSquare,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  AlertCircle,
  Loader2,
  X,
  Menu,
  Square,
  Copy,
  Check,
  Sparkles,
  Pin,
  PinOff,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import {
  createConversation,
  listConversations,
  loadConversation,
  deleteConversation,
  togglePinConversation,
  sendMessage,
} from "../services/apexService";
import { LensCompanion } from "../components/illustrations/CodeLensArt";
import { Badge } from "../components/ui/Primitives";
import OpticalRayPlate from "../components/plates/OpticalRayPlate";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  return `${days}d ago`;
}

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

function extractText(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (!node) return "";
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (isValidElement(node)) return extractText(node.props?.children);
  return "";
}

function CodeBlock({ children, ...props }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const childArr = Children.toArray(children);
  const codeChild = childArr.find((el) => isValidElement(el));
  const className = codeChild?.props?.className || "";
  const langMatch = /language-([\w-]+)/.exec(className);
  const langLabel = langMatch ? langMatch[1] : "code";
  const rawCode = extractText(children).replace(/\n$/, "");

  const handleCopy = async () => {
    if (!rawCode) return;
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-none border border-white/10 bg-[#141821]">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-3.5 py-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
          {langLabel}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Code copied" : "Copy code"}
          className="inline-flex items-center gap-1.5 rounded-none border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre
        className="m-0 overflow-x-auto bg-transparent p-4 font-mono text-xs leading-relaxed text-slate-200"
        {...props}
      >
        {children}
      </pre>
    </div>
  );
}

const MARKDOWN_COMPONENTS = {
  table: ({ children, ...props }) => (
    <div className="my-3 w-full overflow-x-auto rounded-none border border-white/10">
      <table className="m-0 w-full border-collapse text-left text-xs" {...props}>
        {children}
      </table>
    </div>
  ),
  pre: CodeBlock,
};

// ─── Apex Mark ────────────────────────────────────────────────────────────────

function ApexAvatar() {
  return (
    <div
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-none border border-white/10 bg-[#171B24] text-[#F15A29]"
      aria-hidden="true"
    >
      <Sparkles className="h-4 w-4" strokeWidth={2} />
    </div>
  );
}

// ─── Message Bubble ───────────────────────────────────────────────────────────

function MessageBubble({ message, isStreaming }) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable (e.g., insecure context or denied permission)
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={`flex w-full ${isUser ? "justify-end" : "justify-start"} mb-6`}
    >
      {!isUser && (
        <div className="mr-3.5 mt-0.5 shrink-0">
          <ApexAvatar />
        </div>
      )}

      <div
        className={`flex min-w-0 flex-col ${
          isUser
            ? "max-w-[88%] items-end sm:max-w-[78%] lg:max-w-[68%]"
            : "max-w-[calc(100%-3rem)] flex-1 items-start sm:max-w-[82%] lg:max-w-[78%]"
        }`}
      >
        <div
          className={`mb-1.5 flex items-center gap-2 px-0.5 ${
            isUser ? "flex-row-reverse" : "flex-row"
          }`}
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            {isUser ? "You" : "APEX"}
          </span>
          {message.timestamp && (
            <span className="text-[11px] text-slate-400">
              {timeAgo(message.timestamp)}
            </span>
          )}
        </div>

        {isUser ? (
          <div className="rounded-none border border-[#E5E0D5]/80 bg-[#F7F5F0] px-4 py-3 text-sm leading-relaxed text-[#111317] shadow-sm">
            <p className="whitespace-pre-wrap break-words font-medium">
              {message.content}
            </p>
          </div>
        ) : (
          <div className="w-full min-w-0">
            <div
              className="prose prose-invert prose-sm max-w-none min-w-0 text-slate-200
                prose-p:my-2 prose-p:leading-7 prose-p:text-slate-200
                prose-li:my-1 prose-li:text-slate-200 prose-ul:my-2.5 prose-ol:my-2.5
                prose-strong:font-semibold prose-strong:text-white
                prose-a:text-[#FF845C] prose-a:underline-offset-2 hover:prose-a:text-white
                prose-code:font-mono prose-code:text-[12.5px] prose-code:text-[#C7D2FE]
                prose-code:bg-[#171B24] prose-code:border prose-code:border-white/10
                prose-code:rounded-none prose-code:px-1.5 prose-code:py-0.5
                prose-code:before:content-none prose-code:after:content-none
                prose-pre:bg-transparent prose-pre:p-0 prose-pre:border-0
                [&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-slate-200
                prose-headings:font-display prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-white
                prose-h1:text-lg prose-h2:text-base prose-h3:text-sm
                prose-blockquote:border-l-[#F15A29]/60 prose-blockquote:bg-[#141821]/60 prose-blockquote:py-1 prose-blockquote:pr-3 prose-blockquote:text-slate-300 prose-blockquote:rounded-none
                prose-hr:border-white/10
                prose-th:border-b prose-th:border-white/10 prose-th:bg-[#141821] prose-th:px-3 prose-th:py-2 prose-th:text-slate-200 prose-th:font-semibold
                prose-td:border-b prose-td:border-white/5 prose-td:px-3 prose-td:py-2 prose-td:text-slate-300
              "
            >
              <ReactMarkdown components={MARKDOWN_COMPONENTS}>
                {message.content}
              </ReactMarkdown>
              {isStreaming && (
                <span
                  aria-hidden="true"
                  className="ml-1 inline-block h-4 w-1.5 rounded-none bg-[#F15A29] align-middle animate-pulse"
                />
              )}
            </div>

            {!isStreaming && message.content && (
              <div className="mt-2.5 flex items-center">
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label={copied ? "Copied to clipboard" : "Copy response"}
                  className="inline-flex items-center gap-1.5 rounded-none border border-transparent px-2 py-1 text-[11px] font-medium text-slate-400 transition-colors hover:border-white/10 hover:bg-white/5 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ─── Thinking Indicator ───────────────────────────────────────────────────────

function ThinkingBubble({ statusText }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="mb-6 flex items-start"
      role="status"
      aria-live="polite"
    >
      <div className="mr-3.5 mt-0.5 shrink-0">
        <ApexAvatar />
      </div>
      <div className="flex flex-col items-start">
        <span className="mb-1.5 px-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          APEX
        </span>
        <div className="inline-flex items-center gap-2.5 rounded-none border border-white/10 bg-[#141821] px-4 py-3">
          <span className="text-xs font-medium text-slate-300">
            {statusText || "Reading your telemetry"}
          </span>
          <span className="flex items-center gap-1" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-[#F15A29]"
                animate={{ opacity: [0.25, 1, 0.25], scale: [0.85, 1.1, 0.85] }}
                transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }}
              />
            ))}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Sidebar Conversation Item ─────────────────────────────────────────────────

function ConversationItem({ conv, isActive, onSelect, onDelete, onTogglePin }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <div
      className={`group relative mx-2 mb-0.5 flex items-start rounded-none border transition-colors ${
        isActive
          ? "border-white/10 bg-[#1B202C]"
          : "border-transparent hover:bg-white/[0.04]"
      }`}
    >
      <button
        type="button"
        onClick={() => {
          setConfirmingDelete(false);
          onSelect(conv._id);
        }}
        aria-current={isActive ? "true" : undefined}
        className={`flex min-w-0 flex-1 items-start gap-2.5 rounded-none px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
          confirmingDelete ? "pr-2" : "pr-16"
        }`}
      >
        <MessageSquare
          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
            isActive ? "text-[#F15A29]" : "text-slate-400"
          }`}
        />
        <span className="min-w-0 flex-1">
          <span
            className={`block truncate text-[13px] font-medium leading-snug ${
              isActive ? "text-white" : "text-slate-200"
            }`}
          >
            {conv.title}
          </span>
          {conv.lastMessagePreview && (
            <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-400">
              {conv.lastMessagePreview}
            </span>
          )}
          <span className="mt-1 block text-[11px] text-slate-400">
            {timeAgo(conv.updatedAt)}
          </span>
        </span>
      </button>

      {confirmingDelete ? (
        <div className="flex shrink-0 items-center gap-1 pr-2 pt-2">
          <button
            type="button"
            onClick={() => {
              setConfirmingDelete(false);
              onDelete(conv._id);
            }}
            aria-label={`Confirm delete conversation: ${conv.title}`}
            className="rounded-none bg-rose-500/20 px-2 py-1 text-[11px] font-semibold text-rose-300 transition-colors hover:bg-rose-500/30 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={() => setConfirmingDelete(false)}
            aria-label="Cancel delete"
            className="rounded-none p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="absolute right-2 top-2.5 flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onTogglePin(conv._id, !conv.pinned)}
            aria-label={conv.pinned ? `Unpin conversation: ${conv.title}` : `Pin conversation: ${conv.title}`}
            className={`rounded-none p-1.5 transition-all hover:bg-white/10 hover:text-white focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
              conv.pinned
                ? "text-[#F15A29] opacity-100"
                : "text-slate-400 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
            }`}
          >
            {conv.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            aria-label={`Delete conversation: ${conv.title}`}
            className="rounded-none p-1.5 text-slate-400 opacity-100 transition-all hover:bg-rose-500/15 hover:text-rose-300 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyChatState({ onNewConversation, onStarterPrompt, isCreating }) {
  return (
    <div className="relative flex w-full flex-col items-center justify-center rounded-none bg-[#0B0D11]/72 px-6 py-8 text-center backdrop-blur-[2px] border border-white/10 sm:px-10 sm:py-10">
      <div className="relative mb-5">
        <LensCompanion dark className="relative h-16 w-16" />
      </div>

      <Badge tone="ink-soft" className="mb-3">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
        APEX Studio · Real Telemetry
      </Badge>

      <h2 className="font-display mb-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
        Ask APEX anything about your growth
      </h2>
      <p className="mb-7 max-w-md text-sm leading-relaxed text-slate-400">
        Grounded in your connected Codeforces and GitHub data. Honest reviews, focused study plans, and concrete next steps.
      </p>

      <div className="mb-6 grid w-full max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-2">
        {STARTER_PROMPTS.map((item) => (
          <button
            key={item.prompt}
            type="button"
            disabled={isCreating}
            onClick={() => onStarterPrompt(item.prompt)}
            className="group flex flex-col justify-between rounded-none border border-white/10 bg-[#141821] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F15A29]/50 hover:bg-[#191E2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            <span className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              <span>{item.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF845C]" />
            </span>
            <span className="text-[13px] font-medium leading-snug text-slate-200 group-hover:text-white">
              {item.prompt}
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onNewConversation}
        disabled={isCreating}
        className="inline-flex items-center gap-2 rounded-none bg-[#F7F5F0] px-5 py-2.5 text-sm font-semibold text-[#111317] shadow-sm transition-all duration-150 hover:bg-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D11] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isCreating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Plus className="h-4 w-4" />
        )}
        New Conversation
      </button>
    </div>
  );
}

// ─── Main Page Component ───────────────────────────────────────────────────────

export default function ApexWorkspacePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialPromptHandledRef = useRef(false);

  // — Sidebar state —
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window !== "undefined" && window.innerWidth >= 768
  );
  const [conversations, setConversations] = useState([]);
  const [siLoading, setSiLoading] = useState(true);

  // — Active conversation state —
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [convTitle, setConvTitle] = useState("");
  const [convLoading, setConvLoading] = useState(false);

  // — Input + streaming state —
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [toolStatus, setToolStatus] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState(null);
  const [charCount, setCharCount] = useState(0);
  const [isNearBottom, setIsNearBottom] = useState(true);
  const MAX_CHARS = 4000;
  const isBusy = isStreaming || isThinking;

  const cancelStreamRef = useRef(null);
  const messagesContainerRef = useRef(null); // ← scroll THIS, not the page
  const inputRef = useRef(null);
  const isNearBottomRef = useRef(true); // track if user has scrolled up

  const abortActiveStream = useCallback(() => {
    if (cancelStreamRef.current) {
      cancelStreamRef.current();
      cancelStreamRef.current = null;
    }
    setIsStreaming(false);
    setIsThinking(false);
    setToolStatus(null);
  }, []);

  // Cancel any in-flight SSE stream when leaving the page
  useEffect(() => {
    return () => {
      if (cancelStreamRef.current) {
        cancelStreamRef.current();
        cancelStreamRef.current = null;
      }
    };
  }, []);

  // ── Scroll container (not page) to bottom ────────────────────────────────
  const scrollToBottom = useCallback((force = false) => {
    const el = messagesContainerRef.current;
    if (!el) return;
    if (force || isNearBottomRef.current) {
      // Direct DOM scroll — no scrollIntoView, which leaks to <body>
      el.scrollTop = el.scrollHeight;
      isNearBottomRef.current = true;
      setIsNearBottom(true);
    }
  }, []);

  // Track whether user has scrolled away from bottom
  const handleContainerScroll = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const near = distFromBottom < 80;
    isNearBottomRef.current = near;
    setIsNearBottom(near);
  }, []);

  // Scroll on new messages / thinking state change
  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking, scrollToBottom]);

  // Load sidebar on mount
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await listConversations();
        if (!cancelled) {
          setConversations(res.data.data.conversations);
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
        setTimeout(() => inputRef.current?.focus(), 100);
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

  const handleSelectConversation = async (id) => {
    if (id === activeConvId) {
      if (window.innerWidth < 768) setSidebarOpen(false);
      return;
    }
    abortActiveStream();

    setActiveConvId(id);
    setMessages([]);
    setConvLoading(true);
    setError(null);
    isNearBottomRef.current = true;
    setIsNearBottom(true);
    if (window.innerWidth < 768) setSidebarOpen(false);

    try {
      const res = await loadConversation(id);
      const conv = res.data.data.conversation;
      setMessages(conv.messages);
      setConvTitle(conv.title);
      setTimeout(() => scrollToBottom(true), 50);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load conversation.");
    } finally {
      setConvLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleNewConversation = useCallback(async (initialPrompt = null) => {
    if (isCreating) return;
    abortActiveStream();
    setIsCreating(true);
    setError(null);
    if (window.innerWidth < 768) setSidebarOpen(false);

    try {
      const res = await createConversation();
      const conv = res.data.data.conversation;
      setConversations((prev) => [conv, ...prev]);
      setActiveConvId(conv._id);
      setMessages([]);
      setConvTitle(conv.title);
      isNearBottomRef.current = true;
      setIsNearBottom(true);
      if (typeof initialPrompt === "string" && initialPrompt.trim()) {
        startStreamingMessage(conv._id, initialPrompt);
      } else {
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    } catch {
      setError("Failed to create conversation. Please try again.");
    } finally {
      setIsCreating(false);
    }
  }, [abortActiveStream, isCreating, startStreamingMessage]);

  // Seed a new conversation automatically when deep-linked from Command Center blind spots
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
            return new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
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
    if (!input.trim() || isBusy || !activeConvId) return;
    const text = input.trim();
    setInput("");
    setCharCount(0);
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
    }
    startStreamingMessage(activeConvId, text);
  }, [input, isBusy, activeConvId, startStreamingMessage]);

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
      setCharCount(val.length);
    }
  };

  const showEmptyGrid = !activeConvId && !convLoading;

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="relative flex h-[calc(100vh-64px)] supports-[height:100dvh]:h-[calc(100dvh-var(--nav-height))] w-full overflow-hidden bg-[#0B0D11] text-slate-50">
      {/* ── MOBILE SIDEBAR BACKDROP ──────────────────────────────────────── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            aria-hidden="true"
            className="fixed inset-x-0 bottom-0 top-[var(--nav-height)] z-20 bg-black/65 backdrop-blur-[2px] md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── SIDEBAR ──────────────────────────────────────────────────────── */}
      <aside
        aria-label="Conversation history"
        className={`fixed bottom-0 left-0 top-[var(--nav-height)] z-30 flex shrink-0 flex-col border-r border-white/10 bg-[#11141B] transition-all duration-200 ease-out md:static md:top-auto md:z-auto md:h-full ${
          sidebarOpen
            ? "visible w-72 translate-x-0"
            : "invisible w-72 -translate-x-full md:w-0 md:translate-x-0 md:overflow-hidden md:border-r-0"
        }`}
      >
        <div className="flex h-full w-72 flex-col overflow-hidden">
          {/* Sidebar Header */}
          <div className="shrink-0 border-b border-white/10 px-4 pb-3.5 pt-4">
            <div className="mb-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-none border border-white/10 bg-[#171B24] text-[#F15A29]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="font-display text-sm font-semibold tracking-tight text-white">
                  APEX Studio
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="rounded-none p-1.5 text-slate-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] md:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleNewConversation()}
              disabled={isCreating}
              className="flex w-full items-center justify-center gap-2 rounded-none border border-white/10 bg-[#171B24] px-4 py-2.5 text-xs font-semibold text-slate-100 transition-colors hover:border-[#F15A29]/50 hover:bg-[#1D222E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCreating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5 text-[#F15A29]" />
              )}
              New Conversation
            </button>
          </div>

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto py-3">
            {siLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2
                  className="h-4 w-4 animate-spin text-slate-400"
                  aria-label="Loading conversations"
                />
              </div>
            ) : conversations.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <MessageSquare
                  className="mx-auto mb-2.5 h-6 w-6 text-slate-400"
                  aria-hidden="true"
                />
                <p className="text-xs font-medium text-slate-300">
                  No conversations yet
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Start a chat to save history here.
                </p>
              </div>
            ) : (
              <>
                <p className="px-4 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  History
                </p>
                {conversations.map((conv) => (
                  <ConversationItem
                    key={conv._id}
                    conv={conv}
                    isActive={conv._id === activeConvId}
                    onSelect={handleSelectConversation}
                    onDelete={handleDeleteConversation}
                    onTogglePin={handleTogglePin}
                  />
                ))}
              </>
            )}
          </div>

          {/* Sidebar Footer */}
          <div className="shrink-0 border-t border-white/10 px-4 py-3">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Rate limit</span>
              <span className="font-mono text-slate-300">20 / hour</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ── MAIN CHAT AREA ───────────────────────────────────────────────── */}
      <div className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        {/* Chat Header */}
        <div className="relative z-20 flex h-12 shrink-0 items-center gap-3 border-b border-white/10 bg-[#0B0D11]/90 px-4 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            aria-expanded={sidebarOpen}
            className="shrink-0 rounded-none p-1.5 text-slate-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            {activeConvId && (
              <span
                aria-hidden="true"
                className={`h-2 w-2 shrink-0 rounded-full ${
                  isBusy ? "bg-[#F15A29] animate-pulse" : "bg-emerald-400"
                }`}
              />
            )}
            <h1 className="font-display truncate text-sm font-semibold tracking-tight text-slate-100">
              {convTitle || (activeConvId ? "Loading..." : "APEX Workspace")}
            </h1>
          </div>

          <Badge tone="ink-soft" className="hidden shrink-0 sm:inline-flex">
            Real Data · Context-Aware
          </Badge>
        </div>

        {/* ── Messages Container (with interactive OpticalRayPlate on empty stage) */}
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          {showEmptyGrid ? (
            <OpticalRayPlate
              theme="obsidian"
              origin={[0.5, 0.42]}
              rayCount={48}
              interactive={true}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div
                ref={messagesContainerRef}
                onScroll={handleContainerScroll}
                className="relative z-10 h-full min-h-0 flex-1 overflow-y-auto"
                style={{ overscrollBehavior: "contain" }}
              >
                <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col items-center justify-center px-4 py-6 sm:px-8">
                  <EmptyChatState
                    onNewConversation={() => handleNewConversation()}
                    onStarterPrompt={(prompt) => handleNewConversation(prompt)}
                    isCreating={isCreating}
                  />
                </div>
              </div>
            </OpticalRayPlate>
          ) : (
            <div
              ref={messagesContainerRef}
              onScroll={handleContainerScroll}
              className="relative z-10 min-h-0 flex-1 overflow-y-auto"
              style={{ overscrollBehavior: "contain" }}
            >
              <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col px-4 py-6 sm:px-8">
                {/* Loading conversation */}
                {convLoading && (
                  <div className="flex flex-1 items-center justify-center py-20">
                    <Loader2
                      className="h-5 w-5 animate-spin text-slate-400"
                      aria-label="Loading conversation"
                    />
                  </div>
                )}

                {/* Messages */}
                {activeConvId && !convLoading && (
                  <div className="flex flex-col">
                    {messages.length === 0 && !isThinking && (
                      <div className="flex flex-col items-center justify-center py-12 text-center sm:py-16">
                        <LensCompanion dark className="mb-4 h-14 w-14" />
                        <p className="font-display text-lg font-semibold text-white">
                          Conversation ready
                        </p>
                        <p className="mt-1 mb-7 max-w-md text-sm text-slate-400">
                          Ask about your ratings, repos, or next study sprint — or pick a starter prompt below.
                        </p>
                        <div className="grid w-full max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {STARTER_PROMPTS.map((item) => (
                            <button
                              key={item.prompt}
                              type="button"
                              disabled={isBusy}
                              onClick={() => startStreamingMessage(activeConvId, item.prompt)}
                              className="group flex flex-col justify-between rounded-none border border-white/10 bg-[#141821] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F15A29]/50 hover:bg-[#191E2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <span className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                                <span>{item.label}</span>
                                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF845C]" />
                              </span>
                              <span className="text-[13px] font-medium leading-snug text-slate-200 group-hover:text-white">
                                {item.prompt}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {messages.map((msg, i) => (
                      <MessageBubble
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
                      {isThinking && <ThinkingBubble statusText={toolStatus} />}
                    </AnimatePresence>

                    {/* Scroll anchor — zero-height div, never scrollIntoView */}
                    <div className="h-px" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Floating Jump to latest button */}
          <AnimatePresence>
            {!isNearBottom && messages.length > 0 && !showEmptyGrid && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                onClick={() => scrollToBottom(true)}
                className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-none border border-white/15 bg-[#171B24]/95 px-3.5 py-1.5 text-xs font-semibold text-slate-100 shadow-lg backdrop-blur-md transition-colors hover:border-[#F15A29]/60 hover:bg-[#1E2430] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] cursor-pointer"
              >
                <span>Jump to latest</span>
                <ArrowDown className="h-3.5 w-3.5 text-[#F15A29]" aria-hidden="true" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* ── Error Banner ─────────────────────────────────────────────────── */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="alert"
              className="relative z-10 mx-auto mb-2 flex w-[calc(100%-2rem)] max-w-4xl items-center gap-2.5 rounded-none border border-rose-500/30 bg-rose-950/50 px-4 py-2.5 text-xs text-rose-200 sm:w-[calc(100%-4rem)]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                aria-label="Dismiss error"
                className="rounded-none p-0.5 text-rose-300 transition-colors hover:bg-rose-500/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Composer / Input Bar ─────────────────────────────────────────── */}
        <div className="relative z-10 shrink-0 border-t border-white/10 bg-[#0B0D11]/95 px-4 pb-4 pt-3 backdrop-blur-md sm:px-8">
          <div className="mx-auto w-full max-w-4xl">
            <div
              className={`flex items-end gap-2.5 rounded-none border px-4 py-3 transition-all duration-200 ${
                activeConvId
                  ? "border-white/10 bg-[#171B24] focus-within:border-[#F15A29]/60 focus-within:ring-2 focus-within:ring-[#F15A29]/15"
                  : "border-white/10 bg-[#141821]/60"
              }`}
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                aria-label="Message APEX"
                placeholder={
                  activeConvId
                    ? "Ask APEX — grounded in your real data..."
                    : "Select a starter prompt or create a conversation..."
                }
                disabled={!activeConvId || isBusy}
                rows={1}
                className="flex-1 resize-none bg-transparent text-sm leading-relaxed text-slate-100 placeholder:text-slate-400 outline-none disabled:cursor-not-allowed"
                style={{
                  maxHeight: "160px",
                  minHeight: "24px",
                  scrollbarWidth: "none",
                }}
                onInput={(e) => {
                  e.target.style.height = "auto";
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
                }}
              />

              <div className="flex shrink-0 items-center gap-2 pb-0.5">
                {charCount > 3500 && (
                  <span
                    className={`font-mono text-[11px] ${
                      charCount > 3900 ? "text-rose-400" : "text-slate-400"
                    }`}
                  >
                    {MAX_CHARS - charCount}
                  </span>
                )}

                {isBusy ? (
                  <button
                    type="button"
                    onClick={handleStopGenerating}
                    aria-label="Stop generating"
                    title="Stop generating"
                    className="flex h-8 w-8 items-center justify-center rounded-none border border-[#F15A29]/40 bg-[#F15A29]/15 text-[#FF845C] transition-colors hover:bg-[#F15A29]/25 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={!input.trim() || !activeConvId}
                    aria-label="Send message"
                    className={`flex h-8 w-8 items-center justify-center rounded-none transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] disabled:cursor-not-allowed disabled:active:scale-100 ${
                      input.trim() && activeConvId
                        ? "bg-[#F15A29] text-white hover:bg-[#E04E1F] shadow-sm"
                        : "bg-white/10 text-slate-400 opacity-50"
                    }`}
                  >
                    <ArrowUp className="h-4 w-4" strokeWidth={2.25} />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between px-1">
              <span className="text-[11px] text-slate-400">
                <kbd className="rounded-none border border-white/10 bg-[#171B24] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                  Enter
                </kbd>{" "}
                send &nbsp;·&nbsp;{" "}
                <kbd className="rounded-none border border-white/10 bg-[#171B24] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                  Shift+Enter
                </kbd>{" "}
                newline
              </span>
              {activeConvId && (
                <span className="text-[11px] text-slate-400">
                  {isBusy ? "Streaming response..." : "APEX · Real data only"}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
