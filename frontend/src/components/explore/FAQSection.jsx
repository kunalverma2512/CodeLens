import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, ArrowRight } from "lucide-react";
import { faqs } from "../../data/faqs";
import { Badge, Button, SectionEyebrow } from "../ui/Primitives";

export default function FAQSection() {
  const [openIdx, setOpenIdx] = useState(0);

  const toggle = (index) => setOpenIdx(openIdx === index ? null : index);

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <SectionEyebrow dotColor="#D97706" className="mb-2.5">
            FAQ
          </SectionEyebrow>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#111317] leading-tight">
            Common{" "}
            <span className="font-bold text-[#525866]">
              questions.
            </span>
          </h2>
        </div>

        <Button as={Link} to="/faq" variant="secondary" size="sm">
          View all FAQs
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>

      <div className="space-y-3">
        {faqs.map((item, index) => {
          const isOpen = openIdx === index;
          const buttonId = `landing-faq-button-${item.id}`;
          const panelId = `landing-faq-panel-${item.id}`;

          return (
            <div
              key={item.id}
              className={`rounded-none border bg-white transition-colors ${
                isOpen
                  ? "border-stone-300 plate-shadow"
                  : "border-stone-200/90 hover:border-stone-300"
              }`}
            >
              <button
                type="button"
                onClick={() => toggle(index)}
                className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29] focus-visible:ring-inset"
                aria-expanded={isOpen}
                aria-controls={panelId}
                id={buttonId}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  {item.category && (
                    <Badge tone="neutral" className="self-start">
                      {item.category}
                    </Badge>
                  )}
                  <h3 className="font-display text-base sm:text-lg font-semibold text-[#111317] leading-snug">
                    {item.q}
                  </h3>
                </div>

                <span
                  className="inline-flex items-center justify-center w-8 h-8 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] text-[#111317] shrink-0 transition-transform duration-200"
                  aria-hidden="true"
                  style={{
                    transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                  }}
                >
                  <Plus className="w-4 h-4" />
                </span>
              </button>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                aria-hidden={!isOpen}
                className={`grid transition-all duration-300 ease-in-out ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="text-sm sm:text-[15px] text-[#525866] leading-relaxed px-5 sm:px-6 pb-5 sm:pb-6">
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
