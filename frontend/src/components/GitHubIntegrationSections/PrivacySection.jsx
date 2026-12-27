import { Lock, FileCode2, Unlink } from "lucide-react";
import { SectionEyebrow } from "../ui/Primitives";

const GUARANTEES = [
  {
    num: "01",
    icon: Lock,
    title: "Official GitHub OAuth",
    detail:
      "Credentials stay with GitHub. CodeLens only receives a scoped token for read:user and user:email — never your GitHub password.",
  },
  {
    num: "02",
    icon: FileCode2,
    title: "No source code stored",
    detail:
      "We read repository metadata and byte counts only. Your actual source files, branches, and private repos are never accessed or persisted.",
  },
  {
    num: "03",
    icon: Unlink,
    title: "Revoke anytime",
    detail:
      "Disconnect directly inside Account Center or revoke the OAuth app in GitHub Settings → Applications at any time.",
  },
];

export default function PrivacySection() {
  return (
    <section className="bg-[#FAF9F6] border-b border-stone-200/80 px-6 sm:px-10 lg:px-12 py-16 sm:py-22">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <SectionEyebrow dotColor="#10B981" className="mb-3">
            Security Posture
          </SectionEyebrow>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111317] leading-[1.1]">
            Built for read-only peace of mind
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#525866] leading-relaxed max-w-md">
            Your source code and private repositories remain untouched. CodeLens
            requests strictly minimal OAuth identity scopes and public metadata.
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
