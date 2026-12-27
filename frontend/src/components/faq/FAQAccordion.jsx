import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function FAQAccordion({ faqs = [] }) {
  const [openIdx, setOpenIdx] = useState(null);

  const toggle = (index) => {
    setOpenIdx(openIdx === index ? null : index);
  };

  return (
    <div className="rounded-none border border-stone-200/90 bg-white divide-y divide-stone-200/90">
      {faqs.map((item, index) => {
        const isOpen = openIdx === index;
        const buttonId = `faq-button-${item.id}`;
        const panelId = `faq-panel-${item.id}`;

        return (
          <div key={item.id} className="rounded-none bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => toggle(index)}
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
  );
}
