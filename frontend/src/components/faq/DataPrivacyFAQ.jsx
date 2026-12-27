import { dataPrivacyFaqs } from "../../data/faqs/dataPrivacy";
import FAQSectionBlock from "./FAQSectionBlock";

export default function DataPrivacyFAQ({ faqs = dataPrivacyFaqs }) {
  return (
    <FAQSectionBlock
      id="data-privacy"
      titleId="privacy-title"
      eyebrow="Privacy Commitment"
      dotColor="#10B981"
      title="Data Privacy & Security"
      description="CodeLens is designed to prioritize secure platform integrations, responsible data handling, and transparent privacy practices."
      faqs={faqs}
    />
  );
}
