import FAQAccordion from "./FAQAccordion";
import { Badge, SectionEyebrow } from "../ui/Primitives";

export default function FAQSectionBlock({
  id,
  titleId,
  eyebrow,
  dotColor = "#F15A29",
  title,
  description,
  faqs = [],
}) {
  if (!faqs.length) return null;

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className="scroll-mt-24 border-b border-stone-200/80 px-6 sm:px-10 lg:px-16 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            {eyebrow && (
              <SectionEyebrow dotColor={dotColor} className="mb-2">
                {eyebrow}
              </SectionEyebrow>
            )}
            <h2
              id={titleId}
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111317]"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-1.5 text-sm text-[#525866] max-w-2xl">
                {description}
              </p>
            )}
          </div>
          <Badge tone="neutral" className="font-mono self-start sm:self-auto">
            {faqs.length} {faqs.length === 1 ? "question" : "questions"}
          </Badge>
        </div>

        <FAQAccordion faqs={faqs} />
      </div>
    </section>
  );
}
