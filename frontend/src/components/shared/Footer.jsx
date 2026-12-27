import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import PulseWaveformPlate from "../plates/PulseWaveformPlate";
import CodeLensLogo from "./CodeLensLogo";

function GitHubIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.04.14 3 .4 2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

const DIRECTORY_COLUMNS = [
  {
    index: "01",
    title: "INSTRUMENTS",
    links: [
      { to: "/dashboard", label: "Dashboard" },
      { to: "/codeforces", label: "Codeforces" },
      { to: "/github-intelligence", label: "GitHub Intelligence" },
      { to: "/apex-ai", label: "APEX AI" },
      { to: "/explore", label: "Explore" },
    ],
  },
  {
    index: "02",
    title: "PRACTICE & CONTESTS",
    links: [
      { to: "/practice", label: "Practice Forge" },
      { to: "/algoverse", label: "AlgoVerse" },
      { to: "/contests/codeforces", label: "Codeforces Contests" },
      { to: "/contests/leetcode", label: "LeetCode Contests" },
      { to: "/contests/atcoder", label: "AtCoder Contests" },
      { to: "/contests/codechef", label: "CodeChef Contests" },
    ],
  },
  {
    index: "03",
    title: "INTEGRATIONS & DOCS",
    links: [
      { to: "/codeforces-integration", label: "Codeforces API", tag: "Live" },
      { to: "/github-integration", label: "GitHub OAuth", tag: "Live" },
      { to: "/explore#architecture", label: "Architecture & Docs" },
      {
        href: "https://github.com/kunalverma2512/CodeLens/releases",
        label: "Changelog",
        external: true,
      },
    ],
  },
  {
    index: "04",
    title: "PROJECT & LEGAL",
    links: [
      { to: "/about", label: "About" },
      { to: "/faq", label: "FAQ" },
      { to: "/contact", label: "Contact" },
      { to: "/bug-reports", label: "Bug Reports" },
      { to: "/privacy", label: "Privacy Policy" },
      { to: "/terms", label: "Terms of Service" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="w-full rounded-none border-t border-[#111317] bg-[#0B0D11] text-slate-200">
      {/* Band 1 — Vitality & Manifesto Strip */}
      <div className="border-b border-white/10">
        <div className="mx-auto max-w-[1360px] grid grid-cols-1 lg:grid-cols-[1.2fr_1fr]">
          <div className="px-6 sm:px-10 lg:px-12 py-10 lg:py-12 flex flex-col justify-between gap-7">
            <div>
              <Link
                to="/"
                className="inline-flex items-center mb-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
              >
                <CodeLensLogo dark size="lg" />
              </Link>
              <p className="text-[15px] sm:text-base text-slate-300 leading-relaxed max-w-md">
                One calm telemetry instrument for competitive programmers and builders.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://github.com/kunalverma2512/CodeLens"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-none border border-white/15 bg-white/[0.04] hover:bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
              >
                <GitHubIcon />
                GitHub
                <ArrowUpRight size={13} className="text-slate-400" />
              </a>
              <a
                href="https://discord.com/invite/afd3zBsn"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-none border border-white/15 bg-white/[0.04] hover:bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
              >
                <MessageCircle size={14} />
                Discord
                <ArrowUpRight size={13} className="text-slate-400" />
              </a>
            </div>
          </div>

          <PulseWaveformPlate
            theme="obsidian-vital"
            className="min-h-[132px] border-t lg:border-t-0 lg:border-l border-white/10"
          >
            <div className="flex h-full min-h-[132px] flex-col justify-between px-6 sm:px-10 py-8 lg:py-10">
              <div className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-slate-300">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span>SYSTEMS NOMINAL · OPEN SOURCE · MIT · v1.0.0</span>
              </div>
              <div className="flex justify-start lg:justify-end">
                <Link
                  to="/dashboard"
                  className="group inline-flex items-center gap-2 rounded-none border border-white/20 bg-[#0B0D11]/70 hover:bg-white hover:text-[#111317] px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
                >
                  Open Dashboard
                  <ArrowRight
                    size={13}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>
          </PulseWaveformPlate>
        </div>
      </div>

      {/* Band 2 — Balanced 4-Column Ruled Directory */}
      <div className="border-b border-white/10">
        <div className="mx-auto max-w-[1360px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
          {DIRECTORY_COLUMNS.map((col) => (
            <div key={col.index} className="px-6 sm:px-8 lg:px-10 py-10">
              <h3 className="mb-5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                {col.index} · {col.title}
              </h3>
              <ul className="space-y-2.5 text-sm">
                {col.links.map((item) => (
                  <li key={item.label}>
                    {item.external ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight
                          size={13}
                          className="text-slate-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                        />
                      </a>
                    ) : (
                      <Link
                        to={item.to}
                        className="group inline-flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
                      >
                        <span>{item.label}</span>
                        {item.tag && (
                          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-emerald-400">
                            · {item.tag}
                          </span>
                        )}
                        <ArrowRight
                          size={12}
                          className="opacity-0 -translate-x-1 text-slate-400 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-[#F15A29]"
                          aria-hidden="true"
                        />
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Band 3 — Monumental Edge-to-Edge Wordmark & Quiet Colophon */}
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-6 pb-3 overflow-hidden">
        <p
          aria-hidden="true"
          className="text-[clamp(3.2rem,14.2vw,12.5rem)] leading-[0.82] tracking-[-0.055em] font-display font-extrabold text-white/[0.08] hover:text-white/[0.14] transition-colors duration-500 select-none text-center overflow-hidden"
        >
          CODELENS
        </p>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] text-slate-400">
          <p className="text-slate-300">
            © {year} CodeLens · MIT License · Open Source
          </p>
          <div className="flex items-center gap-3">
            <Link to="/privacy" className="text-slate-400 hover:text-white transition-colors">
              Privacy
            </Link>
            <span className="text-white/20" aria-hidden="true">·</span>
            <Link to="/terms" className="text-slate-400 hover:text-white transition-colors">
              Terms
            </Link>
            <span className="text-white/20" aria-hidden="true">·</span>
            <a
              href="https://github.com/kunalverma2512/CodeLens"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-white transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
