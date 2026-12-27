import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bug,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  MessageSquare,
  Search,
  X,
} from "lucide-react";

import { gettingStartedFaqs } from "../data/faqs/gettingStarted";
import { platformIntegrationFaqs } from "../data/faqs/platformIntegration";
import { analyticsDashboardFaqs } from "../data/faqs/analyticsDashboard";
import { dataPrivacyFaqs } from "../data/faqs/dataPrivacy";
import { accountManagementFaqs } from "../data/faqs/accountManagement";
import { openSourceContribFaqs } from "../data/faqs/openSourceContrib";
import { legalComplianceFaqs } from "../data/faqs/legalCompliance";
import { troubleshootingFaqs } from "../data/faqs/troubleshooting";
import { performanceFaqs } from "../data/faqs/performance";
import { communityFaqs } from "../data/faqs/community";
import { roadmapFaqs } from "../data/faqs/roadmap";
import { accessibilityFaqs } from "../data/faqs/accessibility";

import { Plate, Button, Badge, SectionEyebrow } from "../components/ui/Primitives";
import { EmptyStateSpot } from "../components/illustrations/CodeLensArt";

const FAQ_CATEGORIES = [
  {
    key: "getting-started",
    label: "Getting Started",
    id: "getting-started",
    titleId: "getting-started-title",
    eyebrow: "Basics",
    dotColor: "#F15A29",
    title: "Getting Started",
    faqs: gettingStartedFaqs,
  },
  {
    key: "platform-integration",
    label: "Platform Integration",
    id: "platform-integration",
    titleId: "platform-title",
    eyebrow: "Connections",
    dotColor: "#2563EB",
    title: "Platform Integrations",
    faqs: platformIntegrationFaqs,
  },
  {
    key: "analytics",
    label: "Analytics",
    id: "analytics-dashboard",
    titleId: "analytics-title",
    eyebrow: "Insights",
    dotColor: "#4F46E5",
    title: "Analytics Dashboard",
    faqs: analyticsDashboardFaqs,
  },
  {
    key: "privacy",
    label: "Privacy",
    id: "data-privacy",
    titleId: "privacy-title",
    eyebrow: "Privacy Commitment",
    dotColor: "#10B981",
    title: "Data Privacy & Security",
    description:
      "CodeLens is designed to prioritize secure platform integrations, responsible data handling, and transparent privacy practices.",
    faqs: dataPrivacyFaqs,
  },
  {
    key: "account",
    label: "Account Management",
    id: "account-management",
    titleId: "account-title",
    eyebrow: "Profile",
    dotColor: "#D97706",
    title: "Account Management",
    faqs: accountManagementFaqs,
  },
  {
    key: "open-source",
    label: "Open Source",
    id: "open-source",
    titleId: "opensource-title",
    eyebrow: "Contributing",
    dotColor: "#10B981",
    title: "Open Source Contribution",
    faqs: openSourceContribFaqs,
  },
  {
    key: "legal",
    label: "Legal Compliance",
    id: "legal-compliance",
    titleId: "legal-title",
    eyebrow: "Policy · Terms · License",
    dotColor: "#525866",
    title: "Legal Compliance",
    description:
      "CodeLens follows transparent policies around privacy, open-source licensing, user rights, and responsible data handling.",
    faqs: legalComplianceFaqs,
  },
  {
    key: "troubleshooting",
    label: "Troubleshooting",
    id: "troubleshooting",
    titleId: "troubleshooting-title",
    eyebrow: "Diagnostics",
    dotColor: "#E11D48",
    title: "Troubleshooting",
    faqs: troubleshootingFaqs,
  },
  {
    key: "performance",
    label: "Performance",
    id: "performance",
    titleId: "performance-title",
    eyebrow: "Reliability",
    dotColor: "#D97706",
    title: "Performance",
    faqs: performanceFaqs,
  },
  {
    key: "community",
    label: "Community",
    id: "community",
    titleId: "community-title",
    eyebrow: "Community First",
    dotColor: "#2563EB",
    title: "Community Support",
    description:
      "CodeLens grows through open-source contributors, developer feedback, bug reports, and collaborative community support.",
    faqs: communityFaqs,
  },
  {
    key: "roadmap",
    label: "Roadmap",
    id: "roadmap",
    titleId: "roadmap-title",
    eyebrow: "What's Next",
    dotColor: "#4F46E5",
    title: "Roadmap & Future Features",
    faqs: roadmapFaqs,
  },
  {
    key: "accessibility",
    label: "Accessibility",
    id: "accessibility",
    titleId: "accessibility-title",
    eyebrow: "Inclusive Design",
    dotColor: "#10B981",
    title: "Accessibility",
    faqs: accessibilityFaqs,
  },
];

export default function FAQPage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [openKeys, setOpenKeys] = useState(() => new Set());

  const normalizedQuery = query.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    return FAQ_CATEGORIES.filter(
      (cat) => activeCategory === "all" || cat.key === activeCategory
    )
      .map((cat) => {
        if (!normalizedQuery) {
          return { ...cat, matchedFaqs: cat.faqs };
        }
        const matchedFaqs = cat.faqs.filter(
          (item) =>
            item.q.toLowerCase().includes(normalizedQuery) ||
            item.a.toLowerCase().includes(normalizedQuery) ||
            cat.label.toLowerCase().includes(normalizedQuery)
        );
        return { ...cat, matchedFaqs };
      })
      .filter((cat) => cat.matchedFaqs.length > 0);
  }, [activeCategory, normalizedQuery]);

  const visibleKeys = useMemo(() => {
    const keys = [];
    for (const section of filteredSections) {
      for (const item of section.matchedFaqs) {
        keys.push(`${section.key}:${item.id}`);
      }
    }
    return keys;
  }, [filteredSections]);

  const totalMatches = visibleKeys.length;
  const totalAllQuestions = FAQ_CATEGORIES.reduce(
    (sum, cat) => sum + cat.faqs.length,
    0
  );

  const allVisibleExpanded =
    totalMatches > 0 && visibleKeys.every((k) => openKeys.has(k));

  const toggleItem = (key) => {
    setOpenKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const expandAllVisible = () => {
    setOpenKeys((prev) => {
      const next = new Set(prev);
      for (const k of visibleKeys) next.add(k);
      return next;
    });
  };

  const collapseAllVisible = () => {
    setOpenKeys((prev) => {
      const next = new Set(prev);
      for (const k of visibleKeys) next.delete(k);
      return next;
    });
  };

  const clearFilters = () => {
    setQuery("");
    setActiveCategory("all");
  };

  return (
    <div className="w-full overflow-x-clip bg-white text-[#111317]">
      {/* Hero + Search + Filters */}
      <section className="bg-white border-b border-stone-200/80 px-6 sm:px-10 lg:px-16 py-14 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="max-w-3xl mb-10">
            <SectionEyebrow dotColor="#F15A29" className="mb-4">
              Help Center · FAQ
            </SectionEyebrow>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-[#111317] mb-4">
              Answers without{" "}
              <span className="text-[#6E7685]">the noise.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#525866] leading-relaxed">
              Quick answers for developers connecting coding platforms, reading
              analytics, protecting profile data, and contributing to CodeLens.
            </p>
          </div>

          <Plate variant="paper" padding="md" className="space-y-5">
            {/* Search Input */}
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6E7685]"
                aria-hidden="true"
              />
              <label htmlFor="faq-search" className="sr-only">
                Search frequently asked questions
              </label>
              <input
                id="faq-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${totalAllQuestions} questions across 12 topics...`}
                className="w-full rounded-none border border-stone-200 bg-white pl-11 pr-10 py-3 text-sm text-[#111317] placeholder:text-[#6E7685] shadow-xs transition-colors focus:border-[#111317] focus:outline-none focus:ring-2 focus:ring-[#F15A29]/25"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-none p-1 text-[#6E7685] hover:bg-stone-100 hover:text-[#111317] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div
              role="group"
              aria-label="Filter FAQ by category"
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                aria-pressed={activeCategory === "all"}
                className={`rounded-none px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
                  activeCategory === "all"
                    ? "bg-[#111317] text-white"
                    : "bg-white text-[#525866] border border-stone-200 hover:border-stone-300 hover:text-[#111317]"
                }`}
              >
                All topics
              </button>
              {FAQ_CATEGORIES.map((cat) => {
                const isSelected = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setActiveCategory(cat.key)}
                    aria-pressed={isSelected}
                    className={`rounded-none px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] ${
                      isSelected
                        ? "bg-[#111317] text-white"
                        : "bg-white text-[#525866] border border-stone-200 hover:border-stone-300 hover:text-[#111317]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Meta + Expand/Collapse controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#525866]">
              <p aria-live="polite">
                Showing{" "}
                <span className="font-mono font-semibold text-[#111317]">
                  {totalMatches}
                </span>{" "}
                {totalMatches === 1 ? "answer" : "answers"}
                {activeCategory !== "all" && " in selected category"}
                {normalizedQuery && ` matching “${query.trim()}”`}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                {totalMatches > 0 && (
                  <button
                    type="button"
                    onClick={allVisibleExpanded ? collapseAllVisible : expandAllVisible}
                    className="inline-flex items-center gap-1.5 rounded-none border border-stone-200 bg-white px-2.5 py-1 font-semibold text-[#111317] hover:bg-stone-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
                  >
                    {allVisibleExpanded ? (
                      <>
                        <ChevronsDownUp className="h-3.5 w-3.5 text-[#525866]" />
                        Collapse all
                      </>
                    ) : (
                      <>
                        <ChevronsUpDown className="h-3.5 w-3.5 text-[#525866]" />
                        Expand all
                      </>
                    )}
                  </button>
                )}
                {(activeCategory !== "all" || normalizedQuery) && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="font-semibold text-[#F15A29] hover:text-[#DC4A1B] underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] rounded-none"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>
          </Plate>
        </div>
      </section>

      {/* Sections */}
      {filteredSections.length > 0 ? (
        <div>
          {filteredSections.map((section) => (
            <section
              key={section.key}
              id={section.id}
              aria-labelledby={section.titleId}
              className="scroll-mt-24 border-b border-stone-200/80 px-6 sm:px-10 lg:px-16 py-12 sm:py-16"
            >
              <div className="mx-auto max-w-5xl">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
                  <div>
                    <SectionEyebrow dotColor={section.dotColor} className="mb-2">
                      {section.eyebrow}
                    </SectionEyebrow>
                    <h2
                      id={section.titleId}
                      className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111317]"
                    >
                      {section.title}
                    </h2>
                    {section.description && (
                      <p className="mt-1.5 text-sm text-[#525866] max-w-2xl">
                        {section.description}
                      </p>
                    )}
                  </div>
                  <Badge tone="neutral" className="font-mono self-start sm:self-auto">
                    {section.matchedFaqs.length}{" "}
                    {section.matchedFaqs.length === 1 ? "question" : "questions"}
                  </Badge>
                </div>

                <div className="rounded-none border border-stone-200/90 bg-white divide-y divide-stone-200/90">
                  {section.matchedFaqs.map((item) => {
                    const key = `${section.key}:${item.id}`;
                    const isOpen = openKeys.has(key);
                    const buttonId = `faq-button-${item.id}`;
                    const panelId = `faq-panel-${item.id}`;

                    return (
                      <div key={item.id} className="rounded-none bg-white overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleItem(key)}
                          className="flex w-full items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left transition-colors hover:bg-[#F7F5F0]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F15A29]"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          id={buttonId}
                        >
                          <h3 className="font-display text-base sm:text-lg font-bold leading-snug text-[#111317]">
                            {item.q}
                          </h3>
                          <ChevronDown
                            className={`h-5 w-5 shrink-0 text-[#525866] transition-transform duration-300 ${
                              isOpen ? "rotate-180 text-[#111317]" : ""
                            }`}
                          />
                        </button>

                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                            isOpen
                              ? "grid-rows-[1fr] opacity-100"
                              : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="border-t border-stone-200/80 px-5 sm:px-6 py-4 text-sm sm:text-[15px] leading-relaxed text-[#525866]">
                              {item.a}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <section className="px-6 sm:px-10 lg:px-16 py-20">
          <div className="mx-auto max-w-lg text-center">
            <div className="flex justify-center mb-5">
              <EmptyStateSpot className="w-40 h-32" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#111317] mb-2">
              No matching questions
            </h2>
            <p className="text-sm text-[#525866] mb-6">
              We couldn&apos;t find any FAQ entries matching your current search
              and category filter.
            </p>
            <Button onClick={clearFilters} variant="primary" size="md">
              Reset filters
            </Button>
          </div>
        </section>
      )}

      {/* Bottom CTA */}
      <section className="px-6 sm:px-10 lg:px-16 py-14 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <Plate
            variant="ink"
            padding="lg"
            className="flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div>
              <SectionEyebrow dotColor="#F15A29" dark className="mb-2">
                Still Have Questions?
              </SectionEyebrow>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mb-1.5">
                Reach the maintainers or report a bug.
              </h2>
              <p className="text-sm text-slate-300">
                Draft a discussion note or generate a pre-filled GitHub issue in seconds.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button as={Link} to="/contact" variant="ink-light" size="md">
                <MessageSquare className="h-4 w-4" />
                Contact Us
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button as={Link} to="/bug-reports" variant="ink-ghost" size="md">
                <Bug className="h-4 w-4 text-[#FF845C]" />
                Report a Bug
              </Button>
            </div>
          </Plate>
        </div>
      </section>
    </div>
  );
}
