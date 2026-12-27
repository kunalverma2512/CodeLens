import { legalComplianceFaqs } from "../../data/faqs/legalCompliance";
import FAQSectionBlock from "./FAQSectionBlock";

export default function LegalComplianceFAQ({ faqs = legalComplianceFaqs }) {
  return (
    <FAQSectionBlock
      id="legal-compliance"
      titleId="legal-title"
      eyebrow="Policy · Terms · License"
      dotColor="#525866"
      title="Legal Compliance"
      description="CodeLens follows transparent policies around privacy, open-source licensing, user rights, and responsible data handling."
      faqs={faqs}
    />
  );
}
