import { Lock, Globe, Unlink } from "lucide-react";
import { SectionEyebrow } from "../ui/Primitives";

const GUARANTEES = [
  {
    num: "01",
    icon: Lock,
    title: "No passwords stored",
    detail:
      "Ownership is proven via a temporary 8-character profile token. CodeLens never asks for your Codeforces password or session cookies.",
  },
  {
    num: "02",
    icon: Globe,
    title: "Public API reads only",
    detail:
      "We read only public Codeforces REST endpoints — never submissions code from private contests or account settings you keep hidden.",
  },
  {
    num: "03",
    icon: Unlink,
    title: "Disconnect anytime",
    detail:
      "Unlink your Codeforces handle with one click from your dashboard. Synced telemetry is removed immediately upon disconnect.",
  },
];

export default function PrivacySection() {
  return (
    <section className="bg-[#FAF9F6] border-b border-stone-200/80 px-6 sm:px-10 lg:px-12 py-16 sm:py-22">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <SectionEyebrow dotColor="#10B981" className="mb-3">
            Privacy & Read-Only Posture
          </SectionEyebrow>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111317] leading-[1.1]">
            Minimal surface. Full control.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#525866] leading-relaxed max-w-md">
            Connecting your handle requires zero credentials and zero elevated
            permissions — only verifiable public telemetry fetched directly from
            official Codeforces endpoints.
          </p>
        </div>

        <div className="lg:col-span-7 border-t border-b border-stone-200/90 bg-white divide-y divide-stone-200/90">
          {GUARANTEES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 sm:p-7 flex items-start gap-4 sm:gap-5"
              >
                <span className="font-mono text-xs font-bold text-[#047857] tabular-nums pt-2 shrink-0 w-6">
                  {item.num}
                </span>
                <div className="w-9 h-9 rounded-none bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center text-[#047857] shrink-0">
                  <Icon size={18} strokeWidth={2} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-[#111317]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#525866] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
