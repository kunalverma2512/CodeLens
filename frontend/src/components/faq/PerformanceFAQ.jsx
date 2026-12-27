import { performanceFaqs } from "../../data/faqs/performance";
import FAQSectionBlock from "./FAQSectionBlock";

export default function PerformanceFAQ({ faqs = performanceFaqs }) {
  return (
    <FAQSectionBlock
      id="performance"
      titleId="performance-title"
      eyebrow="Reliability"
      dotColor="#D97706"
      title="Performance"
      faqs={faqs}
    />
  );
}
