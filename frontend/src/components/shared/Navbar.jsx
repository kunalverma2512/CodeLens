import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- used via <motion.*> JSX member syntax
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import {
  ChevronDown,
  Menu,
  X,
  Code2,
  GitBranch,
  Terminal,
  Trophy,
  Cpu,
  Sparkles,
  BookOpen,
  HelpCircle,
  MessageSquare,
  Bug,
  Lightbulb,
  Briefcase,
  User,
  LogOut,
  ArrowRight,
  Compass,
  LayoutDashboard,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import ContestReminderBell from "../contests/ContestReminderBell";
import { Badge } from "../ui/Primitives";
import CodeLensLogo from "./CodeLensLogo";

// ─── Navigation Data ──────────────────────────────────────────────────────────

const ANALYTICS_ITEMS = [
  {
    to: "/codeforces",
    label: "Codeforces Analytics",
    desc: "Rating trajectory, skill decay, verdicts & live sync",
    icon: Code2,
    tint: "bg-[#EFF6FF] text-[#2563EB]",
    badge: { text: "Live", tone: "cobalt" },
  },
  {
    to: "/github-intelligence",
    label: "GitHub Intelligence",
    desc: "Commit cadence, repos, PR merge rate & language share",
    icon: GitBranch,
    tint: "bg-[#ECFDF5] text-[#059669]",
    badge: { text: "Live", tone: "emerald" },
  },
];

const TOOLS_PRIMARY = [
  {
    to: "/practice",
    label: "Practice Forge",
    desc: "Curated Codeforces problems filtered by rating & tags",
    icon: Terminal,
    tint: "bg-[#FFF3EE] text-[#F15A29]",
    badge: { text: "Hot", tone: "coral" },
  },
  {
    to: "/algoverse",
    label: "AlgoVerse",
    desc: "Structured algorithm catalog with complexity snapshots",
    icon: Cpu,
    tint: "bg-[#FEF7E0] text-[#D97706]",
    badge: { text: "New", tone: "amber" },
  },
  {
    to: null,
    label: "Project Ideas",
    desc: "Tailored full-stack builds matched to your stack",
    icon: Lightbulb,
    tint: "bg-stone-100 text-stone-500",
    badge: { text: "Soon", tone: "neutral" },
  },
  {
    to: null,
    label: "Interview Prep",
    desc: "Topic drills mapped directly to your weak tags",
    icon: Briefcase,
    tint: "bg-stone-100 text-stone-500",
    badge: { text: "Soon", tone: "neutral" },
  },
];

const CONTEST_PLATFORMS = [
  { to: "/contests/codeforces", label: "Codeforces", dot: "bg-[#2563EB]", tag: "Live" },
  { to: "/contests/leetcode", label: "LeetCode", dot: "bg-[#D97706]", tag: "Archive" },
  { to: "/contests/atcoder", label: "AtCoder", dot: "bg-[#111317]", tag: "Archive" },
  { to: "/contests/codechef", label: "CodeChef", dot: "bg-[#F15A29]", tag: "Archive" },
];

const RESOURCES_ITEMS = [
  {
    to: "/about",
    label: "About CodeLens",
    desc: "Why we built a unified intelligence workspace",
    icon: BookOpen,
    tint: "bg-[#F7F5F0] text-[#111317]",
  },
  {
    to: "/faq",
    label: "FAQ",
    desc: "Answers on sync, security, and open-source",
    icon: HelpCircle,
    tint: "bg-[#EEF2FF] text-[#4F46E5]",
  },
  {
    to: "/contact",
    label: "Contact",
    desc: "Reach maintainers or join our Matrix & Discord",
    icon: MessageSquare,
    tint: "bg-[#ECFDF5] text-[#059669]",
  },
  {
    to: "/bug-reports",
    label: "Bug Reports",
    desc: "Report issues clearly and help improve CodeLens",
    icon: Bug,
    tint: "bg-[#FFF3EE] text-[#F15A29]",
  },
];

// ─── Desktop Mega Menu Contents ───────────────────────────────────────────────

function AnalyticsMenuContent({ onClose, dark }) {
  return (
    <div className="w-[460px] p-4 rounded-none">
      <p className={`px-3 pb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${dark ? "text-slate-400" : "text-[#6E7685]"}`}>
        Connected Telemetry
      </p>
      <div className="grid gap-1.5">
        {ANALYTICS_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={`group flex items-start gap-3.5 rounded-none p-3 transition-colors ${
                dark ? "hover:bg-white/5" : "hover:bg-[#F7F5F0]"
              }`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-none ${item.tint}`}>
                <Icon size={18} strokeWidth={2} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="flex items-center gap-2">
                  <span className={`text-sm font-semibold ${dark ? "text-white" : "text-[#111317]"}`}>
                    {item.label}
                  </span>
                  {item.badge && <Badge tone={item.badge.tone}>{item.badge.text}</Badge>}
                </span>
                <span className={`block text-xs mt-0.5 leading-relaxed ${dark ? "text-slate-400" : "text-[#525866]"}`}>
                  {item.desc}
                </span>
              </span>
              <ArrowRight
                size={15}
                className={`mt-1 shrink-0 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all ${dark ? "text-slate-300" : "text-[#111317]"}`}
              />
            </Link>
          );
        })}
      </div>
      <div className={`mt-3 pt-3 border-t flex flex-wrap items-center justify-between gap-2 px-3 ${dark ? "border-white/10" : "border-stone-200/80"}`}>
        <div className="flex items-center gap-3 text-xs">
          <Link
            to="/codeforces-integration"
            onClick={onClose}
            className={`font-medium transition-colors ${
              dark ? "text-slate-300 hover:text-white" : "text-[#525866] hover:text-[#111317]"
            }`}
          >
            CF Setup
          </Link>
          <span className={dark ? "text-white/20" : "text-stone-300"} aria-hidden="true">·</span>
          <Link
            to="/github-integration"
            onClick={onClose}
            className={`font-medium transition-colors ${
              dark ? "text-slate-300 hover:text-white" : "text-[#525866] hover:text-[#111317]"
            }`}
          >
            GitHub OAuth
          </Link>
        </div>
        <Link
          to="/account-center"
          onClick={onClose}
          className={`inline-flex items-center gap-1 text-xs font-semibold transition-colors ${
            dark ? "text-[#FF845C] hover:text-white" : "text-[#F15A29] hover:text-[#111317]"
          }`}
        >
          Account Center
          <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}

function ToolsMenuContent({ onClose, dark }) {
  return (
    <div className="w-[620px] grid grid-cols-[1.25fr_0.95fr] rounded-none">
      <div className="p-4">
        <p className={`px-3 pb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${dark ? "text-slate-400" : "text-[#6E7685]"}`}>
          Practice &amp; Growth
        </p>
        <div className="grid gap-1">
          {TOOLS_PRIMARY.map((item) => {
            const Icon = item.icon;
            const inner = (
              <>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-none ${item.tint}`}>
                  <Icon size={17} strokeWidth={2} />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-2">
                    <span className={`text-sm font-semibold ${dark ? "text-white" : "text-[#111317]"}`}>
                      {item.label}
                    </span>
                    <Badge tone={item.badge.tone}>{item.badge.text}</Badge>
                  </span>
                  <span className={`block text-xs mt-0.5 leading-snug ${dark ? "text-slate-400" : "text-[#525866]"}`}>
                    {item.desc}
                  </span>
                </span>
              </>
            );
            if (!item.to) {
              return (
                <div
                  key={item.label}
                  className="flex items-start gap-3 rounded-none p-2.5 opacity-60 cursor-default"
                >
                  {inner}
                </div>
              );
            }
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={`flex items-start gap-3 rounded-none p-2.5 transition-colors ${
                  dark ? "hover:bg-white/5" : "hover:bg-[#F7F5F0]"
                }`}
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </div>

      <div className={`p-4 border-l flex flex-col justify-between ${dark ? "bg-white/[0.03] border-white/10" : "bg-[#F7F5F0] border-[#E5E0D5]"}`}>
        <div>
          <p className={`px-2 pb-2 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${dark ? "text-slate-400" : "text-[#6E7685]"}`}>
            <Trophy size={12} />
            Contest Arsenal
          </p>
          <div className="grid gap-1">
            {CONTEST_PLATFORMS.map((p) => (
              <Link
                key={p.to}
                to={p.to}
                onClick={onClose}
                className={`flex items-center justify-between rounded-none px-2.5 py-2 text-sm font-medium transition-colors ${
                  dark
                    ? "text-slate-200 hover:bg-white/10 hover:text-white"
                    : "text-[#111317] hover:bg-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${p.dot}`} aria-hidden="true" />
                  {p.label}
                </span>
                <span className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${dark ? "text-slate-400" : "text-[#6E7685]"}`}>
                  {p.tag}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <Link
          to="/contests/codeforces"
          onClick={onClose}
          className="mt-4 rounded-none bg-[#111317] text-white p-3.5 hover:bg-[#1E222B] transition-colors group border border-white/10"
        >
          <span className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] font-semibold text-[#FF845C] mb-1">
            Live Schedule
            <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
          </span>
          <span className="block text-xs text-slate-300 leading-relaxed">
            Set reminders for upcoming Codeforces rounds with browser alerts.
          </span>
        </Link>
      </div>
    </div>
  );
}

function ResourcesMenuContent({ onClose, dark }) {
  return (
    <div className="w-[480px] p-4 rounded-none">
      <div className="grid grid-cols-2 gap-1.5">
        {RESOURCES_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={`flex flex-col gap-2 rounded-none p-3 transition-colors ${
                dark ? "hover:bg-white/5" : "hover:bg-[#F7F5F0]"
              }`}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-none ${item.tint}`}>
                <Icon size={17} strokeWidth={2} />
              </span>
              <span>
                <span className={`block text-sm font-semibold ${dark ? "text-white" : "text-[#111317]"}`}>
                  {item.label}
                </span>
                <span className={`block text-xs mt-0.5 leading-snug ${dark ? "text-slate-400" : "text-[#525866]"}`}>
                  {item.desc}
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className={`mt-3 pt-3 border-t flex items-center justify-between gap-3 px-2 ${dark ? "border-white/10" : "border-stone-200/80"}`}>
        <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${dark ? "text-slate-400" : "text-[#6E7685]"}`}>
          Integrations
        </span>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <Link
            to="/codeforces-integration"
            onClick={onClose}
            className={`inline-flex items-center gap-1 transition-colors ${
              dark ? "text-slate-200 hover:text-white" : "text-[#111317] hover:text-[#2563EB]"
            }`}
          >
            Codeforces
            <ArrowRight size={11} />
          </Link>
          <span className={dark ? "text-white/20" : "text-stone-300"} aria-hidden="true">·</span>
          <Link
            to="/github-integration"
            onClick={onClose}
            className={`inline-flex items-center gap-1 transition-colors ${
              dark ? "text-slate-200 hover:text-white" : "text-[#111317] hover:text-[#059669]"
            }`}
          >
            GitHub
            <ArrowRight size={11} />
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Mobile Accordion Group ───────────────────────────────────────────────────

function MobileAccordion({ title, isOpen, onToggle, dark, children }) {
  return (
    <div className={`border-b ${dark ? "border-white/10" : "border-stone-200/80"}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className={`w-full flex items-center justify-between py-3.5 text-[15px] font-semibold transition-colors ${
          dark ? "text-white" : "text-[#111317]"
        }`}
      >
        {title}
        <ChevronDown
          size={17}
          className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""} ${
            dark ? "text-slate-400" : "text-stone-500"
          }`}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pb-3.5 grid gap-1">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Navbar ──────────────────────────────────────────────────────────────

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const isWorkspaceShell = location.pathname.startsWith("/apex-ai/workspace");
  const isApexWorkspace = false;

  const [activeMenu, setActiveMenu] = useState(null); // "analytics" | "tools" | "resources" | null
  const [menuCenterX, setMenuCenterX] = useState(0);
  const [containerWidth, setContainerWidth] = useState(1280);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState("tools");
  const [scrolled, setScrolled] = useState(() =>
    typeof window !== "undefined" ? window.scrollY > 36 : false
  );

  const navContainerRef = useRef(null);
  const triggerRefs = useRef({});
  const accountRef = useRef(null);
  const closeTimerRef = useRef(null);
  const prevScrolledRef = useRef(scrolled);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 36,
    restDelta: 0.001,
  });

  const displayName = user?.name || user?.email?.split("@")[0] || "Developer";
  const firstName = displayName.split(/\s+/)[0];
  const initial = displayName.charAt(0).toUpperCase();

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const measurePopoverPosition = useCallback((key) => {
    const btn = triggerRefs.current[key];
    const container = navContainerRef.current;
    if (btn && container) {
      const btnRect = btn.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      setContainerWidth(containerRect.width || 1280);
      setMenuCenterX(btnRect.left - containerRect.left + btnRect.width / 2);
    }
  }, []);

  const openMenuFor = useCallback(
    (key) => {
      clearCloseTimer();
      setAccountOpen(false);
      measurePopoverPosition(key);
      setActiveMenu(key);
    },
    [measurePopoverPosition]
  );

  const scheduleMenuClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => setActiveMenu(null), 130);
  }, []);

  const closeAll = useCallback(() => {
    clearCloseTimer();
    setActiveMenu(null);
    setAccountOpen(false);
    setMobileOpen(false);
  }, []);

  // Cleanup timer on unmount
  useEffect(() => () => clearCloseTimer(), []);

  // 4-direction scroll compression threshold & close open mega-menu on crossing
  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 36;
      if (next !== prevScrolledRef.current) {
        prevScrolledRef.current = next;
        setScrolled(next);
        setActiveMenu(null);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Re-measure containerWidth & trigger alignment on window resize
  useEffect(() => {
    const onResize = () => {
      const container = navContainerRef.current;
      if (container) {
        const containerRect = container.getBoundingClientRect();
        setContainerWidth(containerRect.width || 1280);
        if (activeMenu) {
          const btn = triggerRefs.current[activeMenu];
          if (btn) {
            const btnRect = btn.getBoundingClientRect();
            setMenuCenterX(btnRect.left - containerRect.left + btnRect.width / 2);
          }
        }
      }
    };
    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [activeMenu]);

  // Close menus on route change (schedule async to avoid synchronous setState-in-effect lint)
  useEffect(() => {
    const id = setTimeout(() => {
      setActiveMenu(null);
      setAccountOpen(false);
      setMobileOpen(false);
    }, 0);
    return () => clearTimeout(id);
  }, [location.pathname]);

  // Global Escape handler + outside click for account menu
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeAll();
    };
    const onPointerDown = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
      if (navContainerRef.current && !navContainerRef.current.contains(e.target)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [closeAll]);

  // Body scroll lock for mobile drawer
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    closeAll();
    await logout();
    navigate("/");
  };

  const isActive = (paths) =>
    paths.some((p) => (p === "/" ? location.pathname === "/" : location.pathname.startsWith(p)));

  const linkClass = (active) =>
    `relative inline-flex items-center gap-1 rounded-none px-3 py-1.5 text-[13.5px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
      isApexWorkspace
        ? active
          ? "text-white"
          : "text-slate-300 hover:text-white hover:bg-white/5"
        : active
          ? "text-[#111317]"
          : "text-[#525866] hover:text-[#111317] hover:bg-stone-100/70"
    }`;

  const activePillKey = activeMenu
    ? activeMenu
    : isAuthenticated && isActive(["/dashboard"])
      ? "dashboard"
      : !isAuthenticated && isActive(["/explore"])
        ? "explore"
        : isAuthenticated && isActive(["/codeforces", "/github-intelligence", "/codeforces-integration", "/github-integration"])
          ? "analytics"
          : isActive(["/practice", "/algoverse", "/contests"])
            ? "tools"
            : !isAuthenticated && isActive(["/about", "/faq", "/contact", "/bug-reports"])
              ? "resources"
              : isActive(["/apex-ai"])
                ? "apex"
                : null;

  const renderActivePill = (key, tone = "default") => {
    if (activePillKey !== key) return null;
    const pillClass =
      tone === "apex"
        ? isApexWorkspace
          ? "bg-[#4F46E5]/25 border border-[#818CF8]/30"
          : "bg-[#EEF2FF] border border-[#C7D2FE]"
        : isApexWorkspace
          ? "bg-white/10 border border-white/10"
          : "bg-[#F7F5F0] border border-[#E5E0D5]";
    return (
      <motion.span
        layoutId="nav-active-pill"
        aria-hidden="true"
        transition={{ type: "spring", stiffness: 460, damping: 36 }}
        className={`absolute inset-0 rounded-none pointer-events-none ${pillClass}`}
      />
    );
  };

  const popoverHalfWidth = activeMenu === "tools" ? 310 : 240;
  const clampedLeft = Math.max(
    12,
    Math.min(menuCenterX - popoverHalfWidth, containerWidth - popoverHalfWidth * 2 - 12)
  );

  // Inner architectural bar — flush light shell on APEX workspace; 4-direction compression everywhere else
  const innerBarClass = isWorkspaceShell
    ? "pointer-events-auto relative mx-auto flex w-full h-16 mt-0 items-center justify-between px-4 sm:px-6 lg:px-8 bg-white/95 border-b border-black/[0.06] backdrop-blur-md"
    : `pointer-events-auto relative flex items-center justify-between rounded-none transition-[max-width,width,height,margin,padding,background-color,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        scrolled
          ? "mx-auto w-[calc(100%-1.5rem)] max-w-[980px] h-12 mt-2 px-3 sm:px-4 border border-[#111317]/15 bg-white/94 backdrop-blur-xl shadow-[0_12px_32px_-12px_rgba(17,19,23,0.16)]"
          : "mx-auto w-full max-w-full h-16 mt-0 px-4 sm:px-6 lg:px-8 border border-transparent border-b-stone-200/80 bg-white/95 backdrop-blur-md"
      }`;

  return (
    <>
      <header className="sticky top-0 z-50 h-16 w-full pointer-events-none">
        <div
          ref={navContainerRef}
          className={innerBarClass}
        >
          {/* Live Scroll-Progress Beam (disabled on APEX workspace) */}
          {!isWorkspaceShell && (
            <motion.span
              aria-hidden="true"
              style={{ scaleX: smoothProgress }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-[#F15A29]"
            />
          )}

          {/* Left: Brand */}
          <Link
            to="/"
            onClick={closeAll}
            className="shrink-0 rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] focus-visible:ring-offset-2"
            aria-label="CodeLens Home"
          >
            <CodeLensLogo dark={isApexWorkspace} size={scrolled && !isWorkspaceShell ? "sm" : "md"} />
          </Link>

          {/* Center: Clean Desktop Navigation (max 4 items — zero crowding at 1024px) */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-1"
            onMouseLeave={scheduleMenuClose}
          >
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                aria-current={isActive(["/dashboard"]) ? "page" : undefined}
                className={linkClass(activePillKey === "dashboard")}
              >
                {renderActivePill("dashboard")}
                <span className="relative z-10">Dashboard</span>
              </Link>
            ) : (
              <Link
                to="/explore"
                aria-current={isActive(["/explore"]) ? "page" : undefined}
                className={linkClass(activePillKey === "explore")}
              >
                {renderActivePill("explore")}
                <span className="relative z-10">Explore</span>
              </Link>
            )}

            {isAuthenticated && (
              <div
                onMouseEnter={() => openMenuFor("analytics")}
                className="relative"
              >
                <button
                  ref={(el) => {
                    triggerRefs.current.analytics = el;
                  }}
                  type="button"
                  aria-expanded={activeMenu === "analytics"}
                  aria-controls="nav-mega-popover"
                  onClick={() =>
                    activeMenu === "analytics" ? setActiveMenu(null) : openMenuFor("analytics")
                  }
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      openMenuFor("analytics");
                    }
                  }}
                  className={linkClass(activePillKey === "analytics")}
                >
                  {renderActivePill("analytics")}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    Analytics
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-200 ${activeMenu === "analytics" ? "rotate-180" : ""}`}
                    />
                  </span>
                </button>
              </div>
            )}

            <div
              onMouseEnter={() => openMenuFor("tools")}
              className="relative"
            >
              <button
                ref={(el) => {
                  triggerRefs.current.tools = el;
                }}
                type="button"
                aria-expanded={activeMenu === "tools"}
                aria-controls="nav-mega-popover"
                onClick={() =>
                  activeMenu === "tools" ? setActiveMenu(null) : openMenuFor("tools")
                }
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    openMenuFor("tools");
                  }
                }}
                className={linkClass(activePillKey === "tools")}
              >
                {renderActivePill("tools")}
                <span className="relative z-10 inline-flex items-center gap-1">
                  Tools
                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-200 ${activeMenu === "tools" ? "rotate-180" : ""}`}
                  />
                </span>
              </button>
            </div>

            {!isAuthenticated && (
              <div
                onMouseEnter={() => openMenuFor("resources")}
                className="relative"
              >
                <button
                  ref={(el) => {
                    triggerRefs.current.resources = el;
                  }}
                  type="button"
                  aria-expanded={activeMenu === "resources"}
                  aria-controls="nav-mega-popover"
                  onClick={() =>
                    activeMenu === "resources" ? setActiveMenu(null) : openMenuFor("resources")
                  }
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      openMenuFor("resources");
                    }
                  }}
                  className={linkClass(activePillKey === "resources")}
                >
                  {renderActivePill("resources")}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    Resources
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-200 ${activeMenu === "resources" ? "rotate-180" : ""}`}
                    />
                  </span>
                </button>
              </div>
            )}

            <Link
              to={isAuthenticated ? "/apex-ai/workspace" : "/apex-ai"}
              aria-current={isActive(["/apex-ai"]) ? "page" : undefined}
              className={`relative inline-flex items-center gap-1.5 rounded-none px-3 py-1.5 text-[13.5px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
                isApexWorkspace
                  ? "text-[#A5B4FC] hover:text-white"
                  : "text-[#4338CA] hover:bg-[#EEF2FF]/70"
              }`}
            >
              {renderActivePill("apex", "apex")}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <Sparkles size={14} />
                APEX AI
              </span>
            </Link>

            {/* Shared Stripe-style Morphing Mega-Menu Popover with Hover Bridge */}
            <AnimatePresence>
              {activeMenu && (
                <motion.div
                  id="nav-mega-popover"
                  role="region"
                  aria-label={`${activeMenu} menu`}
                  initial={{ opacity: 0, y: 8, scale: 0.98, left: clampedLeft }}
                  animate={{ opacity: 1, y: 0, scale: 1, left: clampedLeft }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
                  onMouseEnter={clearCloseTimer}
                  onMouseLeave={scheduleMenuClose}
                  className="absolute top-full pt-2.5 z-50"
                  style={{ left: clampedLeft }}
                >
                  <motion.div
                    layout
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className={`rounded-none ${
                      isApexWorkspace
                        ? "bg-[#151922] border border-white/10 shadow-2xl shadow-black/60"
                        : "bg-white border border-stone-200 popover-shadow"
                    }`}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={activeMenu}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14 }}
                      >
                        {activeMenu === "analytics" && (
                          <AnalyticsMenuContent
                            onClose={() => setActiveMenu(null)}
                            dark={isApexWorkspace}
                          />
                        )}
                        {activeMenu === "tools" && (
                          <ToolsMenuContent
                            onClose={() => setActiveMenu(null)}
                            dark={isApexWorkspace}
                          />
                        )}
                        {activeMenu === "resources" && (
                          <ResourcesMenuContent
                            onClose={() => setActiveMenu(null)}
                            dark={isApexWorkspace}
                          />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </nav>

          {/* Right: Desktop Utility & Auth Actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {isAuthenticated ? (
              <>
                <ContestReminderBell dark={isApexWorkspace} />
                <div ref={accountRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMenu(null);
                      setAccountOpen((v) => !v);
                    }}
                    aria-expanded={accountOpen}
                    aria-haspopup="menu"
                    className={`inline-flex items-center gap-2 rounded-none border pl-1.5 pr-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
                      isApexWorkspace
                        ? "border-white/10 bg-white/5 text-white hover:bg-white/10"
                        : "border-stone-200 bg-[#F7F5F0] text-[#111317] hover:bg-[#EFEBE2]"
                    }`}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111317] text-[11px] font-bold text-white ring-1 ring-white/20">
                      {initial}
                    </span>
                    <span className="text-[13px] font-semibold max-w-[110px] truncate">
                      {firstName}
                    </span>
                    <ChevronDown
                      size={13}
                      className={`transition-transform duration-150 ${accountOpen ? "rotate-180" : ""} ${
                        isApexWorkspace ? "text-slate-400" : "text-stone-500"
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {accountOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.97 }}
                        transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                        className={`absolute right-0 mt-2.5 w-60 rounded-none p-2 z-50 ${
                          isApexWorkspace
                            ? "bg-[#151922] border border-white/10 shadow-2xl shadow-black/60"
                            : "bg-white border border-stone-200 popover-shadow"
                        }`}
                      >
                        <div className={`px-3 py-2.5 mb-1 border-b ${isApexWorkspace ? "border-white/10" : "border-stone-100"}`}>
                          <p className={`text-sm font-semibold truncate ${isApexWorkspace ? "text-white" : "text-[#111317]"}`}>
                            {displayName}
                          </p>
                          <p className={`text-xs truncate ${isApexWorkspace ? "text-slate-400" : "text-[#6E7685]"}`}>
                            {user?.email || ""}
                          </p>
                        </div>

                        {[
                          { to: "/account-center", label: "Account Center", icon: User },
                          { to: "/explore", label: "Explore", icon: Compass },
                          { to: "/about", label: "About", icon: BookOpen },
                          { to: "/faq", label: "FAQ", icon: HelpCircle },
                          { to: "/contact", label: "Contact", icon: MessageSquare },
                        ].map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.to}
                              to={item.to}
                              role="menuitem"
                              onClick={() => setAccountOpen(false)}
                              className={`flex items-center gap-2.5 rounded-none px-3 py-2 text-sm font-medium transition-colors ${
                                isApexWorkspace
                                  ? "text-slate-200 hover:bg-white/10 hover:text-white"
                                  : "text-[#111317] hover:bg-[#F7F5F0]"
                              }`}
                            >
                              <Icon size={15} className={isApexWorkspace ? "text-slate-400" : "text-[#6E7685]"} />
                              {item.label}
                            </Link>
                          );
                        })}

                        <div className={`my-1.5 border-t ${isApexWorkspace ? "border-white/10" : "border-stone-100"}`} />

                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleLogout}
                          className={`w-full flex items-center gap-2.5 rounded-none px-3 py-2 text-sm font-medium transition-colors ${
                            isApexWorkspace
                              ? "text-rose-400 hover:bg-rose-500/15"
                              : "text-[#E11D48] hover:bg-[#FFF1F2]"
                          }`}
                        >
                          <LogOut size={15} />
                          Log out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 rounded-none text-[13.5px] font-semibold text-[#525866] hover:text-[#111317] hover:bg-stone-100/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 rounded-none bg-[#F15A29] hover:bg-[#DC4A1B] px-4 py-1.5 text-[13.5px] font-semibold text-white transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] focus-visible:ring-offset-2"
                >
                  Get Started
                  <ArrowRight size={14} />
                </Link>
              </>
            )}
          </div>

          {/* Mobile/Tablet Right Controls (Bell is always accessible) */}
          <div className="flex lg:hidden items-center gap-2">
            {isAuthenticated && <ContestReminderBell dark={isApexWorkspace} />}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className={`flex h-9 w-9 items-center justify-center rounded-none border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
                isApexWorkspace
                  ? "border-white/15 text-white hover:bg-white/10"
                  : "border-stone-200 text-[#111317] hover:bg-[#F7F5F0]"
              }`}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Apple-style Backdrop-Dimmed Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-[#111317]/40 backdrop-blur-[2px]"
              aria-hidden="true"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
              className={`absolute top-0 right-0 h-full w-full max-w-[340px] flex flex-col shadow-2xl rounded-none ${
                isApexWorkspace
                  ? "bg-[#11141B] text-slate-50 border-l border-white/10"
                  : "bg-white text-[#111317] border-l border-stone-200"
              }`}
            >
              <div className={`flex h-16 items-center justify-between px-5 border-b shrink-0 ${isApexWorkspace ? "border-white/10" : "border-stone-200/80"}`}>
                <Link to="/" onClick={closeAll}>
                  <CodeLensLogo dark={isApexWorkspace} />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className={`flex h-9 w-9 items-center justify-center rounded-none border ${
                    isApexWorkspace
                      ? "border-white/15 text-slate-300 hover:text-white hover:bg-white/10"
                      : "border-stone-200 text-[#525866] hover:text-[#111317] hover:bg-[#F7F5F0]"
                  }`}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4">
                <div className={`grid gap-1 pb-3 border-b mb-1 ${isApexWorkspace ? "border-white/10" : "border-stone-200/70"}`}>
                  {isAuthenticated && (
                    <Link
                      to="/dashboard"
                      onClick={closeAll}
                      className={`flex items-center gap-3 rounded-none px-3 py-2.5 text-[15px] font-semibold ${
                        isApexWorkspace ? "text-white hover:bg-white/5" : "text-[#111317] hover:bg-[#F7F5F0]"
                      }`}
                    >
                      <LayoutDashboard size={17} className="text-[#F15A29]" />
                      Dashboard
                    </Link>
                  )}
                  <Link
                    to={isAuthenticated ? "/apex-ai/workspace" : "/apex-ai"}
                    onClick={closeAll}
                    className={`flex items-center gap-3 rounded-none px-3 py-2.5 text-[15px] font-semibold ${
                      isApexWorkspace
                        ? "bg-[#4F46E5]/20 text-[#C7D2FE]"
                        : "bg-[#EEF2FF] text-[#4338CA]"
                    }`}
                  >
                    <Sparkles size={17} />
                    APEX AI
                  </Link>
                  <Link
                    to="/explore"
                    onClick={closeAll}
                    className={`flex items-center gap-3 rounded-none px-3 py-2.5 text-[15px] font-semibold ${
                      isApexWorkspace ? "text-slate-200 hover:bg-white/5" : "text-[#111317] hover:bg-[#F7F5F0]"
                    }`}
                  >
                    <Compass size={17} className={isApexWorkspace ? "text-slate-400" : "text-[#525866]"} />
                    Explore
                  </Link>
                </div>

                {isAuthenticated && (
                  <MobileAccordion
                    title="Analytics"
                    dark={isApexWorkspace}
                    isOpen={mobileSection === "analytics"}
                    onToggle={() =>
                      setMobileSection((s) => (s === "analytics" ? null : "analytics"))
                    }
                  >
                    {ANALYTICS_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={closeAll}
                          className={`flex items-center gap-3 rounded-none px-3 py-2.5 text-sm font-medium ${
                            isApexWorkspace ? "text-slate-200 hover:bg-white/5" : "text-[#111317] hover:bg-[#F7F5F0]"
                          }`}
                        >
                          <span className={`flex h-8 w-8 items-center justify-center rounded-none ${item.tint}`}>
                            <Icon size={15} />
                          </span>
                          {item.label}
                        </Link>
                      );
                    })}
                  </MobileAccordion>
                )}

                <MobileAccordion
                  title="Tools & Contests"
                  dark={isApexWorkspace}
                  isOpen={mobileSection === "tools"}
                  onToggle={() => setMobileSection((s) => (s === "tools" ? null : "tools"))}
                >
                  {TOOLS_PRIMARY.filter((t) => t.to).map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={closeAll}
                        className={`flex items-center justify-between rounded-none px-3 py-2.5 text-sm font-medium ${
                          isApexWorkspace ? "text-slate-200 hover:bg-white/5" : "text-[#111317] hover:bg-[#F7F5F0]"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span className={`flex h-8 w-8 items-center justify-center rounded-none ${item.tint}`}>
                            <Icon size={15} />
                          </span>
                          {item.label}
                        </span>
                        <Badge tone={item.badge.tone}>{item.badge.text}</Badge>
                      </Link>
                    );
                  })}
                  <div className={`mt-1 pt-2 border-t grid grid-cols-2 gap-1.5 px-1 ${isApexWorkspace ? "border-white/10" : "border-stone-200/50"}`}>
                    {CONTEST_PLATFORMS.map((p) => (
                      <Link
                        key={p.to}
                        to={p.to}
                        onClick={closeAll}
                        className={`flex items-center gap-2 rounded-none px-2.5 py-2 text-xs font-medium ${
                          isApexWorkspace
                            ? "bg-white/5 text-slate-200 hover:bg-white/10"
                            : "bg-[#F7F5F0] text-[#111317] hover:bg-[#EFEBE2]"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${p.dot}`} aria-hidden="true" />
                        {p.label}
                      </Link>
                    ))}
                  </div>
                </MobileAccordion>

                <MobileAccordion
                  title="Resources"
                  dark={isApexWorkspace}
                  isOpen={mobileSection === "resources"}
                  onToggle={() =>
                    setMobileSection((s) => (s === "resources" ? null : "resources"))
                  }
                >
                  {RESOURCES_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={closeAll}
                        className={`flex items-center gap-3 rounded-none px-3 py-2.5 text-sm font-medium ${
                          isApexWorkspace ? "text-slate-200 hover:bg-white/5" : "text-[#111317] hover:bg-[#F7F5F0]"
                        }`}
                      >
                        <Icon size={15} className={isApexWorkspace ? "text-slate-400" : "text-[#525866]"} />
                        {item.label}
                      </Link>
                    );
                  })}
                  <div className={`mt-1 pt-2 border-t grid grid-cols-2 gap-1.5 px-1 ${isApexWorkspace ? "border-white/10" : "border-stone-200/60"}`}>
                    <Link
                      to="/codeforces-integration"
                      onClick={closeAll}
                      className={`flex items-center gap-2 rounded-none px-2.5 py-2 text-xs font-medium ${
                        isApexWorkspace
                          ? "bg-white/5 text-slate-200 hover:bg-white/10"
                          : "bg-[#F7F5F0] text-[#111317] hover:bg-[#EFEBE2]"
                      }`}
                    >
                      <Code2 size={13} className="text-[#2563EB]" />
                      CF Setup
                    </Link>
                    <Link
                      to="/github-integration"
                      onClick={closeAll}
                      className={`flex items-center gap-2 rounded-none px-2.5 py-2 text-xs font-medium ${
                        isApexWorkspace
                          ? "bg-white/5 text-slate-200 hover:bg-white/10"
                          : "bg-[#F7F5F0] text-[#111317] hover:bg-[#EFEBE2]"
                      }`}
                    >
                      <GitBranch size={13} className="text-[#059669]" />
                      GitHub OAuth
                    </Link>
                  </div>
                </MobileAccordion>
              </div>

              {/* Pinned Bottom Bar */}
              <div className={`p-5 border-t shrink-0 ${isApexWorkspace ? "border-white/10 bg-[#0B0D11]" : "border-stone-200 bg-[#F7F5F0]"}`}>
                {isAuthenticated ? (
                  <div className="space-y-3">
                    <Link
                      to="/account-center"
                      onClick={closeAll}
                      className={`flex items-center gap-3 rounded-none p-2.5 border transition-colors ${
                        isApexWorkspace
                          ? "bg-white/5 border-white/10 text-white"
                          : "bg-white border-stone-200 text-[#111317]"
                      }`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111317] text-sm font-bold text-white">
                        {initial}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold truncate">{displayName}</span>
                        <span className={`block text-xs truncate ${isApexWorkspace ? "text-slate-400" : "text-[#6E7685]"}`}>
                          Account Center
                        </span>
                      </span>
                      <ArrowRight size={15} className="text-slate-400 shrink-0" />
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className={`w-full flex items-center justify-center gap-2 rounded-none py-2.5 text-sm font-semibold transition-colors ${
                        isApexWorkspace
                          ? "bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                          : "bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3] hover:bg-rose-100"
                      }`}
                    >
                      <LogOut size={15} />
                      Log out
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/login"
                      onClick={closeAll}
                      className="flex items-center justify-center rounded-none border border-stone-300 bg-white py-2.5 text-sm font-semibold text-[#111317]"
                    >
                      Log in
                    </Link>
                    <Link
                      to="/signup"
                      onClick={closeAll}
                      className="flex items-center justify-center rounded-none bg-[#F15A29] py-2.5 text-sm font-semibold text-white"
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
