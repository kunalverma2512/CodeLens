import { Link, useLocation } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- used via <motion.*>
import { motion } from "framer-motion";

const PLATFORMS = [
  {
    to: "/contests/codeforces",
    label: "Codeforces",
    dotColor: "#2563EB",
    live: true,
    meta: "Live",
  },
  {
    to: "/contests/leetcode",
    label: "LeetCode",
    dotColor: "#D97706",
    live: false,
    meta: "Format Guide",
  },
  {
    to: "/contests/atcoder",
    label: "AtCoder",
    dotColor: "#111317",
    live: false,
    meta: "Format Guide",
  },
  {
    to: "/contests/codechef",
    label: "CodeChef",
    dotColor: "#F15A29",
    live: false,
    meta: "Format Guide",
  },
];

/**
 * Unified horizontal platform navigation rail across all 4 contest pages.
 * Shares a Linear/Stripe-style animated bottom hairline beam via layoutId.
 */
export default function ContestPlatformBar() {
  const { pathname } = useLocation();

  return (
    <div className="w-full border-b border-stone-200/90 bg-white/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Contest platforms"
          className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar"
        >
          {PLATFORMS.map((platform) => {
            const isActive = pathname === platform.to;
            return (
              <Link
                key={platform.to}
                to={platform.to}
                aria-current={isActive ? "page" : undefined}
                className={`relative shrink-0 inline-flex items-center gap-2 px-3.5 sm:px-4 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB] ${
                  isActive
                    ? "text-[#111317]"
                    : "text-[#525866] hover:text-[#111317]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="relative flex h-2 w-2 shrink-0 items-center justify-center"
                >
                  {platform.live && (
                    <span
                      className="absolute inline-flex h-full w-full rounded-full opacity-50 animate-ping"
                      style={{ backgroundColor: platform.dotColor }}
                    />
                  )}
                  <span
                    className="relative inline-flex h-2 w-2 rounded-full"
                    style={{ backgroundColor: platform.dotColor }}
                  />
                </span>
                <span>{platform.label}</span>
                <span
                  className={`hidden sm:inline text-[11px] font-mono font-medium ${
                    platform.live
                      ? isActive
                        ? "text-[#2563EB]"
                        : "text-[#2563EB]/80"
                      : "text-[#6E7685]"
                  }`}
                >
                  {platform.live ? "· Live" : ""}
                </span>

                {isActive && (
                  <motion.span
                    layoutId="contest-platform-beam"
                    transition={{ type: "spring", stiffness: 460, damping: 36 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] rounded-none"
                    style={{ backgroundColor: platform.dotColor }}
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
