import { Link } from "react-router-dom";
import { ShieldCheck, Lock, KeyRound, Eye, ArrowRight } from "lucide-react";
import { Plate, SectionEyebrow } from "../ui/Primitives";

const SAFEGUARDS = [
  {
    icon: Lock,
    title: "HttpOnly session cookies",
    description:
      "Auth tokens ride in HttpOnly, SameSite-scoped cookies with silent refresh to reduce exposure to client-side scripts.",
  },
  {
    icon: KeyRound,
    title: "AES-256-GCM encrypted GitHub tokens",
    description:
      "Connected OAuth tokens are encrypted at rest with AES-256-GCM instead of being persisted in plaintext.",
  },
  {
    icon: ShieldCheck,
    title: "CSRF protection",
    description:
      "State-changing routes enforce CSRF checks and origin validation alongside authenticated session middleware.",
  },
  {
    icon: Eye,
    title: "Read-only OAuth scope",
    description:
      "GitHub integration requests read-only public visibility only—no repository write access and no private source code.",
  },
];

export default function DataPrivacy() {
  return (
    <Plate
      variant="paper"
      padding="lg"
      className="flex flex-col justify-between h-full"
    >
      <div>
        <SectionEyebrow dotColor="#10B981" className="mb-4">
          Privacy &amp; security
        </SectionEyebrow>

        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111317] leading-tight mb-3">
          Built with minimal{" "}
          <span className="font-bold text-[#047857]">
            trust surface.
          </span>
        </h2>

        <p className="text-sm text-[#525866] leading-relaxed mb-6">
          No third-party ad trackers, no selling coding profiles, and clear
          controls to disconnect integrations whenever you choose.
        </p>

        <ul className="space-y-4">
          {SAFEGUARDS.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.title}
                className="flex items-start gap-3.5 rounded-none bg-white border border-[#E5E0D5] p-3.5"
              >
                <div className="w-9 h-9 rounded-none bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#111317]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#525866] leading-relaxed mt-0.5">
                    {item.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-6 pt-4 border-t border-[#E5E0D5]">
        <Link
          to="/privacy"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111317] hover:text-[#F15A29] transition-colors"
        >
          Read the privacy policy
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </Plate>
  );
}
