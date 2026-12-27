import { useState, useMemo } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.*>
import { motion, AnimatePresence } from "framer-motion";
import { Check, Ban, ShieldCheck, ShieldOff } from "lucide-react";
import { Badge, SectionEyebrow } from "../ui/Primitives";
import { SpotlightCard } from "../plates/TactilePrimitives";

const SCOPES = [
  {
    id: "read:user",
    scope: "read:user",
    label: "Public Profile Metadata",
    requested: true,
    category: "Identity",
    summary:
      "Reads public profile attributes such as username, avatar URL, display name, bio, follower count, and account creation date.",
    apiAccess: "GET /user (read-only)",
    dataKept: "Handle, avatar, display name, public bio & follower metrics",
    neverUsedFor: "Modifying your profile, following users, or updating settings",
  },
  {
    id: "user:email",
    scope: "user:email",
    label: "Verified Primary Email",
    requested: true,
    category: "Authentication",
    summary:
      "Reads your verified email address strictly to match and secure OAuth sign-in with your CodeLens account.",
    apiAccess: "GET /user/emails (read-only)",
    dataKept: "Primary verified email for account association",
    neverUsedFor: "Marketing blasts, third-party sharing, or adding/removing emails",
  },
  {
    id: "public-stats",
    scope: "public_repos (unscoped)",
    label: "Public Repository Telemetry",
    requested: true,
    category: "Analytics",
    summary:
      "Aggregates public repository stats, stars, forks, commit timestamps, pull request status, and exact language byte counts from public APIs.",
    apiAccess: "GET /users/:login/repos & /languages",
    dataKept: "Repo metadata, PR ratios, commit counts & language byte totals",
    neverUsedFor: "Cloning, archiving, or persisting your actual source code files",
  },
  {
    id: "write:repo",
    scope: "repo / write:repo",
    label: "Write Access & Private Code",
    requested: false,
    category: "Blocked",
    summary:
      "CodeLens deliberately omits the broad repo scope. It cannot read private repository contents, push commits, or create pull requests.",
    apiAccess: "Not requested — blocked by GitHub OAuth",
    dataKept: "None",
    neverUsedFor: "Reading private source code, committing code, or opening issues",
  },
  {
    id: "admin:org",
    scope: "admin:org / read:org",
    label: "Organization Administration",
    requested: false,
    category: "Blocked",
    summary:
      "No organization-level permissions are requested. CodeLens cannot inspect private org rosters, teams, billing, or repository policies.",
    apiAccess: "Not requested — blocked by GitHub OAuth",
    dataKept: "None",
    neverUsedFor: "Managing teams, changing org roles, or viewing private org repos",
  },
  {
    id: "delete_repo",
    scope: "delete_repo",
    label: "Delete or Transfer Repositories",
    requested: false,
    category: "Blocked",
    summary:
      "Destructive scopes are strictly forbidden. CodeLens has zero capability to delete, transfer, or modify visibility of any repository.",
    apiAccess: "Not requested — blocked by GitHub OAuth",
    dataKept: "None",
    neverUsedFor: "Deleting repositories, branches, tags, or releases",
  },
];

const FILTERS = [
  { id: "all", label: "All Scopes" },
  { id: "requested", label: "Requested (3)" },
  { id: "blocked", label: "Never Requested (3)" },
];

export default function ScopeInspectorSection() {
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState("read:user");

  const visibleScopes = useMemo(() => {
    if (filter === "requested") return SCOPES.filter((s) => s.requested);
    if (filter === "blocked") return SCOPES.filter((s) => !s.requested);
    return SCOPES;
  }, [filter]);

  const activeScope =
    visibleScopes.find((s) => s.id === selectedId) || visibleScopes[0] || SCOPES[0];

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    const list =
      nextFilter === "requested"
        ? SCOPES.filter((s) => s.requested)
        : nextFilter === "blocked"
          ? SCOPES.filter((s) => !s.requested)
          : SCOPES;
    if (!list.some((s) => s.id === selectedId) && list[0]) {
      setSelectedId(list[0].id);
    }
  };

  return (
    <section className="bg-[#FAF9F6] border-b border-stone-200/80 px-6 sm:px-10 lg:px-12 py-16 sm:py-22">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div className="max-w-2xl">
            <SectionEyebrow dotColor="#10B981" className="mb-3">
              Permission Audit
            </SectionEyebrow>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111317]">
              Interactive OAuth scope inspector
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#525866] leading-relaxed">
              Inspect every scope CodeLens requests — and the sensitive write
              and private-code permissions we explicitly refuse to ask for.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter OAuth scopes"
            className="inline-flex flex-wrap gap-1 rounded-none bg-white border border-stone-200/90 p-1 plate-shadow self-start"
          >
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleFilterChange(f.id)}
                  className={`px-3.5 py-2 rounded-none text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                    active
                      ? "bg-[#111317] text-white"
                      : "text-[#525866] hover:text-[#111317]"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Scope List */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleScopes.map((item) => {
              const isSelected = activeScope.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(item.id)}
                  className={`text-left rounded-none border p-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                    isSelected
                      ? item.requested
                        ? "bg-white border-[#10B981] ring-1 ring-[#10B981]/30"
                        : "bg-white border-[#E11D48] ring-1 ring-[#E11D48]/25"
                      : "bg-white border-stone-200/90 hover:border-stone-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-none border ${
                        item.requested
                          ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
                          : "bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]"
                      }`}
                    >
                      {item.requested ? (
                        <Check size={14} strokeWidth={2.5} />
                      ) : (
                        <Ban size={14} strokeWidth={2.2} />
                      )}
                    </span>
                    <Badge tone={item.requested ? "emerald" : "rose"}>
                      {item.requested ? "Requested" : "Never Asked"}
                    </Badge>
                  </div>
                  <p className="font-mono text-xs font-bold text-[#111317]">
                    {item.scope}
                  </p>
                  <p className="mt-1 text-xs text-[#525866] leading-snug">
                    {item.label}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Live Detail Inspector */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeScope.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <SpotlightCard
                  variant="white"
                  accent={activeScope.requested ? "emerald" : "coral"}
                  className="p-6"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className={`w-10 h-10 rounded-none border flex items-center justify-center shrink-0 ${
                        activeScope.requested
                          ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
                          : "bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]"
                      }`}
                    >
                      {activeScope.requested ? (
                        <ShieldCheck size={20} strokeWidth={2} />
                      ) : (
                        <ShieldOff size={20} strokeWidth={2} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-bold text-[#111317] truncate">
                        {activeScope.scope}
                      </p>
                      <p className="text-xs font-medium text-[#6E7685]">
                        {activeScope.label}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-[#334155] leading-relaxed mb-5">
                    {activeScope.summary}
                  </p>

                  <dl className="space-y-3 border-t border-stone-100 pt-4 text-xs">
                    <div>
                      <dt className="font-semibold uppercase tracking-wider text-[10px] text-[#6E7685] mb-1">
                        Endpoint / Access Posture
                      </dt>
                      <dd className="font-mono text-[#111317] bg-[#F7F5F0] border border-[#E5E0D5] rounded-none px-3 py-2">
                        {activeScope.apiAccess}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold uppercase tracking-wider text-[10px] text-[#6E7685] mb-1">
                        Data Stored by CodeLens
                      </dt>
                      <dd className="text-[#334155] leading-relaxed">
                        {activeScope.dataKept}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold uppercase tracking-wider text-[10px] text-[#6E7685] mb-1">
                        Explicitly Forbidden
                      </dt>
                      <dd className="text-[#525866] leading-relaxed">
                        {activeScope.neverUsedFor}
                      </dd>
                    </div>
                  </dl>
                </SpotlightCard>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
