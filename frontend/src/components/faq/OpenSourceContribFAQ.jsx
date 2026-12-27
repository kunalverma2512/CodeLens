import { openSourceContribFaqs } from "../../data/faqs/openSourceContrib";
import FAQSectionBlock from "./FAQSectionBlock";

export default function OpenSourceContribFAQ({ faqs = openSourceContribFaqs }) {
  return (
    <FAQSectionBlock
      id="open-source"
      titleId="opensource-title"
      eyebrow="Contributing"
      dotColor="#10B981"
      title="Open Source Contribution"
      faqs={faqs}
    />
  );
}
