import { ExternalLink, Code2, BookOpen, Bug, Palette } from "lucide-react";
import { Plate, Button, Badge, SectionEyebrow } from "../ui/Primitives";

function GitHubMark({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

const CONTRIBUTION_AREAS = [
  { icon: Palette, label: "Frontend UI & accessibility" },
  { icon: Code2, label: "Platform API integrations" },
  { icon: Bug, label: "Bug triage & test coverage" },
  { icon: BookOpen, label: "Documentation & guides" },
];

export default function OpenSourceVision() {
  return (
    <Plate variant="paper" padding="lg" className="mt-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <SectionEyebrow dotColor="#10B981">Open source</SectionEyebrow>
            <Badge tone="emerald">MIT License</Badge>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111317] leading-tight">
            Built in the open,{" "}
            <span className="font-bold text-[#047857]">
              auditable by anyone.
            </span>
          </h3>
          <p className="mt-3 text-sm sm:text-[15px] text-[#525866] leading-relaxed">
            CodeLens is developed transparently in the open on GitHub. Browse
            the codebase, inspect how data is fetched and secured, or pick up
            an issue to contribute.
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CONTRIBUTION_AREAS.map((area) => {
              const Icon = area.icon;
              return (
                <div
                  key={area.label}
                  className="flex items-center gap-2.5 rounded-none bg-white border border-[#E5E0D5] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#111317]"
                >
                  <Icon className="w-4 h-4 text-[#047857] shrink-0" />
                  {area.label}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
          <Button
            as="a"
            href="https://github.com/kunalverma2512/CodeLens"
            target="_blank"
            rel="noopener noreferrer"
            variant="primary"
            size="lg"
          >
            <GitHubMark className="w-4 h-4" />
            View on GitHub
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </Button>
          <span className="font-mono text-xs text-[#6E7685]">
            kunalverma2512/CodeLens
          </span>
        </div>
      </div>
    </Plate>
  );
}
