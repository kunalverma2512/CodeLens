import { ExternalLink, MessageSquare, GitBranch, Tag } from "lucide-react";
import { Plate, Button, SectionEyebrow } from "../ui/Primitives";

const CHANNELS = [
  {
    icon: Tag,
    label: "Releases & Changelogs",
    detail: "Track tagged versions and feature drops straight from GitHub.",
    href: "https://github.com/kunalverma2512/CodeLens/releases",
    cta: "View Releases",
    variant: "primary",
  },
  {
    icon: MessageSquare,
    label: "Community Discussions",
    detail: "Propose features, share feedback, and ask setup questions.",
    href: "https://github.com/kunalverma2512/CodeLens/discussions",
    cta: "Join Discussions",
    variant: "secondary",
  },
];

export default function SubscribeNewsletter() {
  return (
    <Plate variant="paper" padding="lg">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5">
          <SectionEyebrow dotColor="#F15A29" className="mb-2.5">
            Community &amp; release feed
          </SectionEyebrow>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111317] leading-tight">
            Follow every release in{" "}
            <span className="font-bold text-[#525866]">
              the open.
            </span>
          </h2>
          <p className="mt-2.5 text-sm text-[#525866] leading-relaxed">
            No marketing mailing list required. Star or watch the repository on
            GitHub for tagged releases, contributor notes, and community threads.
          </p>
          <a
            href="https://github.com/kunalverma2512/CodeLens"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#111317] hover:text-[#F15A29] transition-colors"
          >
            <GitBranch className="w-3.5 h-3.5" />
            kunalverma2512/CodeLens
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CHANNELS.map((ch) => {
            const Icon = ch.icon;
            return (
              <div
                key={ch.label}
                className="flex flex-col rounded-none bg-white border border-[#E5E0D5] p-5"
              >
                <div className="w-9 h-9 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] flex items-center justify-center text-[#111317] mb-3.5">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-display text-base font-bold text-[#111317] mb-1.5">
                  {ch.label}
                </h3>
                <p className="text-xs sm:text-sm text-[#525866] leading-relaxed mb-4">
                  {ch.detail}
                </p>
                <div className="mt-auto">
                  <Button
                    as="a"
                    href={ch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant={ch.variant}
                    size="sm"
                    className="w-full"
                  >
                    {ch.cta}
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Plate>
  );
}
