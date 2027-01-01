import { useState, useRef, useEffect, isValidElement, Children } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.*> JSX tags
import { motion } from "framer-motion";
import { Copy, Check } from "lucide-react";
import ReactMarkdown from "react-markdown";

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
    <div className="my-3.5 overflow-hidden rounded-none border border-black/[0.09] bg-white shadow-[0_1px_2px_rgba(17,19,23,0.03)]">
      <div className="flex items-center justify-between gap-2 border-b border-black/[0.07] bg-[#FAFAFB] px-3.5 py-2">
        <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#71717A]">
          {langLabel}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Code copied" : "Copy code"}
          className="inline-flex items-center gap-1.5 rounded-none px-2 py-0.5 text-[11px] font-medium text-[#52525B] transition-colors hover:bg-black/[0.05] hover:text-[#111317] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#047857]" aria-hidden="true" />
              <span className="text-[#047857]">Copied</span>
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
        className="m-0 overflow-x-auto bg-transparent p-4 font-mono text-[12.5px] leading-relaxed text-[#18181B]"
        {...props}
      >
        {children}
      </pre>
    </div>
  );
}

const MARKDOWN_COMPONENTS = {
  table: ({ children, ...props }) => (
    <div className="my-3.5 w-full overflow-x-auto rounded-none border border-black/[0.09] bg-white">
      <table className="m-0 w-full border-collapse text-left text-xs" {...props}>
        {children}
      </table>
    </div>
  ),
  pre: CodeBlock,
};

/**
 * Message item matching BoardUI's free Chat Starter rhythm:
 * - User: crisp white floating right-aligned rounded-2xl card
 * - Assistant: calm, unboxed left-aligned editorial prose with hover copy action
 */
export default function ApexMessageItem({ message, isStreaming }) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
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
      // Clipboard API unavailable
    }
  };

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="flex w-full justify-end"
      >
        <div className="w-fit max-w-[82%] rounded-sm border border-black/[0.08] bg-white px-4 py-2.5 text-[14.5px] leading-relaxed text-[#111317] apex-bubble-shadow sm:max-w-[72%]">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="group/message flex w-full flex-col items-start px-1"
    >
      <div
        className="prose prose-zinc prose-sm max-w-none w-full min-w-0 text-[14.5px] leading-[1.7] text-[#18181B]
          prose-p:my-2 prose-p:text-[#18181B]
          prose-li:my-1 prose-li:text-[#18181B] prose-ul:my-2.5 prose-ol:my-2.5
          prose-strong:font-semibold prose-strong:text-[#111317]
          prose-a:text-[#2563EB] prose-a:underline-offset-2 hover:prose-a:text-[#1D4ED8]
          prose-code:font-mono prose-code:text-[12.5px] prose-code:text-[#18181B]
          prose-code:bg-white prose-code:border prose-code:border-black/[0.08]
          prose-code:rounded-md prose-code:px-1.5 prose-code:py-0.5
          prose-code:before:content-none prose-code:after:content-none
          prose-pre:bg-transparent prose-pre:p-0 prose-pre:border-0
          [&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-[#18181B]
          prose-headings:font-display prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-[#111317]
          prose-h1:text-lg prose-h2:text-base prose-h3:text-sm
          prose-blockquote:border-l-[#111317]/20 prose-blockquote:bg-white/70 prose-blockquote:py-1 prose-blockquote:px-3.5 prose-blockquote:rounded-none prose-blockquote:text-[#3F3F46]
          prose-hr:border-black/[0.07]
          prose-th:border-b prose-th:border-black/[0.08] prose-th:bg-[#FAFAFB] prose-th:px-3 prose-th:py-2 prose-th:text-[#111317] prose-th:font-semibold
          prose-td:border-b prose-td:border-black/[0.05] prose-td:px-3 prose-td:py-2 prose-td:text-[#3F3F46]
        "
      >
        <ReactMarkdown components={MARKDOWN_COMPONENTS}>
          {message.content}
        </ReactMarkdown>
        {isStreaming && (
          <span
            aria-hidden="true"
            className="ml-1 inline-block h-4 w-1.5 rounded-sm bg-[#F15A29] align-middle animate-pulse"
          />
        )}
      </div>

      {!isStreaming && message.content && (
        <div className="mt-1.5 flex items-center opacity-100 transition-opacity duration-150 md:opacity-0 md:group-hover/message:opacity-100 md:group-focus-within/message:opacity-100">
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "Copied to clipboard" : "Copy response"}
            className="inline-flex items-center gap-1.5 rounded-none px-2 py-1 text-[11.5px] font-medium text-[#71717A] transition-colors hover:bg-black/[0.05] hover:text-[#111317] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#047857]" />
                <span className="text-[#047857]">Copied</span>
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
    </motion.div>
  );
}
