import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Cpu,
  LayoutDashboard,
  Terminal,
  Trophy,
} from "lucide-react";
import { Button, Plate, SectionEyebrow } from "../components/ui/Primitives";
import { NotFoundMapSpot } from "../components/illustrations/CodeLensArt";
import TopoContourPlate from "../components/plates/TopoContourPlate";

const RECOVERY_ROUTES = [
  {
    to: "/dashboard",
    label: "Dashboard",
    desc: "Unified activity & skill telemetry",
    icon: LayoutDashboard,
    accent: "coral",
    iconClass: "text-[#F15A29]",
  },
  {
    to: "/practice",
    label: "Practice Forge",
    desc: "Curated Codeforces problem drills",
    icon: Terminal,
    accent: "cobalt",
    iconClass: "text-[#2563EB]",
  },
  {
    to: "/algoverse",
    label: "AlgoVerse",
    desc: "Interactive algorithm catalog",
    icon: Cpu,
    accent: "amber",
    iconClass: "text-[#D97706]",
  },
  {
    to: "/contests/codeforces",
    label: "Contests",
    desc: "Upcoming rounds & reminders",
    icon: Trophy,
    accent: "emerald",
    iconClass: "text-[#059669]",
  },
];

export default function NotFoundPage() {
  const location = useLocation();
  const attemptedPath = `${location.pathname}${location.search || ""}`;

  return (
    <TopoContourPlate
      theme="paper-slate"
      className="w-full min-h-[calc(100svh-var(--nav-height)-120px)] flex items-center justify-center px-6 py-16"
    >
      <div
        className="w-full max-w-3xl mx-auto"
        aria-label="404 Not Found Page"
      >
        <Plate variant="white" padding="lg" className="text-center">
          <div className="flex justify-center mb-5">
            <NotFoundMapSpot className="w-44 h-32 sm:w-52 sm:h-36" />
          </div>

          <SectionEyebrow dotColor="#F15A29" className="justify-center mb-3">
            Error 404 · Route Unavailable
          </SectionEyebrow>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#111317] mb-3">
            Page{" "}
            <span className="text-[#6E7685]">not found</span>
          </h1>

          <div className="inline-flex items-center max-w-full rounded-none border border-stone-200 bg-[#F7F5F0] px-3.5 py-2 mb-5">
            <span className="font-mono text-xs text-[#525866] truncate">
              Route not indexed:{" "}
              <span className="font-semibold text-[#111317]">{attemptedPath}</span>
            </span>
          </div>

          <p className="text-sm sm:text-base text-[#525866] leading-relaxed max-w-lg mx-auto mb-8">
            This address does not match an active workspace route. Jump back to
            a core section below or return to the homepage.
          </p>

          <nav
            aria-label="404 page actions"
            className="flex flex-wrap items-center justify-center gap-3 mb-9"
          >
            <Button as={Link} to="/" variant="primary" size="lg">
              <ArrowLeft className="h-4 w-4" />
              Go Home
            </Button>
            <Button as={Link} to="/explore" variant="secondary" size="lg">
              <Compass className="h-4 w-4" />
              Explore Platform
            </Button>
          </nav>

          <div className="border-t border-stone-200/90 pt-7 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E7685] mb-3 text-center">
              Quick Recovery Routes
            </p>
            {/* 4-Row Ruled Command Index */}
            <div className="border-y border-stone-200/90 divide-y divide-stone-200/90">
              {RECOVERY_ROUTES.map((route, idx) => {
                const Icon = route.icon;
                return (
                  <Link
                    key={route.to}
                    to={route.to}
                    className="group flex items-center justify-between gap-4 px-3 sm:px-4 py-3.5 transition-colors hover:bg-[#F7F5F0]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F15A29]"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#6E7685] tabular-nums w-6 shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-none border border-stone-200 bg-[#F7F5F0]">
                        <Icon className={`h-4 w-4 ${route.iconClass}`} />
                      </span>
                      <div className="min-w-0 flex flex-col sm:flex-row sm:items-baseline sm:gap-3">
                        <span className="font-display text-sm font-bold text-[#111317] truncate">
                          {route.label}
                        </span>
                        <span className="text-xs text-[#525866] truncate">
                          {route.desc}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#6E7685] group-hover:text-[#F15A29] group-hover:translate-x-0.5 shrink-0 transition-all" />
                  </Link>
                );
              })}
            </div>
          </div>
        </Plate>
      </div>
    </TopoContourPlate>
  );
}
