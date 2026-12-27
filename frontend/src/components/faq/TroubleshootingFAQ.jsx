import { troubleshootingFaqs } from "../../data/faqs/troubleshooting";
import FAQSectionBlock from "./FAQSectionBlock";

export default function TroubleshootingFAQ({ faqs = troubleshootingFaqs }) {
  return (
    <FAQSectionBlock
      id="troubleshooting"
      titleId="troubleshooting-title"
      eyebrow="Diagnostics"
      dotColor="#E11D48"
      title="Troubleshooting"
      faqs={faqs}
    />
  );
}
