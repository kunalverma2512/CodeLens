import { accessibilityFaqs } from "../../data/faqs/accessibility";
import FAQSectionBlock from "./FAQSectionBlock";

export default function AccessibilityFAQ({ faqs = accessibilityFaqs }) {
  return (
    <FAQSectionBlock
      id="accessibility"
      titleId="accessibility-title"
      eyebrow="Inclusive Design"
      dotColor="#10B981"
      title="Accessibility"
      faqs={faqs}
    />
  );
}
