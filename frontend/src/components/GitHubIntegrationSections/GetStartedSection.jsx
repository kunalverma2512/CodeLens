import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button, SectionEyebrow } from "../ui/Primitives";
import { MagneticButton } from "../plates/TactilePrimitives";

const CONNECT_STEPS = [
  {
    num: "01",
    title: "Open Account Center",
    desc: "Sign in to CodeLens and navigate to Account Center from your dashboard.",
  },
  {
    num: "02",
    title: "Authorize read-only OAuth",
    desc: "Approve read:user and user:email directly on GitHub's official screen.",
  },
  {
    num: "03",
    title: "Inspect live intelligence",
    desc: "Explore commit cadence, PR merge ratios, and language bytes in real time.",
  },
];

export default function GetStartedSection() {
  return (
    <section className="bg-white px-6 sm:px-10 lg:px-12 py-16 sm:py-22">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <SectionEyebrow dotColor="#10B981" className="mb-3">
            Connect in 60 Seconds
          </SectionEyebrow>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111317] mb-4">
            Link your GitHub account
          </h2>
          <p className="text-sm sm:text-base text-[#525866] leading-relaxed mb-7 max-w-xl">
            No personal access tokens to copy, no webhooks to configure, and no
            repository permissions to audit. Connect once via official OAuth.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton>
              <Button as={Link} to="/account-center" variant="primary" size="lg">
                Connect GitHub
                <ArrowRight className="h-4 w-4" />
              </Button>
            </MagneticButton>
            <Button as={Link} to="/github-intelligence" variant="secondary" size="lg">
              Open Intelligence
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6 border border-stone-200/90 bg-[#FAF9F6] divide-y divide-stone-200/90">
          {CONNECT_STEPS.map((step) => (
            <div key={step.num} className="p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <span className="font-mono text-xs font-bold text-[#047857] bg-white border border-[#A7F3D0] rounded-none px-2.5 py-1.5 shrink-0">
                  {step.num}
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#111317]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#525866] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
