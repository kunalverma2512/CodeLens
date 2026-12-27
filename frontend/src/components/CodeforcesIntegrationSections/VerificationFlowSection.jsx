import { useState } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.*>
import { motion, AnimatePresence } from "framer-motion";
import {
  UserCheck,
  KeyRound,
  RefreshCw,
  Check,
  Copy,
  Clock,
  Shield,
} from "lucide-react";
import { SectionEyebrow, Badge } from "../ui/Primitives";
import { SpotlightCard } from "../plates/TactilePrimitives";

const VERIFICATION_STEPS = [
  {
    id: "handle",
    num: "01",
    tab: "01 Handle",
    icon: UserCheck,
    title: "Confirm your public Codeforces handle",
    summary:
      "Enter your handle in CodeLens. We call the official Codeforces user.info endpoint to verify the account exists and prevent duplicate handle links.",
    checks: [
      "Case-normalized canonical handle lookup",
      "Uniqueness check so no one else can claim your handle",
      "No Codeforces password or browser cookie required",
    ],
    previewLabel: "Handle Lookup",
    endpoint: "GET codeforces.com/api/user.info?handles=your_handle",
    codeBlock: `{
  "status": "OK",
  "handle": "your_handle",
  "rank": "specialist",
  "rating": 1482
}`,
  },
  {
    id: "token",
    num: "02",
    tab: "02 Bio Token",
    icon: KeyRound,
    title: "Paste a short-lived verification code",
    summary:
      "CodeLens issues a unique 8-character token valid for 15 minutes. Temporarily place it in your Codeforces Last Name profile field so we can confirm ownership.",
    checks: [
      "8-character alphanumeric token expires automatically in 15 min",
      "Single-use verification — cleared from DB immediately on match",
      "Restore your original Last Name right after verification succeeds",
    ],
    previewLabel: "Sample Token Preview",
    endpoint: "Profile → Settings → Social → Last Name",
    tokenDemo: "CL9X4M2K",
  },
  {
    id: "sync",
    num: "03",
    tab: "03 Live Sync",
    icon: RefreshCw,
    title: "Automatic telemetry ingestion",
    summary:
      "Once confirmed, CodeLens pulls your public rating history, rated contest standings, submission verdicts, and problem tags into one clean workspace.",
    checks: [
      "Contest-by-contest rating delta and rank progression",
      "Verdict ratios across AC, WA, TLE, MLE, and RE",
      "Topic-level strengths calibrated by official problem rating",
    ],
    previewLabel: "Synced Endpoints",
    endpoint: "Official Read-Only Pipeline",
    metrics: [
      { key: "user.rating", val: "Deltas & ranks" },
      { key: "user.status", val: "Verdicts & tags" },
      { key: "contest.list", val: "Live schedule" },
    ],
  },
];

export default function VerificationFlowSection() {
  const [activeId, setActiveId] = useState("handle");
  const [copied, setCopied] = useState(false);

  const active =
    VERIFICATION_STEPS.find((s) => s.id === activeId) || VERIFICATION_STEPS[0];

  const handleCopyDemo = async () => {
    try {
      await navigator.clipboard.writeText("CL9X4M2K");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="bg-[#FAF9F6] border-b border-stone-200/80 px-6 sm:px-10 lg:px-12 py-16 sm:py-22">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <SectionEyebrow dotColor="#2563EB" className="mb-3">
              Verification Flow
            </SectionEyebrow>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111317]">
              Three steps, zero passwords
            </h2>
          </div>
          <Badge tone="neutral">
            <Clock size={12} strokeWidth={2.2} />
            Under 2 minutes
          </Badge>
        </div>

        {/* Interactive Step Tabs */}
        <div
          role="tablist"
          aria-label="Codeforces verification steps"
          className="inline-flex flex-wrap gap-1 rounded-none bg-white border border-stone-200/90 p-1.5 mb-8 plate-shadow"
        >
          {VERIFICATION_STEPS.map((step) => {
            const isActive = step.id === activeId;
            return (
              <button
                key={step.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                aria-controls={`cf-step-panel-${step.id}`}
                id={`cf-step-tab-${step.id}`}
                onClick={() => setActiveId(step.id)}
                className={`relative px-4 sm:px-5 py-2.5 rounded-none font-mono text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  isActive
                    ? "text-white"
                    : "text-[#525866] hover:text-[#111317]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="cf-verify-beam"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-none bg-[#111317]"
                  />
                )}
                <span className="relative z-10">{step.tab}</span>
              </button>
            );
          })}
        </div>

        {/* Step Content Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            role="tabpanel"
            id={`cf-step-panel-${active.id}`}
            aria-labelledby={`cf-step-tab-${active.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <SpotlightCard
              variant="white"
              accent="cobalt"
              className="p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-none bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB]">
                      <active.icon size={20} strokeWidth={2} />
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#2563EB] uppercase tracking-wider">
                      Step {active.num} of 03
                    </span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111317] mb-3">
                    {active.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#525866] leading-relaxed mb-6">
                    {active.summary}
                  </p>

                  <ul className="space-y-2.5">
                    {active.checks.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#334155]"
                      >
                        <Check
                          size={16}
                          strokeWidth={2.5}
                          className="text-[#2563EB] shrink-0 mt-0.5"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-none bg-[#0D1117] border border-slate-800 p-5 text-slate-100">
                    <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-white/10">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {active.previewLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-blue-300">
                        <Shield size={11} />
                        Read-only
                      </span>
                    </div>

                    <p className="font-mono text-[11px] text-slate-400 mb-3 break-all">
                      {active.endpoint}
                    </p>

                    {active.codeBlock && (
                      <pre className="font-mono text-xs leading-relaxed text-emerald-300 overflow-x-auto">
                        {active.codeBlock}
                      </pre>
                    )}

                    {active.tokenDemo && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3 rounded-none bg-white/[0.06] border border-white/10 px-4 py-3">
                          <code className="font-mono text-xl font-bold tracking-[0.2em] text-white">
                            {active.tokenDemo}
                          </code>
                          <button
                            type="button"
                            onClick={handleCopyDemo}
                            aria-label="Copy example verification token"
                            className="inline-flex items-center gap-1.5 rounded-none bg-white/10 hover:bg-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition-colors"
                          >
                            {copied ? <Check size={12} /> : <Copy size={12} />}
                            {copied ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Example only. Your real single-use code is generated in the
                          Codeforces dashboard and expires after 15 minutes.
                        </p>
                      </div>
                    )}

                    {active.metrics && (
                      <div className="space-y-2.5">
                        {active.metrics.map((m) => (
                          <div
                            key={m.key}
                            className="flex items-center justify-between gap-3 rounded-none bg-white/[0.05] border border-white/10 px-3.5 py-2.5"
                          >
                            <span className="font-mono text-xs font-semibold text-blue-300">
                              {m.key}
                            </span>
                            <span className="text-xs text-slate-300">
                              {m.val}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
