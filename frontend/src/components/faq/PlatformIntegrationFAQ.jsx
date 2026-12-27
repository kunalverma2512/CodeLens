import { platformIntegrationFaqs } from "../../data/faqs/platformIntegration";
import FAQSectionBlock from "./FAQSectionBlock";

export default function PlatformIntegrationFAQ({ faqs = platformIntegrationFaqs }) {
  return (
    <FAQSectionBlock
      id="platform-integration"
      titleId="platform-title"
      eyebrow="Connections"
      dotColor="#2563EB"
      title="Platform Integrations"
      faqs={faqs}
    />
  );
}
